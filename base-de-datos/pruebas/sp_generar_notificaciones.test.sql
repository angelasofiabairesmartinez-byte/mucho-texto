/* ============================================================
   Prueba: dbo.sp_generar_notificaciones
   Caso 1: avisa un préstamo que vence mañana y un descuento de un libro
           de la lista de deseos; al correrlo otra vez no repite nada
           (dentro de una transacción que se revierte).
   Caso 2: error 50001.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (notificaciones_creadas INT);
DECLARE @num INT;
DECLARE @prestamo_id INT, @cliente_id INT, @libro_id INT, @descuento_id INT;

-- Caso 1: debe funcionar
BEGIN TRANSACTION;
    SELECT TOP (1) @prestamo_id = p.id, @cliente_id = p.cliente_id
    FROM dbo.prestamo p
    WHERE p.estado_prestamo_id IN (1, 4)
    ORDER BY p.id;

    UPDATE dbo.prestamo
    SET fecha_vencimiento = DATEADD(DAY, 1, CAST(GETDATE() AS DATE))
    WHERE id = @prestamo_id;

    SELECT TOP (1) @libro_id = l.id
    FROM dbo.libro l
    WHERE l.precio_venta > 100
      AND NOT EXISTS (SELECT 1 FROM dbo.listadeseo ld WHERE ld.cliente_id = @cliente_id AND ld.libro_id = l.id)
    ORDER BY l.id;

    INSERT INTO dbo.listadeseo (cliente_id, libro_id, notificar_descuento) VALUES (@cliente_id, @libro_id, 1);
    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, estado)
    VALUES (N'Prueba de avisos', N'PORCENTAJE', 30, CAST(GETDATE() AS DATE), 1);

    INSERT INTO @r EXEC dbo.sp_generar_notificaciones @cliente_id = @cliente_id;

    IF NOT EXISTS (SELECT 1 FROM dbo.notificacion n
                   WHERE n.cliente_id = @cliente_id AND n.tipo = N'V' AND n.referencia_id = @prestamo_id)
        THROW 50904, N'PRUEBA FALLIDA: no avisó el préstamo que vence mañana.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.notificacion n
                   WHERE n.cliente_id = @cliente_id AND n.tipo = N'D' AND n.referencia_id = @libro_id)
        THROW 50905, N'PRUEBA FALLIDA: no avisó el descuento del libro de la lista de deseos.', 1;
    IF (SELECT TOP (1) notificaciones_creadas FROM @r) < 2
        THROW 50906, N'PRUEBA FALLIDA: debía devolver al menos 2 avisos creados.', 1;

    -- Segunda vez: no debe repetir avisos
    DELETE FROM @r;
    INSERT INTO @r EXEC dbo.sp_generar_notificaciones @cliente_id = @cliente_id;
    IF (SELECT TOP (1) notificaciones_creadas FROM @r) <> 0
        THROW 50907, N'PRUEBA FALLIDA: repitió avisos que ya se habían enviado.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 2: cliente que no existe (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_generar_notificaciones @cliente_id = -1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 50908, N'PRUEBA FALLIDA: debía lanzar 50001 con un cliente inexistente.', 1;

PRINT N'OK sp_generar_notificaciones';
