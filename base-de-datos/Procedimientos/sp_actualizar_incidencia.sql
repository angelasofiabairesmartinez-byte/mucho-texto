/* ============================================================
   Procedimiento: dbo.sp_actualizar_incidencia
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Cambia el estado de una incidencia (RF-17.5): ABIERTA,
                EN PROCESO o RESUELTA. Al resolverla guarda la fecha de
                resolución. Una incidencia RESUELTA ya no cambia.
   Parámetros: @incidencia_id, @estado
   Devuelve: incidencia_id, estado, fecha_resolucion
   Errores: 50001 La incidencia no existe, 50002 El estado no es válido,
            50003 La incidencia ya está resuelta
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_actualizar_incidencia
    @incidencia_id INT,
    @estado NVARCHAR(30)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_actual NVARCHAR(30);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado_actual = i.estado FROM dbo.incidenciaejemplar i WHERE i.id = @incidencia_id;

    IF @estado_actual IS NULL
        THROW 50001, N'La incidencia no existe.', 1;

    IF @estado IS NULL OR @estado NOT IN (N'ABIERTA', N'EN PROCESO', N'RESUELTA')
        THROW 50002, N'El estado no es válido; use ABIERTA, EN PROCESO o RESUELTA.', 1;

    IF @estado_actual = N'RESUELTA'
        THROW 50003, N'La incidencia ya está resuelta.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.incidenciaejemplar
            SET estado = @estado,
                fecha_resolucion = CASE WHEN @estado = N'RESUELTA' THEN GETDATE() ELSE NULL END
            WHERE id = @incidencia_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT i.id AS incidencia_id, i.estado, i.fecha_resolucion
        FROM dbo.incidenciaejemplar i
        WHERE i.id = @incidencia_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
