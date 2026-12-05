/* ============================================================
   Prueba: dbo.sp_registrar_incidencia y dbo.sp_actualizar_incidencia
   Caso 1: se reporta una incidencia (queda ABIERTA), pasa a EN PROCESO
           y luego a RESUELTA con fecha (transacción que se revierte).
   Caso 2: una incidencia RESUELTA ya no cambia (50003).
   Caso 3: ejemplar que no existe (50001).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (incidencia_id INT);
DECLARE @a TABLE (incidencia_id INT, estado NVARCHAR(30), fecha_resolucion DATETIME2(0));
DECLARE @incidencia_id INT;
DECLARE @empleado_id INT = (SELECT TOP (1) e.id FROM dbo.empleado e ORDER BY e.id);
DECLARE @ejemplar_id INT = (SELECT TOP (1) e.id FROM dbo.ejemplar e ORDER BY e.id);

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_registrar_incidencia
        @ejemplar_id = @ejemplar_id, @empleado_id = @empleado_id, @tipo_incidencia = N'HUMEDAD', @descripcion = N'Páginas onduladas';
    SELECT @incidencia_id = incidencia_id FROM @r;

    IF NOT EXISTS (SELECT 1 FROM dbo.incidenciaejemplar i WHERE i.id = @incidencia_id AND i.estado = N'ABIERTA')
        THROW 51123, N'PRUEBA FALLIDA: la incidencia no quedó ABIERTA.', 1;

    EXEC dbo.sp_actualizar_incidencia @incidencia_id = @incidencia_id, @estado = N'EN PROCESO';
    INSERT INTO @a EXEC dbo.sp_actualizar_incidencia @incidencia_id = @incidencia_id, @estado = N'RESUELTA';
    IF NOT EXISTS (SELECT 1 FROM @a WHERE estado = N'RESUELTA' AND fecha_resolucion IS NOT NULL)
        THROW 51124, N'PRUEBA FALLIDA: la incidencia no quedó RESUELTA con fecha.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_actualizar_incidencia @incidencia_id = @incidencia_id, @estado = N'ABIERTA';
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50003
        THROW 51125, N'PRUEBA FALLIDA: debía lanzar 50003 con una incidencia resuelta.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_incidencia @ejemplar_id = -1, @empleado_id = @empleado_id, @tipo_incidencia = N'OTRO', @descripcion = N'Prueba';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51126, N'PRUEBA FALLIDA: debía lanzar 50001 con un ejemplar inexistente.', 1;

PRINT N'OK sp_registrar_incidencia y sp_actualizar_incidencia';
