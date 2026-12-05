/* ============================================================
   Procedimiento: dbo.sp_cambiar_estado_usuario
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Activa o desactiva un usuario (RF-21.4). Al desactivarlo
                se cierran sus sesiones. No se puede desactivar a sí
                mismo ni al último Administrador activo. Queda en la
                bitácora.
   Parámetros: @usuario_id, @estado (1 activo, 0 inactivo),
               @usuario_admin_id (quien hace el cambio)
   Devuelve: usuario_id, estado, sesiones_cerradas
   Errores: 50001 El usuario no existe, 50002 El estado no es válido,
            50003 No puede desactivar su propio usuario, 50004 Debe quedar
            al menos un Administrador activo
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cambiar_estado_usuario
    @usuario_id INT,
    @estado SMALLINT,
    @usuario_admin_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_admin_id INT = 1;
    DECLARE @rol_id INT, @estado_actual SMALLINT, @sesiones INT = 0;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @rol_id = u.rol_id, @estado_actual = u.estado FROM dbo.usuario u WHERE u.id = @usuario_id;

    IF @rol_id IS NULL
        THROW 50001, N'El usuario no existe.', 1;

    IF @estado IS NULL OR @estado NOT IN (0, 1)
        THROW 50002, N'El estado no es válido; use 1 (activo) o 0 (inactivo).', 1;

    IF @estado = 0 AND @usuario_admin_id = @usuario_id
        THROW 50003, N'No puede desactivar su propio usuario.', 1;

    IF @estado = 0 AND @rol_id = @rol_admin_id
       AND NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.rol_id = @rol_admin_id AND u.estado = 1 AND u.id <> @usuario_id)
        THROW 50004, N'Debe quedar al menos un Administrador activo.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.usuario SET estado = @estado WHERE id = @usuario_id;

            IF @estado = 0
            BEGIN
                DELETE s
                FROM dbo.auth_session s
                  INNER JOIN dbo.auth_user au ON au.id = s.userId
                WHERE au.usuarioId = @usuario_id;
                SET @sesiones = @@ROWCOUNT;
            END

            IF @estado <> @estado_actual
                INSERT INTO dbo.auditoria (usuario_id, accion, tabla_afectada, registro_id, detalle)
                VALUES (@usuario_admin_id, N'UPDATE', N'usuario', CAST(@usuario_id AS NVARCHAR(100)),
                        CASE WHEN @estado = 1 THEN N'Usuario activado' ELSE N'Usuario desactivado' END);
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @usuario_id AS usuario_id, @estado AS estado, @sesiones AS sesiones_cerradas;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
