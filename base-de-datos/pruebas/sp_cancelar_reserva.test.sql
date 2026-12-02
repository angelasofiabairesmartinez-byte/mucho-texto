/* ============================================================
   Prueba: dbo.sp_cancelar_reserva
   Caso 1: cancelar una reserva pendiente la deja CANCELADA.
   Caso 2: si tenía un ejemplar apartado y no hay otra reserva en
           espera, el ejemplar vuelve a Disponible.
   Caso 3: si hay otra reserva en espera del libro, el ejemplar pasa
           a esa reserva y sigue Reservado.
   Casos 4 y 5: errores 50001 y 50002.
   Todo dentro de transacciones que se revierten.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (reserva_id INT, estado NVARCHAR(30));
DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
DECLARE @estado_reservado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Reservado');
DECLARE @cliente_id INT = (SELECT TOP 1 c.id FROM dbo.cliente c ORDER BY c.id);
DECLARE @e1 INT = (SELECT TOP 1 e.id FROM dbo.ejemplar e WHERE e.estado_ejemplar_id = @estado_disponible ORDER BY e.id);
DECLARE @libro_id INT = (SELECT e.libro_id FROM dbo.ejemplar e WHERE e.id = @e1);
DECLARE @res_a INT, @res_b INT;

IF @cliente_id IS NULL OR @e1 IS NULL
    THROW 51010, N'PRUEBA FALLIDA: faltan datos (cliente o ejemplar Disponible).', 1;

-- Caso 1: cancelar una reserva pendiente
BEGIN TRANSACTION;
    INSERT INTO dbo.reserva (cliente_id, libro_id) VALUES (@cliente_id, @libro_id);
    SET @res_a = SCOPE_IDENTITY();

    INSERT INTO @r
    EXEC dbo.sp_cancelar_reserva @reserva_id = @res_a;

    IF NOT EXISTS (SELECT 1 FROM @r WHERE reserva_id = @res_a AND estado = N'CANCELADA')
        THROW 51011, N'PRUEBA FALLIDA: sp_cancelar_reserva debía devolver reserva_id y estado CANCELADA.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.reserva WHERE id = @res_a AND estado = N'CANCELADA')
        THROW 51012, N'PRUEBA FALLIDA: la reserva debía quedar CANCELADA.', 1;
ROLLBACK TRANSACTION;

-- Caso 2: con ejemplar apartado y sin otra reserva en espera
BEGIN TRANSACTION;
    UPDATE dbo.reserva SET estado = N'CANCELADA' WHERE libro_id = @libro_id AND estado = N'PENDIENTE';
    UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_reservado WHERE id = @e1;
    INSERT INTO dbo.reserva (cliente_id, libro_id, ejemplar_id) VALUES (@cliente_id, @libro_id, @e1);
    SET @res_a = SCOPE_IDENTITY();

    DELETE FROM @r;
    INSERT INTO @r
    EXEC dbo.sp_cancelar_reserva @reserva_id = @res_a;

    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar WHERE id = @e1 AND estado_ejemplar_id = @estado_disponible)
        THROW 51013, N'PRUEBA FALLIDA: el ejemplar apartado debía volver a Disponible.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.reserva WHERE id = @res_a AND estado = N'CANCELADA' AND ejemplar_id IS NULL)
        THROW 51014, N'PRUEBA FALLIDA: la reserva cancelada no debía conservar el ejemplar.', 1;
ROLLBACK TRANSACTION;

-- Caso 3: con otra reserva en espera del mismo libro
BEGIN TRANSACTION;
    UPDATE dbo.reserva SET estado = N'CANCELADA' WHERE libro_id = @libro_id AND estado = N'PENDIENTE';
    UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_reservado WHERE id = @e1;
    INSERT INTO dbo.reserva (cliente_id, libro_id, ejemplar_id) VALUES (@cliente_id, @libro_id, @e1);
    SET @res_a = SCOPE_IDENTITY();
    INSERT INTO dbo.reserva (cliente_id, libro_id) VALUES (@cliente_id, @libro_id);
    SET @res_b = SCOPE_IDENTITY();

    DELETE FROM @r;
    INSERT INTO @r
    EXEC dbo.sp_cancelar_reserva @reserva_id = @res_a;

    IF NOT EXISTS (SELECT 1 FROM dbo.reserva WHERE id = @res_b AND estado = N'PENDIENTE' AND ejemplar_id = @e1)
        THROW 51015, N'PRUEBA FALLIDA: el ejemplar debía pasar a la siguiente reserva en espera.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar WHERE id = @e1 AND estado_ejemplar_id = @estado_reservado)
        THROW 51016, N'PRUEBA FALLIDA: el ejemplar debía seguir Reservado.', 1;
ROLLBACK TRANSACTION;

-- Caso 4: reserva inexistente (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_cancelar_reserva @reserva_id = -1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51017, N'PRUEBA FALLIDA: una reserva inexistente debía dar el error 50001.', 1;

-- Caso 5: reserva ya cancelada (50002)
SET @num = 0;
BEGIN TRANSACTION;
    INSERT INTO dbo.reserva (cliente_id, libro_id, estado) VALUES (@cliente_id, @libro_id, N'CANCELADA');
    SET @res_a = SCOPE_IDENTITY();
    BEGIN TRY
        EXEC dbo.sp_cancelar_reserva @reserva_id = @res_a;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
IF @num <> 50002
    THROW 51018, N'PRUEBA FALLIDA: una reserva ya cancelada debía dar el error 50002.', 1;

PRINT N'OK sp_cancelar_reserva';