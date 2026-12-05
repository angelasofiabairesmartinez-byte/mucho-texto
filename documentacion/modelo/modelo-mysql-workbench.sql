-- Modelo relacional de Mucho Texto (57 tablas) para MySQL Workbench.
-- Generado desde base-de-datos/DDL (SQL Server) con scripts/generar-modelo-mysql.mjs.
-- Abrir en MySQL Workbench: File > Import > Reverse Engineer MySQL Create Script.
-- Solo sirve para dibujar el modelo; la base real es SQL Server.
SET FOREIGN_KEY_CHECKS = 0;
CREATE SCHEMA IF NOT EXISTS biblioteca_libreria DEFAULT CHARACTER SET utf8mb4;
USE biblioteca_libreria;

CREATE TABLE cargo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(50) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(150) NULL COMMENT 'Descripción complementaria del registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_cargo_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Contiene los cargos que pueden ocupar los empleados.';

CREATE TABLE persona (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único de la persona.',
  nombre VARCHAR(60) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  segundo_nombre VARCHAR(60) NULL COMMENT 'Segundo nombre de la persona, si lo tiene.',
  apellido VARCHAR(60) NOT NULL COMMENT 'Primer apellido de la persona.',
  segundo_apellido VARCHAR(60) NULL COMMENT 'Segundo apellido de la persona, si lo tiene.',
  correo VARCHAR(120) NULL COMMENT 'Dirección de correo electrónico de contacto.',
  genero CHAR(1) NULL COMMENT 'M: Masculino; F: Femenino',
  fecha_nacimiento DATE NULL COMMENT 'Fecha de nacimiento de la persona.',
  PRIMARY KEY (id),
  UNIQUE INDEX UX_persona_correo (correo),
  CONSTRAINT CK_persona_genero CHECK (genero IS NULL OR genero IN ('M', 'F'))
) ENGINE = InnoDB COMMENT = 'Guarda los datos personales comunes de clientes, empleados y autores.';

CREATE TABLE empleado (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  codigo_empleado VARCHAR(20) NOT NULL COMMENT 'Código único asignado al empleado.',
  fecha_contratacion DATE NOT NULL COMMENT 'Fecha en que comenzó la relación laboral del empleado.',
  persona_id INT NOT NULL COMMENT 'Identificador de la persona relacionada con este registro.',
  cargo_id INT NOT NULL COMMENT 'Identificador del cargo asignado al empleado.',
  sucursal_id INT NULL COMMENT 'Sucursal donde trabaja el empleado (la llave foránea se crea en 014_sucursal.sql).',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_empleado_codigo_empleado (codigo_empleado),
  UNIQUE INDEX UQ_empleado_persona_id (persona_id),
  CONSTRAINT fk_empleado_cargo FOREIGN KEY (cargo_id) REFERENCES cargo (id),
  CONSTRAINT fk_empleado_persona FOREIGN KEY (persona_id) REFERENCES persona (id)
) ENGINE = InnoDB COMMENT = 'Registra a las personas que trabajan en la biblioteca o librería.';

