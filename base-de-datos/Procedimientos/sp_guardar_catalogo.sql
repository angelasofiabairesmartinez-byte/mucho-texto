/* ============================================================
   Procedimiento: dbo.sp_guardar_catalogo
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea o edita un registro de los catálogos simples
                (RF-22.4): categoría, editorial, idioma, formato de libro,
                forma de pago o cargo. Cada uno es una tabla con nombre
                único (categoría y cargo también tienen descripción).
   Parámetros: @catalogo (categoria, editorial, idioma, formatolibro,
               formapago o cargo), @id (NULL para crear), @nombre,
               @descripcion (solo categoría y cargo)
   Devuelve: catalogo, id
   Errores: 50001 El catálogo no es válido, 50002 El registro no existe,
            50003 El nombre es obligatorio, 50004 Ya existe un registro
            con ese nombre
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_catalogo
    @catalogo NVARCHAR(30),
    @id INT = NULL,
    @nombre NVARCHAR(100),
    @descripcion NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @existe BIT = 0, @repetido BIT = 0;
    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @catalogo IS NULL OR @catalogo NOT IN (N'categoria', N'editorial', N'idioma', N'formatolibro', N'formapago', N'cargo')
        THROW 50001, N'El catálogo no es válido.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50003, N'El nombre es obligatorio.', 1;

    -- Sin SQL dinámico: cada catálogo tiene su consulta
    IF @catalogo = N'categoria'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.categoria x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.categoria x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'editorial'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.editorial x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.editorial x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'idioma'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.idioma x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.idioma x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'formatolibro'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.formatolibro x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.formatolibro x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'formapago'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.formapago x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.formapago x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.cargo x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.cargo x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);

    IF @id IS NOT NULL AND @existe = 0
        THROW 50002, N'El registro no existe.', 1;

    IF @repetido = 1
        THROW 50004, N'Ya existe un registro con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @catalogo = N'categoria'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.categoria (nombre, descripcion) VALUES (LEFT(@nombre, 80), @descripcion); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.categoria SET nombre = LEFT(@nombre, 80), descripcion = @descripcion WHERE id = @id;
            END
            ELSE IF @catalogo = N'editorial'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.editorial (nombre) VALUES (@nombre); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.editorial SET nombre = @nombre WHERE id = @id;
            END
            ELSE IF @catalogo = N'idioma'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.idioma (nombre) VALUES (LEFT(@nombre, 50)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.idioma SET nombre = LEFT(@nombre, 50) WHERE id = @id;
            END
            ELSE IF @catalogo = N'formatolibro'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.formatolibro (nombre) VALUES (LEFT(@nombre, 40)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.formatolibro SET nombre = LEFT(@nombre, 40) WHERE id = @id;
            END
            ELSE IF @catalogo = N'formapago'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.formapago (nombre) VALUES (LEFT(@nombre, 40)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.formapago SET nombre = LEFT(@nombre, 40) WHERE id = @id;
            END
            ELSE
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.cargo (nombre, descripcion) VALUES (LEFT(@nombre, 50), LEFT(@descripcion, 150)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.cargo SET nombre = LEFT(@nombre, 50), descripcion = LEFT(@descripcion, 150) WHERE id = @id;
            END
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @catalogo AS catalogo, @id AS id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
