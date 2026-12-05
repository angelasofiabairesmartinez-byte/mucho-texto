/* ============================================================
   Procedimiento: dbo.sp_registrar_incidencia
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Reporta una incidencia de un ejemplar (RF-17.5): daño,
                humedad, pérdida, etiqueta u otro. Queda ABIERTA.
   Parámetros: @ejemplar_id, @empleado_id, @tipo_incidencia, @descripcion
   Devuelve: incidencia_id
   Errores: 50001 El ejemplar no existe, 50002 El empleado no existe,
            50003 Escriba el tipo y la descripción de la incidencia
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_incidencia
    @ejemplar_id INT,
    @empleado_id INT,
    @tipo_incidencia NVARCHAR(40),
    @descripcion NVARCHAR(250)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @incidencia_id INT;

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.id = @ejemplar_id)
        THROW 50001, N'El ejemplar no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50002, N'El empleado no existe.', 1;

    IF NULLIF(LTRIM(RTRIM(@tipo_incidencia)), N'') IS NULL OR NULLIF(LTRIM(RTRIM(@descripcion)), N'') IS NULL
        THROW 50003, N'Escriba el tipo y la descripción de la incidencia.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.incidenciaejemplar (ejemplar_id, empleado_id, tipo_incidencia, descripcion, estado)
            VALUES (@ejemplar_id, @empleado_id, LTRIM(RTRIM(@tipo_incidencia)), LTRIM(RTRIM(@descripcion)), N'ABIERTA');
            SET @incidencia_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @incidencia_id AS incidencia_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
