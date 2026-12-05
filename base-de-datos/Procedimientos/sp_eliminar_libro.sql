/* ============================================================
   Procedimiento: dbo.sp_eliminar_libro
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Elimina un libro que se registró por error (RF-17.2).
                Solo se puede si no tiene ejemplares, existencias ni
                historial (ventas, compras, movimientos, reservas o
                recurso digital); así no se pierde ningún registro.
                Borra también su edición si ningún otro libro la usa.
   Parámetros: @libro_id
   Devuelve: libro_id
   Errores: 50001 El libro no existe, 50002 El libro tiene ejemplares
            registrados, 50003 El libro tiene existencias en alguna
            sucursal, 50004 El libro tiene historial y no se puede borrar
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_eliminar_libro
    @libro_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @edicion_id INT;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @edicion_id = l.edicion_id FROM dbo.libro l WHERE l.id = @libro_id;

    IF @edicion_id IS NULL
        THROW 50001, N'El libro no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.libro_id = @libro_id)
        THROW 50002, N'El libro tiene ejemplares registrados; cambie su estado a Descartado en lugar de borrarlo.', 1;

    IF EXISTS (SELECT 1 FROM dbo.inventariosucursal i
               WHERE i.libro_id = @libro_id AND i.cantidad_disponible + i.cantidad_danada + i.cantidad_reservada > 0)
        THROW 50003, N'El libro tiene existencias en alguna sucursal; registre su salida primero.', 1;

    IF EXISTS (SELECT 1 FROM dbo.detallefactura df WHERE df.libro_id = @libro_id)
       OR EXISTS (SELECT 1 FROM dbo.detallecompra dc WHERE dc.libro_id = @libro_id)
       OR EXISTS (SELECT 1 FROM dbo.movimientoinventario m WHERE m.libro_id = @libro_id)
       OR EXISTS (SELECT 1 FROM dbo.reserva r WHERE r.libro_id = @libro_id)
       OR EXISTS (SELECT 1 FROM dbo.recursodigital rd WHERE rd.libro_id = @libro_id)
        THROW 50004, N'El libro tiene historial (ventas, compras, movimientos, reservas o versión digital) y no se puede borrar.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            DELETE FROM dbo.listadeseo WHERE libro_id = @libro_id;
            DELETE FROM dbo.resenalibro WHERE libro_id = @libro_id;
            DELETE FROM dbo.inventariosucursal WHERE libro_id = @libro_id;
            DELETE FROM dbo.librocategoria WHERE libro_id = @libro_id;
            DELETE FROM dbo.libroautor WHERE libro_id = @libro_id;
            DELETE FROM dbo.libro WHERE id = @libro_id;

            IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.edicion_id = @edicion_id)
                DELETE FROM dbo.edicion WHERE id = @edicion_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @libro_id AS libro_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
