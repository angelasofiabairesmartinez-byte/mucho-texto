/* ============================================================
   Procedimiento: dbo.sp_guardar_impuesto
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea un impuesto o edita uno existente (RF-22.3). Para
                dejar de usarlo se deja inactivo (estado 0): no se borra
                porque las facturas lo usan.
   Parámetros: @impuesto_id (NULL para crear), @nombre, @porcentaje
               (0 a 100), @fecha_inicio, @fecha_fin (opcional), @estado
   Devuelve: impuesto_id
   Errores: 50001 El impuesto no existe, 50002 El nombre es obligatorio,
            50003 El porcentaje debe estar entre 0 y 100, 50004 La fecha
            final es anterior a la inicial
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_impuesto
    @impuesto_id INT = NULL,
    @nombre NVARCHAR(80),
    @porcentaje DECIMAL(5,2),
    @fecha_inicio DATE,
    @fecha_fin DATE = NULL,
    @estado SMALLINT = 1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @impuesto_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.impuesto i WHERE i.id = @impuesto_id)
        THROW 50001, N'El impuesto no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50002, N'El nombre es obligatorio.', 1;

    IF @porcentaje IS NULL OR @porcentaje NOT BETWEEN 0 AND 100
        THROW 50003, N'El porcentaje debe estar entre 0 y 100.', 1;

    IF @fecha_fin < @fecha_inicio
        THROW 50004, N'La fecha final es anterior a la inicial.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @impuesto_id IS NULL
            BEGIN
                INSERT INTO dbo.impuesto (nombre, porcentaje, fecha_inicio, fecha_fin, estado)
                VALUES (@nombre, @porcentaje, @fecha_inicio, @fecha_fin, ISNULL(@estado, 1));
                SET @impuesto_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.impuesto
                SET nombre = @nombre, porcentaje = @porcentaje, fecha_inicio = @fecha_inicio,
                    fecha_fin = @fecha_fin, estado = ISNULL(@estado, 1)
                WHERE id = @impuesto_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @impuesto_id AS impuesto_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
