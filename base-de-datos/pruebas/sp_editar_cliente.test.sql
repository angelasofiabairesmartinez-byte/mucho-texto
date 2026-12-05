/* ============================================================
   Prueba: dbo.sp_editar_cliente
   Caso 1: se editan nombre, correo, teléfono y tipo de un cliente:
           persona, telefono y cliente quedan actualizados y cada cambio
           queda en historialcliente (dentro de una transacción que se
           revierte).
   Caso 2: el correo de otra persona lanza 50002.
   Caso 3: cliente que no existe (50001).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @r TABLE (cliente_id INT, cambios INT);
DECLARE @num INT;
DECLARE @cliente_id INT, @persona_id INT, @tipo_nuevo INT, @correo_ajeno NVARCHAR(120);
DECLARE @historial_antes INT;

SELECT TOP (1) @cliente_id = c.id, @persona_id = c.persona_id FROM dbo.cliente c ORDER BY c.id;
SELECT TOP (1) @tipo_nuevo = tc.id
FROM dbo.tipocliente tc
WHERE tc.id <> (SELECT c.tipo_cliente_id FROM dbo.cliente c WHERE c.id = @cliente_id)
ORDER BY tc.id;
SELECT TOP (1) @correo_ajeno = p.correo FROM dbo.persona p WHERE p.id <> @persona_id AND p.correo IS NOT NULL ORDER BY p.id;

IF @cliente_id IS NULL OR @tipo_nuevo IS NULL OR @correo_ajeno IS NULL
    THROW 51095, N'PRUEBA FALLIDA: no hay datos para probar la edición.', 1;

BEGIN TRANSACTION;
    SELECT @historial_antes = COUNT(*) FROM dbo.historialcliente h WHERE h.cliente_id = @cliente_id;

    INSERT INTO @r EXEC dbo.sp_editar_cliente
        @cliente_id = @cliente_id, @nombre = N'Prueba', @apellido = N'Edición',
        @correo = N'prueba.edicion@example.com', @genero = N'F',
        @telefono = N'9999-0000', @tipo_telefono = N'P', @tipo_cliente_id = @tipo_nuevo;

    IF NOT EXISTS (SELECT 1 FROM dbo.persona p
                   WHERE p.id = @persona_id AND p.nombre = N'Prueba' AND p.correo = N'prueba.edicion@example.com')
        THROW 51096, N'PRUEBA FALLIDA: la persona no quedó actualizada.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.telefono t WHERE t.persona_id = @persona_id AND t.numero = N'9999-0000')
        THROW 51097, N'PRUEBA FALLIDA: el teléfono no quedó actualizado.', 1;
    IF NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id AND c.tipo_cliente_id = @tipo_nuevo)
        THROW 51098, N'PRUEBA FALLIDA: el tipo de cliente no cambió.', 1;
    IF (SELECT COUNT(*) FROM dbo.historialcliente h WHERE h.cliente_id = @cliente_id) - @historial_antes
       <> (SELECT cambios FROM @r) OR (SELECT cambios FROM @r) < 3
        THROW 51099, N'PRUEBA FALLIDA: los cambios no quedaron en el historial.', 1;

    -- Caso 2: correo de otra persona (50002)
    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_editar_cliente
            @cliente_id = @cliente_id, @nombre = N'Prueba', @apellido = N'Edición',
            @correo = @correo_ajeno, @telefono = N'9999-0000', @tipo_telefono = N'P', @tipo_cliente_id = @tipo_nuevo;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50002
        THROW 51100, N'PRUEBA FALLIDA: debía lanzar 50002 con el correo de otra persona.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

-- Caso 3: cliente que no existe (50001)
SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_editar_cliente
        @cliente_id = -1, @nombre = N'X', @apellido = N'Y', @correo = N'x@example.com',
        @telefono = N'1', @tipo_telefono = N'P', @tipo_cliente_id = 1;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50001
    THROW 51101, N'PRUEBA FALLIDA: debía lanzar 50001 con un cliente inexistente.', 1;

PRINT N'OK sp_editar_cliente';
