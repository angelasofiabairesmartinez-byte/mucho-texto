/* ============================================================
   Prueba: dbo.sp_renovar_prestamo
   Caso 1: un préstamo nuevo de un cliente nuevo se renueva: vence 15
           días después, queda Renovado con 1 renovación y se escribe
           el historial.
   Casos siguientes: cada error (50001 a 50006) debe lanzarse con su
           número. Todo dentro de transacciones que se revierten.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
DECLARE @num INT;
DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
DECLARE @empleado_id INT = (SELECT TOP 1 e.id FROM dbo.empleado e ORDER BY e.id);
DECLARE @e1 INT = (SELECT TOP 1 e.id FROM dbo.ejemplar e WHERE e.estado_ejemplar_id = @estado_disponible ORDER BY e.id);
DECLARE @libro_e1 INT = (SELECT e.libro_id FROM dbo.ejemplar e WHERE e.id = @e1);
DECLARE @otro_cliente INT = (SELECT TOP 1 c.id FROM dbo.cliente c ORDER BY c.id);
DECLARE @c TABLE (cliente_id INT, persona_id INT, credencial_id INT, usuario_id INT, fecha_vencimiento DATE);
DECLARE @p TABLE (prestamo_id INT, fecha_vencimiento DATE);
DECLARE @rp TABLE (prestamo_id INT, fecha_vencimiento DATE, estado_prestamo_id INT, numero_renovaciones INT);
DECLARE @cliente_id INT, @prestamo_id INT;

IF @empleado_id IS NULL OR @e1 IS NULL OR @otro_cliente IS NULL
    THROW 51050, N'PRUEBA FALLIDA: faltan datos (empleado, cliente o ejemplar Disponible).', 1;

DECLARE @json_e1 NVARCHAR(MAX) = CONCAT(N'[', @e1, N']');

-- Caso 1: debe funcionar
BEGIN TRANSACTION;
    UPDATE dbo.tipocliente SET limite_renovaciones = 1 WHERE id = 1;
    UPDATE dbo.reserva SET estado = N'CANCELADA' WHERE libro_id = @libro_e1 AND estado = N'PENDIENTE';

    INSERT INTO @c
    EXEC dbo.sp_registrar_cliente
        @nombre = N'Prueba', @apellido = N'Renovar', @correo = N'prueba.renovar@example.com',
        @telefono = N'+504 9999-0002', @tipo_telefono = N'P', @tipo_cliente_id = 1,
        @nombre_usuario = N'prueba_renovar', @contrasena_hash = N'TEST$hash', @empleado_id = @empleado_id;
    SELECT @cliente_id = cliente_id FROM @c;

    INSERT INTO @p
    EXEC dbo.sp_registrar_prestamo @cliente_id = @cliente_id, @empleado_id = @empleado_id, @ejemplares = @json_e1;
    SELECT @prestamo_id = prestamo_id FROM @p;

    INSERT INTO @rp
    EXEC dbo.sp_renovar_prestamo @prestamo_id = @prestamo_id;

    IF NOT EXISTS (SELECT 1 FROM @rp WHERE prestamo_id = @prestamo_id AND fecha_vencimiento = DATEADD(DAY, 30, @hoy)
                   AND estado_prestamo_id = 4 AND numero_renovaciones = 1)
        THROW 51051, N'PRUEBA FALLIDA: sp_renovar_prestamo debía devolver vencimiento +15 días, estado 4 y 1 renovación.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.prestamo WHERE id = @prestamo_id AND fecha_vencimiento = DATEADD(DAY, 30, @hoy)
                   AND estado_prestamo_id = 4 AND numero_renovaciones = 1)
        THROW 51052, N'PRUEBA FALLIDA: el préstamo no quedó renovado en la tabla.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.historialprestamo
                   WHERE prestamo_id = @prestamo_id AND estado_anterior = N'Activo' AND estado_nuevo = N'Renovado')
        THROW 51053, N'PRUEBA FALLIDA: no se escribió el historial de la renovación.', 1;
ROLLBACK TRANSACTION;

-- Casos de error: cada uno en su transacción con un préstamo nuevo
DECLARE @casos TABLE (id INT IDENTITY(1,1) PRIMARY KEY, descripcion NVARCHAR(80), esperado INT);
INSERT INTO @casos (descripcion, esperado) VALUES
  (N'límite de renovaciones alcanzado',                  50003),
  (N'préstamo ya devuelto',                              50002),
  (N'préstamo vencido',                                  50004),
  (N'cliente con multa pendiente',                       50005),
  (N'otro cliente con reserva pendiente del libro',      50006);

DECLARE @i INT = 1;
DECLARE @n INT = (SELECT COUNT(*) FROM @casos);
DECLARE @c_desc NVARCHAR(80), @c_esp INT, @msg NVARCHAR(400);

WHILE @i <= @n
BEGIN
    SELECT @c_desc = descripcion, @c_esp = esperado FROM @casos WHERE id = @i;

    SET @num = 0;
    BEGIN TRANSACTION;
        DELETE FROM @c;
        DELETE FROM @p;
        UPDATE dbo.tipocliente SET limite_renovaciones = 1 WHERE id = 1;
        UPDATE dbo.reserva SET estado = N'CANCELADA' WHERE libro_id = @libro_e1 AND estado = N'PENDIENTE';

        INSERT INTO @c
        EXEC dbo.sp_registrar_cliente
            @nombre = N'Prueba', @apellido = N'Renovar', @correo = N'prueba.renovar@example.com',
            @telefono = N'+504 9999-0002', @tipo_telefono = N'P', @tipo_cliente_id = 1,
            @nombre_usuario = N'prueba_renovar', @contrasena_hash = N'TEST$hash', @empleado_id = @empleado_id;
        SELECT @cliente_id = cliente_id FROM @c;

        INSERT INTO @p
        EXEC dbo.sp_registrar_prestamo @cliente_id = @cliente_id, @empleado_id = @empleado_id, @ejemplares = @json_e1;
        SELECT @prestamo_id = prestamo_id FROM @p;

        IF @i = 1
        BEGIN
            UPDATE dbo.prestamo SET numero_renovaciones = 1 WHERE id = @prestamo_id;
        END
        IF @i = 2
        BEGIN
            UPDATE dbo.prestamo SET estado_prestamo_id = 2 WHERE id = @prestamo_id;
        END
        IF @i = 3
        BEGIN
            UPDATE dbo.prestamo SET fecha_vencimiento = DATEADD(DAY, -1, @hoy) WHERE id = @prestamo_id;
        END
        IF @i = 4
        BEGIN
            INSERT INTO dbo.multa (fecha_generacion, monto, motivo, detalle_prestamo_id)
            SELECT @hoy, 10.00, N'Prueba', d.id
            FROM dbo.detalleprestamo d
            WHERE d.prestamo_id = @prestamo_id;
        END
        IF @i = 5
        BEGIN
            INSERT INTO dbo.reserva (cliente_id, libro_id) VALUES (@otro_cliente, @libro_e1);
        END

        BEGIN TRY
            EXEC dbo.sp_renovar_prestamo @prestamo_id = @prestamo_id;
        END TRY
        BEGIN CATCH
            SET @num = ERROR_NUMBER();
        END CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

    IF @num <> @c_esp
    BEGIN
        SET @msg = CONCAT(N'PRUEBA FALLIDA: el caso "', @c_desc, N'" debía dar el error ', @c_esp, N' y dio ', @num, N'.');
        THROW 51054, @msg, 1;
    END

    SET @i += 1;
END

-- Préstamo inexistente (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_renovar_prestamo @prestamo_id = -1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51055, N'PRUEBA FALLIDA: un préstamo inexistente debía dar el error 50001.', 1;

PRINT N'OK sp_renovar_prestamo';