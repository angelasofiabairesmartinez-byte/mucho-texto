/* ============================================================
   Prueba: dbo.sp_guardar_tipo_cliente, dbo.sp_guardar_descuento,
           dbo.sp_guardar_impuesto, dbo.sp_guardar_catalogo y
           dbo.sp_guardar_sucursal
   Caso 1: se crea y se edita un registro de cada ajuste; la sucursal
           nueva queda con su estante y su cubículo (transacción que se
           revierte).
   Caso 2: un porcentaje mayor a 100 lanza 50004; un catálogo que no
           existe lanza 50001; un nombre repetido lanza 50004.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT, @id INT;
DECLARE @t TABLE (id INT);
DECLARE @c TABLE (catalogo NVARCHAR(30), id INT);
DECLARE @categoria_usada NVARCHAR(80) = (SELECT TOP (1) c.nombre FROM dbo.categoria c ORDER BY c.id);

BEGIN TRANSACTION;
    INSERT INTO @t EXEC dbo.sp_guardar_tipo_cliente @nombre = N'Tipo de prueba', @limite_prestamos = 4, @limite_renovaciones = 2;
    SELECT @id = id FROM @t;
    EXEC dbo.sp_guardar_tipo_cliente @tipo_cliente_id = @id, @nombre = N'Tipo editado', @limite_prestamos = 6, @limite_renovaciones = 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @id AND tc.nombre = N'Tipo editado' AND tc.limite_prestamos = 6)
        THROW 51136, N'PRUEBA FALLIDA: el tipo de cliente no quedó editado.', 1;

    DELETE FROM @t;
    INSERT INTO @t EXEC dbo.sp_guardar_descuento @nombre = N'Descuento de prueba', @tipo_descuento = N'PORCENTAJE', @valor = 12,
        @fecha_inicio = '2026-01-01', @tipo_cliente_id = @id;
    SELECT @id = id FROM @t;
    EXEC dbo.sp_guardar_descuento @descuento_id = @id, @nombre = N'Descuento de prueba', @tipo_descuento = N'MONTO_FIJO', @valor = 30,
        @fecha_inicio = '2026-01-01', @estado = 0;
    IF NOT EXISTS (SELECT 1 FROM dbo.descuento d WHERE d.id = @id AND d.tipo_descuento = N'MONTO_FIJO' AND d.estado = 0 AND d.tipo_cliente_id IS NULL)
        THROW 51137, N'PRUEBA FALLIDA: el descuento no quedó editado.', 1;

    DELETE FROM @t;
    INSERT INTO @t EXEC dbo.sp_guardar_impuesto @nombre = N'Impuesto de prueba', @porcentaje = 7.5, @fecha_inicio = '2026-01-01';
    SELECT @id = id FROM @t;
    IF NOT EXISTS (SELECT 1 FROM dbo.impuesto i WHERE i.id = @id AND i.porcentaje = 7.5 AND i.estado = 1)
        THROW 51138, N'PRUEBA FALLIDA: el impuesto no quedó registrado.', 1;

    INSERT INTO @c EXEC dbo.sp_guardar_catalogo @catalogo = N'editorial', @nombre = N'Editorial de prueba';
    SELECT @id = id FROM @c;
    EXEC dbo.sp_guardar_catalogo @catalogo = N'editorial', @id = @id, @nombre = N'Editorial editada';
    IF NOT EXISTS (SELECT 1 FROM dbo.editorial e WHERE e.id = @id AND e.nombre = N'Editorial editada')
        THROW 51139, N'PRUEBA FALLIDA: la editorial no quedó editada.', 1;

    DELETE FROM @t;
    INSERT INTO @t EXEC dbo.sp_guardar_sucursal @nombre = N'Sucursal de prueba', @direccion = N'Barrio Abajo, Comayagua';
    SELECT @id = id FROM @t;
    IF NOT EXISTS (SELECT 1 FROM dbo.cubiculo cu INNER JOIN dbo.estante es ON es.id = cu.estante_id WHERE es.sucursal_id = @id)
        THROW 51140, N'PRUEBA FALLIDA: la sucursal nueva no tiene estante ni cubículo.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_guardar_descuento @nombre = N'Malo', @tipo_descuento = N'PORCENTAJE', @valor = 150, @fecha_inicio = '2026-01-01';
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50004
        THROW 51141, N'PRUEBA FALLIDA: debía lanzar 50004 con un porcentaje mayor a 100.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_guardar_catalogo @catalogo = N'libro', @nombre = N'X';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51142, N'PRUEBA FALLIDA: debía lanzar 50001 con un catálogo que no existe.', 1;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_guardar_catalogo @catalogo = N'categoria', @nombre = @categoria_usada;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50004
    THROW 51143, N'PRUEBA FALLIDA: debía lanzar 50004 con un nombre repetido.', 1;

PRINT N'OK ajustes';
