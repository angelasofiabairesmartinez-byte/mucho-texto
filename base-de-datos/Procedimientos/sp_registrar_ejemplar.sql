/* ============================================================
   Procedimiento: dbo.sp_registrar_ejemplar
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Registra un ejemplar físico de un libro en una sucursal
                (RF-17.4). Queda Disponible en el cubículo indicado (o en
                el primero de la sucursal), suma 1 a las existencias de la
                sucursal y deja un movimiento ENTRADA.
   Parámetros: @libro_id, @sucursal_id, @empleado_id, @codigo_barras,
               @ubicacion (código del cubículo, ej. N'C-04', o
               N'EST-04 · C-04'; opcional), @precio_adquisicion (opcional)
   Devuelve: ejemplar_id, cantidad_disponible (existencia en la sucursal)
   Errores: 50001 El libro no existe, 50002 La sucursal no existe,
            50003 El empleado no existe, 50004 Ya existe un ejemplar con
            ese código de barras, 50005 La ubicación no existe en la
            sucursal, 50006 La sucursal no tiene estantes, 50007 El precio
            no puede ser negativo
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_ejemplar
    @libro_id INT,
    @sucursal_id INT,
    @empleado_id INT,
    @codigo_barras NVARCHAR(40),
    @ubicacion NVARCHAR(40) = NULL,
    @precio_adquisicion DECIMAL(10,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @cubiculo_id INT;
    DECLARE @ejemplar_id INT;
    DECLARE @estado_disponible INT = 1;
    SET @ubicacion = NULLIF(LTRIM(RTRIM(@ubicacion)), N'');

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50001, N'El libro no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50002, N'La sucursal no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50003, N'El empleado no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.codigo_barras = @codigo_barras)
        THROW 50004, N'Ya existe un ejemplar con ese código de barras.', 1;

    IF @precio_adquisicion < 0
        THROW 50007, N'El precio no puede ser negativo.', 1;

    -- Cubículo: el que se escribió (código del cubículo o "estante · cubículo") o el primero de la sucursal
    SELECT TOP (1) @cubiculo_id = cu.id
    FROM dbo.cubiculo cu
      INNER JOIN dbo.estante es ON es.id = cu.estante_id
    WHERE es.sucursal_id = @sucursal_id
      AND (@ubicacion IS NULL
           OR cu.codigo = @ubicacion
           OR CONCAT(es.codigo, N' · ', cu.codigo) = @ubicacion)
    ORDER BY es.codigo, cu.codigo;

    IF @cubiculo_id IS NULL AND @ubicacion IS NOT NULL
        THROW 50005, N'La ubicación no existe en la sucursal; use el código del cubículo (ej. C-04).', 1;

    IF @cubiculo_id IS NULL
        THROW 50006, N'La sucursal no tiene estantes para ubicar el ejemplar.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.ejemplar (codigo_barras, fecha_adquisicion, precio_adquisicion, libro_id, cubiculo_id, estado_ejemplar_id)
            VALUES (@codigo_barras, CAST(GETDATE() AS DATE), @precio_adquisicion, @libro_id, @cubiculo_id, @estado_disponible);
            SET @ejemplar_id = SCOPE_IDENTITY();

            UPDATE dbo.inventariosucursal
            SET cantidad_disponible = cantidad_disponible + 1, fecha_actualizacion = GETDATE()
            WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;

            IF @@ROWCOUNT = 0
                INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible)
                VALUES (@sucursal_id, @libro_id, 1);

            INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
            VALUES (@sucursal_id, @libro_id, @ejemplar_id, @empleado_id, N'ENTRADA', 1, CONCAT(N'Ejemplar nuevo ', @codigo_barras));
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @ejemplar_id AS ejemplar_id, i.cantidad_disponible
        FROM dbo.inventariosucursal i
        WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
