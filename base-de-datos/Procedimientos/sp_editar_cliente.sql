/* ============================================================
   Procedimiento: dbo.sp_editar_cliente
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Edita los datos de un cliente desde el mostrador
                (RF-16.3) en una transacción: persona, teléfono principal,
                tipo de cliente y correo de inicio de sesión. Cada cambio
                queda en historialcliente.
   Parámetros: @cliente_id, @nombre, @segundo_nombre, @apellido,
               @segundo_apellido, @correo, @genero (M o F),
               @fecha_nacimiento, @telefono, @tipo_telefono (P, L o F),
               @tipo_cliente_id, @empleado_id (quien edita; opcional)
   Devuelve: cliente_id, cambios (cantidad de datos que cambiaron)
   Errores: 50001 El cliente no existe, 50002 El correo ya lo usa otra
            persona, 50003 El tipo de cliente no existe, 50004 El tipo
            de teléfono no es válido, 50005 El género no es válido,
            50006 El empleado no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_editar_cliente
    @cliente_id INT,
    @nombre NVARCHAR(60),
    @segundo_nombre NVARCHAR(60) = NULL,
    @apellido NVARCHAR(60),
    @segundo_apellido NVARCHAR(60) = NULL,
    @correo NVARCHAR(120),
    @genero NCHAR(1) = NULL,
    @fecha_nacimiento DATE = NULL,
    @telefono NVARCHAR(25),
    @tipo_telefono NVARCHAR(1),
    @tipo_cliente_id INT,
    @empleado_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @persona_id INT;
    DECLARE @tipo_anterior INT;
    DECLARE @telefono_id INT;
    DECLARE @cambios TABLE (tipo_cambio NVARCHAR(50), descripcion NVARCHAR(250));

    -- 1. Validaciones (antes de escribir nada)
    SELECT @persona_id = c.persona_id, @tipo_anterior = c.tipo_cliente_id
    FROM dbo.cliente c
    WHERE c.id = @cliente_id;

    IF @persona_id IS NULL
        THROW 50001, N'El cliente no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.persona p WHERE p.correo = @correo AND p.id <> @persona_id)
        THROW 50002, N'El correo ya lo usa otra persona.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id)
        THROW 50003, N'El tipo de cliente no existe.', 1;

    IF @tipo_telefono IS NULL OR @tipo_telefono NOT IN (N'P', N'L', N'F')
        THROW 50004, N'El tipo de teléfono no es válido; use P, L o F.', 1;

    IF @genero IS NOT NULL AND @genero NOT IN (N'M', N'F')
        THROW 50005, N'El género no es válido; use M o F.', 1;

    IF @empleado_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50006, N'El empleado no existe.', 1;

    -- Qué cambió (para el historial)
    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Actualización de datos personales',
           LEFT(CONCAT(N'Nombre: ', CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido),
                       N' → ', CONCAT_WS(N' ', @nombre, @segundo_nombre, @apellido, @segundo_apellido)), 250)
    FROM dbo.persona p
    WHERE p.id = @persona_id
      AND (p.nombre <> @nombre OR p.apellido <> @apellido
           OR ISNULL(p.segundo_nombre, N'') <> ISNULL(@segundo_nombre, N'')
           OR ISNULL(p.segundo_apellido, N'') <> ISNULL(@segundo_apellido, N'')
           OR ISNULL(p.genero, N'') <> ISNULL(@genero, N'')
           OR ISNULL(p.fecha_nacimiento, '19000101') <> ISNULL(@fecha_nacimiento, '19000101'));

    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Actualización de correo', LEFT(CONCAT(N'Correo: ', ISNULL(p.correo, N'sin correo'), N' → ', @correo), 250)
    FROM dbo.persona p
    WHERE p.id = @persona_id AND ISNULL(p.correo, N'') <> @correo;

    SELECT TOP (1) @telefono_id = t.id FROM dbo.telefono t WHERE t.persona_id = @persona_id ORDER BY t.id;

    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Actualización de teléfono', LEFT(CONCAT(N'Teléfono: ', ISNULL(t.numero, N'ninguno'), N' → ', @telefono, N' (', @tipo_telefono, N')'), 250)
    FROM (SELECT 1 AS x) uno
      LEFT JOIN dbo.telefono t ON t.id = @telefono_id
    WHERE t.id IS NULL OR t.numero <> @telefono OR t.tipo <> @tipo_telefono;

    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Cambio de tipo de cliente', CONCAT(N'Tipo de cliente: ', a.nombre, N' → ', n.nombre)
    FROM dbo.tipocliente a
      INNER JOIN dbo.tipocliente n ON n.id = @tipo_cliente_id
    WHERE a.id = @tipo_anterior AND @tipo_anterior <> @tipo_cliente_id;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.persona
            SET nombre = @nombre,
                segundo_nombre = @segundo_nombre,
                apellido = @apellido,
                segundo_apellido = @segundo_apellido,
                correo = @correo,
                genero = @genero,
                fecha_nacimiento = @fecha_nacimiento
            WHERE id = @persona_id;

            -- El correo también es el de inicio de sesión
            UPDATE au
            SET email = @correo
            FROM dbo.auth_user au
              INNER JOIN dbo.usuario u ON u.id = au.usuarioId
            WHERE u.persona_id = @persona_id AND au.email <> @correo;

            IF @telefono_id IS NULL
                INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES (@telefono, @persona_id, @tipo_telefono);
            ELSE
                UPDATE dbo.telefono SET numero = @telefono, tipo = @tipo_telefono WHERE id = @telefono_id;

            UPDATE dbo.cliente SET tipo_cliente_id = @tipo_cliente_id WHERE id = @cliente_id;

            INSERT INTO dbo.historialcliente (cliente_id, empleado_id, tipo_cambio, descripcion)
            SELECT @cliente_id, @empleado_id, c.tipo_cambio, c.descripcion FROM @cambios c;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @cliente_id AS cliente_id,
               (SELECT COUNT(*) FROM @cambios) AS cambios;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
