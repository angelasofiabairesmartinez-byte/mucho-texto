/* ============================================================
   Procedimiento: dbo.sp_guardar_sucursal
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea una sucursal o edita una existente (RF-22.5). Una
                sucursal nueva recibe un estante (EST-01) con un cubículo
                (C-01) para poder ubicar sus primeros ejemplares.
   Parámetros: @sucursal_id (NULL para crear), @nombre, @direccion, @telefono
   Devuelve: sucursal_id
   Errores: 50001 La sucursal no existe, 50002 El nombre y la dirección son
            obligatorios, 50003 Ya existe una sucursal con ese nombre
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_sucursal
    @sucursal_id INT = NULL,
    @nombre NVARCHAR(80),
    @direccion NVARCHAR(180),
    @telefono NVARCHAR(25) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estante_id INT;
    SET @nombre = LTRIM(RTRIM(@nombre));
    SET @direccion = LTRIM(RTRIM(@direccion));

    -- 1. Validaciones (antes de escribir nada)
    IF @sucursal_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50001, N'La sucursal no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL OR NULLIF(@direccion, N'') IS NULL
        THROW 50002, N'El nombre y la dirección son obligatorios.', 1;

    IF EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.nombre = @nombre AND s.id <> ISNULL(@sucursal_id, 0))
        THROW 50003, N'Ya existe una sucursal con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @sucursal_id IS NULL
            BEGIN
                INSERT INTO dbo.sucursal (nombre, direccion, telefono)
                VALUES (@nombre, @direccion, NULLIF(LTRIM(RTRIM(@telefono)), N''));
                SET @sucursal_id = SCOPE_IDENTITY();

                INSERT INTO dbo.estante (codigo, sucursal_id) VALUES (N'EST-01', @sucursal_id);
                SET @estante_id = SCOPE_IDENTITY();
                INSERT INTO dbo.cubiculo (codigo, estante_id) VALUES (N'C-01', @estante_id);
            END
            ELSE
                UPDATE dbo.sucursal
                SET nombre = @nombre, direccion = @direccion, telefono = NULLIF(LTRIM(RTRIM(@telefono)), N'')
                WHERE id = @sucursal_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @sucursal_id AS sucursal_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