CREATE TABLE rol (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(50) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(200) NULL COMMENT 'Descripción complementaria del registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_rol_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Define los roles que determinan el nivel de acceso al sistema.';

CREATE TABLE usuario (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre_usuario VARCHAR(50) NOT NULL COMMENT 'Nombre utilizado para iniciar sesión.',
  contrasena_hash VARCHAR(255) NOT NULL COMMENT 'Hash de la contraseña de acceso; no debe almacenarse la contraseña en texto plano.',
  persona_id INT NOT NULL COMMENT 'Identificador de la persona (empleado o cliente) propietaria de la cuenta de usuario.',
  rol_id INT NOT NULL COMMENT 'Identificador del rol asignado al usuario.',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se creó el registro.',
  estado SMALLINT NOT NULL DEFAULT 1 COMMENT '1: Activo; 0: Inactivo',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_usuario_nombre_usuario (nombre_usuario),
  UNIQUE INDEX UQ_usuario_persona_id (persona_id),
  CONSTRAINT CK_usuario_estado CHECK (estado IN (0, 1)),
  CONSTRAINT fk_usuario_persona FOREIGN KEY (persona_id) REFERENCES persona (id),
  CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES rol (id)
) ENGINE = InnoDB COMMENT = 'Registra las cuentas de acceso de empleados y clientes.';

CREATE TABLE auditoria (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro de auditoría.',
  usuario_id INT NULL COMMENT 'Identificador de usuario relacionado con este registro.',
  fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que ocurrió la acción.',
  accion VARCHAR(50) NOT NULL COMMENT 'Tipo de acción realizada en el sistema.',
  tabla_afectada VARCHAR(100) NOT NULL COMMENT 'Nombre de la tabla en la que se realizó la acción.',
  registro_id VARCHAR(100) NULL COMMENT 'Identificador del registro afectado por la acción.',
  detalle VARCHAR(500) NULL COMMENT 'Información complementaria sobre la acción o el registro.',
  PRIMARY KEY (id),
  CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE = InnoDB COMMENT = 'Conserva el registro de acciones importantes realizadas en el sistema.';

CREATE TABLE autor (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_registro DATE NULL COMMENT 'Fecha en que se registró la información.',
  persona_id INT NOT NULL COMMENT 'Identificador de la persona relacionada con este registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_autor_persona_id (persona_id),
  CONSTRAINT fk_autor_persona FOREIGN KEY (persona_id) REFERENCES persona (id)
) ENGINE = InnoDB COMMENT = 'Registra a las personas que figuran como autores.';

CREATE TABLE categoria (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(80) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(200) NULL COMMENT 'Descripción complementaria del registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_categoria_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Clasifica los libros por tema o área.';

CREATE TABLE tipocliente (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(40) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(150) NULL COMMENT 'Descripción complementaria del registro.',
  limite_prestamos SMALLINT NOT NULL DEFAULT 3 COMMENT 'Cantidad máxima de ejemplares que el cliente puede tener prestados al mismo tiempo.',
  limite_renovaciones SMALLINT NOT NULL DEFAULT 1 COMMENT 'Cantidad máxima de veces que el cliente puede renovar un mismo préstamo.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_tipocliente_nombre (nombre),
  CONSTRAINT CK_tipocliente_limite_prestamos CHECK (limite_prestamos BETWEEN 0 AND 20),
  CONSTRAINT CK_tipocliente_limite_renovaciones CHECK (limite_renovaciones BETWEEN 0 AND 5)
) ENGINE = InnoDB COMMENT = 'Define las categorías de clientes de la biblioteca o librería.';

CREATE TABLE cliente (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_registro DATE NOT NULL COMMENT 'Fecha en que se registró la información.',
  persona_id INT NOT NULL COMMENT 'Identificador de la persona relacionada con este registro.',
  tipo_cliente_id INT NOT NULL COMMENT 'Identificador de la categoría asignada al cliente.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_cliente_persona_id (persona_id),
  CONSTRAINT fk_cliente_persona FOREIGN KEY (persona_id) REFERENCES persona (id),
  CONSTRAINT fk_cliente_tipo FOREIGN KEY (tipo_cliente_id) REFERENCES tipocliente (id)
) ENGINE = InnoDB COMMENT = 'Registra a las personas inscritas como clientes.';

CREATE TABLE proveedor (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(100) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  telefono VARCHAR(25) NULL COMMENT 'Número telefónico de contacto.',
  correo VARCHAR(120) NULL COMMENT 'Dirección de correo electrónico de contacto.',
  direccion VARCHAR(180) NULL COMMENT 'Dirección física o ubicación de contacto.',
  PRIMARY KEY (id)
) ENGINE = InnoDB COMMENT = 'Registra los proveedores a los que se compran libros.';

CREATE TABLE compraproveedor (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_compra DATE NOT NULL COMMENT 'Fecha en que se realizó la compra al proveedor.',
  numero_factura VARCHAR(40) NULL COMMENT 'Número de factura emitida por el proveedor.',
  proveedor_id INT NOT NULL COMMENT 'Identificador del proveedor relacionado con la compra.',
  empleado_id INT NOT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  PRIMARY KEY (id),
  CONSTRAINT fk_compra_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id),
  CONSTRAINT fk_compra_proveedor FOREIGN KEY (proveedor_id) REFERENCES proveedor (id)
) ENGINE = InnoDB COMMENT = 'Registra las compras realizadas a proveedores.';

CREATE TABLE credencial (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_registro DATE NOT NULL COMMENT 'Fecha en que se registró la información.',
  fecha_vencimiento DATE NULL COMMENT 'Fecha límite o de vencimiento del registro.',
  estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVA' COMMENT 'Estado de la credencial: ACTIVA, VENCIDA o SUSPENDIDA.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente relacionado con el registro.',
  empleado_id INT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  PRIMARY KEY (id),
  CONSTRAINT CK_credencial_estado CHECK (estado IN ('ACTIVA', 'VENCIDA', 'SUSPENDIDA')),
  CONSTRAINT fk_credencial_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_credencial_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id)
) ENGINE = InnoDB COMMENT = 'Controla las credenciales asignadas a los clientes.';

CREATE TABLE sucursal (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(80) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  direccion VARCHAR(180) NOT NULL COMMENT 'Dirección física o ubicación de contacto.',
  telefono VARCHAR(25) NULL COMMENT 'Número telefónico de contacto.',
  PRIMARY KEY (id)
) ENGINE = InnoDB COMMENT = 'Registra las sucursales de la biblioteca-librería.';

CREATE TABLE estante (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  codigo VARCHAR(20) NOT NULL COMMENT 'Código interno para identificar el registro.',
  sucursal_id INT NOT NULL COMMENT 'Identificador de la sucursal relacionada con el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_estante_codigo_sucursal_id (codigo, sucursal_id),
  CONSTRAINT fk_estante_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal (id)
) ENGINE = InnoDB COMMENT = 'Organiza los estantes ubicados dentro de una sucursal.';

CREATE TABLE cubiculo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  codigo VARCHAR(20) NOT NULL COMMENT 'Código interno para identificar el registro.',
  estante_id INT NOT NULL COMMENT 'Identificador del estante al que pertenece el cubículo.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_cubiculo_codigo_estante_id (codigo, estante_id),
  CONSTRAINT fk_cubiculo_estante FOREIGN KEY (estante_id) REFERENCES estante (id)
) ENGINE = InnoDB COMMENT = 'Identifica los cubículos o espacios de ubicación dentro de un estante.';

CREATE TABLE descuento (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(80) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(250) NULL COMMENT 'Descripción complementaria del registro.',
  tipo_descuento VARCHAR(20) NOT NULL COMMENT 'Forma de cálculo del descuento: PORCENTAJE o MONTO_FIJO.',
  valor DECIMAL(10,2) NOT NULL COMMENT 'Valor del descuento, según el tipo configurado.',
  fecha_inicio DATE NOT NULL COMMENT 'Fecha desde la que comienza la vigencia.',
  fecha_fin DATE NULL COMMENT 'Fecha hasta la que se mantiene la vigencia.',
  estado SMALLINT NOT NULL DEFAULT 1 COMMENT '1: Activo; 0: Inactivo',
  tipo_cliente_id INT NULL COMMENT 'Tipo de cliente al que se limita el descuento. NULL: aplica a cualquier tipo de cliente.',
  categoria_id INT NULL COMMENT 'Categoría de libros a la que se limita el descuento. NULL: aplica a cualquier libro.',
  PRIMARY KEY (id),
  CONSTRAINT CK_descuento_estado CHECK (estado IN (0, 1)),
  CONSTRAINT CK_descuento_valor CHECK (valor >= 0),
  CONSTRAINT CK_descuento_tipo_descuento CHECK (tipo_descuento IN ('PORCENTAJE', 'MONTO_FIJO')),
  CONSTRAINT fk_descuento_tipocliente FOREIGN KEY (tipo_cliente_id) REFERENCES tipocliente (id),
  CONSTRAINT fk_descuento_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id)
) ENGINE = InnoDB COMMENT = 'Define los descuentos que pueden aplicarse en la facturación.';

