/* ============================================================
   Prueba: dbo.fn_precio_con_descuento
   Con un libro de L 100.00: 10% da 90.00, monto fijo de 30 da 70.00 y
   uno de 500 da 0 (nunca negativo). Un descuento inactivo, vencido,
   futuro o inexistente no cambia el precio. Un descuento con categoría
   solo aplica si el libro es de esa categoría. Un libro inexistente o
   sin precio da NULL. Todo dentro de una transacción que se revierte.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
DECLARE @libro_id INT = (SELECT TOP 1 l.id FROM dbo.libro l ORDER BY l.id);
DECLARE @cat_libro INT = (SELECT TOP 1 lc.categoria_id FROM dbo.librocategoria lc
                          WHERE lc.libro_id = @libro_id ORDER BY lc.categoria_id);
DECLARE @cat_otra INT = (SELECT TOP 1 c.id FROM dbo.categoria c
                         WHERE NOT EXISTS (SELECT 1 FROM dbo.librocategoria lc
                                           WHERE lc.libro_id = @libro_id AND lc.categoria_id = c.id)
                         ORDER BY c.id);
DECLARE @d_pct INT, @d_fijo INT, @d_grande INT, @d_inactivo INT, @d_vencido INT, @d_futuro INT;
DECLARE @d_cat_si INT, @d_cat_no INT;

IF @libro_id IS NULL OR @cat_libro IS NULL OR @cat_otra IS NULL
    THROW 50989, N'PRUEBA FALLIDA: faltan datos (libro con categoría u otra categoría).', 1;

BEGIN TRANSACTION;
    UPDATE dbo.libro SET precio_venta = 100.00 WHERE id = @libro_id;

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado)
    VALUES (N'Prueba 10%', N'PORCENTAJE', 10.00, DATEADD(DAY, -1, @hoy), NULL, 1);
    SET @d_pct = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado)
    VALUES (N'Prueba L 30', N'MONTO_FIJO', 30.00, DATEADD(DAY, -1, @hoy), NULL, 1);
    SET @d_fijo = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado)
    VALUES (N'Prueba L 500', N'MONTO_FIJO', 500.00, DATEADD(DAY, -1, @hoy), NULL, 1);
    SET @d_grande = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado)
    VALUES (N'Prueba inactivo', N'PORCENTAJE', 10.00, DATEADD(DAY, -1, @hoy), NULL, 0);
    SET @d_inactivo = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado)
    VALUES (N'Prueba vencido', N'PORCENTAJE', 10.00, DATEADD(DAY, -10, @hoy), DATEADD(DAY, -1, @hoy), 1);
    SET @d_vencido = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado)
    VALUES (N'Prueba futuro', N'PORCENTAJE', 10.00, DATEADD(DAY, 5, @hoy), NULL, 1);
    SET @d_futuro = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, categoria_id)
    VALUES (N'Prueba categoría del libro', N'PORCENTAJE', 10.00, DATEADD(DAY, -1, @hoy), NULL, 1, @cat_libro);
    SET @d_cat_si = SCOPE_IDENTITY();

    INSERT INTO dbo.descuento (nombre, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, categoria_id)
    VALUES (N'Prueba otra categoría', N'PORCENTAJE', 10.00, DATEADD(DAY, -1, @hoy), NULL, 1, @cat_otra);
    SET @d_cat_no = SCOPE_IDENTITY();

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, NULL), -1) <> 100.00
        THROW 50990, N'PRUEBA FALLIDA: sin descuento debía devolver el precio normal (100.00).', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_pct), -1) <> 90.00
        THROW 50991, N'PRUEBA FALLIDA: un 10% sobre 100.00 debía dar 90.00.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_fijo), -1) <> 70.00
        THROW 50992, N'PRUEBA FALLIDA: un monto fijo de 30 sobre 100.00 debía dar 70.00.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_grande), -1) <> 0.00
        THROW 50993, N'PRUEBA FALLIDA: un descuento mayor al precio debía dar 0 y no un número negativo.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_inactivo), -1) <> 100.00
        THROW 50994, N'PRUEBA FALLIDA: un descuento inactivo no debía aplicarse.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_vencido), -1) <> 100.00
        THROW 50995, N'PRUEBA FALLIDA: un descuento vencido no debía aplicarse.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_futuro), -1) <> 100.00
        THROW 50996, N'PRUEBA FALLIDA: un descuento que aún no empieza no debía aplicarse.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, -1), -1) <> 100.00
        THROW 50997, N'PRUEBA FALLIDA: un descuento inexistente debía devolver el precio normal.', 1;

    IF dbo.fn_precio_con_descuento(-1, @d_pct) IS NOT NULL
        THROW 50998, N'PRUEBA FALLIDA: un libro inexistente debía devolver NULL.', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_cat_si), -1) <> 90.00
        THROW 51080, N'PRUEBA FALLIDA: un descuento de la categoría del libro debía aplicarse (90.00).', 1;

    IF ISNULL(dbo.fn_precio_con_descuento(@libro_id, @d_cat_no), -1) <> 100.00
        THROW 51081, N'PRUEBA FALLIDA: un descuento de otra categoría no debía aplicarse.', 1;

    UPDATE dbo.libro SET precio_venta = NULL WHERE id = @libro_id;
    IF dbo.fn_precio_con_descuento(@libro_id, @d_pct) IS NOT NULL
        THROW 50999, N'PRUEBA FALLIDA: un libro sin precio de venta debía devolver NULL.', 1;
ROLLBACK TRANSACTION;

PRINT N'OK fn_precio_con_descuento';