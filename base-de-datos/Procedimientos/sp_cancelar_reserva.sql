/* ============================================================
   Procedimiento: dbo.sp_cancelar_reserva
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Cancela una reserva PENDIENTE. Si tenía un ejemplar
                apartado (estado Reservado), el ejemplar pasa a la
                siguiente reserva en espera del mismo libro; si no hay
                otra, vuelve a Disponible.
   Parámetros: @reserva_id
   Devuelve: reserva_id, estado (CANCELADA)
   Errores: 50001 La reserva no existe, 50002 La reserva ya fue
            atendida, cancelada o venció y no se puede cancelar
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cancelar_reserva
    @reserva_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
    DECLARE @estado_reservado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Reservado');
    DECLARE @estado NVARCHAR(30);
    DECLARE @ejemplar_id INT;
    DECLARE @libro_id INT;
    DECLARE @siguiente_id INT;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado = r.estado, @ejemplar_id = r.ejemplar_id, @libro_id = r.libro_id
    FROM dbo.reserva r
    WHERE r.id = @reserva_id;

    IF @estado IS NULL
        THROW 50001, N'La reserva no existe.', 1;

    IF @estado <> N'PENDIENTE'
        THROW 50002, N'La reserva ya fue atendida, cancelada o venció y no se puede cancelar.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.reserva
            SET estado = N'CANCELADA',
                ejemplar_id = NULL
            WHERE id = @reserva_id;

            -- Si tenía un ejemplar apartado, se libera o pasa a la siguiente reserva
            IF @ejemplar_id IS NOT NULL
               AND EXISTS (SELECT 1 FROM dbo.ejemplar e
                           WHERE e.id = @ejemplar_id AND e.estado_ejemplar_id = @estado_reservado)
            BEGIN
                SELECT TOP 1 @siguiente_id = r.id
                FROM dbo.reserva r
                WHERE r.libro_id = @libro_id
                  AND r.estado = N'PENDIENTE'
                  AND r.tipo = N'R'
                  AND r.ejemplar_id IS NULL
                  AND r.id <> @reserva_id
                ORDER BY r.fecha_reserva, r.id;

                IF @siguiente_id IS NOT NULL
                BEGIN
                    UPDATE dbo.reserva SET ejemplar_id = @ejemplar_id WHERE id = @siguiente_id;
                END
                ELSE
                BEGIN
                    UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_disponible WHERE id = @ejemplar_id;
                END
            END
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @reserva_id AS reserva_id,
               N'CANCELADA' AS estado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO