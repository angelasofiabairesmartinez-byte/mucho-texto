/* ============================================================
   Procedimiento: dbo.sp_cambiar_rol_usuario
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Cambia el rol de un usuario empleado (RF-21.3). El rol
                Cliente es solo para clientes, y siempre debe quedar al
                menos un Administrador activo. Queda en la bitácora.
   Parámetros: @usuario_id, @rol_id, @usuario_admin_id (quien hace el
               cambio; no puede cambiarse su propio rol)
   Devuelve: usuario_id, rol_id, rol
   Errores: 50001 El usuario no existe, 50002 El rol no existe,
            50003 Un cliente no puede tener un rol de empleado ni un
            empleado el rol Cliente, 50004 No puede cambiar su propio rol,
            50005 Debe quedar al menos un Administrador activo
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cambiar_rol_usuario
    @usuario_id INT,
    @rol_id INT,
    @usuario_admin_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_admin_id INT = 1, @rol_cliente_id INT = 16;
    DECLARE @rol_actual INT, @es_empleado BIT, @rol_anterior NVARCHAR(50), @rol_nuevo NVARCHAR(50);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @rol_actual = u.rol_id,
           @es_empleado = CASE WHEN EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.persona_id = u.persona_id) THEN 1 ELSE 0 END
    FROM dbo.usuario u
    WHERE u.id = @usuario_id;

    IF @rol_actual IS NULL
        THROW 50001, N'El usuario no existe.', 1;

    SELECT @rol_nuevo = r.nombre FROM dbo.rol r WHERE r.id = @rol_id;
    IF @rol_nuevo IS NULL
        THROW 50002, N'El rol no existe.', 1;

    IF (@es_empleado = 1 AND @rol_id = @rol_cliente_id) OR (@es_empleado = 0 AND @rol_id <> @rol_cliente_id)
        THROW 50003, N'Un cliente no puede tener un rol de empleado ni un empleado el rol Cliente.', 1;

    IF @usuario_admin_id = @usuario_id AND @rol_id <> @rol_actual
        THROW 50004, N'No puede cambiar su propio rol.', 1;

    IF @rol_actual = @rol_admin_id AND @rol_id <> @rol_admin_id
       AND NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.rol_id = @rol_admin_id AND u.estado = 1 AND u.id <> @usuario_id)
        THROW 50005, N'Debe quedar al menos un Administrador activo.', 1;

    SELECT @rol_anterior = r.nombre FROM dbo.rol r WHERE r.id = @rol_actual;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.usuario SET rol_id = @rol_id WHERE id = @usuario_id;

            INSERT INTO dbo.auditoria (usuario_id, accion, tabla_afectada, registro_id, detalle)
            VALUES (@usuario_admin_id, N'UPDATE', N'usuario', CAST(@usuario_id AS NVARCHAR(100)),
                    CONCAT(N'Cambio de rol: ', @rol_anterior, N' → ', @rol_nuevo));
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @usuario_id AS usuario_id, @rol_id AS rol_id, @rol_nuevo AS rol;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
