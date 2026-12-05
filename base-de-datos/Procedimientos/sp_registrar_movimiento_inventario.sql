/* ============================================================
   Procedimiento: dbo.sp_registrar_movimiento_inventario
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Registra un movimiento de inventario de un libro en una
                sucursal y actualiza su existencia en una transacción.
                ENTRADA suma, SALIDA resta, AJUSTE deja la existencia en
                la cantidad indicada (conteo físico) y TRASLADO resta en
                el origen y suma en el destino (dos movimientos TRASLADO).
                Si la fila de inventario no existe, se crea.
   Parámetros: @sucursal_id, @libro_id, @empleado_id, @tipo_movimiento
               (ENTRADA, SALIDA, AJUSTE o TRASLADO), @cantidad,
               @ejemplar_id (opcional), @observacion (opcional),
               @sucursal_destino_id (obligatoria si es TRASLADO)
   Devuelve: movimiento_id (en un traslado, el de la salida del origen),
             cantidad_disponible (existencia resultante en el origen)
   Errores: 50001 La sucursal no existe, 50002 El empleado no existe,
            50003 El libro no existe, 50004 El tipo de movimiento no es
            válido, 50005 La cantidad debe ser mayor a cero, 50006 No hay
            existencias suficientes para la salida, 50007 La sucursal de
            destino no existe, 50008 Un traslado necesita una sucursal de
            destino distinta a la de origen, 50009 El ejemplar no existe
            o no pertenece al libro
   Modificado: Ángela Baires, 2026-12-05 (guarda el libro_id del movimiento)
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_movimiento_inventario
    @sucursal_id INT,
    @libro_id INT,
    @empleado_id INT,
    @tipo_movimiento NVARCHAR(30),
    @cantidad INT,
    @ejemplar_id INT = NULL,
    @observacion NVARCHAR(250) = NULL,
    @sucursal_destino_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @tipo NVARCHAR(30) = UPPER(LTRIM(RTRIM(@tipo_movimiento)));
    DECLARE @extra NVARCHAR(260) = CASE WHEN @observacion IS NULL THEN N'' ELSE CONCAT(N'. ', @observacion) END;
    DECLARE @disponible INT;
    DECLARE @movimiento_id INT;
    DECLARE @nota NVARCHAR(250);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50001, N'La sucursal no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50002, N'El empleado no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50003, N'El libro no existe.', 1;

    IF @tipo IS NULL OR @tipo NOT IN (N'ENTRADA', N'SALIDA', N'AJUSTE', N'TRASLADO')
        THROW 50004, N'El tipo de movimiento no es válido; use ENTRADA, SALIDA, AJUSTE o TRASLADO.', 1;

    IF @cantidad IS NULL OR @cantidad <= 0
        THROW 50005, N'La cantidad debe ser mayor a cero.', 1;

    IF @ejemplar_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.id = @ejemplar_id AND e.libro_id = @libro_id)
        THROW 50009, N'El ejemplar no existe o no pertenece al libro.', 1;

    IF @tipo = N'TRASLADO'
    BEGIN
        IF @sucursal_destino_id IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_destino_id)
            THROW 50007, N'La sucursal de destino no existe.', 1;

        IF @sucursal_destino_id IS NULL OR @sucursal_destino_id = @sucursal_id
            THROW 50008, N'Un traslado necesita una sucursal de destino distinta a la de origen.', 1;
    END

    SELECT @disponible = ISNULL((SELECT i.cantidad_disponible
                                 FROM dbo.inventariosucursal i
                                 WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id), 0);

    IF @tipo IN (N'SALIDA', N'TRASLADO') AND @disponible < @cantidad
        THROW 50006, N'No hay existencias suficientes para la salida.', 1;

    SET @nota = LEFT(CASE @tipo
                         WHEN N'ENTRADA' THEN CONCAT(N'Libro ', @libro_id, N': entrada', @extra)
                         WHEN N'SALIDA'  THEN CONCAT(N'Libro ', @libro_id, N': salida', @extra)
                         WHEN N'AJUSTE'  THEN CONCAT(N'Libro ', @libro_id, N': ajuste de existencia de ', @disponible, N' a ', @cantidad, @extra)
                         ELSE CONCAT(N'Libro ', @libro_id, N': traslado hacia sucursal ', @sucursal_destino_id, @extra)
                     END, 250);

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF NOT EXISTS (SELECT 1 FROM dbo.inventariosucursal i
                           WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id)
            BEGIN
                INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible)
                VALUES (@sucursal_id, @libro_id, 0);
            END

            IF @tipo = N'ENTRADA'
            BEGIN
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = cantidad_disponible + @cantidad
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;
            END
            ELSE IF @tipo = N'AJUSTE'
            BEGIN
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = @cantidad
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;
            END
            ELSE
            BEGIN
                -- SALIDA o TRASLADO: resta solo si todavía alcanzan las existencias
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = cantidad_disponible - @cantidad
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id
                  AND cantidad_disponible >= @cantidad;

                IF @@ROWCOUNT = 0
                    THROW 50006, N'No hay existencias suficientes para la salida.', 1;
            END

            INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
            VALUES (@sucursal_id, @libro_id, @ejemplar_id, @empleado_id, @tipo, @cantidad, @nota);
            SET @movimiento_id = SCOPE_IDENTITY();

            -- Traslado: entrada en la sucursal de destino
            IF @tipo = N'TRASLADO'
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM dbo.inventariosucursal i
                               WHERE i.sucursal_id = @sucursal_destino_id AND i.libro_id = @libro_id)
                BEGIN
                    INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible)
                    VALUES (@sucursal_destino_id, @libro_id, 0);
                END

                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = cantidad_disponible + @cantidad
                WHERE sucursal_id = @sucursal_destino_id AND libro_id = @libro_id;

                INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
                VALUES (@sucursal_destino_id, @libro_id, @ejemplar_id, @empleado_id, @tipo, @cantidad,
                        LEFT(CONCAT(N'Libro ', @libro_id, N': traslado desde sucursal ', @sucursal_id, @extra), 250));
            END

            SELECT @disponible = i.cantidad_disponible
            FROM dbo.inventariosucursal i
            WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @movimiento_id AS movimiento_id,
               @disponible AS cantidad_disponible;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO