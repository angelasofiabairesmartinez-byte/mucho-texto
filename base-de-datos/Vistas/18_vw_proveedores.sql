CREATE OR ALTER VIEW dbo.vw_proveedores
AS
SELECT
    pr.id                                   AS proveedor_id,
    pr.nombre,
    pr.telefono,
    pr.correo,
    pr.direccion,
    ISNULL(c.compras, 0)                    AS compras,
    ISNULL(c.total_comprado, 0)             AS total_comprado,
    c.ultima_compra
FROM dbo.proveedor pr
LEFT JOIN (
    SELECT vc.proveedor_id,
           COUNT(*)                         AS compras,
           SUM(vc.total)                    AS total_comprado,
           MAX(vc.fecha_compra)             AS ultima_compra
    FROM dbo.vw_compras_proveedor vc
    GROUP BY vc.proveedor_id
) c ON c.proveedor_id = pr.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Proveedores con la cantidad de compras, el total comprado y la fecha de la última compra.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_proveedores';
GO
