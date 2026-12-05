/* ============================================================
   Prueba: dbo.sp_registrar_proveedor, dbo.sp_editar_proveedor y
           dbo.sp_eliminar_proveedor
   Caso 1: se registra un proveedor, se edita y se elimina (no tiene
           compras) dentro de una transacción que se revierte.
   Caso 2: un nombre repetido lanza 50002.
   Caso 3: un proveedor con compras no se elimina (50002).
   ============================================================ */
SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @num INT;
DECLARE @r TABLE (proveedor_id INT);
DECLARE @proveedor_id INT;
DECLARE @con_compras INT = (SELECT TOP (1) c.proveedor_id FROM dbo.compraproveedor c ORDER BY c.id);
DECLARE @nombre_usado NVARCHAR(100) = (SELECT TOP (1) p.nombre FROM dbo.proveedor p ORDER BY p.id);

BEGIN TRANSACTION;
    INSERT INTO @r EXEC dbo.sp_registrar_proveedor @nombre = N'Proveedor de prueba', @telefono = N'2772-0000';
    SELECT @proveedor_id = proveedor_id FROM @r;

    EXEC dbo.sp_editar_proveedor @proveedor_id = @proveedor_id, @nombre = N'Proveedor editado', @correo = N'ventas@prueba.hn';
    IF NOT EXISTS (SELECT 1 FROM dbo.vw_proveedores v
                   WHERE v.proveedor_id = @proveedor_id AND v.nombre = N'Proveedor editado'
                     AND v.correo = N'ventas@prueba.hn' AND v.telefono IS NULL AND v.compras = 0)
        THROW 51127, N'PRUEBA FALLIDA: el proveedor no quedó editado.', 1;

    EXEC dbo.sp_eliminar_proveedor @proveedor_id = @proveedor_id;
    IF EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.id = @proveedor_id)
        THROW 51128, N'PRUEBA FALLIDA: el proveedor no se eliminó.', 1;

    SET @num = 0;
    BEGIN TRY
        EXEC dbo.sp_registrar_proveedor @nombre = @nombre_usado;
    END TRY
    BEGIN CATCH
        SET @num = ERROR_NUMBER();
    END CATCH
    IF @num <> 50002
        THROW 51129, N'PRUEBA FALLIDA: debía lanzar 50002 con un nombre repetido.', 1;
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;

SET @num = 0;
BEGIN TRY
    EXEC dbo.sp_eliminar_proveedor @proveedor_id = @con_compras;
END TRY
BEGIN CATCH
    SET @num = ERROR_NUMBER();
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
END CATCH
IF @num <> 50002
    THROW 51130, N'PRUEBA FALLIDA: debía lanzar 50002 con un proveedor que tiene compras.', 1;

PRINT N'OK proveedores';
