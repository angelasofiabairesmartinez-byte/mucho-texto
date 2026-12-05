# Modelo relacional en MySQL Workbench

`modelo-mysql-workbench.sql` tiene las 57 tablas de la base (columnas, llaves
primarias y foráneas, restricciones y los comentarios de cada columna, como
`R: Reserva; S: Solicitud de préstamo`) escritas para MySQL, solo para dibujar
el modelo en MySQL Workbench. La base real sigue siendo SQL Server.

1. MySQL Workbench → **File → Import → Reverse Engineer MySQL Create Script…**
2. Elegir `modelo-mysql-workbench.sql` y marcar **Place imported objects on a diagram**.
3. **Arrange → Autolayout** y acomodar las tablas por áreas (personas, catálogo,
   préstamos, ventas, biblioteca digital, inicio de sesión).
4. **File → Export → Export as PNG** para la imagen del modelo.

Si cambia el DDL, se vuelve a generar con `node scripts/generar-modelo-mysql.mjs`.
