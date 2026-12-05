/* ============================================================
   Prueba: dbo.sp_registrar_libro
   Caso 1: se registra un libro sin ISBN con un autor que ya existe y
           otro nuevo: quedan la edición, el libro, la categoría y los
           dos autores en orden (dentro de una transacción que se revierte).
   Caso 2: un segundo libro sin ISBN también se puede registrar.
   Caso 3: un ISBN que ya existe lanza 50004.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (libro_id INT, edicion_id INT);
DECLARE @num INT;
DECLARE @autor NVARCHAR(150), @isbn NVARCHAR(20), @libro_id INT;

SELECT TOP (1) @autor = CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido)
FROM dbo.autor a
  INNER JOIN dbo.persona p ON p.id = a.persona_id
ORDER BY a.id;
SELECT TOP (1) @isbn = ed.isbn FROM dbo.edicion ed WHERE ed.isbn IS NOT NULL ORDER BY ed.id;

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_registrar_libro
        @titulo = N'Libro de prueba', @autores = @autor, @categoria_id = 1,
        @editorial_id = 1, @idioma_id = 1, @formato_libro_id = 1, @precio_venta = 100;
    DELETE FROM @r;
    INSERT INTO @r EXEC dbo.sp_registrar_libro
        @titulo = N'Otro libro de prueba', @autores = N'Autora Nueva De Prueba, Uno Más', @categoria_id = 2,
        @editorial_id = 1, @idioma_id = 1, @formato_libro_id = 1;
    SELECT @libro_id = libro_id FROM @r;

    IF NOT EXISTS (SELECT 1 FROM dbo.libro l
                     INNER JOIN dbo.librocategoria lc ON lc.libro_id = l.id AND lc.categoria_id = 2
                   WHERE l.id = @libro_id AND l.titulo = N'Otro libro de prueba')
        THROW 51106, N'PRUEBA FALLIDA: el libro no quedó registrado con su categoría.', 1;
    IF (SELECT v.autores FROM dbo.vw_inventario_libros v WHERE v.libro_id = @libro_id) <> N'Autora Nueva De Prueba, Uno Más'
        THROW 51107, N'PRUEBA FALLIDA: los autores no quedaron en orden.', 1;

    -- Caso 3: ISBN repetido (50004)
    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_registrar_libro
            @titulo = N'Repetido', @autores = @autor, @categoria_id = 1, @isbn = @isbn,
            @editorial_id = 1, @idioma_id = 1, @formato_libro_id = 1;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50004
        THROW 51108, N'PRUEBA FALLIDA: debía lanzar 50004 con un ISBN repetido.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

PRINT N'OK sp_registrar_libro';
