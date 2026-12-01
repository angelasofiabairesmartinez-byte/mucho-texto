/* ============================================================
   Prueba: dbo.sp_renovar_credencial
   Caso 1: un cliente nuevo (su credencial queda ACTIVA) se suspende,
           se reactiva y, ya vencida, se renueva por un año.
   Casos siguientes: cada error (50001 a 50004) debe lanzarse con su número.
   Todo dentro de transacciones que se revierten.
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
DECLARE @num INT;
DECLARE @empleado_id INT = (SELECT TOP 1 e.id FROM dbo.empleado e ORDER BY e.id);
DECLARE @c TABLE (cliente_id INT, persona_id INT, credencial_id INT, usuario_id INT, fecha_vencimiento DATE);
DECLARE @rr TABLE (credencial_id INT, estado NVARCHAR(20), fecha_vencimiento DATE);
DECLARE @cliente_id INT, @credencial_id INT;

IF @empleado_id IS NULL
    THROW 51020, N'PRUEBA FALLIDA: no hay empleados para probar.', 1;

-- Caso 1: suspender, reactivar y renovar
BEGIN TRANSACTION;
    INSERT INTO @c
    EXEC dbo.sp_registrar_cliente
        @nombre = N'Prueba', @apellido = N'Credencial', @correo = N'prueba.credencial@example.com',
        @telefono = N'+504 9999-0001', @tipo_telefono = N'P', @tipo_cliente_id = 1,
        @nombre_usuario = N'prueba_credencial', @contrasena_hash = N'TEST$hash', @empleado_id = @empleado_id;
    SELECT @cliente_id = cliente_id, @credencial_id = credencial_id FROM @c;

    INSERT INTO @rr
    EXEC dbo.sp_renovar_credencial @cliente_id = @cliente_id, @accion = N'SUSPENDER';

    IF NOT EXISTS (SELECT 1 FROM @rr WHERE credencial_id = @credencial_id AND estado = N'SUSPENDIDA')
        THROW 51021, N'PRUEBA FALLIDA: SUSPENDER debía devolver la credencial SUSPENDIDA.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.credencial WHERE id = @credencial_id AND estado = N'SUSPENDIDA')
        THROW 51022, N'PRUEBA FALLIDA: la credencial debía quedar SUSPENDIDA.', 1;

    DELETE FROM @rr;
    INSERT INTO @rr
    EXEC dbo.sp_renovar_credencial @cliente_id = @cliente_id, @accion = N'REACTIVAR';

    IF NOT EXISTS (SELECT 1 FROM dbo.credencial WHERE id = @credencial_id AND estado = N'ACTIVA')
        THROW 51023, N'PRUEBA FALLIDA: REACTIVAR debía dejar la credencial ACTIVA.', 1;

    UPDATE dbo.credencial
    SET estado = N'VENCIDA', fecha_vencimiento = DATEADD(DAY, -5, @hoy), empleado_id = NULL
    WHERE id = @credencial_id;

    DELETE FROM @rr;
    INSERT INTO @rr
    EXEC dbo.sp_renovar_credencial @cliente_id = @cliente_id, @accion = N'renovar', @empleado_id = @empleado_id;

    IF NOT EXISTS (SELECT 1 FROM @rr WHERE credencial_id = @credencial_id AND estado = N'ACTIVA'
                   AND fecha_vencimiento = DATEADD(YEAR, 1, @hoy))
        THROW 51024, N'PRUEBA FALLIDA: RENOVAR debía devolver ACTIVA con vencimiento a un año.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.credencial WHERE id = @credencial_id AND estado = N'ACTIVA'
                   AND fecha_vencimiento = DATEADD(YEAR, 1, @hoy) AND empleado_id = @empleado_id)
        THROW 51025, N'PRUEBA FALLIDA: la credencial renovada no quedó con los valores esperados.', 1;
ROLLBACK TRANSACTION;

-- Casos de error que dependen del estado: cada uno en su transacción
DECLARE @casos TABLE (
    id INT IDENTITY(1,1) PRIMARY KEY,
    descripcion NVARCHAR(80),
    estado_inicial NVARCHAR(20),
    accion NVARCHAR(20),
    empleado_id INT NULL,
    esperado INT
);

INSERT INTO @casos (descripcion, estado_inicial, accion, empleado_id, esperado) VALUES
  (N'renovar una suspendida',    N'SUSPENDIDA', N'RENOVAR',   NULL, 50003),
  (N'suspender una suspendida',  N'SUSPENDIDA', N'SUSPENDER', NULL, 50003),
  (N'reactivar una activa',      N'ACTIVA',     N'REACTIVAR', NULL, 50003),
  (N'suspender una vencida',     N'VENCIDA',    N'SUSPENDER', NULL, 50003),
  (N'reactivar una vencida',     N'VENCIDA',    N'REACTIVAR', NULL, 50003),
  (N'acción inválida',           N'ACTIVA',     N'XYZ',       NULL, 50002),
  (N'empleado inexistente',      N'ACTIVA',     N'RENOVAR',   -1,   50004);

DECLARE @i INT = 1;
DECLARE @n INT = (SELECT COUNT(*) FROM @casos);
DECLARE @c_desc NVARCHAR(80), @c_estado NVARCHAR(20), @c_accion NVARCHAR(20), @c_emp INT, @c_esp INT;
DECLARE @msg NVARCHAR(400);

WHILE @i <= @n
BEGIN
    SELECT @c_desc = descripcion, @c_estado = estado_inicial, @c_accion = accion,
           @c_emp = empleado_id, @c_esp = esperado
    FROM @casos WHERE id = @i;

    SET @num = 0;
    BEGIN TRANSACTION;
        DELETE FROM @c;
        INSERT INTO @c
        EXEC dbo.sp_registrar_cliente
            @nombre = N'Prueba', @apellido = N'Credencial', @correo = N'prueba.credencial@example.com',
            @telefono = N'+504 9999-0001', @tipo_telefono = N'P', @tipo_cliente_id = 1,
            @nombre_usuario = N'prueba_credencial', @contrasena_hash = N'TEST$hash', @empleado_id = @empleado_id;
        SELECT @cliente_id = cliente_id, @credencial_id = credencial_id FROM @c;

        UPDATE dbo.credencial SET estado = @c_estado WHERE id = @credencial_id;

        BEGIN TRY
            EXEC dbo.sp_renovar_credencial @cliente_id = @cliente_id, @accion = @c_accion, @empleado_id = @c_emp;
        END TRY
        BEGIN CATCH
            SET @num = ERROR_NUMBER();
        END CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

    IF @num <> @c_esp
    BEGIN
        SET @msg = CONCAT(N'PRUEBA FALLIDA: el caso "', @c_desc, N'" debía dar el error ', @c_esp, N' y dio ', @num, N'.');
        THROW 51026, @msg, 1;
    END

    SET @i += 1;
END

-- Cliente sin credencial (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_renovar_credencial @cliente_id = -1, @accion = N'RENOVAR';
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51027, N'PRUEBA FALLIDA: un cliente sin credencial debía dar el error 50001.', 1;

PRINT N'OK sp_renovar_credencial';