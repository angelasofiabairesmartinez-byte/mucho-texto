/* ============================================================
   Procedimiento: dbo.sp_renovar_credencial
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Renueva, suspende o reactiva la credencial más reciente
                de un cliente.
                RENOVAR (credencial ACTIVA o VENCIDA): queda ACTIVA con
                vencimiento a un año desde hoy.
                SUSPENDER (credencial ACTIVA): queda SUSPENDIDA.
                REACTIVAR (credencial SUSPENDIDA): queda ACTIVA con el
                mismo vencimiento.
   Parámetros: @cliente_id, @accion (RENOVAR, SUSPENDER o REACTIVAR),
               @empleado_id (opcional; queda como empleado de la credencial)
   Devuelve: credencial_id, estado, fecha_vencimiento
   Errores: 50001 El cliente no tiene credencial, 50002 La acción no es
            válida; use RENOVAR, SUSPENDER o REACTIVAR, 50003 La acción
            no se puede aplicar al estado actual de la credencial,
            50004 El empleado no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_renovar_credencial
    @cliente_id INT,
    @accion NVARCHAR(20),
    @empleado_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @accion_norm NVARCHAR(20) = UPPER(LTRIM(RTRIM(@accion)));
    DECLARE @credencial_id INT;
    DECLARE @estado NVARCHAR(20);
    DECLARE @fecha_vencimiento DATE;
    DECLARE @nuevo_estado NVARCHAR(20);
    DECLARE @nueva_fecha DATE;

    -- 1. Validaciones (antes de escribir nada)
    SELECT TOP 1 @credencial_id = c.id, @estado = c.estado, @fecha_vencimiento = c.fecha_vencimiento
    FROM dbo.credencial c
    WHERE c.cliente_id = @cliente_id
    ORDER BY c.fecha_registro DESC, c.id DESC;

    IF @credencial_id IS NULL
        THROW 50001, N'El cliente no tiene credencial.', 1;

    IF @accion_norm IS NULL OR @accion_norm NOT IN (N'RENOVAR', N'SUSPENDER', N'REACTIVAR')
        THROW 50002, N'La acción no es válida; use RENOVAR, SUSPENDER o REACTIVAR.', 1;

    IF @empleado_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50004, N'El empleado no existe.', 1;

    IF @accion_norm = N'RENOVAR' AND @estado IN (N'ACTIVA', N'VENCIDA')
    BEGIN
        SET @nuevo_estado = N'ACTIVA';
        SET @nueva_fecha = DATEADD(YEAR, 1, @hoy);
    END
    ELSE IF @accion_norm = N'SUSPENDER' AND @estado = N'ACTIVA'
    BEGIN
        SET @nuevo_estado = N'SUSPENDIDA';
        SET @nueva_fecha = @fecha_vencimiento;
    END
    ELSE IF @accion_norm = N'REACTIVAR' AND @estado = N'SUSPENDIDA'
    BEGIN
        SET @nuevo_estado = N'ACTIVA';
        SET @nueva_fecha = @fecha_vencimiento;
    END
    ELSE
        THROW 50003, N'La acción no se puede aplicar al estado actual de la credencial.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.credencial
            SET estado = @nuevo_estado,
                fecha_vencimiento = @nueva_fecha,
                empleado_id = ISNULL(@empleado_id, empleado_id)
            WHERE id = @credencial_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @credencial_id AS credencial_id,
               @nuevo_estado AS estado,
               @nueva_fecha AS fecha_vencimiento;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO