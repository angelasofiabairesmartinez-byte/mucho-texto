/* ============================================================
   Función: dbo.fn_precio_con_descuento
   Autor: Ángel Fabricio          Fecha: 2026-12-02
   Descripción: Calcula el precio de venta de un libro con un descuento
                (PORCENTAJE o MONTO_FIJO) si está activo y vigente hoy.
                Si el descuento tiene categoría (categoria_id), solo se
                aplica a los libros de esa categoría. Nunca devuelve
                menos de 0.
   Parámetros: @libro_id (id del libro), @descuento_id (opcional)
   Devuelve: DECIMAL(10,2), el precio con descuento; el precio normal si no
             hay descuento o este no aplica (inactivo, fuera de vigencia o
             de otra categoría); NULL si el libro no existe o no tiene
             precio de venta
   ============================================================ */
CREATE OR ALTER FUNCTION dbo.fn_precio_con_descuento (@libro_id INT, @descuento_id INT = NULL)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @precio DECIMAL(10,2);
    DECLARE @resultado DECIMAL(10,2);

    SELECT @precio = l.precio_venta
    FROM dbo.libro l
    WHERE l.id = @libro_id;

    IF @precio IS NULL
        RETURN NULL;

    SET @resultado = @precio;

    SELECT @resultado = CASE WHEN d.tipo_descuento = N'PORCENTAJE'
                             THEN @precio - ROUND(@precio * d.valor / 100.0, 2)
                             ELSE @precio - d.valor END
    FROM dbo.descuento d
    WHERE d.id = @descuento_id
      AND d.estado = 1
      AND d.fecha_inicio <= @hoy
      AND (d.fecha_fin IS NULL OR d.fecha_fin >= @hoy)
      AND (d.categoria_id IS NULL
           OR EXISTS (SELECT 1
                      FROM dbo.librocategoria lc
                      WHERE lc.libro_id = @libro_id
                        AND lc.categoria_id = d.categoria_id));

    IF @resultado < 0
        SET @resultado = 0;

    RETURN @resultado;
END
GO