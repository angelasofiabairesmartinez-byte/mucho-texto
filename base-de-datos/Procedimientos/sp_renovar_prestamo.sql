/* ============================================================
   Procedimiento: dbo.sp_renovar_prestamo
   Autor: Ángel Fabricio          Fecha: 2026-12-02
   Descripción: Renueva un préstamo abierto: suma 15 días a su fecha de
                vencimiento actual, lo pasa a Renovado, cuenta la
                renovación y deja el cambio en el historial. No se puede
                renovar si otro cliente tiene una reserva PENDIENTE de
                alguno de los libros del préstamo.
   Parámetros: @prestamo_id
   Devuelve: prestamo_id, fecha_vencimiento (la nueva),
             estado_prestamo_id (4 Renovado), numero_renovaciones
   Errores: 50001 El préstamo no existe, 50002 El préstamo ya fue
            devuelto y no se puede renovar, 50003 El préstamo alcanzó su
            límite de renovaciones, 50004 El préstamo está vencido y no
            se puede renovar, 50005 El cliente tiene multas pendientes,
            50006 Otro cliente tiene una reserva pendiente de este libro
            y no se puede renovar
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_renovar_prestamo
    @prestamo_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @dias_renovacion INT = 15;
    DECLARE @estado_renovado INT = 4;  -- Renovado
    DECLARE @estado_actual INT;
    DECLARE @cliente_id INT;
    DECLARE @fecha_vencimiento DATE;
    DECLARE @renovaciones INT;
    DECLARE @limite INT;
    DECLARE @nueva_fecha DATE;
    DECLARE @nombre_anterior NVARCHAR(30);
    DECLARE @nombre_nuevo NVARCHAR(30) = (SELECT nombre FROM dbo.estadoprestamo WHERE id = @estado_renovado);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado_actual = p.estado_prestamo_id,
           @cliente_id = p.cliente_id,
           @fecha_vencimiento = p.fecha_vencimiento,
           @renovaciones = p.numero_renovaciones
    FROM dbo.prestamo p
    WHERE p.id = @prestamo_id;

    IF @estado_actual IS NULL
        THROW 50001, N'El préstamo no existe.', 1;

    -- Préstamo abierto: 1 Activo, 3 Vencido, 4 Renovado, 8 En mora,
    -- 11 Pendiente de devolución, 12 Parcialmente devuelto y 14 Extendido
    IF @estado_actual NOT IN (1, 3, 4, 8, 11, 12, 14)
        THROW 50002, N'El préstamo ya fue devuelto y no se puede renovar.', 1;

    SELECT @limite = tc.limite_renovaciones
    FROM dbo.cliente c
    INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = @cliente_id;

    IF @renovaciones >= @limite
        THROW 50003, N'El préstamo alcanzó su límite de renovaciones.', 1;

    IF @estado_actual = 3 OR @fecha_vencimiento < @hoy
        THROW 50004, N'El préstamo está vencido y no se puede renovar.', 1;

    IF EXISTS (SELECT 1
               FROM dbo.multa m
               INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
               INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
               WHERE p.cliente_id = @cliente_id
                 AND m.estado = N'PENDIENTE')
        THROW 50005, N'El cliente tiene multas pendientes.', 1;

    IF EXISTS (SELECT 1
               FROM dbo.detalleprestamo d
               INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
               INNER JOIN dbo.reserva r ON r.libro_id = e.libro_id
               WHERE d.prestamo_id = @prestamo_id
                 AND r.estado = N'PENDIENTE'
                 AND r.tipo = N'R'
                 AND r.cliente_id <> @cliente_id)
        THROW 50006, N'Otro cliente tiene una reserva pendiente de este libro y no se puede renovar.', 1;

    SET @nueva_fecha = DATEADD(DAY, @dias_renovacion, @fecha_vencimiento);
    SELECT @nombre_anterior = nombre FROM dbo.estadoprestamo WHERE id = @estado_actual;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.prestamo
            SET fecha_vencimiento = @nueva_fecha,
                estado_prestamo_id = @estado_renovado,
                numero_renovaciones = numero_renovaciones + 1
            WHERE id = @prestamo_id;

            INSERT INTO dbo.historialprestamo (prestamo_id, empleado_id, estado_anterior, estado_nuevo, observacion)
            VALUES (@prestamo_id, NULL, @nombre_anterior, @nombre_nuevo, N'Préstamo renovado');
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @prestamo_id AS prestamo_id,
               @nueva_fecha AS fecha_vencimiento,
               @estado_renovado AS estado_prestamo_id,
               @renovaciones + 1 AS numero_renovaciones;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO