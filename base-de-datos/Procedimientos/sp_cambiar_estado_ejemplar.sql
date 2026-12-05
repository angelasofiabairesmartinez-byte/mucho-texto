/* ============================================================
   Procedimiento: dbo.sp_cambiar_estado_ejemplar
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Cambia el estado de un ejemplar (RF-17.4), por ejemplo a
                En reparación, Dañado o Descartado. Prestado y Reservado
                los pone el sistema con los préstamos y las reservas, así
                que no se eligen aquí. Si pasa de Disponible a Dañado (o al
                revés), mueve la unidad entre disponibles y dañadas en las
                existencias de su sucursal.
   Parámetros: @ejemplar_id, @estado_ejemplar_id
   Devuelve: ejemplar_id, estado_ejemplar_id, estado
   Errores: 50001 El ejemplar no existe, 50002 El estado no existe,
            50003 Prestado y Reservado no se eligen a mano, 50004 El
            ejemplar está prestado, 50005 El ejemplar está apartado para
            una reserva pendiente
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cambiar_estado_ejemplar
    @ejemplar_id INT,
    @estado_ejemplar_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @disponible INT = 1, @prestado INT = 2, @reservado INT = 3, @danado INT = 5;
    DECLARE @estado_actual INT, @libro_id INT, @sucursal_id INT;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado_actual = e.estado_ejemplar_id, @libro_id = e.libro_id, @sucursal_id = es.sucursal_id
    FROM dbo.ejemplar e
      LEFT JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
      LEFT JOIN dbo.estante es ON es.id = cu.estante_id
    WHERE e.id = @ejemplar_id;

    IF @estado_actual IS NULL
        THROW 50001, N'El ejemplar no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.estadoejemplar ee WHERE ee.id = @estado_ejemplar_id)
        THROW 50002, N'El estado no existe.', 1;

    IF @estado_ejemplar_id IN (@prestado, @reservado) AND @estado_ejemplar_id <> @estado_actual
        THROW 50003, N'Prestado y Reservado los pone el sistema con los préstamos y las reservas.', 1;

    IF @estado_actual = @prestado AND @estado_ejemplar_id <> @prestado
        THROW 50004, N'El ejemplar está prestado; registre su devolución primero.', 1;

    IF @estado_actual = @reservado AND @estado_ejemplar_id <> @reservado
       AND EXISTS (SELECT 1 FROM dbo.reserva r WHERE r.ejemplar_id = @ejemplar_id AND r.estado = N'PENDIENTE')
        THROW 50005, N'El ejemplar está apartado para una reserva pendiente.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_ejemplar_id WHERE id = @ejemplar_id;

            IF @sucursal_id IS NOT NULL
               AND ((@estado_actual = @disponible AND @estado_ejemplar_id = @danado)
                    OR (@estado_actual = @danado AND @estado_ejemplar_id = @disponible))
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = CASE WHEN @estado_ejemplar_id = @danado
                                               THEN IIF(cantidad_disponible > 0, cantidad_disponible - 1, 0)
                                               ELSE cantidad_disponible + 1 END,
                    cantidad_danada = CASE WHEN @estado_ejemplar_id = @danado
                                           THEN cantidad_danada + 1
                                           ELSE IIF(cantidad_danada > 0, cantidad_danada - 1, 0) END,
                    fecha_actualizacion = GETDATE()
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @ejemplar_id AS ejemplar_id, ee.id AS estado_ejemplar_id, ee.nombre AS estado
        FROM dbo.estadoejemplar ee
        WHERE ee.id = @estado_ejemplar_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
