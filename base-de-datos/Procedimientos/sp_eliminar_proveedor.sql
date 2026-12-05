/* ============================================================
   Procedimiento: dbo.sp_eliminar_proveedor
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Elimina un proveedor que no tiene compras (RF-19.1). Si ya
                se le compró, no se borra para no perder el historial.
   Parámetros: @proveedor_id
   Devuelve: proveedor_id
   Errores: 50001 El proveedor no existe, 50002 El proveedor tiene compras
            registradas
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_eliminar_proveedor
    @proveedor_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.id = @proveedor_id)
        THROW 50001, N'El proveedor no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.compraproveedor c WHERE c.proveedor_id = @proveedor_id)
        THROW 50002, N'El proveedor tiene compras registradas; no se puede borrar para no perder el historial.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            DELETE FROM dbo.proveedor WHERE id = @proveedor_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @proveedor_id AS proveedor_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
