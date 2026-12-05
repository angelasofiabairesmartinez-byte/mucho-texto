/* ============================================================
   Prueba: dbo.sp_crear_usuario_empleado, dbo.sp_cambiar_rol_usuario y
           dbo.sp_cambiar_estado_usuario
   Caso 1: se crea un empleado con su usuario (rol Cajero), se le cambia
           el rol a Vendedor y se desactiva; los dos cambios quedan en la
           bitácora (transacción que se revierte).
   Caso 2: un empleado no puede recibir el rol Cliente (50003).
   Caso 3: el último Administrador activo no se desactiva (50004).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (empleado_id INT, codigo_empleado NVARCHAR(20), persona_id INT, usuario_id INT);
DECLARE @usuario_id INT, @admin INT;

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_crear_usuario_empleado
        @nombre = N'Prueba', @apellido = N'Empleada', @correo = N'prueba.empleada@example.com',
        @telefono = N'2772-1111', @tipo_telefono = N'L', @cargo_id = 5, @sucursal_id = 4,
        @rol_id = 4, @nombre_usuario = N'prueba.empleada', @contrasena_hash = N'hash';
    SELECT @usuario_id = usuario_id FROM @r;

    IF NOT EXISTS (SELECT 1 FROM dbo.vw_usuarios v
                   WHERE v.usuario_id = @usuario_id AND v.tipo = N'EMPLEADO' AND v.rol = N'Cajero'
                     AND v.codigo_empleado LIKE N'EMP-%' AND v.estado = 1)
        THROW 51131, N'PRUEBA FALLIDA: el empleado no quedó registrado con su usuario.', 1;

    EXEC dbo.sp_cambiar_rol_usuario @usuario_id = @usuario_id, @rol_id = 5;
    EXEC dbo.sp_cambiar_estado_usuario @usuario_id = @usuario_id, @estado = 0;

    IF NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.id = @usuario_id AND u.rol_id = 5 AND u.estado = 0)
        THROW 51132, N'PRUEBA FALLIDA: el rol o el estado no cambiaron.', 1;
    IF (SELECT COUNT(*) FROM dbo.vw_bitacora b WHERE b.tabla_afectada = N'usuario' AND b.registro_id = CAST(@usuario_id AS NVARCHAR(100))) <> 2
        THROW 51133, N'PRUEBA FALLIDA: los cambios no quedaron en la bitácora.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_cambiar_rol_usuario @usuario_id = @usuario_id, @rol_id = 16;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50003
        THROW 51134, N'PRUEBA FALLIDA: debía lanzar 50003 al dar el rol Cliente a un empleado.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 3: se dejan inactivos los demás administradores y se intenta desactivar al último
BEGIN TRANSACTION;
    SELECT TOP (1) @admin = u.id FROM dbo.usuario u WHERE u.rol_id = 1 AND u.estado = 1 ORDER BY u.id;
    UPDATE dbo.usuario SET estado = 0 WHERE rol_id = 1 AND id <> @admin;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_cambiar_estado_usuario @usuario_id = @admin, @estado = 0;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50004
        THROW 51135, N'PRUEBA FALLIDA: debía lanzar 50004 con el último Administrador.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

PRINT N'OK usuarios';
