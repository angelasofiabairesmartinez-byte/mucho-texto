/* ============================================================
   Prueba: dbo.sp_cambiar_estado_ejemplar
   Caso 1: un ejemplar Disponible pasa a Dañado: en su sucursal baja 1
           disponible y sube 1 dañada (transacción que se revierte).
   Caso 2: elegir Prestado a mano lanza 50003.
   Caso 3: un ejemplar prestado no cambia de estado (50004).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (ejemplar_id INT, estado_ejemplar_id INT, estado NVARCHAR(30));
DECLARE @ejemplar_id INT, @libro_id INT, @sucursal_id INT, @disp INT, @dan INT, @prestado INT;

SELECT TOP (1) @ejemplar_id = e.id, @libro_id = e.libro_id, @sucursal_id = es.sucursal_id
FROM dbo.ejemplar e
  INNER JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
  INNER JOIN dbo.estante es ON es.id = cu.estante_id
  INNER JOIN dbo.inventariosucursal i ON i.sucursal_id = es.sucursal_id AND i.libro_id = e.libro_id AND i.cantidad_disponible > 0
WHERE e.estado_ejemplar_id = 1
ORDER BY e.id;
SELECT TOP (1) @prestado = e.id FROM dbo.ejemplar e WHERE e.estado_ejemplar_id = 2 ORDER BY e.id;
SELECT @disp = i.cantidad_disponible, @dan = i.cantidad_danada
FROM dbo.inventariosucursal i WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id;

IF @ejemplar_id IS NULL OR @prestado IS NULL
    THROW 51119, N'PRUEBA FALLIDA: no hay datos para probar el cambio de estado.', 1;

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_cambiar_estado_ejemplar @ejemplar_id = @ejemplar_id, @estado_ejemplar_id = 5;

    IF NOT EXISTS (SELECT 1 FROM dbo.inventariosucursal i
                   WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id
                     AND i.cantidad_disponible = @disp - 1 AND i.cantidad_danada = @dan + 1)
        THROW 51120, N'PRUEBA FALLIDA: las existencias no pasaron de disponibles a dañadas.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_cambiar_estado_ejemplar @ejemplar_id = @ejemplar_id, @estado_ejemplar_id = 2;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50003
        THROW 51121, N'PRUEBA FALLIDA: debía lanzar 50003 al elegir Prestado.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_cambiar_estado_ejemplar @ejemplar_id = @prestado, @estado_ejemplar_id = 4;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50004
    THROW 51122, N'PRUEBA FALLIDA: debía lanzar 50004 con un ejemplar prestado.', 1;

PRINT N'OK sp_cambiar_estado_ejemplar';
