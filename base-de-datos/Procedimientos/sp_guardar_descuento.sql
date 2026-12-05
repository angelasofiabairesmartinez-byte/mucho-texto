/* ============================================================
   Procedimiento: dbo.sp_guardar_descuento
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea un descuento o edita uno existente (RF-22.2). Puede
                ser para un tipo de cliente, para una categoría o general.
                Para quitarlo de la venta se deja inactivo (estado 0): no
                se borra porque las facturas lo usan.
   Parámetros: @descuento_id (NULL para crear), @nombre, @descripcion,
               @tipo_descuento (PORCENTAJE o MONTO_FIJO), @valor,
               @fecha_inicio, @fecha_fin (opcional), @estado (1 o 0),
               @tipo_cliente_id (opcional), @categoria_id (opcional)
   Devuelve: descuento_id
   Errores: 50001 El descuento no existe, 50002 El nombre es obligatorio,
            50003 El tipo de descuento no es válido, 50004 El valor no es
            válido (un porcentaje va de 0 a 100), 50005 La fecha final es
            anterior a la inicial, 50006 El tipo de cliente o la categoría
            no existen
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_descuento
    @descuento_id INT = NULL,
    @nombre NVARCHAR(80),
    @descripcion NVARCHAR(250) = NULL,
    @tipo_descuento NVARCHAR(20),
    @valor DECIMAL(10,2),
    @fecha_inicio DATE,
    @fecha_fin DATE = NULL,
    @estado SMALLINT = 1,
    @tipo_cliente_id INT = NULL,
    @categoria_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @descuento_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.descuento d WHERE d.id = @descuento_id)
        THROW 50001, N'El descuento no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50002, N'El nombre es obligatorio.', 1;

    IF @tipo_descuento IS NULL OR @tipo_descuento NOT IN (N'PORCENTAJE', N'MONTO_FIJO')
        THROW 50003, N'El tipo de descuento no es válido; use PORCENTAJE o MONTO_FIJO.', 1;

    IF @valor IS NULL OR @valor < 0 OR (@tipo_descuento = N'PORCENTAJE' AND @valor > 100)
        THROW 50004, N'El valor no es válido (un porcentaje va de 0 a 100).', 1;

    IF @fecha_fin < @fecha_inicio
        THROW 50005, N'La fecha final es anterior a la inicial.', 1;

    IF (@tipo_cliente_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id))
       OR (@categoria_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.categoria c WHERE c.id = @categoria_id))
        THROW 50006, N'El tipo de cliente o la categoría no existen.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @descuento_id IS NULL
            BEGIN
                INSERT INTO dbo.descuento (nombre, descripcion, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, tipo_cliente_id, categoria_id)
                VALUES (@nombre, @descripcion, @tipo_descuento, @valor, @fecha_inicio, @fecha_fin, ISNULL(@estado, 1), @tipo_cliente_id, @categoria_id);
                SET @descuento_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.descuento
                SET nombre = @nombre, descripcion = @descripcion, tipo_descuento = @tipo_descuento, valor = @valor,
                    fecha_inicio = @fecha_inicio, fecha_fin = @fecha_fin, estado = ISNULL(@estado, 1),
                    tipo_cliente_id = @tipo_cliente_id, categoria_id = @categoria_id
                WHERE id = @descuento_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @descuento_id AS descuento_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
