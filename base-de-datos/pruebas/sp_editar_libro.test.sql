/* ============================================================
   Prueba: dbo.sp_editar_libro
   Caso 1: se cambian título, precio, categoría y autores de un libro
           (dentro de una transacción que se revierte).
   Caso 2: libro que no existe (50007).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (libro_id INT, edicion_id INT);
DECLARE @libro_id INT, @editorial INT, @idioma INT, @formato INT, @isbn NVARCHAR(20);

SELECT TOP (1) @libro_id = l.id, @editorial = ed.editorial_id, @idioma = ed.idioma_id, @formato = ed.formato_libro_id, @isbn = ed.isbn
FROM dbo.libro l
  INNER JOIN dbo.edicion ed ON ed.id = l.edicion_id
ORDER BY l.id;

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_editar_libro
        @libro_id = @libro_id, @titulo = N'Título editado', @autores = N'Autor Editado', @categoria_id = 3,
        @isbn = @isbn, @editorial_id = @editorial, @idioma_id = @idioma, @formato_libro_id = @formato, @precio_venta = 123.45;

    IF NOT EXISTS (SELECT 1 FROM dbo.vw_inventario_libros v
                   WHERE v.libro_id = @libro_id AND v.titulo = N'Título editado' AND v.precio_venta = 123.45
                     AND v.autores = N'Autor Editado' AND v.isbn = @isbn)
        THROW 51109, N'PRUEBA FALLIDA: el libro no quedó editado.', 1;
    IF (SELECT COUNT(*) FROM dbo.librocategoria lc WHERE lc.libro_id = @libro_id AND lc.categoria_id = 3) <> 1
        THROW 51110, N'PRUEBA FALLIDA: la categoría no cambió.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_editar_libro @libro_id = -1, @titulo = N'X', @autores = N'A B', @categoria_id = 1,
        @editorial_id = 1, @idioma_id = 1, @formato_libro_id = 1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50007
    THROW 51111, N'PRUEBA FALLIDA: debía lanzar 50007 con un libro inexistente.', 1;

PRINT N'OK sp_editar_libro';
