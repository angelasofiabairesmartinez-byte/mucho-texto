/* ============================================================
   Prueba: dbo.sp_registrar_ejemplar
   Caso 1: se agrega un ejemplar en una sucursal: queda Disponible en un
           cubículo de esa sucursal, las existencias suben 1 y queda el
           movimiento ENTRADA con su libro (transacción que se revierte).
   Caso 2: el mismo código de barras otra vez lanza 50004.
   Caso 3: una ubicación que no es de la sucursal lanza 50005.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (ejemplar_id INT, cantidad_disponible INT);
DECLARE @sucursal_id INT, @antes INT, @ejemplar_id INT;
DECLARE @empleado_id INT = (SELECT TOP (1) e.id FROM dbo.empleado e ORDER BY e.id);

SELECT TOP (1) @sucursal_id = es.sucursal_id FROM dbo.estante es INNER JOIN dbo.cubiculo cu ON cu.estante_id = es.id ORDER BY es.sucursal_id;
SELECT @antes = ISNULL((SELECT i.cantidad_disponible FROM dbo.inventariosucursal i WHERE i.sucursal_id = @sucursal_id AND i.libro_id = 1), 0);

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_registrar_ejemplar
        @libro_id = 1, @sucursal_id = @sucursal_id, @empleado_id = @empleado_id, @codigo_barras = N'9990000000001';
    SELECT @ejemplar_id = ejemplar_id FROM @r;

    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar e
                     INNER JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
                     INNER JOIN dbo.estante es ON es.id = cu.estante_id
                   WHERE e.id = @ejemplar_id AND e.estado_ejemplar_id = 1 AND es.sucursal_id = @sucursal_id)
        THROW 51114, N'PRUEBA FALLIDA: el ejemplar no quedó Disponible en la sucursal.', 1;
    IF (SELECT cantidad_disponible FROM @r) <> @antes + 1
        THROW 51115, N'PRUEBA FALLIDA: las existencias no subieron 1.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.movimientoinventario m
                   WHERE m.ejemplar_id = @ejemplar_id AND m.libro_id = 1 AND m.tipo_movimiento = N'ENTRADA')
        THROW 51116, N'PRUEBA FALLIDA: no quedó el movimiento ENTRADA.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_registrar_ejemplar @libro_id = 1, @sucursal_id = @sucursal_id, @empleado_id = @empleado_id, @codigo_barras = N'9990000000001';
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50004
        THROW 51117, N'PRUEBA FALLIDA: debía lanzar 50004 con un código repetido.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_ejemplar @libro_id = 1, @sucursal_id = @sucursal_id, @empleado_id = @empleado_id,
        @codigo_barras = N'9990000000002', @ubicacion = N'NO-EXISTE';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50005
    THROW 51118, N'PRUEBA FALLIDA: debía lanzar 50005 con una ubicación que no existe.', 1;

PRINT N'OK sp_registrar_ejemplar';
