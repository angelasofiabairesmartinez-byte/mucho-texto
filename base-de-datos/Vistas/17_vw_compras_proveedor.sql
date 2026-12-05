CREATE OR ALTER VIEW dbo.vw_compras_proveedor
AS
SELECT
    c.id                                    AS compra_proveedor_id,
    c.fecha_compra,
    c.numero_factura,
    c.proveedor_id,
    pr.nombre                               AS proveedor,
    c.empleado_id,
    CONCAT_WS(' ', pe.nombre, pe.apellido)  AS empleado,
    ISNULL(d.libros, 0)                     AS libros,
    ISNULL(d.unidades, 0)                   AS unidades,
    ISNULL(d.total, 0)                      AS total
FROM dbo.compraproveedor c
INNER JOIN dbo.proveedor pr ON pr.id = c.proveedor_id
INNER JOIN dbo.empleado em  ON em.id = c.empleado_id
INNER JOIN dbo.persona pe   ON pe.id = em.persona_id
LEFT JOIN (
    SELECT dc.compra_proveedor_id,
           COUNT(*)                         AS libros,
           SUM(dc.cantidad)                 AS unidades,
           SUM(dc.cantidad * dc.costo_unitario) AS total
    FROM dbo.detallecompra dc
    GROUP BY dc.compra_proveedor_id
) d ON d.compra_proveedor_id = c.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Compras a proveedores con su total, libros, unidades y el empleado que las registró.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_compras_proveedor';
GO
