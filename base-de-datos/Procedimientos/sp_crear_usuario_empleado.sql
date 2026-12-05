/* ============================================================
   Procedimiento: dbo.sp_crear_usuario_empleado
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Registra un empleado con su usuario en una transacción
                (RF-21.2): persona, teléfono, empleado (código EMP-###,
                cargo y sucursal) y usuario con el rol elegido.
   Parámetros: @nombre, @segundo_nombre, @apellido, @segundo_apellido,
               @correo, @telefono, @tipo_telefono (P, L o F), @cargo_id,
               @sucursal_id, @rol_id, @nombre_usuario, @contrasena_hash
               (lo calcula la API), @fecha_contratacion (por defecto hoy)
   Devuelve: empleado_id, codigo_empleado, persona_id, usuario_id
   Errores: 50001 El correo ya está registrado, 50002 El cargo no existe,
            50003 La sucursal no existe, 50004 El rol no existe o es el
            rol Cliente, 50005 El nombre de usuario ya existe, 50006 El
            tipo de teléfono no es válido
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_crear_usuario_empleado
    @nombre NVARCHAR(60),
    @segundo_nombre NVARCHAR(60) = NULL,
    @apellido NVARCHAR(60),
    @segundo_apellido NVARCHAR(60) = NULL,
    @correo NVARCHAR(120),
    @telefono NVARCHAR(25),
    @tipo_telefono NVARCHAR(1),
    @cargo_id INT,
    @sucursal_id INT,
    @rol_id INT,
    @nombre_usuario NVARCHAR(50),
    @contrasena_hash NVARCHAR(255),
    @fecha_contratacion DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_cliente_id INT = 16;
    DECLARE @persona_id INT, @empleado_id INT, @usuario_id INT;
    DECLARE @codigo NVARCHAR(20);

    -- 1. Validaciones (antes de escribir nada)
    IF EXISTS (SELECT 1 FROM dbo.persona p WHERE p.correo = @correo)
        THROW 50001, N'El correo ya está registrado.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.cargo c WHERE c.id = @cargo_id)
        THROW 50002, N'El cargo no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50003, N'La sucursal no existe.', 1;

    IF @rol_id = @rol_cliente_id OR NOT EXISTS (SELECT 1 FROM dbo.rol r WHERE r.id = @rol_id)
        THROW 50004, N'El rol no existe o es el rol Cliente.', 1;

    IF EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.nombre_usuario = @nombre_usuario)
        THROW 50005, N'El nombre de usuario ya existe.', 1;

    IF @tipo_telefono IS NULL OR @tipo_telefono NOT IN (N'P', N'L', N'F')
        THROW 50006, N'El tipo de teléfono no es válido; use P, L o F.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.persona (nombre, segundo_nombre, apellido, segundo_apellido, correo)
            VALUES (@nombre, @segundo_nombre, @apellido, @segundo_apellido, @correo);
            SET @persona_id = SCOPE_IDENTITY();

            INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES (@telefono, @persona_id, @tipo_telefono);

            -- Código consecutivo: EMP-001, EMP-002…
            SELECT @codigo = CONCAT(N'EMP-', RIGHT(CONCAT(N'000', ISNULL(MAX(e.id), 0) + 1), 3))
            FROM dbo.empleado e WITH (UPDLOCK, HOLDLOCK);

            INSERT INTO dbo.empleado (codigo_empleado, fecha_contratacion, persona_id, cargo_id, sucursal_id)
            VALUES (@codigo, ISNULL(@fecha_contratacion, CAST(GETDATE() AS DATE)), @persona_id, @cargo_id, @sucursal_id);
            SET @empleado_id = SCOPE_IDENTITY();

            INSERT INTO dbo.usuario (nombre_usuario, contrasena_hash, persona_id, rol_id)
            VALUES (@nombre_usuario, @contrasena_hash, @persona_id, @rol_id);
            SET @usuario_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @empleado_id AS empleado_id, @codigo AS codigo_empleado, @persona_id AS persona_id, @usuario_id AS usuario_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
