/* ============================================================
   Procedimiento: dbo.sp_solicitar_prestamo
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Solicitud de préstamo en línea (RF-03.3). Aparta un
                ejemplar disponible del libro (pasa a Reservado) en la
                sucursal que elige el cliente y crea una reserva tipo S
                (Solicitud de préstamo) PENDIENTE que el cliente retira
                ahí en un máximo de 3 días. Si no elige sucursal, se usa
                la que tenga más ejemplares disponibles. El préstamo se
                registra en el mostrador al retirarlo.
   Parámetros: @cliente_id, @libro_id, @sucursal_id (opcional)
   Devuelve: reserva_id, sucursal_id, sucursal, fecha_limite_retiro,
             prestamos_activos, limite_prestamos, plazo_dias
   Errores: 50001 El cliente no existe, 50002 El libro no existe,
            50003 El cliente no puede prestar (credencial, multas o
            límite de préstamos), 50004 El cliente ya tiene una
            solicitud o reserva pendiente de este libro, 50005 No hay
            ejemplares disponibles de este libro, 50006 No hay
            ejemplares disponibles en la sucursal elegida
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_solicitar_prestamo
    @cliente_id INT,
    @libro_id INT,
    @sucursal_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_disponible INT = 1;  -- Disponible
    DECLARE @estado_reservado INT = 3;   -- Reservado
    DECLARE @dias_para_retiro INT = 3;
    DECLARE @plazo_dias INT = 15;
    DECLARE @limite INT;
    DECLARE @activos INT;
    DECLARE @solicitudes INT;
    DECLARE @ejemplar_id INT;
    DECLARE @sucursal_retiro INT;
    DECLARE @reserva_id INT;
    DECLARE @limite_retiro DATETIME2(0) = DATEADD(DAY, @dias_para_retiro, CAST(GETDATE() AS DATETIME2(0)));

    -- 1. Validaciones (antes de escribir nada)
    SELECT @limite = tc.limite_prestamos
    FROM dbo.cliente c
    INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = @cliente_id;

    IF @limite IS NULL
        THROW 50001, N'El cliente no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50002, N'El libro no existe.', 1;

    -- Las solicitudes pendientes también ocupan un lugar del límite
    SET @activos = dbo.fn_prestamos_activos_cliente(@cliente_id);
    SELECT @solicitudes = COUNT(*)
    FROM dbo.reserva r
    WHERE r.cliente_id = @cliente_id AND r.tipo = N'S' AND r.estado = N'PENDIENTE';

    IF dbo.fn_puede_prestar(@cliente_id) = 0 OR @activos + @solicitudes >= @limite
        THROW 50003, N'No puedes solicitar préstamos: revisa tu credencial, tus multas o tu límite de préstamos.', 1;

    IF EXISTS (SELECT 1 FROM dbo.reserva r
               WHERE r.cliente_id = @cliente_id AND r.libro_id = @libro_id AND r.estado = N'PENDIENTE')
        THROW 50004, N'Ya tienes una solicitud o reserva pendiente de este libro.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            -- Ejemplar disponible en la sucursal elegida o, si no eligió,
            -- en la sucursal con más ejemplares disponibles del libro
            SELECT TOP (1) @ejemplar_id = e.id, @sucursal_retiro = es.sucursal_id
            FROM dbo.ejemplar e WITH (UPDLOCK, ROWLOCK)
              INNER JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
              INNER JOIN dbo.estante es ON es.id = cu.estante_id
            WHERE e.libro_id = @libro_id
              AND e.estado_ejemplar_id = @estado_disponible
              AND (@sucursal_id IS NULL OR es.sucursal_id = @sucursal_id)
            ORDER BY (SELECT COUNT(*)
                      FROM dbo.ejemplar e2
                        INNER JOIN dbo.cubiculo c2 ON c2.id = e2.cubiculo_id
                        INNER JOIN dbo.estante s2 ON s2.id = c2.estante_id
                      WHERE e2.libro_id = @libro_id
                        AND e2.estado_ejemplar_id = @estado_disponible
                        AND s2.sucursal_id = es.sucursal_id) DESC, e.id;

            IF @ejemplar_id IS NULL AND @sucursal_id IS NOT NULL
                THROW 50006, N'No hay ejemplares disponibles en la sucursal elegida.', 1;

            IF @ejemplar_id IS NULL
                THROW 50005, N'No hay ejemplares disponibles de este libro.', 1;

            UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_reservado WHERE id = @ejemplar_id;

            INSERT INTO dbo.reserva (cliente_id, libro_id, fecha_vencimiento, estado, tipo, sucursal_id, ejemplar_id)
            VALUES (@cliente_id, @libro_id, @limite_retiro, N'PENDIENTE', N'S', @sucursal_retiro, @ejemplar_id);
            SET @reserva_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @reserva_id AS reserva_id,
               @sucursal_retiro AS sucursal_id,
               s.nombre AS sucursal,
               @limite_retiro AS fecha_limite_retiro,
               @activos AS prestamos_activos,
               @limite AS limite_prestamos,
               @plazo_dias AS plazo_dias
        FROM dbo.sucursal s
        WHERE s.id = @sucursal_retiro;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
