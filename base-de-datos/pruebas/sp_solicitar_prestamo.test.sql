/* ============================================================
   Prueba: dbo.sp_solicitar_prestamo
   Caso 1: un cliente que puede prestar solicita un libro con ejemplares
           disponibles en la sucursal que elige: se crea la reserva tipo S
           en esa sucursal y el ejemplar queda Reservado (dentro de una
           transacción que se revierte).
   Caso 2: la misma solicitud otra vez lanza 50004.
   Caso 3: en el mostrador se presta el ejemplar apartado (sp_registrar_prestamo):
           queda Prestado y la solicitud ATENDIDA con su préstamo.
   Caso 4: cliente que no existe (50001).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (reserva_id INT, sucursal_id INT, sucursal NVARCHAR(80), fecha_limite_retiro DATETIME2(0),
                  prestamos_activos INT, limite_prestamos INT, plazo_dias INT);
DECLARE @num INT;
DECLARE @cliente_id INT, @libro_id INT, @sucursal_id INT, @reserva_id INT, @ejemplar_id INT;

BEGIN TRANSACTION;
    -- Cliente que puede prestar y tiene lugar en su límite
    SELECT TOP (1) @cliente_id = c.id
    FROM dbo.cliente c
    INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE dbo.fn_puede_prestar(c.id) = 1
      AND dbo.fn_prestamos_activos_cliente(c.id)
          + (SELECT COUNT(*) FROM dbo.reserva r WHERE r.cliente_id = c.id AND r.tipo = N'S' AND r.estado = N'PENDIENTE')
          < tc.limite_prestamos
    ORDER BY c.id;

    -- Libro con un ejemplar disponible y ubicado, sin reserva pendiente del cliente
    SELECT TOP (1) @libro_id = e.libro_id, @sucursal_id = es.sucursal_id
    FROM dbo.ejemplar e
      INNER JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
      INNER JOIN dbo.estante es ON es.id = cu.estante_id
    WHERE e.estado_ejemplar_id = 1
      AND e.cubiculo_id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM dbo.reserva r
                      WHERE r.cliente_id = @cliente_id AND r.libro_id = e.libro_id AND r.estado = N'PENDIENTE')
    ORDER BY e.libro_id;

    IF @cliente_id IS NULL OR @libro_id IS NULL
        THROW 51082, N'PRUEBA FALLIDA: no hay datos para probar la solicitud.', 1;

    INSERT INTO @r EXEC dbo.sp_solicitar_prestamo @cliente_id = @cliente_id, @libro_id = @libro_id, @sucursal_id = @sucursal_id;
    SELECT @reserva_id = reserva_id FROM @r;

    SELECT @ejemplar_id = r.ejemplar_id
    FROM dbo.reserva r
    WHERE r.id = @reserva_id AND r.tipo = N'S' AND r.estado = N'PENDIENTE' AND r.sucursal_id = @sucursal_id;

    IF @ejemplar_id IS NULL
        THROW 51083, N'PRUEBA FALLIDA: no se creó la solicitud tipo S en la sucursal elegida.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.id = @ejemplar_id AND e.estado_ejemplar_id = 3)
        THROW 51084, N'PRUEBA FALLIDA: el ejemplar no quedó Reservado.', 1;

    -- Caso 2: la misma solicitud otra vez (50004)
    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_solicitar_prestamo @cliente_id = @cliente_id, @libro_id = @libro_id;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50004
        THROW 51085, N'PRUEBA FALLIDA: debía lanzar 50004 con una solicitud repetida.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 3: retirar en el mostrador el ejemplar apartado
DECLARE @p TABLE (prestamo_id INT, fecha_vencimiento DATE);
DECLARE @empleado_id INT = (SELECT TOP (1) e.id FROM dbo.empleado e ORDER BY e.id);
BEGIN TRANSACTION;
    DELETE FROM @r;
    INSERT INTO @r EXEC dbo.sp_solicitar_prestamo @cliente_id = @cliente_id, @libro_id = @libro_id, @sucursal_id = @sucursal_id;
    SELECT @reserva_id = reserva_id FROM @r;
    SELECT @ejemplar_id = r.ejemplar_id FROM dbo.reserva r WHERE r.id = @reserva_id;

    DECLARE @json NVARCHAR(50) = CONCAT(N'[', @ejemplar_id, N']');
    INSERT INTO @p EXEC dbo.sp_registrar_prestamo @cliente_id = @cliente_id, @empleado_id = @empleado_id, @ejemplares = @json;

    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.id = @ejemplar_id AND e.estado_ejemplar_id = 2)
        THROW 51093, N'PRUEBA FALLIDA: el ejemplar apartado no quedó Prestado.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.reserva r
                   WHERE r.id = @reserva_id AND r.estado = N'ATENDIDA' AND r.prestamo_id = (SELECT TOP (1) prestamo_id FROM @p))
        THROW 51094, N'PRUEBA FALLIDA: la solicitud no quedó ATENDIDA con su préstamo.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 4: cliente que no existe (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_solicitar_prestamo @cliente_id = -1, @libro_id = 1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51086, N'PRUEBA FALLIDA: debía lanzar 50001 con un cliente inexistente.', 1;

PRINT N'OK sp_solicitar_prestamo';
