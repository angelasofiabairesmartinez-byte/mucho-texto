/* ============================================================
   Prueba: dbo.sp_eliminar_cliente
   Caso 1: un cliente sin préstamos abiertos, multas ni reservas
           pendientes se da de baja: su usuario queda inactivo, sus
           credenciales suspendidas y la baja en historialcliente
           (dentro de una transacción que se revierte).
   Caso 2: un cliente con un préstamo abierto lanza 50002.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (cliente_id INT, usuario_desactivado INT, credenciales_suspendidas INT);
DECLARE @num INT;
DECLARE @libre INT, @con_prestamo INT;

SELECT TOP (1) @libre = c.id
FROM dbo.cliente c
WHERE NOT EXISTS (SELECT 1 FROM dbo.prestamo p
                  WHERE p.cliente_id = c.id AND p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14))
  AND NOT EXISTS (SELECT 1 FROM dbo.multa m
                    INNER JOIN dbo.detalleprestamo dp ON dp.id = m.detalle_prestamo_id
                    INNER JOIN dbo.prestamo p ON p.id = dp.prestamo_id
                  WHERE p.cliente_id = c.id AND m.estado = N'PENDIENTE')
  AND NOT EXISTS (SELECT 1 FROM dbo.reserva r WHERE r.cliente_id = c.id AND r.estado = N'PENDIENTE')
  AND EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.persona_id = c.persona_id AND u.estado = 1)
ORDER BY c.id;

SELECT TOP (1) @con_prestamo = p.cliente_id
FROM dbo.prestamo p
WHERE p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14)
ORDER BY p.id;

IF @libre IS NULL OR @con_prestamo IS NULL
    THROW 51102, N'PRUEBA FALLIDA: no hay datos para probar la baja.', 1;

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_eliminar_cliente @cliente_id = @libre, @motivo = N'Prueba';

    IF EXISTS (SELECT 1 FROM dbo.usuario u
                 INNER JOIN dbo.cliente c ON c.persona_id = u.persona_id
               WHERE c.id = @libre AND u.estado = 1)
       OR EXISTS (SELECT 1 FROM dbo.credencial cr WHERE cr.cliente_id = @libre AND cr.estado = N'ACTIVA')
        THROW 51103, N'PRUEBA FALLIDA: el usuario o la credencial siguen activos.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.historialcliente h WHERE h.cliente_id = @libre AND h.tipo_cambio = N'Baja del cliente')
        THROW 51104, N'PRUEBA FALLIDA: la baja no quedó en el historial.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 2: préstamo abierto (50002)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_eliminar_cliente @cliente_id = @con_prestamo;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50002
    THROW 51105, N'PRUEBA FALLIDA: debía lanzar 50002 con un préstamo abierto.', 1;

PRINT N'OK sp_eliminar_cliente';
