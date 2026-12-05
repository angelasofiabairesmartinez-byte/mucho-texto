/* ============================================================
   Procedimiento: dbo.sp_registrar_proveedor
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Registra un proveedor (RF-19.1).
   Parámetros: @nombre, @telefono, @correo, @direccion (opcionales los tres)
   Devuelve: proveedor_id
   Errores: 50001 El nombre es obligatorio, 50002 Ya existe un proveedor
            con ese nombre
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_proveedor
    @nombre NVARCHAR(100),
    @telefono NVARCHAR(25) = NULL,
    @correo NVARCHAR(120) = NULL,
    @direccion NVARCHAR(180) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @proveedor_id INT;
    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF NULLIF(@nombre, N'') IS NULL
        THROW 50001, N'El nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.nombre = @nombre)
        THROW 50002, N'Ya existe un proveedor con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.proveedor (nombre, telefono, correo, direccion)
            VALUES (@nombre, NULLIF(LTRIM(RTRIM(@telefono)), N''), NULLIF(LTRIM(RTRIM(@correo)), N''), NULLIF(LTRIM(RTRIM(@direccion)), N''));
            SET @proveedor_id = SCOPE_IDENTITY();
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
