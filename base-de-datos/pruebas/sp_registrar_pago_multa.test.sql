/* ============================================================
   Prueba: dbo.sp_registrar_pago_multa
   Caso 1: una multa de L 50.00 se paga en dos partes (20 y 30): tras el
           primer pago queda PENDIENTE con saldo 30 y tras el segundo
           PAGADA con saldo 0.
   Casos siguientes: cada error (50001 a 50004) debe lanzarse con su número.
   Todo dentro de transacciones que se revierten.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
DECLARE @num INT;
DECLARE @r TABLE (pago_multa_id INT, saldo_pendiente DECIMAL(10,2), estado_multa NVARCHAR(20));
DECLARE @detalle_id INT = (SELECT TOP 1 d.id FROM dbo.detalleprestamo d ORDER BY d.id);
DECLARE @forma_id INT = (SELECT TOP 1 f.id FROM dbo.formapago f ORDER BY f.id);
DECLARE @multa_id INT;

IF @detalle_id IS NULL OR @forma_id IS NULL
    THROW 51035, N'PRUEBA FALLIDA: faltan datos (detalle de préstamo o forma de pago).', 1;

-- Caso 1: pago parcial y luego total
BEGIN TRANSACTION;
    INSERT INTO dbo.multa (fecha_generacion, monto, motivo, detalle_prestamo_id)
    VALUES (@hoy, 50.00, N'Prueba', @detalle_id);
    SET @multa_id = SCOPE_IDENTITY();

    INSERT INTO @r
    EXEC dbo.sp_registrar_pago_multa @multa_id = @multa_id, @monto = 20.00, @forma_pago_id = @forma_id;

    IF NOT EXISTS (SELECT 1 FROM @r WHERE pago_multa_id IS NOT NULL AND saldo_pendiente = 30.00 AND estado_multa = N'PENDIENTE')
        THROW 51036, N'PRUEBA FALLIDA: el primer pago debía dejar saldo 30.00 y la multa PENDIENTE.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.pagomulta WHERE multa_id = @multa_id AND monto = 20.00 AND forma_pago_id = @forma_id)
        THROW 51037, N'PRUEBA FALLIDA: no se registró el pago de 20.00.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.multa WHERE id = @multa_id AND estado = N'PENDIENTE')
        THROW 51038, N'PRUEBA FALLIDA: tras un pago parcial la multa debía seguir PENDIENTE.', 1;

    DELETE FROM @r;
    INSERT INTO @r
    EXEC dbo.sp_registrar_pago_multa @multa_id = @multa_id, @monto = 30.00, @forma_pago_id = @forma_id;

    IF NOT EXISTS (SELECT 1 FROM @r WHERE saldo_pendiente = 0.00 AND estado_multa = N'PAGADA')
        THROW 51039, N'PRUEBA FALLIDA: el segundo pago debía dejar saldo 0 y la multa PAGADA.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.multa WHERE id = @multa_id AND estado = N'PAGADA')
        THROW 51040, N'PRUEBA FALLIDA: la multa debía quedar PAGADA en la tabla.', 1;
ROLLBACK TRANSACTION;

-- Errores con una multa de 50.00 que ya tiene 20.00 pagados (saldo 30.00)
DECLARE @casos TABLE (
    id INT IDENTITY(1,1) PRIMARY KEY,
    descripcion NVARCHAR(80),
    monto DECIMAL(10,2) NULL,
    forma_pago_id INT,
    esperado INT
);
INSERT INTO @casos (descripcion, monto, forma_pago_id, esperado) VALUES
  (N'monto mayor al saldo',        30.01, @forma_id, 50004),
  (N'monto en cero',                0.00, @forma_id, 50004),
  (N'monto negativo',              -5.00, @forma_id, 50004),
  (N'monto nulo',                   NULL, @forma_id, 50004),
  (N'forma de pago inexistente',   10.00, -1,        50003);

DECLARE @i INT = 1;
DECLARE @n INT = (SELECT COUNT(*) FROM @casos);
DECLARE @c_desc NVARCHAR(80), @c_monto DECIMAL(10,2), @c_forma INT, @c_esp INT, @msg NVARCHAR(400);

BEGIN TRANSACTION;
    INSERT INTO dbo.multa (fecha_generacion, monto, motivo, detalle_prestamo_id)
    VALUES (@hoy, 50.00, N'Prueba', @detalle_id);
    SET @multa_id = SCOPE_IDENTITY();

    DELETE FROM @r;
    INSERT INTO @r
    EXEC dbo.sp_registrar_pago_multa @multa_id = @multa_id, @monto = 20.00, @forma_pago_id = @forma_id;

    WHILE @i <= @n
    BEGIN
        SELECT @c_desc = descripcion, @c_monto = monto, @c_forma = forma_pago_id, @c_esp = esperado
        FROM @casos WHERE id = @i;

        SET @num = 0;
        BEGIN TRY
            EXEC dbo.sp_registrar_pago_multa @multa_id = @multa_id, @monto = @c_monto, @forma_pago_id = @c_forma;
        END TRY
        BEGIN CATCH
            SET @num = ERROR_NUMBER();
        END CATCH

        IF @num <> @c_esp
        BEGIN
            SET @msg = CONCAT(N'PRUEBA FALLIDA: el caso "', @c_desc, N'" debía dar el error ', @c_esp, N' y dio ', @num, N'.');
            THROW 51041, @msg, 1;
        END

        SET @i += 1;
    END
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Multa inexistente (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_registrar_pago_multa @multa_id = -1, @monto = 10.00, @forma_pago_id = @forma_id;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51042, N'PRUEBA FALLIDA: una multa inexistente debía dar el error 50001.', 1;

-- Multa ya pagada (50002)
SET @num = 0;
BEGIN TRANSACTION;
    INSERT INTO dbo.multa (fecha_generacion, monto, motivo, estado, detalle_prestamo_id)
    VALUES (@hoy, 50.00, N'Prueba', N'PAGADA', @detalle_id);
    SET @multa_id = SCOPE_IDENTITY();
    BEGIN TRY
        EXEC dbo.sp_registrar_pago_multa @multa_id = @multa_id, @monto = 10.00, @forma_pago_id = @forma_id;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
IF @num <> 50002
    THROW 51043, N'PRUEBA FALLIDA: una multa ya pagada debía dar el error 50002.', 1;

PRINT N'OK sp_registrar_pago_multa';