CREATE TABLE editorial (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(100) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_editorial_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Guarda las editoriales que publican las ediciones de los libros.';

CREATE TABLE formatolibro (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(40) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_formatolibro_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Define los formatos disponibles de publicación de los libros.';

CREATE TABLE idioma (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(50) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_idioma_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Contiene los idiomas en los que se publican los libros.';

CREATE TABLE edicion (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  numero_edicion VARCHAR(30) NULL COMMENT 'Número o denominación de la edición.',
  anio_publicacion DECIMAL(4,0) NULL COMMENT 'Año en que se publicó la edición.',
  isbn VARCHAR(20) NULL COMMENT 'Número ISBN que identifica la edición publicada.',
  editorial_id INT NOT NULL COMMENT 'Identificador de la editorial de la edición.',
  idioma_id INT NOT NULL COMMENT 'Identificador del idioma de la edición.',
  formato_libro_id INT NOT NULL COMMENT 'Identificador del formato de la edición.',
  PRIMARY KEY (id),
  UNIQUE INDEX UX_edicion_isbn (isbn),
  CONSTRAINT fk_edicion_editorial FOREIGN KEY (editorial_id) REFERENCES editorial (id),
  CONSTRAINT fk_edicion_formato FOREIGN KEY (formato_libro_id) REFERENCES formatolibro (id),
  CONSTRAINT fk_edicion_idioma FOREIGN KEY (idioma_id) REFERENCES idioma (id)
) ENGINE = InnoDB COMMENT = 'Guarda los datos editoriales de cada edición de un libro.';

CREATE TABLE libro (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  titulo VARCHAR(180) NOT NULL COMMENT 'Título con el que se identifica el libro.',
  descripcion TEXT NULL COMMENT 'Descripción complementaria del registro.',
  edicion_id INT NOT NULL COMMENT 'Identificador de la edición a la que pertenece el libro.',
  precio_venta DECIMAL(10,2) NULL COMMENT 'Precio de venta al público vigente del libro.',
  permite_digital SMALLINT NOT NULL DEFAULT 0 COMMENT '1: Tiene derechos para lectura digital y audiolibro; 0: Solo formato físico',
  ruta_portada VARCHAR(300) NULL COMMENT 'Ruta o URL de la imagen de portada que se muestra en el catálogo.',
  PRIMARY KEY (id),
  CONSTRAINT CK_libro_precio_venta CHECK (precio_venta IS NULL OR precio_venta >= 0),
  CONSTRAINT CK_libro_permite_digital CHECK (permite_digital IN (0, 1)),
  CONSTRAINT fk_libro_edicion FOREIGN KEY (edicion_id) REFERENCES edicion (id)
) ENGINE = InnoDB COMMENT = 'Contiene la información bibliográfica general de cada título.';

CREATE TABLE detallecompra (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único de la línea de detalle de la compra.',
  compra_proveedor_id INT NOT NULL COMMENT 'Identificador de la compra al proveedor a la que pertenece el detalle.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro relacionado con el registro.',
  cantidad INT NOT NULL COMMENT 'Cantidad registrada para la operación.',
  costo_unitario DECIMAL(10,2) NOT NULL COMMENT 'Costo de adquisición por unidad comprada.',
  PRIMARY KEY (id),
  CONSTRAINT CK_detallecompra_cantidad CHECK (cantidad > 0),
  CONSTRAINT fk_detallecompra_compra FOREIGN KEY (compra_proveedor_id) REFERENCES compraproveedor (id),
  CONSTRAINT fk_detallecompra_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Detalla los libros y cantidades incluidos en cada compra.';

CREATE TABLE estadoejemplar (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(30) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(120) NULL COMMENT 'Descripción complementaria del registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_estadoejemplar_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Define los estados en que puede encontrarse un ejemplar físico.';

CREATE TABLE ejemplar (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  codigo_barras VARCHAR(40) NOT NULL COMMENT 'Código de barras único del ejemplar físico.',
  fecha_adquisicion DATE NULL COMMENT 'Fecha en que se adquirió el ejemplar.',
  precio_adquisicion DECIMAL(10,2) NULL COMMENT 'Costo de adquisición del ejemplar físico.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro relacionado con el registro.',
  cubiculo_id INT NULL COMMENT 'Identificador del cubículo donde se ubica el ejemplar.',
  estado_ejemplar_id INT NOT NULL COMMENT 'Identificador del estado actual del ejemplar.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_ejemplar_codigo_barras (codigo_barras),
  CONSTRAINT fk_ejemplar_cubiculo FOREIGN KEY (cubiculo_id) REFERENCES cubiculo (id),
  CONSTRAINT fk_ejemplar_estado FOREIGN KEY (estado_ejemplar_id) REFERENCES estadoejemplar (id),
  CONSTRAINT fk_ejemplar_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Registra cada copia física de un libro y su ubicación.';

CREATE TABLE estadoprestamo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(30) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  descripcion VARCHAR(120) NULL COMMENT 'Descripción complementaria del registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_estadoprestamo_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Define los estados posibles de un préstamo.';

CREATE TABLE prestamo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_prestamo DATE NOT NULL COMMENT 'Fecha en que se realizó el préstamo.',
  fecha_vencimiento DATE NOT NULL COMMENT 'Fecha límite o de vencimiento del registro.',
  observacion VARCHAR(200) NULL COMMENT 'Notas adicionales relacionadas con el registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente relacionado con el registro.',
  empleado_id INT NOT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  estado_prestamo_id INT NOT NULL COMMENT 'Identificador del estado actual del préstamo.',
  numero_renovaciones SMALLINT NOT NULL DEFAULT 0 COMMENT 'Cantidad de veces que se ha renovado el préstamo; no puede superar el límite del tipo de cliente.',
  PRIMARY KEY (id),
  CONSTRAINT fk_prestamo_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_prestamo_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id),
  CONSTRAINT fk_prestamo_estado FOREIGN KEY (estado_prestamo_id) REFERENCES estadoprestamo (id)
) ENGINE = InnoDB COMMENT = 'Registra los préstamos realizados a los clientes.';

CREATE TABLE detalleprestamo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del detalle del préstamo.',
  prestamo_id INT NOT NULL COMMENT 'Identificador del préstamo relacionado con el registro.',
  ejemplar_id INT NOT NULL COMMENT 'Identificador del ejemplar físico relacionado con el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_detalleprestamo_prestamo_id_ejemplar_id (prestamo_id, ejemplar_id),
  CONSTRAINT fk_detalleprestamo_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES ejemplar (id),
  CONSTRAINT fk_detalleprestamo_prestamo FOREIGN KEY (prestamo_id) REFERENCES prestamo (id)
) ENGINE = InnoDB COMMENT = 'Identifica los ejemplares incluidos en cada préstamo.';

CREATE TABLE devolucion (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_devolucion DATETIME NOT NULL COMMENT 'Fecha y hora en que se registró la devolución.',
  observacion VARCHAR(200) NULL COMMENT 'Notas adicionales relacionadas con el registro.',
  empleado_id INT NOT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  PRIMARY KEY (id),
  CONSTRAINT fk_devolucion_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id)
) ENGINE = InnoDB COMMENT = 'Registra la devolución de ejemplares prestados.';

CREATE TABLE detalledevolucion (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del detalle de devolución.',
  devolucion_id INT NOT NULL COMMENT 'Identificador de devolucion relacionado con este registro.',
  detalle_prestamo_id INT NOT NULL COMMENT 'Identificador del detalle de préstamo relacionado.',
  condicion_entrega VARCHAR(40) NOT NULL COMMENT 'Condición en que se recibió el ejemplar devuelto.',
  observacion VARCHAR(200) NULL COMMENT 'Notas adicionales relacionadas con el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_detalledevolucion_detalle_prestamo_id (detalle_prestamo_id),
  CONSTRAINT fk_detalledevolucion_detalleprestamo FOREIGN KEY (detalle_prestamo_id) REFERENCES detalleprestamo (id),
  CONSTRAINT fk_detalledevolucion_devolucion FOREIGN KEY (devolucion_id) REFERENCES devolucion (id)
) ENGINE = InnoDB COMMENT = 'Detalla los ejemplares devueltos y su condición de entrega.';

CREATE TABLE factura (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha DATETIME NOT NULL COMMENT 'Fecha y hora en que se emitió la factura.',
  cliente_id INT NULL COMMENT 'Identificador del cliente relacionado con el registro.',
  empleado_id INT NOT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  canal VARCHAR(1) NOT NULL DEFAULT 'T' COMMENT 'T: Tienda; L: En línea',
  PRIMARY KEY (id),
  CONSTRAINT CK_factura_canal CHECK (canal IN ('T', 'L')),
  CONSTRAINT fk_factura_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_factura_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id)
) ENGINE = InnoDB COMMENT = 'Registra las ventas facturadas a clientes.';

CREATE TABLE impuesto (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(80) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  porcentaje DECIMAL(5,2) NOT NULL COMMENT 'Porcentaje definido para el impuesto.',
  fecha_inicio DATE NOT NULL COMMENT 'Fecha desde la que comienza la vigencia.',
  fecha_fin DATE NULL COMMENT 'Fecha hasta la que se mantiene la vigencia.',
  estado SMALLINT NOT NULL DEFAULT 1 COMMENT '1: Activo; 0: Inactivo',
  PRIMARY KEY (id),
  CONSTRAINT CK_impuesto_estado CHECK (estado IN (0, 1)),
  CONSTRAINT CK_impuesto_porcentaje CHECK (porcentaje BETWEEN 0 AND 100)
) ENGINE = InnoDB COMMENT = 'Define los impuestos vigentes que se aplican en la facturación.';

CREATE TABLE detallefactura (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único de la línea de detalle de la factura.',
  factura_id INT NOT NULL COMMENT 'Identificador de la factura a la que pertenece el detalle.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro relacionado con el registro.',
  cantidad INT NOT NULL COMMENT 'Cantidad registrada para la operación.',
  precio_unitario DECIMAL(10,2) NOT NULL COMMENT 'Precio aplicado a una unidad del producto vendido.',
  descuento DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT 'Monto de descuento aplicado a la línea de factura.',
  descuento_id INT NULL COMMENT 'Identificador del descuento aplicado a la línea de factura, si corresponde.',
  impuesto_id INT NULL COMMENT 'Identificador del impuesto aplicado a la línea de factura, si corresponde.',
  monto_impuesto DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT 'Monto del impuesto calculado para esta línea de factura.',
  PRIMARY KEY (id),
  CONSTRAINT CK_detallefactura_cantidad CHECK (cantidad > 0),
  CONSTRAINT fk_detallefactura_descuento FOREIGN KEY (descuento_id) REFERENCES descuento (id),
  CONSTRAINT fk_detallefactura_factura FOREIGN KEY (factura_id) REFERENCES factura (id),
  CONSTRAINT fk_detallefactura_impuesto FOREIGN KEY (impuesto_id) REFERENCES impuesto (id),
  CONSTRAINT fk_detallefactura_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Guarda los libros, cantidades y valores correspondientes a cada línea de factura.';

CREATE TABLE formapago (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  nombre VARCHAR(40) NOT NULL COMMENT 'Nombre con el que se identifica el registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_formapago_nombre (nombre)
) ENGINE = InnoDB COMMENT = 'Define las formas de pago aceptadas.';

CREATE TABLE facturaformapago (
  factura_id INT NOT NULL COMMENT 'Identificador de la factura en la que se registra el pago.',
  forma_pago_id INT NOT NULL COMMENT 'Identificador de la forma de pago usada en la factura.',
  monto DECIMAL(10,2) NOT NULL COMMENT 'Monto monetario relacionado con la operación.',
  referencia VARCHAR(80) NULL COMMENT 'Número o dato de referencia del pago.',
  PRIMARY KEY (factura_id, forma_pago_id),
  CONSTRAINT fk_facturaformapago_factura FOREIGN KEY (factura_id) REFERENCES factura (id),
  CONSTRAINT fk_facturaformapago_forma FOREIGN KEY (forma_pago_id) REFERENCES formapago (id)
) ENGINE = InnoDB COMMENT = 'Relaciona las facturas con sus formas de pago y montos abonados.';

CREATE TABLE historialcliente (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente relacionado con el registro.',
  empleado_id INT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  fecha_cambio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se registró el cambio.',
  tipo_cambio VARCHAR(50) NOT NULL COMMENT 'Tipo de cambio realizado en los datos del cliente.',
  descripcion VARCHAR(250) NOT NULL COMMENT 'Descripción complementaria del registro.',
  PRIMARY KEY (id),
  CONSTRAINT fk_historialcliente_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_historialcliente_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id)
) ENGINE = InnoDB COMMENT = 'Conserva un registro de cambios relevantes relacionados con los clientes.';

CREATE TABLE historialprestamo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  prestamo_id INT NOT NULL COMMENT 'Identificador del préstamo relacionado con el registro.',
  empleado_id INT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  fecha_cambio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se registró el cambio.',
  estado_anterior VARCHAR(30) NULL COMMENT 'Estado que tenía el préstamo antes del cambio.',
  estado_nuevo VARCHAR(30) NOT NULL COMMENT 'Estado asignado al préstamo después del cambio.',
  observacion VARCHAR(250) NULL COMMENT 'Notas adicionales relacionadas con el registro.',
  PRIMARY KEY (id),
  CONSTRAINT fk_historialprestamo_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id),
  CONSTRAINT fk_historialprestamo_prestamo FOREIGN KEY (prestamo_id) REFERENCES prestamo (id)
) ENGINE = InnoDB COMMENT = 'Conserva los cambios de estado que ocurren durante un préstamo.';

