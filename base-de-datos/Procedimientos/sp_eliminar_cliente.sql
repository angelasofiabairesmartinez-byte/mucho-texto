/* ============================================================
   Procedimiento: dbo.sp_eliminar_cliente
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Da de baja a un cliente desde el mostrador (RF-16.4).
                No borra filas: el historial de préstamos, ventas y multas
                debe conservarse. Desactiva su usuario, suspende sus
                credenciales activas, cierra sus sesiones y deja la baja
                en historialcliente. No permite la baja si el cliente
                tiene préstamos abiertos, multas pendientes o reservas
                pendientes.
   Parámetros: @cliente_id, @empleado_id (quien da la baja; opcional),
               @motivo (opcional)
   Devuelve: cliente_id, usuario_desactivado (0 o 1),
             credenciales_suspendidas
   Errores: 50001 El cliente no existe, 50002 Tiene préstamos abiertos,
            50003 Tiene multas pendientes, 50004 Tiene reservas
            pendientes, 50005 El empleado no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_eliminar_cliente
    @cliente_id INT,
    @empleado_id INT = NULL,
    @motivo NVARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @persona_id INT;
    DECLARE @usuario_desactivado INT = 0;
    DECLARE @credenciales INT = 0;

    -- 1. Validaciones
    SELECT @persona_id = c.persona_id FROM dbo.cliente c WHERE c.id = @cliente_id;

    IF @persona_id IS NULL
        THROW 50001, N'El cliente no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.prestamo p
               WHERE p.cliente_id = @cliente_id AND p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14))
        THROW 50002, N'El cliente tiene préstamos abiertos; debe devolverlos antes de la baja.', 1;

    IF EXISTS (SELECT 1 FROM dbo.multa m
                 INNER JOIN dbo.detalleprestamo dp ON dp.id = m.detalle_prestamo_id
                 INNER JOIN dbo.prestamo p ON p.id = dp.prestamo_id
               WHERE p.cliente_id = @cliente_id AND m.estado = N'PENDIENTE')
        THROW 50003, N'El cliente tiene multas pendientes; debe pagarlas antes de la baja.', 1;

    IF EXISTS (SELECT 1 FROM dbo.reserva r WHERE r.cliente_id = @cliente_id AND r.estado = N'PENDIENTE')
        THROW 50004, N'El cliente tiene reservas pendientes; cancélelas antes de la baja.', 1;

    IF @empleado_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50005, N'El empleado no existe.', 1;

    -- 2. Baja dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.usuario SET estado = 0 WHERE persona_id = @persona_id AND estado = 1;
            SET @usuario_desactivado = @@ROWCOUNT;

            UPDATE dbo.credencial SET estado = N'SUSPENDIDA'
            WHERE cliente_id = @cliente_id AND estado = N'ACTIVA';
            SET @credenciales = @@ROWCOUNT;

            -- Cierra las sesiones abiertas para que no siga usando la app
            DELETE s
            FROM dbo.auth_session s
              INNER JOIN dbo.auth_user au ON au.id = s.userId
              INNER JOIN dbo.usuario u ON u.id = au.usuarioId
            WHERE u.persona_id = @persona_id;

            INSERT INTO dbo.historialcliente (cliente_id, empleado_id, tipo_cambio, descripcion)
            VALUES (@cliente_id, @empleado_id, N'Baja del cliente',
                    LEFT(CONCAT(N'Usuario desactivado y credenciales suspendidas. Motivo: ',
                                ISNULL(@motivo, N'no indicado')), 250));
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @cliente_id AS cliente_id,
               @usuario_desactivado AS usuario_desactivado,
               @credenciales AS credenciales_suspendidas;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
