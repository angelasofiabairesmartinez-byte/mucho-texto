/* ============================================================
   Procedimiento: dbo.sp_editar_libro
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Edita un libro en una transacción (RF-17.2): su edición,
                sus datos, su categoría y sus autores (reemplaza los
                anteriores). Si un autor no existe, se crea (persona + autor).
   Parámetros: @libro_id, @titulo, @descripcion, @autores (ej. N'Ana López, Juan Pérez'),
               @categoria_id, @isbn, @numero_edicion, @anio_publicacion,
               @editorial_id, @idioma_id, @formato_libro_id, @precio_venta,
               @permite_digital (0 o 1)
   Devuelve: libro_id, edicion_id
   Errores: 50001 El título es obligatorio, 50002 La categoría no existe,
            50003 La editorial, el idioma o el formato no existen,
            50004 El ISBN ya está registrado, 50005 El precio no puede ser
            negativo, 50006 Cada autor debe tener nombre y apellido,
            50007 El libro no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_editar_libro
    @libro_id INT,
    @titulo NVARCHAR(180),
    @descripcion NVARCHAR(MAX) = NULL,
    @autores NVARCHAR(300),
    @categoria_id INT,
    @isbn NVARCHAR(20) = NULL,
    @numero_edicion NVARCHAR(30) = NULL,
    @anio_publicacion NUMERIC(4,0) = NULL,
    @editorial_id INT,
    @idioma_id INT,
    @formato_libro_id INT,
    @precio_venta DECIMAL(10,2) = NULL,
    @permite_digital SMALLINT = 0
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @edicion_id INT;
    DECLARE @autores_t TABLE (orden INT, nombre_completo NVARCHAR(150), autor_id INT NULL);
    SET @isbn = NULLIF(LTRIM(RTRIM(@isbn)), N'');

    -- 1. Validaciones (antes de escribir nada)
    SELECT @edicion_id = l.edicion_id FROM dbo.libro l WHERE l.id = @libro_id;

    IF @edicion_id IS NULL
        THROW 50007, N'El libro no existe.', 1;

    IF NULLIF(LTRIM(RTRIM(@titulo)), N'') IS NULL
        THROW 50001, N'El título es obligatorio.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.categoria c WHERE c.id = @categoria_id)
        THROW 50002, N'La categoría no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.editorial e WHERE e.id = @editorial_id)
       OR NOT EXISTS (SELECT 1 FROM dbo.idioma i WHERE i.id = @idioma_id)
       OR NOT EXISTS (SELECT 1 FROM dbo.formatolibro f WHERE f.id = @formato_libro_id)
        THROW 50003, N'La editorial, el idioma o el formato no existen.', 1;

    IF @isbn IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.edicion ed WHERE ed.isbn = @isbn AND ed.id <> @edicion_id)
        THROW 50004, N'El ISBN ya está registrado.', 1;

    IF @precio_venta < 0
        THROW 50005, N'El precio no puede ser negativo.', 1;

    -- Autores en el orden escrito, sin repetir
    INSERT INTO @autores_t (orden, nombre_completo)
    SELECT MIN(s.ordinal), LTRIM(RTRIM(s.value))
    FROM STRING_SPLIT(@autores, N',', 1) s
    WHERE LTRIM(RTRIM(s.value)) <> N''
    GROUP BY LTRIM(RTRIM(s.value));

    IF NOT EXISTS (SELECT 1 FROM @autores_t)
       OR EXISTS (SELECT 1 FROM @autores_t t WHERE CHARINDEX(N' ', t.nombre_completo) = 0)
        THROW 50006, N'Cada autor debe tener nombre y apellido.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.edicion
            SET numero_edicion = @numero_edicion,
                anio_publicacion = @anio_publicacion,
                isbn = @isbn,
                editorial_id = @editorial_id,
                idioma_id = @idioma_id,
                formato_libro_id = @formato_libro_id
            WHERE id = @edicion_id;

            UPDATE dbo.libro
            SET titulo = LTRIM(RTRIM(@titulo)),
                descripcion = @descripcion,
                precio_venta = @precio_venta,
                permite_digital = ISNULL(@permite_digital, 0)
            WHERE id = @libro_id;

            DELETE FROM dbo.librocategoria WHERE libro_id = @libro_id;
            INSERT INTO dbo.librocategoria (libro_id, categoria_id) VALUES (@libro_id, @categoria_id);

            DELETE FROM dbo.libroautor WHERE libro_id = @libro_id;

            -- Autores que ya existen (por nombre completo)
            UPDATE t
            SET autor_id = x.autor_id
            FROM @autores_t t
              CROSS APPLY (SELECT TOP (1) a.id AS autor_id
                           FROM dbo.autor a
                             INNER JOIN dbo.persona p ON p.id = a.persona_id
                           WHERE CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) = t.nombre_completo
                           ORDER BY a.id) x;

            -- Autores nuevos: la primera palabra es el nombre y el resto el apellido
            DECLARE @orden INT, @nombre NVARCHAR(150), @persona_id INT;
            WHILE EXISTS (SELECT 1 FROM @autores_t WHERE autor_id IS NULL)
            BEGIN
                SELECT TOP (1) @orden = t.orden, @nombre = t.nombre_completo FROM @autores_t t WHERE t.autor_id IS NULL ORDER BY t.orden;
                INSERT INTO dbo.persona (nombre, apellido)
                VALUES (LEFT(@nombre, CHARINDEX(N' ', @nombre) - 1), LEFT(LTRIM(SUBSTRING(@nombre, CHARINDEX(N' ', @nombre) + 1, 150)), 60));
                SET @persona_id = SCOPE_IDENTITY();
                INSERT INTO dbo.autor (fecha_registro, persona_id) VALUES (CAST(GETDATE() AS DATE), @persona_id);
                UPDATE @autores_t SET autor_id = SCOPE_IDENTITY() WHERE orden = @orden;
            END

            INSERT INTO dbo.libroautor (libro_id, autor_id, orden_autoria)
            SELECT @libro_id, t.autor_id, ROW_NUMBER() OVER (ORDER BY t.orden)
            FROM (SELECT autor_id, MIN(orden) AS orden FROM @autores_t GROUP BY autor_id) t;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @libro_id AS libro_id, @edicion_id AS edicion_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
