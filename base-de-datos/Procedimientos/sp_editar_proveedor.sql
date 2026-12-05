/* ============================================================
   Procedimiento: dbo.sp_editar_proveedor
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Edita los datos de un proveedor (RF-19.1).
   Parámetros: @proveedor_id, @nombre, @telefono, @correo, @direccion
   Devuelve: proveedor_id
   Errores: 50001 El nombre es obligatorio, 50002 Ya existe un proveedor
            con ese nombre, 50003 El proveedor no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_editar_proveedor
    @proveedor_id INT,
    @nombre NVARCHAR(100),
    @telefono NVARCHAR(25) = NULL,
    @correo NVARCHAR(120) = NULL,
    @direccion NVARCHAR(180) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.id = @proveedor_id)
        THROW 50003, N'El proveedor no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50001, N'El nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.nombre = @nombre AND p.id <> @proveedor_id)
        THROW 50002, N'Ya existe un proveedor con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.proveedor
            SET nombre = @nombre,
                telefono = NULLIF(LTRIM(RTRIM(@telefono)), N''),
                correo = NULLIF(LTRIM(RTRIM(@correo)), N''),
                direccion = NULLIF(LTRIM(RTRIM(@direccion)), N'')
            WHERE id = @proveedor_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @proveedor_id AS proveedor_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
