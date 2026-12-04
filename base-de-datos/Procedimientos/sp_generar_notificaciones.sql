/* ============================================================
   Procedimiento: dbo.sp_generar_notificaciones
   Autor: Ángela Baires          Fecha: 2026-12-03
   Descripción: Crea los avisos automáticos de los clientes (RF-07.5):
                V  préstamo que vence hoy o mañana,
                R  reserva pendiente de un libro que ya tiene ejemplar
                   disponible,
                M  multa pendiente que todavía no se avisó,
                D  libro de la lista de deseos con un descuento vigente
                   (solo si el cliente pidió que le avisaran).
                No repite un aviso que ya se envió. Se puede llamar
                para un cliente o para todos.
   Parámetros: @cliente_id (opcional; NULL = todos los clientes)
   Devuelve: notificaciones_creadas
   Errores: 50001 El cliente no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_generar_notificaciones
    @cliente_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @creadas INT = 0;

    IF @cliente_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id)
        THROW 50001, N'El cliente no existe.', 1;

    BEGIN TRANSACTION;

    -- Uno a la vez: si dos llamadas coinciden, no se duplican los avisos
    EXEC sp_getapplock @Resource = N'sp_generar_notificaciones', @LockMode = N'Exclusive', @LockOwner = N'Transaction';

    -- V: préstamos abiertos (1 Activo, 4 Renovado) que vencen hoy o mañana
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT p.cliente_id, N'V',
           CASE WHEN p.fecha_vencimiento = @hoy THEN N'Tu préstamo vence hoy' ELSE N'Tu préstamo vence mañana' END,
           CONCAT(N'Recuerda devolver los libros del préstamo #', p.id, N' antes del ',
                  CONVERT(NVARCHAR(10), p.fecha_vencimiento, 23), N' o renovarlo desde la app.'),
           p.id
    FROM dbo.prestamo p
    WHERE p.estado_prestamo_id IN (1, 4)
      AND p.fecha_vencimiento BETWEEN @hoy AND DATEADD(DAY, 1, @hoy)
      AND (@cliente_id IS NULL OR p.cliente_id = @cliente_id)
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = p.cliente_id
                        AND n.tipo = N'V'
                        AND n.referencia_id = p.id
                        AND n.fecha_envio >= DATEADD(DAY, -2, CAST(p.fecha_vencimiento AS DATETIME2(0))));
    SET @creadas += @@ROWCOUNT;

    -- R: reservas pendientes de libros que ya tienen un ejemplar disponible
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT r.cliente_id, N'R', N'Tu reserva está disponible',
           CONCAT(N'El libro "', l.titulo, N'" ya está disponible. Tienes 3 días para retirarlo.'),
           r.id
    FROM dbo.reserva r
    INNER JOIN dbo.libro l ON l.id = r.libro_id
    WHERE r.estado = N'PENDIENTE'
      AND r.tipo = N'R'
      AND (@cliente_id IS NULL OR r.cliente_id = @cliente_id)
      AND dbo.fn_ejemplares_disponibles(r.libro_id) > 0
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = r.cliente_id
                        AND n.tipo = N'R'
                        AND n.referencia_id = r.id);
    SET @creadas += @@ROWCOUNT;

    -- M: multas pendientes que todavía no se avisaron
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT p.cliente_id, N'M', N'Tienes una multa pendiente',
           CONCAT(N'Se generó una multa de L ', FORMAT(m.monto, N'N2', N'en-US'),
                  N' en tu cuenta. Puedes pagarla en caja o desde la app.'),
           m.id
    FROM dbo.multa m
    INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
    INNER JOIN dbo.prestamo p        ON p.id = d.prestamo_id
    WHERE m.estado = N'PENDIENTE'
      AND (@cliente_id IS NULL OR p.cliente_id = @cliente_id)
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = p.cliente_id
                        AND n.tipo = N'M'
                        AND n.referencia_id = m.id);
    SET @creadas += @@ROWCOUNT;

    -- D: el mejor descuento vigente de cada libro de la lista de deseos.
    --    Se avisa una vez por descuento (desde que empezó).
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT ld.cliente_id, N'D', N'Un libro de tu lista bajó de precio',
           CONCAT(N'"', l.titulo, N'" bajó de L ', FORMAT(l.precio_venta, N'N2', N'en-US'),
                  N' a L ', FORMAT(mejor.precio, N'N2', N'en-US'), N' con "', mejor.nombre, N'".'),
           l.id
    FROM dbo.listadeseo ld
    INNER JOIN dbo.cliente c ON c.id = ld.cliente_id
    INNER JOIN dbo.libro l   ON l.id = ld.libro_id
    CROSS APPLY (SELECT TOP (1) ds.nombre, ds.fecha_inicio,
                        dbo.fn_precio_con_descuento(l.id, ds.id) AS precio
                 FROM dbo.descuento ds
                 WHERE ds.estado = 1
                   AND ds.fecha_inicio <= @hoy
                   AND (ds.fecha_fin IS NULL OR ds.fecha_fin >= @hoy)
                   AND (ds.tipo_cliente_id IS NULL OR ds.tipo_cliente_id = c.tipo_cliente_id)
                 ORDER BY dbo.fn_precio_con_descuento(l.id, ds.id)) mejor
    WHERE ld.notificar_descuento = 1
      AND l.precio_venta IS NOT NULL
      AND mejor.precio < l.precio_venta
      AND (@cliente_id IS NULL OR ld.cliente_id = @cliente_id)
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = ld.cliente_id
                        AND n.tipo = N'D'
                        AND n.referencia_id = l.id
                        AND n.fecha_envio >= CAST(mejor.fecha_inicio AS DATETIME2(0)));
    SET @creadas += @@ROWCOUNT;

    COMMIT TRANSACTION;

    SELECT @creadas AS notificaciones_creadas;
END
GO
