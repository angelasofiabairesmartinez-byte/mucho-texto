/* ============================================================
   Procedimiento: dbo.sp_registrar_auditoria
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Registra una acción en la bitácora de auditoría. La
                acción se guarda en mayúsculas.
   Parámetros: @usuario_id (opcional), @accion (INSERT, UPDATE, DELETE,
               LOGIN o LOGOUT), @tabla_afectada, @registro_id (opcional),
               @detalle (opcional)
   Devuelve: auditoria_id
   Errores: 50001 El usuario no existe, 50002 La acción no es válida;
            use INSERT, UPDATE, DELETE, LOGIN o LOGOUT, 50003 La tabla
            afectada es obligatoria
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_auditoria
    @usuario_id INT = NULL,
    @accion NVARCHAR(50),
    @tabla_afectada NVARCHAR(100),
    @registro_id NVARCHAR(100) = NULL,
    @detalle NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @accion_norm NVARCHAR(50) = UPPER(LTRIM(RTRIM(@accion)));
    DECLARE @tabla NVARCHAR(100) = NULLIF(LTRIM(RTRIM(@tabla_afectada)), N'');
    DECLARE @auditoria_id INT;

    -- 1. Validaciones (antes de escribir nada)
    IF @usuario_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.id = @usuario_id)
        THROW 50001, N'El usuario no existe.', 1;

    IF @accion_norm IS NULL OR @accion_norm NOT IN (N'INSERT', N'UPDATE', N'DELETE', N'LOGIN', N'LOGOUT')
        THROW 50002, N'La acción no es válida; use INSERT, UPDATE, DELETE, LOGIN o LOGOUT.', 1;

    IF @tabla IS NULL
        THROW 50003, N'La tabla afectada es obligatoria.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.auditoria (usuario_id, accion, tabla_afectada, registro_id, detalle)
            VALUES (@usuario_id, @accion_norm, @tabla, @registro_id, @detalle);
            SET @auditoria_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @auditoria_id AS auditoria_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO