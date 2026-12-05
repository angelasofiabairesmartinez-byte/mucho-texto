/* ============================================================
   Prueba: dbo.sp_eliminar_libro
   Caso 1: un libro recién registrado (sin ejemplares ni historial) se
           elimina junto con su edición (transacción que se revierte).
   Caso 2: un libro con ejemplares lanza 50002.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (libro_id INT, edicion_id INT);
DECLARE @libro_id INT, @edicion_id INT, @con_ejemplares INT;

SELECT TOP (1) @con_ejemplares = e.libro_id FROM dbo.ejemplar e ORDER BY e.libro_id;

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_registrar_libro
        @titulo = N'Para borrar', @autores = N'Autor Borrable', @categoria_id = 1,
        @editorial_id = 1, @idioma_id = 1, @formato_libro_id = 1;
    SELECT @libro_id = libro_id, @edicion_id = edicion_id FROM @r;

    EXEC dbo.sp_eliminar_libro @libro_id = @libro_id;

    IF EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
       OR EXISTS (SELECT 1 FROM dbo.edicion ed WHERE ed.id = @edicion_id)
        THROW 51112, N'PRUEBA FALLIDA: el libro o su edición no se borraron.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_eliminar_libro @libro_id = @con_ejemplares;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50002
        THROW 51113, N'PRUEBA FALLIDA: debía lanzar 50002 con un libro que tiene ejemplares.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

PRINT N'OK sp_eliminar_libro';