CREATE TABLE incidenciaejemplar (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  ejemplar_id INT NOT NULL COMMENT 'Identificador del ejemplar físico relacionado con el registro.',
  empleado_id INT NOT NULL COMMENT 'Identificador del empleado relacionado con el registro.',
  tipo_incidencia VARCHAR(40) NOT NULL COMMENT 'Clasificación del incidente reportado.',
  fecha_reporte DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se reportó la incidencia.',
  descripcion VARCHAR(250) NOT NULL COMMENT 'Descripción complementaria del registro.',
  estado VARCHAR(30) NOT NULL DEFAULT 'ABIERTA' COMMENT 'Estado de la incidencia: ABIERTA, EN PROCESO o RESUELTA.',
  fecha_resolucion DATETIME NULL COMMENT 'Fecha en que se resolvió la incidencia, si corresponde.',
  PRIMARY KEY (id),
  CONSTRAINT CK_incidenciaejemplar_estado CHECK (estado IN ('ABIERTA', 'EN PROCESO', 'RESUELTA')),
  CONSTRAINT fk_incidencia_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES ejemplar (id),
  CONSTRAINT fk_incidencia_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id)
) ENGINE = InnoDB COMMENT = 'Registra daños, pérdidas u otros incidentes relacionados con ejemplares.';

