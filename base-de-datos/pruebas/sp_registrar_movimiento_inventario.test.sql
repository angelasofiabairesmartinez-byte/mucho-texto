/* ============================================================
   Prueba: dbo.sp_registrar_movimiento_inventario
   Con existencias de partida de 10 en el origen y 3 en el destino:
   ENTRADA de 5 da 15, SALIDA de 4 da 11, AJUSTE a 7 da 7 y TRASLADO de 3
   deja 4 en el origen y 6 en el destino (dos movimientos TRASLADO).
   Después cada error (50001 a 50009) debe lanzarse con su número.
   Todo dentro de una transacción que se revierte.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (movimiento_id INT, cantidad_disponible INT);
DECLARE @s1 INT = (SELECT TOP 1 s.id FROM dbo.sucursal s ORDER BY s.id);
DECLARE @s2 INT = (SELECT TOP 1 s.id FROM dbo.sucursal s WHERE s.id <> @s1 ORDER BY s.id);
DECLARE @libro_id INT = (SELECT TOP 1 l.id FROM dbo.libro l ORDER BY l.id);
DECLARE @empleado_id INT = (SELECT TOP 1 e.id FROM dbo.empleado e ORDER BY e.id);
DECLARE @mov INT, @disp INT;

IF @s1 IS NULL OR @s2 IS NULL OR @libro_id IS NULL OR @empleado_id IS NULL
    THROW 51065, N'PRUEBA FALLIDA: faltan datos (2 sucursales, libro o empleado).', 1;

DECLARE @casos TABLE (
    id INT IDENTITY(1,1) PRIMARY KEY,
    descripcion NVARCHAR(80),
    sucursal_id INT, libro_id INT, empleado_id INT, tipo NVARCHAR(30), cantidad INT,
    ejemplar_id INT NULL, destino_id INT NULL, esperado INT
);
INSERT INTO @casos (descripcion, sucursal_id, libro_id, empleado_id, tipo, cantidad, ejemplar_id, destino_id, esperado) VALUES
  (N'sucursal inexistente',        -1,  @libro_id, @empleado_id, N'ENTRADA',  1,   NULL, NULL, 50001),
  (N'empleado inexistente',        @s1, @libro_id, -1,           N'ENTRADA',  1,   NULL, NULL, 50002),
  (N'libro inexistente',           @s1, -1,        @empleado_id, N'ENTRADA',  1,   NULL, NULL, 50003),
  (N'tipo inválido',               @s1, @libro_id, @empleado_id, N'X',        1,   NULL, NULL, 50004),
  (N'tipo nulo',                   @s1, @libro_id, @empleado_id, NULL,        1,   NULL, NULL, 50004),
  (N'cantidad en cero',            @s1, @libro_id, @empleado_id, N'ENTRADA',  0,   NULL, NULL, 50005),
  (N'salida sin existencias',      @s1, @libro_id, @empleado_id, N'SALIDA',   999, NULL, NULL, 50006),
  (N'traslado sin existencias',    @s1, @libro_id, @empleado_id, N'TRASLADO', 999, NULL, @s2,  50006),
  (N'destino inexistente',         @s1, @libro_id, @empleado_id, N'TRASLADO', 1,   NULL, -1,   50007),
  (N'traslado sin destino',        @s1, @libro_id, @empleado_id, N'TRASLADO', 1,   NULL, NULL, 50008),
  (N'destino igual al origen',     @s1, @libro_id, @empleado_id, N'TRASLADO', 1,   NULL, @s1,  50008),
  (N'ejemplar inexistente',        @s1, @libro_id, @empleado_id, N'ENTRADA',  1,   -1,   NULL, 50009);

DECLARE @i INT = 1;
DECLARE @n INT = (SELECT COUNT(*) FROM @casos);
DECLARE @c_desc NVARCHAR(80), @c_suc INT, @c_lib INT, @c_emp INT, @c_tipo NVARCHAR(30), @c_cant INT;
DECLARE @c_eje INT, @c_dest INT, @c_esp INT, @num INT, @msg NVARCHAR(400);

BEGIN TRANSACTION;
    -- Existencias de partida: 10 en el origen y 3 en el destino
    IF EXISTS (SELECT 1 FROM dbo.inventariosucursal WHERE sucursal_id = @s1 AND libro_id = @libro_id)
    BEGIN
        UPDATE dbo.inventariosucursal SET cantidad_disponible = 10 WHERE sucursal_id = @s1 AND libro_id = @libro_id;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible) VALUES (@s1, @libro_id, 10);
    END

    IF EXISTS (SELECT 1 FROM dbo.inventariosucursal WHERE sucursal_id = @s2 AND libro_id = @libro_id)
    BEGIN
        UPDATE dbo.inventariosucursal SET cantidad_disponible = 3 WHERE sucursal_id = @s2 AND libro_id = @libro_id;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible) VALUES (@s2, @libro_id, 3);
    END

    -- ENTRADA de 5: 10 -> 15
    INSERT INTO @r
    EXEC dbo.sp_registrar_movimiento_inventario
        @sucursal_id = @s1, @libro_id = @libro_id, @empleado_id = @empleado_id,
        @tipo_movimiento = N'ENTRADA', @cantidad = 5;
    SELECT @mov = movimiento_id FROM @r WHERE cantidad_disponible = 15;

    IF @mov IS NULL
        THROW 51066, N'PRUEBA FALLIDA: la ENTRADA de 5 debía dejar 15 de existencia.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.movimientoinventario
                   WHERE id = @mov AND sucursal_id = @s1 AND tipo_movimiento = N'ENTRADA' AND cantidad = 5)
        THROW 51067, N'PRUEBA FALLIDA: no se registró el movimiento ENTRADA.', 1;

    -- SALIDA de 4: 15 -> 11
    DELETE FROM @r;
    SET @mov = NULL;
    INSERT INTO @r
    EXEC dbo.sp_registrar_movimiento_inventario
        @sucursal_id = @s1, @libro_id = @libro_id, @empleado_id = @empleado_id,
        @tipo_movimiento = N'salida', @cantidad = 4;
    SELECT @mov = movimiento_id FROM @r WHERE cantidad_disponible = 11;

    IF @mov IS NULL
        THROW 51068, N'PRUEBA FALLIDA: la SALIDA de 4 debía dejar 11 de existencia.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.movimientoinventario
                   WHERE id = @mov AND sucursal_id = @s1 AND tipo_movimiento = N'SALIDA' AND cantidad = 4)
        THROW 51069, N'PRUEBA FALLIDA: no se registró el movimiento SALIDA.', 1;

    -- AJUSTE a 7: 11 -> 7
    DELETE FROM @r;
    SET @mov = NULL;
    INSERT INTO @r
    EXEC dbo.sp_registrar_movimiento_inventario
        @sucursal_id = @s1, @libro_id = @libro_id, @empleado_id = @empleado_id,
        @tipo_movimiento = N'AJUSTE', @cantidad = 7, @observacion = N'Conteo físico';
    SELECT @mov = movimiento_id FROM @r WHERE cantidad_disponible = 7;

    IF @mov IS NULL
        THROW 51070, N'PRUEBA FALLIDA: el AJUSTE a 7 debía dejar 7 de existencia.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.movimientoinventario
                   WHERE id = @mov AND sucursal_id = @s1 AND tipo_movimiento = N'AJUSTE' AND cantidad = 7
                     AND observacion LIKE N'%Conteo físico%')
        THROW 51071, N'PRUEBA FALLIDA: no se registró el movimiento AJUSTE.', 1;

    -- TRASLADO de 3: origen 7 -> 4, destino 3 -> 6
    DELETE FROM @r;
    SET @mov = NULL;
    INSERT INTO @r
    EXEC dbo.sp_registrar_movimiento_inventario
        @sucursal_id = @s1, @libro_id = @libro_id, @empleado_id = @empleado_id,
        @tipo_movimiento = N'TRASLADO', @cantidad = 3, @sucursal_destino_id = @s2;
    SELECT @mov = movimiento_id FROM @r WHERE cantidad_disponible = 4;

    IF @mov IS NULL
        THROW 51072, N'PRUEBA FALLIDA: el TRASLADO de 3 debía dejar 4 de existencia en el origen.', 1;

    SELECT @disp = cantidad_disponible FROM dbo.inventariosucursal WHERE sucursal_id = @s2 AND libro_id = @libro_id;
    IF @disp <> 6
        THROW 51073, N'PRUEBA FALLIDA: el TRASLADO de 3 debía dejar 6 de existencia en el destino.', 1;

    IF (SELECT COUNT(*) FROM dbo.movimientoinventario WHERE id >= @mov AND tipo_movimiento = N'TRASLADO') <> 2
       OR NOT EXISTS (SELECT 1 FROM dbo.movimientoinventario
                      WHERE id > @mov AND sucursal_id = @s2 AND tipo_movimiento = N'TRASLADO' AND cantidad = 3)
        THROW 51074, N'PRUEBA FALLIDA: el TRASLADO debía registrar dos movimientos (origen y destino).', 1;

    -- Casos de error
    WHILE @i <= @n
    BEGIN
        SELECT @c_desc = descripcion, @c_suc = sucursal_id, @c_lib = libro_id, @c_emp = empleado_id,
               @c_tipo = tipo, @c_cant = cantidad, @c_eje = ejemplar_id, @c_dest = destino_id, @c_esp = esperado
        FROM @casos WHERE id = @i;

        SET @num = 0;
        BEGIN TRY
            EXEC dbo.sp_registrar_movimiento_inventario
                @sucursal_id = @c_suc, @libro_id = @c_lib, @empleado_id = @c_emp,
                @tipo_movimiento = @c_tipo, @cantidad = @c_cant, @ejemplar_id = @c_eje,
                @sucursal_destino_id = @c_dest;
        END TRY
        BEGIN CATCH
            SET @num = ERROR_NUMBER();
        END CATCH

        IF @num <> @c_esp
        BEGIN
            SET @msg = CONCAT(N'PRUEBA FALLIDA: el caso "', @c_desc, N'" debía dar el error ', @c_esp, N' y dio ', @num, N'.');
            THROW 51075, @msg, 1;
        END

        SET @i += 1;
    END
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

PRINT N'OK sp_registrar_movimiento_inventario';