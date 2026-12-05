/* ============================================================
   Procedimiento: dbo.sp_guardar_tipo_cliente
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea un tipo de cliente o edita uno existente (RF-22.1),
                con su límite de préstamos y de renovaciones.
   Parámetros: @tipo_cliente_id (NULL para crear), @nombre, @descripcion,
               @limite_prestamos (0 a 20), @limite_renovaciones (0 a 5)
   Devuelve: tipo_cliente_id
   Errores: 50001 El tipo de cliente no existe, 50002 El nombre es
            obligatorio, 50003 Ya existe un tipo de cliente con ese
            nombre, 50004 Los límites están fuera de rango
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_tipo_cliente
    @tipo_cliente_id INT = NULL,
    @nombre NVARCHAR(40),
    @descripcion NVARCHAR(150) = NULL,
    @limite_prestamos SMALLINT,
    @limite_renovaciones SMALLINT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @tipo_cliente_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id)
        THROW 50001, N'El tipo de cliente no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50002, N'El nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.nombre = @nombre AND tc.id <> ISNULL(@tipo_cliente_id, 0))
        THROW 50003, N'Ya existe un tipo de cliente con ese nombre.', 1;

    IF @limite_prestamos NOT BETWEEN 0 AND 20 OR @limite_renovaciones NOT BETWEEN 0 AND 5
        THROW 50004, N'Los límites están fuera de rango (préstamos de 0 a 20, renovaciones de 0 a 5).', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @tipo_cliente_id IS NULL
            BEGIN
                INSERT INTO dbo.tipocliente (nombre, descripcion, limite_prestamos, limite_renovaciones)
                VALUES (@nombre, @descripcion, @limite_prestamos, @limite_renovaciones);
                SET @tipo_cliente_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.tipocliente
                SET nombre = @nombre, descripcion = @descripcion,
                    limite_prestamos = @limite_prestamos, limite_renovaciones = @limite_renovaciones
                WHERE id = @tipo_cliente_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @tipo_cliente_id AS tipo_cliente_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