CREATE TABLE inventariosucursal (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro de inventario por sucursal y libro.',
  sucursal_id INT NOT NULL COMMENT 'Identificador de la sucursal relacionada con el registro.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro relacionado con el registro.',
  cantidad_disponible INT NOT NULL DEFAULT 0 COMMENT 'Cantidad de unidades disponibles en la sucursal.',
  cantidad_danada INT NOT NULL DEFAULT 0 COMMENT 'Cantidad de unidades dañadas registradas en la sucursal.',
  cantidad_reservada INT NOT NULL DEFAULT 0 COMMENT 'Cantidad de unidades reservadas en la sucursal.',
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la última actualización del registro.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_inventariosucursal_sucursal_id_libro_id (sucursal_id, libro_id),
  CONSTRAINT fk_inventariosucursal_libro FOREIGN KEY (libro_id) REFERENCES libro (id),
  CONSTRAINT fk_inventariosucursal_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal (id)
) ENGINE = InnoDB COMMENT = 'Resume las cantidades de libros por sucursal.';

CREATE TABLE libroautor (
  libro_id INT NOT NULL COMMENT 'Identificador del libro que se vincula con el autor.',
  autor_id INT NOT NULL COMMENT 'Identificador del autor vinculado con el libro.',
  orden_autoria SMALLINT NULL COMMENT 'Posición del autor en la lista de autores del libro.',
  PRIMARY KEY (libro_id, autor_id),
  CONSTRAINT fk_libroautor_autor FOREIGN KEY (autor_id) REFERENCES autor (id),
  CONSTRAINT fk_libroautor_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Relaciona los libros con sus autores y conserva el orden de autoría.';

CREATE TABLE librocategoria (
  libro_id INT NOT NULL COMMENT 'Identificador del libro que se vincula con la categoría.',
  categoria_id INT NOT NULL COMMENT 'Identificador de la categoría asignada al libro.',
  PRIMARY KEY (libro_id, categoria_id),
  CONSTRAINT fk_librocat_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id),
  CONSTRAINT fk_librocat_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Relaciona cada libro con una o varias categorías.';

CREATE TABLE movimientoinventario (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del movimiento de inventario.',
  sucursal_id INT NOT NULL COMMENT 'Identificador de la sucursal donde ocurre el movimiento.',
  libro_id INT NULL COMMENT 'Identificador del libro cuyo inventario se mueve.',
  ejemplar_id INT NULL COMMENT 'Identificador del ejemplar físico relacionado con el movimiento.',
  empleado_id INT NOT NULL COMMENT 'Identificador del empleado que registra el movimiento.',
  tipo_movimiento VARCHAR(30) NOT NULL COMMENT 'Tipo de movimiento realizado en el inventario.',
  fecha_movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se registra el movimiento.',
  cantidad INT NOT NULL COMMENT 'Cantidad de ejemplares involucrados en el movimiento.',
  observacion VARCHAR(250) NULL COMMENT 'Observaciones adicionales sobre el movimiento.',
  PRIMARY KEY (id),
  CONSTRAINT fk_movinventario_libro FOREIGN KEY (libro_id) REFERENCES libro (id),
  CONSTRAINT fk_movinventario_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES ejemplar (id),
  CONSTRAINT fk_movinventario_empleado FOREIGN KEY (empleado_id) REFERENCES empleado (id),
  CONSTRAINT fk_movinventario_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal (id)
) ENGINE = InnoDB COMMENT = 'Registra entradas, salidas y ajustes de inventario.';

CREATE TABLE multa (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_generacion DATE NOT NULL COMMENT 'Fecha en que se generó la multa.',
  monto DECIMAL(10,2) NOT NULL COMMENT 'Monto monetario relacionado con la operación.',
  motivo VARCHAR(180) NOT NULL COMMENT 'Motivo por el que se generó la multa.',
  estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE' COMMENT 'Estado de la multa: PENDIENTE o PAGADA.',
  detalle_prestamo_id INT NOT NULL COMMENT 'Identificador del detalle de préstamo relacionado.',
  PRIMARY KEY (id),
  CONSTRAINT CK_multa_estado CHECK (estado IN ('PENDIENTE', 'PAGADA')),
  CONSTRAINT CK_multa_monto CHECK (monto >= 0),
  CONSTRAINT fk_multa_detalleprestamo FOREIGN KEY (detalle_prestamo_id) REFERENCES detalleprestamo (id)
) ENGINE = InnoDB COMMENT = 'Registra las multas generadas por incumplimientos de préstamos.';

CREATE TABLE pagomulta (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  fecha_pago DATETIME NOT NULL COMMENT 'Fecha y hora en que se registró el pago.',
  monto DECIMAL(10,2) NOT NULL COMMENT 'Monto monetario relacionado con la operación.',
  multa_id INT NOT NULL COMMENT 'Identificador de la multa a la que corresponde el pago.',
  forma_pago_id INT NOT NULL COMMENT 'Identificador de la forma de pago utilizada.',
  PRIMARY KEY (id),
  CONSTRAINT fk_pagomulta_forma FOREIGN KEY (forma_pago_id) REFERENCES formapago (id),
  CONSTRAINT fk_pagomulta_multa FOREIGN KEY (multa_id) REFERENCES multa (id)
) ENGINE = InnoDB COMMENT = 'Registra los pagos realizados para cancelar multas.';

CREATE TABLE resenalibro (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente relacionado con el registro.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro relacionado con el registro.',
  calificacion SMALLINT NOT NULL COMMENT 'calificación asignada por el cliente al libro. Acepta valores enteros del 1 al 5, donde 1 es la menor valoración y 5 es la mayor valoración.',
  comentario VARCHAR(500) NULL COMMENT 'Opinión escrita por el cliente.',
  fecha_resena DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha en que se registró la reseña.',
  estado SMALLINT NOT NULL DEFAULT 1 COMMENT '1: Visible; 0: Oculta',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_resenalibro_cliente_id_libro_id (cliente_id, libro_id),
  CONSTRAINT CK_resenalibro_calificacion CHECK (calificacion BETWEEN 1 AND 5),
  CONSTRAINT CK_resenalibro_estado CHECK (estado IN (0, 1)),
  CONSTRAINT fk_resenalibro_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_resenalibro_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Registra las calificaciones y opiniones de los clientes sobre los libros.';

CREATE TABLE reserva (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente relacionado con el registro.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro relacionado con el registro.',
  fecha_reserva DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se realizó la reserva.',
  fecha_vencimiento DATETIME NULL COMMENT 'Fecha límite o de vencimiento del registro.',
  estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE' COMMENT 'Estado de la reserva: PENDIENTE, ATENDIDA, VENCIDA o CANCELADA.',
  fecha_atencion DATETIME NULL COMMENT 'Fecha y hora en que se atendió la reserva.',
  tipo VARCHAR(1) NOT NULL DEFAULT 'R' COMMENT 'R: Reserva; S: Solicitud de préstamo',
  sucursal_id INT NULL COMMENT 'Sucursal donde el cliente retirará el libro (solicitudes de préstamo).',
  ejemplar_id INT NULL COMMENT 'Ejemplar apartado para el cliente mientras la solicitud está pendiente.',
  prestamo_id INT NULL COMMENT 'Préstamo generado cuando la reserva o solicitud fue atendida.',
  PRIMARY KEY (id),
  CONSTRAINT CK_reserva_estado CHECK (estado IN ('PENDIENTE', 'ATENDIDA', 'VENCIDA', 'CANCELADA')),
  CONSTRAINT CK_reserva_tipo CHECK (tipo IN ('R', 'S')),
  CONSTRAINT fk_reserva_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_reserva_libro FOREIGN KEY (libro_id) REFERENCES libro (id),
  CONSTRAINT fk_reserva_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal (id),
  CONSTRAINT fk_reserva_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES ejemplar (id),
  CONSTRAINT fk_reserva_prestamo FOREIGN KEY (prestamo_id) REFERENCES prestamo (id)
) ENGINE = InnoDB COMMENT = 'Registra las reservas de libros y las solicitudes de préstamo hechas por los clientes.';

CREATE TABLE telefono (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  numero VARCHAR(25) NOT NULL COMMENT 'Número telefónico o número de referencia, según el contexto.',
  persona_id INT NOT NULL COMMENT 'Identificador de la persona relacionada con este registro.',
  tipo VARCHAR(1) NOT NULL COMMENT 'P: Personal; L: Laboral; F: Fijo',
  PRIMARY KEY (id),
  CONSTRAINT CK_telefono_tipo CHECK (tipo IN ('P', 'L', 'F')),
  CONSTRAINT fk_telefono_persona FOREIGN KEY (persona_id) REFERENCES persona (id)
) ENGINE = InnoDB COMMENT = 'Registra los números telefónicos asociados a una persona.';

CREATE TABLE recursodigital (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del recurso digital.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro al que pertenece el recurso.',
  tipo VARCHAR(1) NOT NULL COMMENT 'T: Texto (lector digital); A: Audio (audiolibro)',
  ruta_archivo VARCHAR(300) NOT NULL COMMENT 'Ruta o URL del archivo digital (EPUB, PDF o MP3).',
  total_paginas INT NULL COMMENT 'Total de páginas del recurso de texto; NULL en audio.',
  duracion_segundos INT NULL COMMENT 'Duración total del audiolibro en segundos; NULL en texto.',
  generado_ia SMALLINT NOT NULL DEFAULT 0 COMMENT '1: Audio generado con inteligencia artificial a partir del texto; 0: Narración humana o archivo original',
  voz_narracion VARCHAR(60) NULL COMMENT 'Nombre de la voz o del narrador del audiolibro.',
  fecha_publicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que el recurso se publicó en la biblioteca digital.',
  estado SMALLINT NOT NULL DEFAULT 1 COMMENT '1: Disponible; 0: Retirado',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_recursodigital_libro_id_tipo (libro_id, tipo),
  CONSTRAINT CK_recursodigital_tipo CHECK (tipo IN ('T', 'A')),
  CONSTRAINT CK_recursodigital_generado_ia CHECK (generado_ia IN (0, 1)),
  CONSTRAINT CK_recursodigital_estado CHECK (estado IN (0, 1)),
  CONSTRAINT fk_recursodigital_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Guarda los archivos digitales de un libro: texto para el lector y audio para el audiolibro.';

CREATE TABLE capitulorecurso (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del capítulo.',
  recurso_digital_id INT NOT NULL COMMENT 'Identificador del recurso digital al que pertenece el capítulo.',
  numero SMALLINT NOT NULL COMMENT 'Número de orden del capítulo.',
  titulo VARCHAR(150) NOT NULL COMMENT 'Título del capítulo.',
  posicion_inicio INT NOT NULL COMMENT 'Página (texto) o segundo (audio) donde inicia el capítulo.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_capitulorecurso_recurso_digital_id_numero (recurso_digital_id, numero),
  CONSTRAINT CK_capitulorecurso_posicion_inicio CHECK (posicion_inicio >= 0),
  CONSTRAINT fk_capitulorecurso_recurso FOREIGN KEY (recurso_digital_id) REFERENCES recursodigital (id)
) ENGINE = InnoDB COMMENT = 'Índice de capítulos de un recurso digital para navegar en el lector o en el reproductor.';

CREATE TABLE progresolectura (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente que lee o escucha el recurso.',
  recurso_digital_id INT NOT NULL COMMENT 'Identificador del recurso digital.',
  posicion_actual INT NOT NULL DEFAULT 0 COMMENT 'Página (texto) o segundo (audio) donde se quedó el cliente.',
  porcentaje DECIMAL(5,2) NOT NULL DEFAULT 0 COMMENT 'Porcentaje de avance del recurso, de 0 a 100.',
  fecha_inicio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que el cliente abrió el recurso por primera vez.',
  fecha_ultima_lectura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la última vez que el cliente leyó o escuchó el recurso.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_progresolectura_cliente_id_recurso_digital_id (cliente_id, recurso_digital_id),
  CONSTRAINT CK_progresolectura_porcentaje CHECK (porcentaje BETWEEN 0 AND 100),
  CONSTRAINT fk_progresolectura_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_progresolectura_recurso FOREIGN KEY (recurso_digital_id) REFERENCES recursodigital (id)
) ENGINE = InnoDB COMMENT = 'Registra hasta dónde ha leído o escuchado cada cliente un recurso digital.';

CREATE TABLE notalectura (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente que creó la nota.',
  recurso_digital_id INT NOT NULL COMMENT 'Identificador del recurso digital donde se creó la nota.',
  tipo VARCHAR(1) NOT NULL COMMENT 'S: Subrayado; N: Nota; M: Marcador',
  posicion INT NOT NULL COMMENT 'Página o segundo donde se ubica la nota.',
  texto_seleccionado VARCHAR(500) NULL COMMENT 'Fragmento de texto subrayado, si corresponde.',
  nota VARCHAR(500) NULL COMMENT 'Comentario escrito por el cliente, si corresponde.',
  color VARCHAR(7) NULL COMMENT 'Color del subrayado en formato hexadecimal, por ejemplo #F5C542.',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se creó la nota.',
  PRIMARY KEY (id),
  CONSTRAINT CK_notalectura_tipo CHECK (tipo IN ('S', '', 'M')),
  CONSTRAINT fk_notalectura_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_notalectura_recurso FOREIGN KEY (recurso_digital_id) REFERENCES recursodigital (id)
) ENGINE = InnoDB COMMENT = 'Guarda los subrayados, notas y marcadores que el cliente crea en el lector digital.';

CREATE TABLE listadeseo (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del registro.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente dueño de la lista.',
  libro_id INT NOT NULL COMMENT 'Identificador del libro guardado.',
  fecha_agregado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se agregó el libro a la lista.',
  notificar_descuento SMALLINT NOT NULL DEFAULT 1 COMMENT '1: Avisar al cliente cuando el libro tenga descuento; 0: No avisar',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_listadeseo_cliente_id_libro_id (cliente_id, libro_id),
  CONSTRAINT CK_listadeseo_notificar_descuento CHECK (notificar_descuento IN (0, 1)),
  CONSTRAINT fk_listadeseo_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
  CONSTRAINT fk_listadeseo_libro FOREIGN KEY (libro_id) REFERENCES libro (id)
) ENGINE = InnoDB COMMENT = 'Registra los libros que cada cliente guarda en su lista de deseos.';

CREATE TABLE notificacion (
  id INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador único de la notificación.',
  cliente_id INT NOT NULL COMMENT 'Identificador del cliente que recibe la notificación.',
  tipo VARCHAR(1) NOT NULL COMMENT 'V: Vencimiento de préstamo; R: Reserva disponible; M: Multa; D: Descuento en lista de deseos; G: General',
  titulo VARCHAR(100) NOT NULL COMMENT 'Título corto de la notificación.',
  mensaje VARCHAR(300) NOT NULL COMMENT 'Texto completo de la notificación.',
  referencia_id INT NULL COMMENT 'Identificador del préstamo, reserva, multa o libro al que se refiere la notificación, según el tipo.',
  fecha_envio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora en que se envió la notificación.',
  leida SMALLINT NOT NULL DEFAULT 0 COMMENT '1: Leída; 0: No leída',
  fecha_lectura DATETIME NULL COMMENT 'Fecha y hora en que el cliente abrió la notificación.',
  PRIMARY KEY (id),
  CONSTRAINT CK_notificacion_tipo CHECK (tipo IN ('V', 'R', 'M', 'D', 'G')),
  CONSTRAINT CK_notificacion_leida CHECK (leida IN (0, 1)),
  CONSTRAINT fk_notificacion_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id)
) ENGINE = InnoDB COMMENT = 'Guarda los avisos enviados a los clientes en la app.';

CREATE TABLE auth_user (
  id VARCHAR(36) NOT NULL COMMENT 'Identificador generado por Better Auth.',
  name VARCHAR(120) NOT NULL COMMENT 'Nombre que muestra la cuenta.',
  email VARCHAR(120) NOT NULL COMMENT 'Correo con el que se inicia sesión.',
  emailVerified TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1: Correo verificado; 0: Sin verificar',
  image VARCHAR(500) NULL COMMENT 'Dirección de la foto de perfil.',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de creación.',
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la última modificación.',
  usuarioId INT NULL COMMENT 'Usuario del sistema enlazado; de él se toman el rol y la persona.',
  PRIMARY KEY (id),
  UNIQUE INDEX UX_auth_user_usuarioId (usuarioId),
  UNIQUE INDEX UQ_auth_user_email (email),
  CONSTRAINT fk_auth_user_usuario FOREIGN KEY (usuarioId) REFERENCES usuario (id)
) ENGINE = InnoDB COMMENT = 'Cuentas de inicio de sesión de Better Auth. Cada una puede enlazarse con un usuario del sistema.';

CREATE TABLE auth_session (
  id VARCHAR(36) NOT NULL COMMENT 'Identificador generado por Better Auth.',
  expiresAt DATETIME NOT NULL COMMENT 'Fecha y hora en que vence la sesión.',
  token VARCHAR(255) NOT NULL COMMENT 'Token de la sesión que guarda la cookie.',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de creación.',
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la última modificación.',
  ipAddress VARCHAR(100) NULL COMMENT 'Dirección IP desde la que se inició sesión.',
  userAgent VARCHAR(500) NULL COMMENT 'Navegador o dispositivo desde el que se inició sesión.',
  userId VARCHAR(36) NOT NULL COMMENT 'Cuenta dueña de la sesión.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_auth_session_token (token),
  CONSTRAINT fk_auth_session_user FOREIGN KEY (userId) REFERENCES auth_user (id)
) ENGINE = InnoDB COMMENT = 'Sesiones abiertas de Better Auth.';

CREATE TABLE auth_account (
  id VARCHAR(36) NOT NULL COMMENT 'Identificador generado por Better Auth.',
  accountId VARCHAR(255) NOT NULL COMMENT 'Identificador de la cuenta en el proveedor.',
  providerId VARCHAR(100) NOT NULL COMMENT 'Proveedor de acceso: credential (correo y contraseña) o google.',
  userId VARCHAR(36) NOT NULL COMMENT 'Cuenta de Better Auth a la que pertenece.',
  accessToken TEXT NULL COMMENT 'Token de acceso entregado por el proveedor.',
  refreshToken TEXT NULL COMMENT 'Token para renovar el acceso.',
  idToken TEXT NULL COMMENT 'Token de identidad entregado por el proveedor.',
  accessTokenExpiresAt DATETIME NULL COMMENT 'Fecha y hora en que vence el token de acceso.',
  refreshTokenExpiresAt DATETIME NULL COMMENT 'Fecha y hora en que vence el token de renovación.',
  scope VARCHAR(500) NULL COMMENT 'Permisos concedidos por el proveedor.',
  password VARCHAR(255) NULL COMMENT 'Contraseña cifrada cuando el acceso es por correo.',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de creación.',
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la última modificación.',
  PRIMARY KEY (id),
  UNIQUE INDEX UQ_auth_account_providerId_accountId (providerId, accountId),
  CONSTRAINT fk_auth_account_user FOREIGN KEY (userId) REFERENCES auth_user (id)
) ENGINE = InnoDB COMMENT = 'Formas de acceso de cada cuenta de Better Auth: correo y contraseña o Google.';

CREATE TABLE auth_verification (
  id VARCHAR(36) NOT NULL COMMENT 'Identificador generado por Better Auth.',
  identifier VARCHAR(255) NOT NULL COMMENT 'A quién o a qué proceso pertenece el código.',
  value TEXT NOT NULL COMMENT 'Valor del código o del estado temporal.',
  expiresAt DATETIME NOT NULL COMMENT 'Fecha y hora en que vence el código.',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de creación.',
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la última modificación.',
  PRIMARY KEY (id)
) ENGINE = InnoDB COMMENT = 'Códigos temporales de Better Auth: verificación de correo y estado del inicio con Google.';

ALTER TABLE empleado ADD CONSTRAINT fk_empleado_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursal (id);

SET FOREIGN_KEY_CHECKS = 1;
