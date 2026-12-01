/* ============================================================
   Procedimiento: dbo.sp_registrar_pago_multa
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Registra un pago parcial o total de una multa. El saldo
                es el monto de la multa menos lo ya pagado; cuando queda
                en 0, la multa pasa a PAGADA.
   Parámetros: @multa_id, @monto, @forma_pago_id
   Devuelve: pago_multa_id, saldo_pendiente, estado_multa (PAGADA si el
             saldo queda en 0; si no, PENDIENTE)
   Errores: 50001 La multa no existe, 50002 La multa ya está pagada,
            50003 La forma de pago no existe, 50004 El monto debe ser
            mayor a cero y no puede superar el saldo pendiente
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_pago_multa
    @multa_id INT,
    @monto DECIMAL(10,2),
    @forma_pago_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @ahora DATETIME2(0) = CAST(GETDATE() AS DATETIME2(0));
    DECLARE @monto_multa DECIMAL(10,2);
    DECLARE @estado NVARCHAR(20);
    DECLARE @pagado DECIMAL(10,2);
    DECLARE @saldo DECIMAL(10,2);
    DECLARE @pago_multa_id INT;
    DECLARE @estado_multa NVARCHAR(20);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @monto_multa = m.monto, @estado = m.estado
    FROM dbo.multa m
    WHERE m.id = @multa_id;

    IF @estado IS NULL
        THROW 50001, N'La multa no existe.', 1;

    IF @estado = N'PAGADA'
        THROW 50002, N'La multa ya está pagada.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.formapago f WHERE f.id = @forma_pago_id)
        THROW 50003, N'La forma de pago no existe.', 1;

    SELECT @pagado = ISNULL(SUM(pm.monto), 0)
    FROM dbo.pagomulta pm
    WHERE pm.multa_id = @multa_id;

    SET @saldo = @monto_multa - @pagado;

    IF @monto IS NULL OR @monto <= 0 OR @monto > @saldo
        THROW 50004, N'El monto debe ser mayor a cero y no puede superar el saldo pendiente.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.pagomulta (fecha_pago, monto, multa_id, forma_pago_id)
            VALUES (@ahora, @monto, @multa_id, @forma_pago_id);
            SET @pago_multa_id = SCOPE_IDENTITY();

            SET @saldo = @saldo - @monto;
            SET @estado_multa = @estado;

            IF @saldo = 0
            BEGIN
                UPDATE dbo.multa SET estado = N'PAGADA' WHERE id = @multa_id;
                SET @estado_multa = N'PAGADA';
            END
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @pago_multa_id AS pago_multa_id,
               @saldo AS saldo_pendiente,
               @estado_multa AS estado_multa;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO