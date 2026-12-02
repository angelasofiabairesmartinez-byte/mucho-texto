/* ============================================================
   Prueba: dbo.sp_registrar_auditoria
   Caso 1: con usuario, la acción se guarda en mayúsculas.
   Caso 2: sin usuario también se registra.
   Casos 3 a 7: errores 50001 a 50003.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (auditoria_id INT);
DECLARE @usuario_id INT = (SELECT TOP 1 u.id FROM dbo.usuario u ORDER BY u.id);
DECLARE @id1 INT, @id2 INT;

IF @usuario_id IS NULL
    THROW 51000, N'PRUEBA FALLIDA: no hay usuarios para probar.', 1;

BEGIN TRANSACTION;
    -- Caso 1: con usuario y acción en minúsculas
    INSERT INTO @r
    EXEC dbo.sp_registrar_auditoria
        @usuario_id = @usuario_id, @accion = N'insert', @tabla_afectada = N'prueba',
        @registro_id = N'1', @detalle = N'Prueba de auditoría';
    SELECT @id1 = auditoria_id FROM @r;

    IF @id1 IS NULL
        THROW 51001, N'PRUEBA FALLIDA: sp_registrar_auditoria no devolvió auditoria_id.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.auditoria a
                   WHERE a.id = @id1 AND a.usuario_id = @usuario_id AND a.accion = N'INSERT'
                     AND a.tabla_afectada = N'prueba' AND a.registro_id = N'1')
        THROW 51002, N'PRUEBA FALLIDA: la fila de auditoría no quedó con los valores esperados.', 1;

    -- Caso 2: sin usuario
    DELETE FROM @r;
    INSERT INTO @r
    EXEC dbo.sp_registrar_auditoria @accion = N'LOGOUT', @tabla_afectada = N'usuario';
    SELECT @id2 = auditoria_id FROM @r;

    IF NOT EXISTS (SELECT 1 FROM dbo.auditoria a
                   WHERE a.id = @id2 AND a.usuario_id IS NULL AND a.accion = N'LOGOUT')
        THROW 51003, N'PRUEBA FALLIDA: debía registrarse una auditoría sin usuario.', 1;
ROLLBACK TRANSACTION;

-- Caso 3: usuario inexistente (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_auditoria @usuario_id = -1, @accion = N'INSERT', @tabla_afectada = N'prueba';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51004, N'PRUEBA FALLIDA: un usuario inexistente debía dar el error 50001.', 1;

-- Caso 4: acción inválida (50002)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_auditoria @accion = N'BORRAR', @tabla_afectada = N'prueba';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50002
    THROW 51005, N'PRUEBA FALLIDA: una acción inválida debía dar el error 50002.', 1;

-- Caso 5: acción nula (50002)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_auditoria @accion = NULL, @tabla_afectada = N'prueba';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50002
    THROW 51006, N'PRUEBA FALLIDA: una acción nula debía dar el error 50002.', 1;

-- Caso 6: tabla vacía (50003)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_auditoria @accion = N'INSERT', @tabla_afectada = N'   ';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50003
    THROW 51007, N'PRUEBA FALLIDA: una tabla vacía debía dar el error 50003.', 1;

-- Caso 7: tabla nula (50003)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_auditoria @accion = N'INSERT', @tabla_afectada = NULL;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50003
    THROW 51008, N'PRUEBA FALLIDA: una tabla nula debía dar el error 50003.', 1;

PRINT N'OK sp_registrar_auditoria';