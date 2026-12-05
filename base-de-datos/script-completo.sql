/* ============================================================
   Mucho Texto - biblioteca_libreria
   SCRIPT COMPLETO (generado automáticamente, no editar a mano)
   Generado con: node scripts/generar-script-completo.mjs
   Orden: DDL -> Vistas -> Funciones -> Procedimientos -> DML
   ============================================================ */

-- >>> DDL/000_base_de_datos.sql
/* ============================================================
   Base de datos: biblioteca_libreria (Mucho Texto)
   Motor: Microsoft SQL Server 2017 o superior
   Bases de Datos I - Segunda entrega - Archivo 2
   Estándar de nombres: tablas y campos en minúsculas y singular;
   PK_, UQ_, fk_, CK_, DF_, IX_, vw_, fn_, trg_
   ============================================================ */

SET NOCOUNT ON;
GO

USE master;
GO

IF DB_ID(N'biblioteca_libreria') IS NOT NULL
BEGIN
    ALTER DATABASE biblioteca_libreria SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE biblioteca_libreria;
END
GO

CREATE DATABASE biblioteca_libreria COLLATE Latin1_General_100_CI_AI;
GO

USE biblioteca_libreria;
GO

-- >>> DDL/001_cargo.sql
CREATE TABLE dbo.cargo (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(150) NULL,
    CONSTRAINT PK_cargo PRIMARY KEY (id),
    CONSTRAINT UQ_cargo_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Contiene los cargos que pueden ocupar los empleados.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cargo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cargo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cargo', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cargo', @level2type = N'COLUMN', @level2name = N'descripcion';
GO

-- >>> DDL/002_persona.sql
CREATE TABLE dbo.persona (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(60) NOT NULL,
    segundo_nombre NVARCHAR(60) NULL,
    apellido NVARCHAR(60) NOT NULL,
    segundo_apellido NVARCHAR(60) NULL,
    correo NVARCHAR(120) NULL,
    genero NCHAR(1) NULL,
    fecha_nacimiento DATE NULL,
    CONSTRAINT PK_persona PRIMARY KEY (id),
    CONSTRAINT CK_persona_genero CHECK (genero IS NULL OR genero IN (N'M', N'F'))
);

GO

-- Único solo cuando hay correo: una restricción UNIQUE permite un solo NULL
-- (los autores, por ejemplo, no tienen correo)
CREATE UNIQUE INDEX UX_persona_correo ON dbo.persona (correo) WHERE correo IS NOT NULL;

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda los datos personales comunes de clientes, empleados y autores.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único de la persona.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Segundo nombre de la persona, si lo tiene.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'segundo_nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Primer apellido de la persona.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'apellido';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Segundo apellido de la persona, si lo tiene.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'segundo_apellido';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Dirección de correo electrónico de contacto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'correo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'M: Masculino; F: Femenino', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'genero';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha de nacimiento de la persona.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'persona', @level2type = N'COLUMN', @level2name = N'fecha_nacimiento';
GO

-- >>> DDL/003_empleado.sql
CREATE TABLE dbo.empleado (
    id INT IDENTITY(1,1) NOT NULL,
    codigo_empleado NVARCHAR(20) NOT NULL,
    fecha_contratacion DATE NOT NULL,
    persona_id INT NOT NULL,
    cargo_id INT NOT NULL,
    sucursal_id INT NULL,
    CONSTRAINT PK_empleado PRIMARY KEY (id),
    CONSTRAINT UQ_empleado_codigo_empleado UNIQUE (codigo_empleado),
    CONSTRAINT UQ_empleado_persona_id UNIQUE (persona_id),
    CONSTRAINT fk_empleado_cargo FOREIGN KEY (cargo_id) REFERENCES dbo.cargo (id),
    CONSTRAINT fk_empleado_persona FOREIGN KEY (persona_id) REFERENCES dbo.persona (id)
);

GO

CREATE INDEX IX_empleado_cargo_id ON dbo.empleado (cargo_id);
CREATE INDEX IX_empleado_sucursal_id ON dbo.empleado (sucursal_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra a las personas que trabajan en la biblioteca o librería.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Código único asignado al empleado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado', @level2type = N'COLUMN', @level2name = N'codigo_empleado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que comenzó la relación laboral del empleado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado', @level2type = N'COLUMN', @level2name = N'fecha_contratacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la persona relacionada con este registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado', @level2type = N'COLUMN', @level2name = N'persona_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cargo asignado al empleado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado', @level2type = N'COLUMN', @level2name = N'cargo_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Sucursal donde trabaja el empleado (la llave foránea se crea en 014_sucursal.sql).', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'empleado', @level2type = N'COLUMN', @level2name = N'sucursal_id';
GO

-- >>> DDL/004_rol.sql
CREATE TABLE dbo.rol (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(200) NULL,
    CONSTRAINT PK_rol PRIMARY KEY (id),
    CONSTRAINT UQ_rol_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define los roles que determinan el nivel de acceso al sistema.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'rol';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'rol', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'rol', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'rol', @level2type = N'COLUMN', @level2name = N'descripcion';
GO

-- >>> DDL/005_usuario.sql
CREATE TABLE dbo.usuario (
    id INT IDENTITY(1,1) NOT NULL,
    nombre_usuario NVARCHAR(50) NOT NULL,
    contrasena_hash NVARCHAR(255) NOT NULL,
    persona_id INT NOT NULL,
    rol_id INT NOT NULL,
    fecha_creacion DATETIME2(0) NOT NULL CONSTRAINT DF_usuario_fecha_creacion DEFAULT GETDATE(),
    estado SMALLINT NOT NULL CONSTRAINT DF_usuario_estado DEFAULT 1,
    CONSTRAINT PK_usuario PRIMARY KEY (id),
    CONSTRAINT UQ_usuario_nombre_usuario UNIQUE (nombre_usuario),
    CONSTRAINT UQ_usuario_persona_id UNIQUE (persona_id),
    CONSTRAINT CK_usuario_estado CHECK (estado IN (0, 1)),
    CONSTRAINT fk_usuario_persona FOREIGN KEY (persona_id) REFERENCES dbo.persona (id),
    CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES dbo.rol (id)
);

GO

CREATE INDEX IX_usuario_rol_id ON dbo.usuario (rol_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las cuentas de acceso de empleados y clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre utilizado para iniciar sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'nombre_usuario';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Hash de la contraseña de acceso; no debe almacenarse la contraseña en texto plano.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'contrasena_hash';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la persona (empleado o cliente) propietaria de la cuenta de usuario.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'persona_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del rol asignado al usuario.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'rol_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se creó el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'fecha_creacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Activo; 0: Inactivo', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'usuario', @level2type = N'COLUMN', @level2name = N'estado';
GO

-- >>> DDL/006_auditoria.sql
CREATE TABLE dbo.auditoria (
    id INT IDENTITY(1,1) NOT NULL,
    usuario_id INT NULL,
    fecha_hora DATETIME2(0) NOT NULL CONSTRAINT DF_auditoria_fecha_hora DEFAULT GETDATE(),
    accion NVARCHAR(50) NOT NULL,
    tabla_afectada NVARCHAR(100) NOT NULL,
    registro_id NVARCHAR(100) NULL,
    detalle NVARCHAR(500) NULL,
    CONSTRAINT PK_auditoria PRIMARY KEY (id),
    CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id) REFERENCES dbo.usuario (id)
);

GO

CREATE INDEX IX_auditoria_usuario_id ON dbo.auditoria (usuario_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Conserva el registro de acciones importantes realizadas en el sistema.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro de auditoría.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de usuario relacionado con este registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'usuario_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que ocurrió la acción.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'fecha_hora';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Tipo de acción realizada en el sistema.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'accion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre de la tabla en la que se realizó la acción.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'tabla_afectada';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del registro afectado por la acción.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'registro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Información complementaria sobre la acción o el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auditoria', @level2type = N'COLUMN', @level2name = N'detalle';
GO

-- >>> DDL/007_autor.sql
CREATE TABLE dbo.autor (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_registro DATE NULL,
    persona_id INT NOT NULL,
    CONSTRAINT PK_autor PRIMARY KEY (id),
    CONSTRAINT UQ_autor_persona_id UNIQUE (persona_id),
    CONSTRAINT fk_autor_persona FOREIGN KEY (persona_id) REFERENCES dbo.persona (id)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra a las personas que figuran como autores.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'autor';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'autor', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se registró la información.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'autor', @level2type = N'COLUMN', @level2name = N'fecha_registro';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la persona relacionada con este registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'autor', @level2type = N'COLUMN', @level2name = N'persona_id';
GO

-- >>> DDL/008_categoria.sql
CREATE TABLE dbo.categoria (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(80) NOT NULL,
    descripcion NVARCHAR(200) NULL,
    CONSTRAINT PK_categoria PRIMARY KEY (id),
    CONSTRAINT UQ_categoria_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Clasifica los libros por tema o área.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'categoria';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'categoria', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'categoria', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'categoria', @level2type = N'COLUMN', @level2name = N'descripcion';
GO

-- >>> DDL/009_tipocliente.sql
CREATE TABLE dbo.tipocliente (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(40) NOT NULL,
    descripcion NVARCHAR(150) NULL,
    limite_prestamos SMALLINT NOT NULL CONSTRAINT DF_tipocliente_limite_prestamos DEFAULT 3,
    limite_renovaciones SMALLINT NOT NULL CONSTRAINT DF_tipocliente_limite_renovaciones DEFAULT 1,
    CONSTRAINT PK_tipocliente PRIMARY KEY (id),
    CONSTRAINT UQ_tipocliente_nombre UNIQUE (nombre),
    CONSTRAINT CK_tipocliente_limite_prestamos CHECK (limite_prestamos BETWEEN 0 AND 20),
    CONSTRAINT CK_tipocliente_limite_renovaciones CHECK (limite_renovaciones BETWEEN 0 AND 5)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define las categorías de clientes de la biblioteca o librería.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'tipocliente';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'tipocliente', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'tipocliente', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'tipocliente', @level2type = N'COLUMN', @level2name = N'descripcion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad máxima de ejemplares que el cliente puede tener prestados al mismo tiempo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'tipocliente', @level2type = N'COLUMN', @level2name = N'limite_prestamos';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad máxima de veces que el cliente puede renovar un mismo préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'tipocliente', @level2type = N'COLUMN', @level2name = N'limite_renovaciones';
GO

-- >>> DDL/010_cliente.sql
CREATE TABLE dbo.cliente (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_registro DATE NOT NULL,
    persona_id INT NOT NULL,
    tipo_cliente_id INT NOT NULL,
    CONSTRAINT PK_cliente PRIMARY KEY (id),
    CONSTRAINT UQ_cliente_persona_id UNIQUE (persona_id),
    CONSTRAINT fk_cliente_persona FOREIGN KEY (persona_id) REFERENCES dbo.persona (id),
    CONSTRAINT fk_cliente_tipo FOREIGN KEY (tipo_cliente_id) REFERENCES dbo.tipocliente (id)
);

GO

CREATE INDEX IX_cliente_tipo_cliente_id ON dbo.cliente (tipo_cliente_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra a las personas inscritas como clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cliente';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cliente', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se registró la información.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cliente', @level2type = N'COLUMN', @level2name = N'fecha_registro';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la persona relacionada con este registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cliente', @level2type = N'COLUMN', @level2name = N'persona_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la categoría asignada al cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cliente', @level2type = N'COLUMN', @level2name = N'tipo_cliente_id';
GO

-- >>> DDL/011_proveedor.sql
CREATE TABLE dbo.proveedor (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(100) NOT NULL,
    telefono NVARCHAR(25) NULL,
    correo NVARCHAR(120) NULL,
    direccion NVARCHAR(180) NULL,
    CONSTRAINT PK_proveedor PRIMARY KEY (id)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra los proveedores a los que se compran libros.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'proveedor';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'proveedor', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'proveedor', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número telefónico de contacto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'proveedor', @level2type = N'COLUMN', @level2name = N'telefono';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Dirección de correo electrónico de contacto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'proveedor', @level2type = N'COLUMN', @level2name = N'correo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Dirección física o ubicación de contacto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'proveedor', @level2type = N'COLUMN', @level2name = N'direccion';
GO

-- >>> DDL/012_compraproveedor.sql
CREATE TABLE dbo.compraproveedor (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_compra DATE NOT NULL,
    numero_factura NVARCHAR(40) NULL,
    proveedor_id INT NOT NULL,
    empleado_id INT NOT NULL,
    CONSTRAINT PK_compraproveedor PRIMARY KEY (id),
    CONSTRAINT fk_compra_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id),
    CONSTRAINT fk_compra_proveedor FOREIGN KEY (proveedor_id) REFERENCES dbo.proveedor (id)
);

GO

CREATE INDEX IX_compraproveedor_proveedor_id ON dbo.compraproveedor (proveedor_id);
CREATE INDEX IX_compraproveedor_empleado_id ON dbo.compraproveedor (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las compras realizadas a proveedores.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'compraproveedor';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'compraproveedor', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se realizó la compra al proveedor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'compraproveedor', @level2type = N'COLUMN', @level2name = N'fecha_compra';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número de factura emitida por el proveedor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'compraproveedor', @level2type = N'COLUMN', @level2name = N'numero_factura';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del proveedor relacionado con la compra.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'compraproveedor', @level2type = N'COLUMN', @level2name = N'proveedor_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'compraproveedor', @level2type = N'COLUMN', @level2name = N'empleado_id';
GO

-- >>> DDL/013_credencial.sql
CREATE TABLE dbo.credencial (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_registro DATE NOT NULL,
    fecha_vencimiento DATE NULL,
    estado NVARCHAR(20) NOT NULL CONSTRAINT DF_credencial_estado DEFAULT N'ACTIVA',
    cliente_id INT NOT NULL,
    empleado_id INT NULL,
    CONSTRAINT PK_credencial PRIMARY KEY (id),
    CONSTRAINT CK_credencial_estado CHECK (estado IN (N'ACTIVA', N'VENCIDA', N'SUSPENDIDA')),
    CONSTRAINT fk_credencial_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_credencial_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id)
);

GO

CREATE INDEX IX_credencial_cliente_id ON dbo.credencial (cliente_id);
CREATE INDEX IX_credencial_empleado_id ON dbo.credencial (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Controla las credenciales asignadas a los clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se registró la información.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial', @level2type = N'COLUMN', @level2name = N'fecha_registro';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha límite o de vencimiento del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial', @level2type = N'COLUMN', @level2name = N'fecha_vencimiento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Estado de la credencial: ACTIVA, VENCIDA o SUSPENDIDA.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial', @level2type = N'COLUMN', @level2name = N'estado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'credencial', @level2type = N'COLUMN', @level2name = N'empleado_id';
GO

-- >>> DDL/014_sucursal.sql
CREATE TABLE dbo.sucursal (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(80) NOT NULL,
    direccion NVARCHAR(180) NOT NULL,
    telefono NVARCHAR(25) NULL,
    CONSTRAINT PK_sucursal PRIMARY KEY (id)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las sucursales de la biblioteca-librería.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'sucursal';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'sucursal', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'sucursal', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Dirección física o ubicación de contacto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'sucursal', @level2type = N'COLUMN', @level2name = N'direccion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número telefónico de contacto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'sucursal', @level2type = N'COLUMN', @level2name = N'telefono';
GO

-- empleado se crea antes que sucursal: su llave foránea a sucursal se agrega aquí.
ALTER TABLE dbo.empleado ADD CONSTRAINT fk_empleado_sucursal FOREIGN KEY (sucursal_id) REFERENCES dbo.sucursal (id);
GO

-- >>> DDL/015_estante.sql
CREATE TABLE dbo.estante (
    id INT IDENTITY(1,1) NOT NULL,
    codigo NVARCHAR(20) NOT NULL,
    sucursal_id INT NOT NULL,
    CONSTRAINT PK_estante PRIMARY KEY (id),
    CONSTRAINT UQ_estante_codigo_sucursal_id UNIQUE (codigo, sucursal_id),
    CONSTRAINT fk_estante_sucursal FOREIGN KEY (sucursal_id) REFERENCES dbo.sucursal (id)
);

GO

CREATE INDEX IX_estante_sucursal_id ON dbo.estante (sucursal_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Organiza los estantes ubicados dentro de una sucursal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estante';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estante', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Código interno para identificar el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estante', @level2type = N'COLUMN', @level2name = N'codigo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la sucursal relacionada con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estante', @level2type = N'COLUMN', @level2name = N'sucursal_id';
GO

-- >>> DDL/016_cubiculo.sql
CREATE TABLE dbo.cubiculo (
    id INT IDENTITY(1,1) NOT NULL,
    codigo NVARCHAR(20) NOT NULL,
    estante_id INT NOT NULL,
    CONSTRAINT PK_cubiculo PRIMARY KEY (id),
    CONSTRAINT UQ_cubiculo_codigo_estante_id UNIQUE (codigo, estante_id),
    CONSTRAINT fk_cubiculo_estante FOREIGN KEY (estante_id) REFERENCES dbo.estante (id)
);

GO

CREATE INDEX IX_cubiculo_estante_id ON dbo.cubiculo (estante_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identifica los cubículos o espacios de ubicación dentro de un estante.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cubiculo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cubiculo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Código interno para identificar el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cubiculo', @level2type = N'COLUMN', @level2name = N'codigo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del estante al que pertenece el cubículo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'cubiculo', @level2type = N'COLUMN', @level2name = N'estante_id';
GO

-- >>> DDL/017_descuento.sql
CREATE TABLE dbo.descuento (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(80) NOT NULL,
    descripcion NVARCHAR(250) NULL,
    tipo_descuento NVARCHAR(20) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NULL,
    estado SMALLINT NOT NULL CONSTRAINT DF_descuento_estado DEFAULT 1,
    tipo_cliente_id INT NULL,
    categoria_id INT NULL,
    CONSTRAINT PK_descuento PRIMARY KEY (id),
    CONSTRAINT CK_descuento_estado CHECK (estado IN (0, 1)),
    CONSTRAINT CK_descuento_valor CHECK (valor >= 0),
    CONSTRAINT CK_descuento_tipo_descuento CHECK (tipo_descuento IN (N'PORCENTAJE', N'MONTO_FIJO')),
    CONSTRAINT fk_descuento_tipocliente FOREIGN KEY (tipo_cliente_id) REFERENCES dbo.tipocliente (id),
    CONSTRAINT fk_descuento_categoria FOREIGN KEY (categoria_id) REFERENCES dbo.categoria (id)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define los descuentos que pueden aplicarse en la facturación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'descripcion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Forma de cálculo del descuento: PORCENTAJE o MONTO_FIJO.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'tipo_descuento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Valor del descuento, según el tipo configurado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'valor';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha desde la que comienza la vigencia.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'fecha_inicio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha hasta la que se mantiene la vigencia.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'fecha_fin';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Activo; 0: Inactivo', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'estado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Tipo de cliente al que se limita el descuento. NULL: aplica a cualquier tipo de cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'tipo_cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Categoría de libros a la que se limita el descuento. NULL: aplica a cualquier libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'descuento', @level2type = N'COLUMN', @level2name = N'categoria_id';
GO

-- >>> DDL/018_editorial.sql
CREATE TABLE dbo.editorial (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(100) NOT NULL,
    CONSTRAINT PK_editorial PRIMARY KEY (id),
    CONSTRAINT UQ_editorial_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda las editoriales que publican las ediciones de los libros.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'editorial';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'editorial', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'editorial', @level2type = N'COLUMN', @level2name = N'nombre';
GO

-- >>> DDL/019_formatolibro.sql
CREATE TABLE dbo.formatolibro (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(40) NOT NULL,
    CONSTRAINT PK_formatolibro PRIMARY KEY (id),
    CONSTRAINT UQ_formatolibro_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define los formatos disponibles de publicación de los libros.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'formatolibro';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'formatolibro', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'formatolibro', @level2type = N'COLUMN', @level2name = N'nombre';
GO

-- >>> DDL/020_idioma.sql
CREATE TABLE dbo.idioma (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(50) NOT NULL,
    CONSTRAINT PK_idioma PRIMARY KEY (id),
    CONSTRAINT UQ_idioma_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Contiene los idiomas en los que se publican los libros.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'idioma';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'idioma', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'idioma', @level2type = N'COLUMN', @level2name = N'nombre';
GO

-- >>> DDL/021_edicion.sql
CREATE TABLE dbo.edicion (
    id INT IDENTITY(1,1) NOT NULL,
    numero_edicion NVARCHAR(30) NULL,
    anio_publicacion NUMERIC(4,0) NULL,
    isbn NVARCHAR(20) NULL,
    editorial_id INT NOT NULL,
    idioma_id INT NOT NULL,
    formato_libro_id INT NOT NULL,
    CONSTRAINT PK_edicion PRIMARY KEY (id),
    CONSTRAINT fk_edicion_editorial FOREIGN KEY (editorial_id) REFERENCES dbo.editorial (id),
    CONSTRAINT fk_edicion_formato FOREIGN KEY (formato_libro_id) REFERENCES dbo.formatolibro (id),
    CONSTRAINT fk_edicion_idioma FOREIGN KEY (idioma_id) REFERENCES dbo.idioma (id)
);

GO

-- Único solo cuando hay ISBN: una restricción UNIQUE permite un solo NULL
CREATE UNIQUE INDEX UX_edicion_isbn ON dbo.edicion (isbn) WHERE isbn IS NOT NULL;
CREATE INDEX IX_edicion_editorial_id ON dbo.edicion (editorial_id);
CREATE INDEX IX_edicion_idioma_id ON dbo.edicion (idioma_id);
CREATE INDEX IX_edicion_formato_libro_id ON dbo.edicion (formato_libro_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda los datos editoriales de cada edición de un libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número o denominación de la edición.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'numero_edicion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Año en que se publicó la edición.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'anio_publicacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número ISBN que identifica la edición publicada.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'isbn';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la editorial de la edición.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'editorial_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del idioma de la edición.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'idioma_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del formato de la edición.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'edicion', @level2type = N'COLUMN', @level2name = N'formato_libro_id';
GO

-- >>> DDL/022_libro.sql
CREATE TABLE dbo.libro (
    id INT IDENTITY(1,1) NOT NULL,
    titulo NVARCHAR(180) NOT NULL,
    descripcion NVARCHAR(MAX) NULL,
    edicion_id INT NOT NULL,
    precio_venta DECIMAL(10,2) NULL,
    permite_digital SMALLINT NOT NULL CONSTRAINT DF_libro_permite_digital DEFAULT 0,
    ruta_portada NVARCHAR(300) NULL,
    CONSTRAINT PK_libro PRIMARY KEY (id),
    CONSTRAINT CK_libro_precio_venta CHECK (precio_venta IS NULL OR precio_venta >= 0),
    CONSTRAINT CK_libro_permite_digital CHECK (permite_digital IN (0, 1)),
    CONSTRAINT fk_libro_edicion FOREIGN KEY (edicion_id) REFERENCES dbo.edicion (id)
);

GO

CREATE INDEX IX_libro_edicion_id ON dbo.libro (edicion_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Contiene la información bibliográfica general de cada título.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Título con el que se identifica el libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'titulo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'descripcion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la edición a la que pertenece el libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'edicion_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Precio de venta al público vigente del libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'precio_venta';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Tiene derechos para lectura digital y audiolibro; 0: Solo formato físico', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'permite_digital';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Ruta o URL de la imagen de portada que se muestra en el catálogo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libro', @level2type = N'COLUMN', @level2name = N'ruta_portada';
GO

-- >>> DDL/023_detallecompra.sql
CREATE TABLE dbo.detallecompra (
    id INT IDENTITY(1,1) NOT NULL,
    compra_proveedor_id INT NOT NULL,
    libro_id INT NOT NULL,
    cantidad INT NOT NULL,
    costo_unitario DECIMAL(10,2) NOT NULL,
    CONSTRAINT PK_detallecompra PRIMARY KEY (id),
    CONSTRAINT CK_detallecompra_cantidad CHECK (cantidad > 0),
    CONSTRAINT fk_detallecompra_compra FOREIGN KEY (compra_proveedor_id) REFERENCES dbo.compraproveedor (id),
    CONSTRAINT fk_detallecompra_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_detallecompra_compra_proveedor_id ON dbo.detallecompra (compra_proveedor_id);
CREATE INDEX IX_detallecompra_libro_id ON dbo.detallecompra (libro_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Detalla los libros y cantidades incluidos en cada compra.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallecompra';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único de la línea de detalle de la compra.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallecompra', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la compra al proveedor a la que pertenece el detalle.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallecompra', @level2type = N'COLUMN', @level2name = N'compra_proveedor_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallecompra', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad registrada para la operación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallecompra', @level2type = N'COLUMN', @level2name = N'cantidad';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Costo de adquisición por unidad comprada.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallecompra', @level2type = N'COLUMN', @level2name = N'costo_unitario';
GO

-- >>> DDL/024_estadoejemplar.sql
CREATE TABLE dbo.estadoejemplar (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(30) NOT NULL,
    descripcion NVARCHAR(120) NULL,
    CONSTRAINT PK_estadoejemplar PRIMARY KEY (id),
    CONSTRAINT UQ_estadoejemplar_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define los estados en que puede encontrarse un ejemplar físico.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoejemplar';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoejemplar', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoejemplar', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoejemplar', @level2type = N'COLUMN', @level2name = N'descripcion';
GO

-- >>> DDL/025_ejemplar.sql
CREATE TABLE dbo.ejemplar (
    id INT IDENTITY(1,1) NOT NULL,
    codigo_barras NVARCHAR(40) NOT NULL,
    fecha_adquisicion DATE NULL,
    precio_adquisicion DECIMAL(10,2) NULL,
    libro_id INT NOT NULL,
    cubiculo_id INT NULL,
    estado_ejemplar_id INT NOT NULL,
    CONSTRAINT PK_ejemplar PRIMARY KEY (id),
    CONSTRAINT UQ_ejemplar_codigo_barras UNIQUE (codigo_barras),
    CONSTRAINT fk_ejemplar_cubiculo FOREIGN KEY (cubiculo_id) REFERENCES dbo.cubiculo (id),
    CONSTRAINT fk_ejemplar_estado FOREIGN KEY (estado_ejemplar_id) REFERENCES dbo.estadoejemplar (id),
    CONSTRAINT fk_ejemplar_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_ejemplar_libro_id ON dbo.ejemplar (libro_id);
CREATE INDEX IX_ejemplar_cubiculo_id ON dbo.ejemplar (cubiculo_id);
CREATE INDEX IX_ejemplar_estado_ejemplar_id ON dbo.ejemplar (estado_ejemplar_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra cada copia física de un libro y su ubicación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Código de barras único del ejemplar físico.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'codigo_barras';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se adquirió el ejemplar.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'fecha_adquisicion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Costo de adquisición del ejemplar físico.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'precio_adquisicion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cubículo donde se ubica el ejemplar.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'cubiculo_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del estado actual del ejemplar.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'ejemplar', @level2type = N'COLUMN', @level2name = N'estado_ejemplar_id';
GO

-- >>> DDL/026_estadoprestamo.sql
CREATE TABLE dbo.estadoprestamo (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(30) NOT NULL,
    descripcion NVARCHAR(120) NULL,
    CONSTRAINT PK_estadoprestamo PRIMARY KEY (id),
    CONSTRAINT UQ_estadoprestamo_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define los estados posibles de un préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoprestamo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoprestamo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoprestamo', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'estadoprestamo', @level2type = N'COLUMN', @level2name = N'descripcion';
GO

-- >>> DDL/027_prestamo.sql
CREATE TABLE dbo.prestamo (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_prestamo DATE NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    observacion NVARCHAR(200) NULL,
    cliente_id INT NOT NULL,
    empleado_id INT NOT NULL,
    estado_prestamo_id INT NOT NULL,
    numero_renovaciones SMALLINT NOT NULL CONSTRAINT DF_prestamo_numero_renovaciones DEFAULT 0,
    CONSTRAINT PK_prestamo PRIMARY KEY (id),
    CONSTRAINT fk_prestamo_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_prestamo_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id),
    CONSTRAINT fk_prestamo_estado FOREIGN KEY (estado_prestamo_id) REFERENCES dbo.estadoprestamo (id)
);

GO

CREATE INDEX IX_prestamo_cliente_id ON dbo.prestamo (cliente_id);
CREATE INDEX IX_prestamo_empleado_id ON dbo.prestamo (empleado_id);
CREATE INDEX IX_prestamo_estado_prestamo_id ON dbo.prestamo (estado_prestamo_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra los préstamos realizados a los clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se realizó el préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'fecha_prestamo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha límite o de vencimiento del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'fecha_vencimiento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Notas adicionales relacionadas con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'observacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'empleado_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del estado actual del préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'estado_prestamo_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad de veces que se ha renovado el préstamo; no puede superar el límite del tipo de cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'prestamo', @level2type = N'COLUMN', @level2name = N'numero_renovaciones';
GO

-- >>> DDL/028_detalleprestamo.sql
CREATE TABLE dbo.detalleprestamo (
    id INT IDENTITY(1,1) NOT NULL,
    prestamo_id INT NOT NULL,
    ejemplar_id INT NOT NULL,
    CONSTRAINT PK_detalleprestamo PRIMARY KEY (id),
    CONSTRAINT UQ_detalleprestamo_prestamo_id_ejemplar_id UNIQUE (prestamo_id, ejemplar_id),
    CONSTRAINT fk_detalleprestamo_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES dbo.ejemplar (id),
    CONSTRAINT fk_detalleprestamo_prestamo FOREIGN KEY (prestamo_id) REFERENCES dbo.prestamo (id)
);

GO

CREATE INDEX IX_detalleprestamo_ejemplar_id ON dbo.detalleprestamo (ejemplar_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identifica los ejemplares incluidos en cada préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalleprestamo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del detalle del préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalleprestamo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del préstamo relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalleprestamo', @level2type = N'COLUMN', @level2name = N'prestamo_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del ejemplar físico relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalleprestamo', @level2type = N'COLUMN', @level2name = N'ejemplar_id';
GO

-- >>> DDL/029_devolucion.sql
CREATE TABLE dbo.devolucion (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_devolucion DATETIME2(0) NOT NULL,
    observacion NVARCHAR(200) NULL,
    empleado_id INT NOT NULL,
    CONSTRAINT PK_devolucion PRIMARY KEY (id),
    CONSTRAINT fk_devolucion_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id)
);

GO

CREATE INDEX IX_devolucion_empleado_id ON dbo.devolucion (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra la devolución de ejemplares prestados.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'devolucion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'devolucion', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se registró la devolución.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'devolucion', @level2type = N'COLUMN', @level2name = N'fecha_devolucion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Notas adicionales relacionadas con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'devolucion', @level2type = N'COLUMN', @level2name = N'observacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'devolucion', @level2type = N'COLUMN', @level2name = N'empleado_id';
GO

-- >>> DDL/030_detalledevolucion.sql
CREATE TABLE dbo.detalledevolucion (
    id INT IDENTITY(1,1) NOT NULL,
    devolucion_id INT NOT NULL,
    detalle_prestamo_id INT NOT NULL,
    condicion_entrega NVARCHAR(40) NOT NULL,
    observacion NVARCHAR(200) NULL,
    CONSTRAINT PK_detalledevolucion PRIMARY KEY (id),
    CONSTRAINT UQ_detalledevolucion_detalle_prestamo_id UNIQUE (detalle_prestamo_id),
    CONSTRAINT fk_detalledevolucion_detalleprestamo FOREIGN KEY (detalle_prestamo_id) REFERENCES dbo.detalleprestamo (id),
    CONSTRAINT fk_detalledevolucion_devolucion FOREIGN KEY (devolucion_id) REFERENCES dbo.devolucion (id)
);

GO

CREATE INDEX IX_detalledevolucion_devolucion_id ON dbo.detalledevolucion (devolucion_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Detalla los ejemplares devueltos y su condición de entrega.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalledevolucion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del detalle de devolución.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalledevolucion', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de devolucion relacionado con este registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalledevolucion', @level2type = N'COLUMN', @level2name = N'devolucion_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del detalle de préstamo relacionado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalledevolucion', @level2type = N'COLUMN', @level2name = N'detalle_prestamo_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Condición en que se recibió el ejemplar devuelto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalledevolucion', @level2type = N'COLUMN', @level2name = N'condicion_entrega';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Notas adicionales relacionadas con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detalledevolucion', @level2type = N'COLUMN', @level2name = N'observacion';
GO

-- >>> DDL/031_factura.sql
CREATE TABLE dbo.factura (
    id INT IDENTITY(1,1) NOT NULL,
    fecha DATETIME2(0) NOT NULL,
    cliente_id INT NULL,
    empleado_id INT NOT NULL,
    canal NVARCHAR(1) NOT NULL CONSTRAINT DF_factura_canal DEFAULT N'T',
    CONSTRAINT PK_factura PRIMARY KEY (id),
    CONSTRAINT CK_factura_canal CHECK (canal IN (N'T', N'L')),
    CONSTRAINT fk_factura_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_factura_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id)
);

GO

CREATE INDEX IX_factura_cliente_id ON dbo.factura (cliente_id);
CREATE INDEX IX_factura_empleado_id ON dbo.factura (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las ventas facturadas a clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'factura';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'factura', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se emitió la factura.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'factura', @level2type = N'COLUMN', @level2name = N'fecha';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'factura', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'factura', @level2type = N'COLUMN', @level2name = N'empleado_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'T: Tienda; L: En línea', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'factura', @level2type = N'COLUMN', @level2name = N'canal';
GO

-- >>> DDL/032_impuesto.sql
CREATE TABLE dbo.impuesto (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(80) NOT NULL,
    porcentaje DECIMAL(5,2) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NULL,
    estado SMALLINT NOT NULL CONSTRAINT DF_impuesto_estado DEFAULT 1,
    CONSTRAINT PK_impuesto PRIMARY KEY (id),
    CONSTRAINT CK_impuesto_estado CHECK (estado IN (0, 1)),
    CONSTRAINT CK_impuesto_porcentaje CHECK (porcentaje BETWEEN 0 AND 100)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define los impuestos vigentes que se aplican en la facturación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto', @level2type = N'COLUMN', @level2name = N'nombre';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Porcentaje definido para el impuesto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto', @level2type = N'COLUMN', @level2name = N'porcentaje';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha desde la que comienza la vigencia.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto', @level2type = N'COLUMN', @level2name = N'fecha_inicio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha hasta la que se mantiene la vigencia.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto', @level2type = N'COLUMN', @level2name = N'fecha_fin';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Activo; 0: Inactivo', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'impuesto', @level2type = N'COLUMN', @level2name = N'estado';
GO

-- >>> DDL/033_detallefactura.sql
CREATE TABLE dbo.detallefactura (
    id INT IDENTITY(1,1) NOT NULL,
    factura_id INT NOT NULL,
    libro_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    descuento DECIMAL(10,2) NOT NULL CONSTRAINT DF_detallefactura_descuento DEFAULT 0,
    descuento_id INT NULL,
    impuesto_id INT NULL,
    monto_impuesto DECIMAL(10,2) NOT NULL CONSTRAINT DF_detallefactura_monto_impuesto DEFAULT 0,
    CONSTRAINT PK_detallefactura PRIMARY KEY (id),
    CONSTRAINT CK_detallefactura_cantidad CHECK (cantidad > 0),
    CONSTRAINT fk_detallefactura_descuento FOREIGN KEY (descuento_id) REFERENCES dbo.descuento (id),
    CONSTRAINT fk_detallefactura_factura FOREIGN KEY (factura_id) REFERENCES dbo.factura (id),
    CONSTRAINT fk_detallefactura_impuesto FOREIGN KEY (impuesto_id) REFERENCES dbo.impuesto (id),
    CONSTRAINT fk_detallefactura_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_detallefactura_factura_id ON dbo.detallefactura (factura_id);
CREATE INDEX IX_detallefactura_libro_id ON dbo.detallefactura (libro_id);
CREATE INDEX IX_detallefactura_descuento_id ON dbo.detallefactura (descuento_id);
CREATE INDEX IX_detallefactura_impuesto_id ON dbo.detallefactura (impuesto_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda los libros, cantidades y valores correspondientes a cada línea de factura.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único de la línea de detalle de la factura.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la factura a la que pertenece el detalle.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'factura_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad registrada para la operación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'cantidad';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Precio aplicado a una unidad del producto vendido.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'precio_unitario';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Monto de descuento aplicado a la línea de factura.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'descuento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del descuento aplicado a la línea de factura, si corresponde.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'descuento_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del impuesto aplicado a la línea de factura, si corresponde.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'impuesto_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Monto del impuesto calculado para esta línea de factura.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'detallefactura', @level2type = N'COLUMN', @level2name = N'monto_impuesto';
GO

-- >>> DDL/034_formapago.sql
CREATE TABLE dbo.formapago (
    id INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(40) NOT NULL,
    CONSTRAINT PK_formapago PRIMARY KEY (id),
    CONSTRAINT UQ_formapago_nombre UNIQUE (nombre)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Define las formas de pago aceptadas.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'formapago';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'formapago', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre con el que se identifica el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'formapago', @level2type = N'COLUMN', @level2name = N'nombre';
GO

-- >>> DDL/035_facturaformapago.sql
CREATE TABLE dbo.facturaformapago (
    factura_id INT NOT NULL,
    forma_pago_id INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    referencia NVARCHAR(80) NULL,
    CONSTRAINT PK_facturaformapago PRIMARY KEY (factura_id, forma_pago_id),
    CONSTRAINT fk_facturaformapago_factura FOREIGN KEY (factura_id) REFERENCES dbo.factura (id),
    CONSTRAINT fk_facturaformapago_forma FOREIGN KEY (forma_pago_id) REFERENCES dbo.formapago (id)
);

GO

CREATE INDEX IX_facturaformapago_forma_pago_id ON dbo.facturaformapago (forma_pago_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Relaciona las facturas con sus formas de pago y montos abonados.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'facturaformapago';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la factura en la que se registra el pago.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'facturaformapago', @level2type = N'COLUMN', @level2name = N'factura_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la forma de pago usada en la factura.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'facturaformapago', @level2type = N'COLUMN', @level2name = N'forma_pago_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Monto monetario relacionado con la operación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'facturaformapago', @level2type = N'COLUMN', @level2name = N'monto';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número o dato de referencia del pago.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'facturaformapago', @level2type = N'COLUMN', @level2name = N'referencia';
GO

-- >>> DDL/036_historialcliente.sql
CREATE TABLE dbo.historialcliente (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    empleado_id INT NULL,
    fecha_cambio DATETIME2(0) NOT NULL CONSTRAINT DF_historialcliente_fecha_cambio DEFAULT GETDATE(),
    tipo_cambio NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(250) NOT NULL,
    CONSTRAINT PK_historialcliente PRIMARY KEY (id),
    CONSTRAINT fk_historialcliente_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_historialcliente_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id)
);

GO

CREATE INDEX IX_historialcliente_cliente_id ON dbo.historialcliente (cliente_id);
CREATE INDEX IX_historialcliente_empleado_id ON dbo.historialcliente (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Conserva un registro de cambios relevantes relacionados con los clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente', @level2type = N'COLUMN', @level2name = N'empleado_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se registró el cambio.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente', @level2type = N'COLUMN', @level2name = N'fecha_cambio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Tipo de cambio realizado en los datos del cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente', @level2type = N'COLUMN', @level2name = N'tipo_cambio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialcliente', @level2type = N'COLUMN', @level2name = N'descripcion';
GO

-- >>> DDL/037_historialprestamo.sql
CREATE TABLE dbo.historialprestamo (
    id INT IDENTITY(1,1) NOT NULL,
    prestamo_id INT NOT NULL,
    empleado_id INT NULL,
    fecha_cambio DATETIME2(0) NOT NULL CONSTRAINT DF_historialprestamo_fecha_cambio DEFAULT GETDATE(),
    estado_anterior NVARCHAR(30) NULL,
    estado_nuevo NVARCHAR(30) NOT NULL,
    observacion NVARCHAR(250) NULL,
    CONSTRAINT PK_historialprestamo PRIMARY KEY (id),
    CONSTRAINT fk_historialprestamo_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id),
    CONSTRAINT fk_historialprestamo_prestamo FOREIGN KEY (prestamo_id) REFERENCES dbo.prestamo (id)
);

GO

CREATE INDEX IX_historialprestamo_prestamo_id ON dbo.historialprestamo (prestamo_id);
CREATE INDEX IX_historialprestamo_empleado_id ON dbo.historialprestamo (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Conserva los cambios de estado que ocurren durante un préstamo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del préstamo relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'prestamo_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'empleado_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se registró el cambio.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'fecha_cambio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Estado que tenía el préstamo antes del cambio.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'estado_anterior';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Estado asignado al préstamo después del cambio.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'estado_nuevo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Notas adicionales relacionadas con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'historialprestamo', @level2type = N'COLUMN', @level2name = N'observacion';
GO

-- >>> DDL/038_incidenciaejemplar.sql
CREATE TABLE dbo.incidenciaejemplar (
    id INT IDENTITY(1,1) NOT NULL,
    ejemplar_id INT NOT NULL,
    empleado_id INT NOT NULL,
    tipo_incidencia NVARCHAR(40) NOT NULL,
    fecha_reporte DATETIME2(0) NOT NULL CONSTRAINT DF_incidenciaejemplar_fecha_reporte DEFAULT GETDATE(),
    descripcion NVARCHAR(250) NOT NULL,
    estado NVARCHAR(30) NOT NULL CONSTRAINT DF_incidenciaejemplar_estado DEFAULT N'ABIERTA',
    fecha_resolucion DATETIME2(0) NULL,
    CONSTRAINT PK_incidenciaejemplar PRIMARY KEY (id),
    CONSTRAINT CK_incidenciaejemplar_estado CHECK (estado IN (N'ABIERTA', N'EN PROCESO', N'RESUELTA')),
    CONSTRAINT fk_incidencia_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES dbo.ejemplar (id),
    CONSTRAINT fk_incidencia_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id)
);

GO

CREATE INDEX IX_incidenciaejemplar_ejemplar_id ON dbo.incidenciaejemplar (ejemplar_id);
CREATE INDEX IX_incidenciaejemplar_empleado_id ON dbo.incidenciaejemplar (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra daños, pérdidas u otros incidentes relacionados con ejemplares.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del ejemplar físico relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'ejemplar_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'empleado_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Clasificación del incidente reportado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'tipo_incidencia';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se reportó la incidencia.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'fecha_reporte';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Descripción complementaria del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'descripcion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Estado de la incidencia: ABIERTA, EN PROCESO o RESUELTA.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'estado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se resolvió la incidencia, si corresponde.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'incidenciaejemplar', @level2type = N'COLUMN', @level2name = N'fecha_resolucion';
GO

-- >>> DDL/039_inventariosucursal.sql
CREATE TABLE dbo.inventariosucursal (
    id INT IDENTITY(1,1) NOT NULL,
    sucursal_id INT NOT NULL,
    libro_id INT NOT NULL,
    cantidad_disponible INT NOT NULL CONSTRAINT DF_inventariosucursal_cantidad_disponible DEFAULT 0,
    cantidad_danada INT NOT NULL CONSTRAINT DF_inventariosucursal_cantidad_danada DEFAULT 0,
    cantidad_reservada INT NOT NULL CONSTRAINT DF_inventariosucursal_cantidad_reservada DEFAULT 0,
    fecha_actualizacion DATETIME2(0) NOT NULL CONSTRAINT DF_inventariosucursal_fecha_actualizacion DEFAULT GETDATE(),
    CONSTRAINT PK_inventariosucursal PRIMARY KEY (id),
    CONSTRAINT UQ_inventariosucursal_sucursal_id_libro_id UNIQUE (sucursal_id, libro_id),
    CONSTRAINT fk_inventariosucursal_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id),
    CONSTRAINT fk_inventariosucursal_sucursal FOREIGN KEY (sucursal_id) REFERENCES dbo.sucursal (id)
);

GO

CREATE INDEX IX_inventariosucursal_libro_id ON dbo.inventariosucursal (libro_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Resume las cantidades de libros por sucursal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro de inventario por sucursal y libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la sucursal relacionada con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'sucursal_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad de unidades disponibles en la sucursal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'cantidad_disponible';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad de unidades dañadas registradas en la sucursal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'cantidad_danada';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad de unidades reservadas en la sucursal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'cantidad_reservada';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de la última actualización del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'inventariosucursal', @level2type = N'COLUMN', @level2name = N'fecha_actualizacion';

GO

CREATE TRIGGER dbo.trg_inventariosucursal_fecha_actualizacion
ON dbo.inventariosucursal
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF TRIGGER_NESTLEVEL() > 1 OR UPDATE(fecha_actualizacion) RETURN;
    UPDATE t
       SET fecha_actualizacion = GETDATE()
      FROM dbo.inventariosucursal AS t
      INNER JOIN inserted AS i ON i.id = t.id;
END;
GO

-- >>> DDL/040_libroautor.sql
CREATE TABLE dbo.libroautor (
    libro_id INT NOT NULL,
    autor_id INT NOT NULL,
    orden_autoria SMALLINT NULL,
    CONSTRAINT PK_libroautor PRIMARY KEY (libro_id, autor_id),
    CONSTRAINT fk_libroautor_autor FOREIGN KEY (autor_id) REFERENCES dbo.autor (id),
    CONSTRAINT fk_libroautor_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_libroautor_autor_id ON dbo.libroautor (autor_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Relaciona los libros con sus autores y conserva el orden de autoría.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libroautor';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro que se vincula con el autor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libroautor', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del autor vinculado con el libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libroautor', @level2type = N'COLUMN', @level2name = N'autor_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Posición del autor en la lista de autores del libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'libroautor', @level2type = N'COLUMN', @level2name = N'orden_autoria';
GO

-- >>> DDL/041_librocategoria.sql
CREATE TABLE dbo.librocategoria (
    libro_id INT NOT NULL,
    categoria_id INT NOT NULL,
    CONSTRAINT PK_librocategoria PRIMARY KEY (libro_id, categoria_id),
    CONSTRAINT fk_librocat_categoria FOREIGN KEY (categoria_id) REFERENCES dbo.categoria (id),
    CONSTRAINT fk_librocat_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_librocategoria_categoria_id ON dbo.librocategoria (categoria_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Relaciona cada libro con una o varias categorías.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'librocategoria';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro que se vincula con la categoría.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'librocategoria', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la categoría asignada al libro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'librocategoria', @level2type = N'COLUMN', @level2name = N'categoria_id';
GO

-- >>> DDL/042_movimientoinventario.sql
CREATE TABLE dbo.movimientoinventario (
    id INT IDENTITY(1,1) NOT NULL,
    sucursal_id INT NOT NULL,
    libro_id INT NULL,
    ejemplar_id INT NULL,
    empleado_id INT NOT NULL,
    tipo_movimiento NVARCHAR(30) NOT NULL,
    fecha_movimiento DATETIME2(0) NOT NULL CONSTRAINT DF_movimientoinventario_fecha_movimiento DEFAULT GETDATE(),
    cantidad INT NOT NULL,
    observacion NVARCHAR(250) NULL,
    CONSTRAINT PK_movimientoinventario PRIMARY KEY (id),
    CONSTRAINT fk_movinventario_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id),
    CONSTRAINT fk_movinventario_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES dbo.ejemplar (id),
    CONSTRAINT fk_movinventario_empleado FOREIGN KEY (empleado_id) REFERENCES dbo.empleado (id),
    CONSTRAINT fk_movinventario_sucursal FOREIGN KEY (sucursal_id) REFERENCES dbo.sucursal (id)
);

GO

CREATE INDEX IX_movimientoinventario_sucursal_id ON dbo.movimientoinventario (sucursal_id);
CREATE INDEX IX_movimientoinventario_libro_id ON dbo.movimientoinventario (libro_id);
CREATE INDEX IX_movimientoinventario_ejemplar_id ON dbo.movimientoinventario (ejemplar_id);
CREATE INDEX IX_movimientoinventario_empleado_id ON dbo.movimientoinventario (empleado_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra entradas, salidas y ajustes de inventario.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del movimiento de inventario.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la sucursal donde ocurre el movimiento.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'sucursal_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro cuyo inventario se mueve.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del ejemplar físico relacionado con el movimiento.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'ejemplar_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del empleado que registra el movimiento.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'empleado_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Tipo de movimiento realizado en el inventario.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'tipo_movimiento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se registra el movimiento.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'fecha_movimiento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cantidad de ejemplares involucrados en el movimiento.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'cantidad';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Observaciones adicionales sobre el movimiento.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'movimientoinventario', @level2type = N'COLUMN', @level2name = N'observacion';
GO

-- >>> DDL/043_multa.sql
CREATE TABLE dbo.multa (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_generacion DATE NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    motivo NVARCHAR(180) NOT NULL,
    estado NVARCHAR(20) NOT NULL CONSTRAINT DF_multa_estado DEFAULT N'PENDIENTE',
    detalle_prestamo_id INT NOT NULL,
    CONSTRAINT PK_multa PRIMARY KEY (id),
    CONSTRAINT CK_multa_estado CHECK (estado IN (N'PENDIENTE', N'PAGADA')),
    CONSTRAINT CK_multa_monto CHECK (monto >= 0),
    CONSTRAINT fk_multa_detalleprestamo FOREIGN KEY (detalle_prestamo_id) REFERENCES dbo.detalleprestamo (id)
);

GO

CREATE INDEX IX_multa_detalle_prestamo_id ON dbo.multa (detalle_prestamo_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las multas generadas por incumplimientos de préstamos.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se generó la multa.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa', @level2type = N'COLUMN', @level2name = N'fecha_generacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Monto monetario relacionado con la operación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa', @level2type = N'COLUMN', @level2name = N'monto';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Motivo por el que se generó la multa.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa', @level2type = N'COLUMN', @level2name = N'motivo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Estado de la multa: PENDIENTE o PAGADA.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa', @level2type = N'COLUMN', @level2name = N'estado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del detalle de préstamo relacionado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'multa', @level2type = N'COLUMN', @level2name = N'detalle_prestamo_id';
GO

-- >>> DDL/044_pagomulta.sql
CREATE TABLE dbo.pagomulta (
    id INT IDENTITY(1,1) NOT NULL,
    fecha_pago DATETIME2(0) NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    multa_id INT NOT NULL,
    forma_pago_id INT NOT NULL,
    CONSTRAINT PK_pagomulta PRIMARY KEY (id),
    CONSTRAINT fk_pagomulta_forma FOREIGN KEY (forma_pago_id) REFERENCES dbo.formapago (id),
    CONSTRAINT fk_pagomulta_multa FOREIGN KEY (multa_id) REFERENCES dbo.multa (id)
);

GO

CREATE INDEX IX_pagomulta_multa_id ON dbo.pagomulta (multa_id);
CREATE INDEX IX_pagomulta_forma_pago_id ON dbo.pagomulta (forma_pago_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra los pagos realizados para cancelar multas.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'pagomulta';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'pagomulta', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se registró el pago.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'pagomulta', @level2type = N'COLUMN', @level2name = N'fecha_pago';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Monto monetario relacionado con la operación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'pagomulta', @level2type = N'COLUMN', @level2name = N'monto';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la multa a la que corresponde el pago.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'pagomulta', @level2type = N'COLUMN', @level2name = N'multa_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la forma de pago utilizada.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'pagomulta', @level2type = N'COLUMN', @level2name = N'forma_pago_id';
GO

-- >>> DDL/045_resenalibro.sql
CREATE TABLE dbo.resenalibro (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    libro_id INT NOT NULL,
    calificacion SMALLINT NOT NULL,
    comentario NVARCHAR(500) NULL,
    fecha_resena DATETIME2(0) NOT NULL CONSTRAINT DF_resenalibro_fecha_resena DEFAULT GETDATE(),
    estado SMALLINT NOT NULL CONSTRAINT DF_resenalibro_estado DEFAULT 1,
    CONSTRAINT PK_resenalibro PRIMARY KEY (id),
    CONSTRAINT UQ_resenalibro_cliente_id_libro_id UNIQUE (cliente_id, libro_id),
    CONSTRAINT CK_resenalibro_calificacion CHECK (calificacion BETWEEN 1 AND 5),
    CONSTRAINT CK_resenalibro_estado CHECK (estado IN (0, 1)),
    CONSTRAINT fk_resenalibro_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_resenalibro_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_resenalibro_libro_id ON dbo.resenalibro (libro_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las calificaciones y opiniones de los clientes sobre los libros.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'calificación asignada por el cliente al libro. Acepta valores enteros del 1 al 5, donde 1 es la menor valoración y 5 es la mayor valoración.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'calificacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Opinión escrita por el cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'comentario';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha en que se registró la reseña.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'fecha_resena';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Visible; 0: Oculta', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'resenalibro', @level2type = N'COLUMN', @level2name = N'estado';
GO

-- >>> DDL/046_reserva.sql
CREATE TABLE dbo.reserva (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    libro_id INT NOT NULL,
    fecha_reserva DATETIME2(0) NOT NULL CONSTRAINT DF_reserva_fecha_reserva DEFAULT GETDATE(),
    fecha_vencimiento DATETIME2(0) NULL,
    estado NVARCHAR(30) NOT NULL CONSTRAINT DF_reserva_estado DEFAULT N'PENDIENTE',
    fecha_atencion DATETIME2(0) NULL,
    tipo NVARCHAR(1) NOT NULL CONSTRAINT DF_reserva_tipo DEFAULT N'R',
    sucursal_id INT NULL,
    ejemplar_id INT NULL,
    prestamo_id INT NULL,
    CONSTRAINT PK_reserva PRIMARY KEY (id),
    CONSTRAINT CK_reserva_estado CHECK (estado IN (N'PENDIENTE', N'ATENDIDA', N'VENCIDA', N'CANCELADA')),
    CONSTRAINT CK_reserva_tipo CHECK (tipo IN (N'R', N'S')),
    CONSTRAINT fk_reserva_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_reserva_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id),
    CONSTRAINT fk_reserva_sucursal FOREIGN KEY (sucursal_id) REFERENCES dbo.sucursal (id),
    CONSTRAINT fk_reserva_ejemplar FOREIGN KEY (ejemplar_id) REFERENCES dbo.ejemplar (id),
    CONSTRAINT fk_reserva_prestamo FOREIGN KEY (prestamo_id) REFERENCES dbo.prestamo (id)
);

GO

CREATE INDEX IX_reserva_cliente_id ON dbo.reserva (cliente_id);
CREATE INDEX IX_reserva_libro_id ON dbo.reserva (libro_id);
CREATE INDEX IX_reserva_ejemplar_id ON dbo.reserva (ejemplar_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra las reservas de libros y las solicitudes de préstamo hechas por los clientes.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro relacionado con el registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se realizó la reserva.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'fecha_reserva';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha límite o de vencimiento del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'fecha_vencimiento';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Estado de la reserva: PENDIENTE, ATENDIDA, VENCIDA o CANCELADA.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'estado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se atendió la reserva.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'fecha_atencion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'R: Reserva; S: Solicitud de préstamo', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'tipo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Sucursal donde el cliente retirará el libro (solicitudes de préstamo).', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'sucursal_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Ejemplar apartado para el cliente mientras la solicitud está pendiente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'ejemplar_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Préstamo generado cuando la reserva o solicitud fue atendida.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'reserva', @level2type = N'COLUMN', @level2name = N'prestamo_id';
GO

-- >>> DDL/047_telefono.sql
CREATE TABLE dbo.telefono (
    id INT IDENTITY(1,1) NOT NULL,
    numero NVARCHAR(25) NOT NULL,
    persona_id INT NOT NULL,
    tipo NVARCHAR(1) NOT NULL,
    CONSTRAINT PK_telefono PRIMARY KEY (id),
    CONSTRAINT CK_telefono_tipo CHECK (tipo IN (N'P', N'L', N'F')),
    CONSTRAINT fk_telefono_persona FOREIGN KEY (persona_id) REFERENCES dbo.persona (id)
);

GO

CREATE INDEX IX_telefono_persona_id ON dbo.telefono (persona_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra los números telefónicos asociados a una persona.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'telefono';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'telefono', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número telefónico o número de referencia, según el contexto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'telefono', @level2type = N'COLUMN', @level2name = N'numero';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la persona relacionada con este registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'telefono', @level2type = N'COLUMN', @level2name = N'persona_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'P: Personal; L: Laboral; F: Fijo', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'telefono', @level2type = N'COLUMN', @level2name = N'tipo';
GO

-- >>> DDL/048_recursodigital.sql
CREATE TABLE dbo.recursodigital (
    id INT IDENTITY(1,1) NOT NULL,
    libro_id INT NOT NULL,
    tipo NVARCHAR(1) NOT NULL,
    ruta_archivo NVARCHAR(300) NOT NULL,
    total_paginas INT NULL,
    duracion_segundos INT NULL,
    generado_ia SMALLINT NOT NULL CONSTRAINT DF_recursodigital_generado_ia DEFAULT 0,
    voz_narracion NVARCHAR(60) NULL,
    fecha_publicacion DATETIME2(0) NOT NULL CONSTRAINT DF_recursodigital_fecha_publicacion DEFAULT GETDATE(),
    estado SMALLINT NOT NULL CONSTRAINT DF_recursodigital_estado DEFAULT 1,
    CONSTRAINT PK_recursodigital PRIMARY KEY (id),
    CONSTRAINT UQ_recursodigital_libro_id_tipo UNIQUE (libro_id, tipo),
    CONSTRAINT CK_recursodigital_tipo CHECK (tipo IN (N'T', N'A')),
    CONSTRAINT CK_recursodigital_generado_ia CHECK (generado_ia IN (0, 1)),
    CONSTRAINT CK_recursodigital_estado CHECK (estado IN (0, 1)),
    CONSTRAINT fk_recursodigital_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda los archivos digitales de un libro: texto para el lector y audio para el audiolibro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del recurso digital.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro al que pertenece el recurso.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'T: Texto (lector digital); A: Audio (audiolibro)', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'tipo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Ruta o URL del archivo digital (EPUB, PDF o MP3).', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'ruta_archivo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Total de páginas del recurso de texto; NULL en audio.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'total_paginas';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Duración total del audiolibro en segundos; NULL en texto.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'duracion_segundos';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Audio generado con inteligencia artificial a partir del texto; 0: Narración humana o archivo original', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'generado_ia';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre de la voz o del narrador del audiolibro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'voz_narracion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que el recurso se publicó en la biblioteca digital.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'fecha_publicacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Disponible; 0: Retirado', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'recursodigital', @level2type = N'COLUMN', @level2name = N'estado';
GO

-- >>> DDL/049_capitulorecurso.sql
CREATE TABLE dbo.capitulorecurso (
    id INT IDENTITY(1,1) NOT NULL,
    recurso_digital_id INT NOT NULL,
    numero SMALLINT NOT NULL,
    titulo NVARCHAR(150) NOT NULL,
    posicion_inicio INT NOT NULL,
    CONSTRAINT PK_capitulorecurso PRIMARY KEY (id),
    CONSTRAINT UQ_capitulorecurso_recurso_digital_id_numero UNIQUE (recurso_digital_id, numero),
    CONSTRAINT CK_capitulorecurso_posicion_inicio CHECK (posicion_inicio >= 0),
    CONSTRAINT fk_capitulorecurso_recurso FOREIGN KEY (recurso_digital_id) REFERENCES dbo.recursodigital (id)
);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Índice de capítulos de un recurso digital para navegar en el lector o en el reproductor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'capitulorecurso';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del capítulo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'capitulorecurso', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del recurso digital al que pertenece el capítulo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'capitulorecurso', @level2type = N'COLUMN', @level2name = N'recurso_digital_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Número de orden del capítulo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'capitulorecurso', @level2type = N'COLUMN', @level2name = N'numero';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Título del capítulo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'capitulorecurso', @level2type = N'COLUMN', @level2name = N'titulo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Página (texto) o segundo (audio) donde inicia el capítulo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'capitulorecurso', @level2type = N'COLUMN', @level2name = N'posicion_inicio';
GO

-- >>> DDL/050_progresolectura.sql
CREATE TABLE dbo.progresolectura (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    recurso_digital_id INT NOT NULL,
    posicion_actual INT NOT NULL CONSTRAINT DF_progresolectura_posicion_actual DEFAULT 0,
    porcentaje DECIMAL(5,2) NOT NULL CONSTRAINT DF_progresolectura_porcentaje DEFAULT 0,
    fecha_inicio DATETIME2(0) NOT NULL CONSTRAINT DF_progresolectura_fecha_inicio DEFAULT GETDATE(),
    fecha_ultima_lectura DATETIME2(0) NOT NULL CONSTRAINT DF_progresolectura_fecha_ultima_lectura DEFAULT GETDATE(),
    CONSTRAINT PK_progresolectura PRIMARY KEY (id),
    CONSTRAINT UQ_progresolectura_cliente_id_recurso_digital_id UNIQUE (cliente_id, recurso_digital_id),
    CONSTRAINT CK_progresolectura_porcentaje CHECK (porcentaje BETWEEN 0 AND 100),
    CONSTRAINT fk_progresolectura_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_progresolectura_recurso FOREIGN KEY (recurso_digital_id) REFERENCES dbo.recursodigital (id)
);

GO

CREATE INDEX IX_progresolectura_recurso_digital_id ON dbo.progresolectura (recurso_digital_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra hasta dónde ha leído o escuchado cada cliente un recurso digital.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente que lee o escucha el recurso.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del recurso digital.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'recurso_digital_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Página (texto) o segundo (audio) donde se quedó el cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'posicion_actual';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Porcentaje de avance del recurso, de 0 a 100.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'porcentaje';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que el cliente abrió el recurso por primera vez.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'fecha_inicio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de la última vez que el cliente leyó o escuchó el recurso.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'progresolectura', @level2type = N'COLUMN', @level2name = N'fecha_ultima_lectura';
GO

-- >>> DDL/051_notalectura.sql
CREATE TABLE dbo.notalectura (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    recurso_digital_id INT NOT NULL,
    tipo NVARCHAR(1) NOT NULL,
    posicion INT NOT NULL,
    texto_seleccionado NVARCHAR(500) NULL,
    nota NVARCHAR(500) NULL,
    color NVARCHAR(7) NULL,
    fecha_creacion DATETIME2(0) NOT NULL CONSTRAINT DF_notalectura_fecha_creacion DEFAULT GETDATE(),
    CONSTRAINT PK_notalectura PRIMARY KEY (id),
    CONSTRAINT CK_notalectura_tipo CHECK (tipo IN (N'S', N'N', N'M')),
    CONSTRAINT fk_notalectura_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_notalectura_recurso FOREIGN KEY (recurso_digital_id) REFERENCES dbo.recursodigital (id)
);

GO

CREATE INDEX IX_notalectura_cliente_id ON dbo.notalectura (cliente_id);
CREATE INDEX IX_notalectura_recurso_digital_id ON dbo.notalectura (recurso_digital_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda los subrayados, notas y marcadores que el cliente crea en el lector digital.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente que creó la nota.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del recurso digital donde se creó la nota.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'recurso_digital_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'S: Subrayado; N: Nota; M: Marcador', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'tipo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Página o segundo donde se ubica la nota.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'posicion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fragmento de texto subrayado, si corresponde.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'texto_seleccionado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Comentario escrito por el cliente, si corresponde.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'nota';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Color del subrayado en formato hexadecimal, por ejemplo #F5C542.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'color';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se creó la nota.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notalectura', @level2type = N'COLUMN', @level2name = N'fecha_creacion';
GO

-- >>> DDL/052_listadeseo.sql
CREATE TABLE dbo.listadeseo (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    libro_id INT NOT NULL,
    fecha_agregado DATETIME2(0) NOT NULL CONSTRAINT DF_listadeseo_fecha_agregado DEFAULT GETDATE(),
    notificar_descuento SMALLINT NOT NULL CONSTRAINT DF_listadeseo_notificar_descuento DEFAULT 1,
    CONSTRAINT PK_listadeseo PRIMARY KEY (id),
    CONSTRAINT UQ_listadeseo_cliente_id_libro_id UNIQUE (cliente_id, libro_id),
    CONSTRAINT CK_listadeseo_notificar_descuento CHECK (notificar_descuento IN (0, 1)),
    CONSTRAINT fk_listadeseo_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id),
    CONSTRAINT fk_listadeseo_libro FOREIGN KEY (libro_id) REFERENCES dbo.libro (id)
);

GO

CREATE INDEX IX_listadeseo_libro_id ON dbo.listadeseo (libro_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Registra los libros que cada cliente guarda en su lista de deseos.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'listadeseo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único del registro.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'listadeseo', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente dueño de la lista.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'listadeseo', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del libro guardado.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'listadeseo', @level2type = N'COLUMN', @level2name = N'libro_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se agregó el libro a la lista.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'listadeseo', @level2type = N'COLUMN', @level2name = N'fecha_agregado';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Avisar al cliente cuando el libro tenga descuento; 0: No avisar', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'listadeseo', @level2type = N'COLUMN', @level2name = N'notificar_descuento';
GO

-- >>> DDL/053_notificacion.sql
CREATE TABLE dbo.notificacion (
    id INT IDENTITY(1,1) NOT NULL,
    cliente_id INT NOT NULL,
    tipo NVARCHAR(1) NOT NULL,
    titulo NVARCHAR(100) NOT NULL,
    mensaje NVARCHAR(300) NOT NULL,
    referencia_id INT NULL,
    fecha_envio DATETIME2(0) NOT NULL CONSTRAINT DF_notificacion_fecha_envio DEFAULT GETDATE(),
    leida SMALLINT NOT NULL CONSTRAINT DF_notificacion_leida DEFAULT 0,
    fecha_lectura DATETIME2(0) NULL,
    CONSTRAINT PK_notificacion PRIMARY KEY (id),
    CONSTRAINT CK_notificacion_tipo CHECK (tipo IN (N'V', N'R', N'M', N'D', N'G')),
    CONSTRAINT CK_notificacion_leida CHECK (leida IN (0, 1)),
    CONSTRAINT fk_notificacion_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.cliente (id)
);

GO

CREATE INDEX IX_notificacion_cliente_id ON dbo.notificacion (cliente_id);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Guarda los avisos enviados a los clientes en la app.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador único de la notificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del cliente que recibe la notificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'cliente_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'V: Vencimiento de préstamo; R: Reserva disponible; M: Multa; D: Descuento en lista de deseos; G: General', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'tipo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Título corto de la notificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'titulo';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Texto completo de la notificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'mensaje';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador del préstamo, reserva, multa o libro al que se refiere la notificación, según el tipo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'referencia_id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que se envió la notificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'fecha_envio';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Leída; 0: No leída', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'leida';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que el cliente abrió la notificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'notificacion', @level2type = N'COLUMN', @level2name = N'fecha_lectura';
GO

-- >>> DDL/054_auth_user.sql
CREATE TABLE dbo.auth_user (
    id NVARCHAR(36) NOT NULL,
    name NVARCHAR(120) NOT NULL,
    email NVARCHAR(120) NOT NULL,
    emailVerified BIT NOT NULL CONSTRAINT DF_auth_user_emailVerified DEFAULT 0,
    image NVARCHAR(500) NULL,
    createdAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_user_createdAt DEFAULT GETDATE(),
    updatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_user_updatedAt DEFAULT GETDATE(),
    usuarioId INT NULL,
    CONSTRAINT PK_auth_user PRIMARY KEY (id),
    CONSTRAINT UQ_auth_user_email UNIQUE (email),
    CONSTRAINT fk_auth_user_usuario FOREIGN KEY (usuarioId) REFERENCES dbo.usuario (id)
);

GO

CREATE UNIQUE INDEX UX_auth_user_usuarioId ON dbo.auth_user (usuarioId) WHERE usuarioId IS NOT NULL;
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cuentas de inicio de sesión de Better Auth. Cada una puede enlazarse con un usuario del sistema.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador generado por Better Auth.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Nombre que muestra la cuenta.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'name';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Correo con el que se inicia sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'email';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'1: Correo verificado; 0: Sin verificar', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'emailVerified';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Dirección de la foto de perfil.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'image';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de creación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'createdAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de la última modificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'updatedAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Usuario del sistema enlazado; de él se toman el rol y la persona.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_user', @level2type = N'COLUMN', @level2name = N'usuarioId';
GO

-- >>> DDL/055_auth_session.sql
CREATE TABLE dbo.auth_session (
    id NVARCHAR(36) NOT NULL,
    expiresAt DATETIME2(0) NOT NULL,
    token NVARCHAR(255) NOT NULL,
    createdAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_session_createdAt DEFAULT GETDATE(),
    updatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_session_updatedAt DEFAULT GETDATE(),
    ipAddress NVARCHAR(100) NULL,
    userAgent NVARCHAR(500) NULL,
    userId NVARCHAR(36) NOT NULL,
    CONSTRAINT PK_auth_session PRIMARY KEY (id),
    CONSTRAINT UQ_auth_session_token UNIQUE (token),
    CONSTRAINT fk_auth_session_user FOREIGN KEY (userId) REFERENCES dbo.auth_user (id) ON DELETE CASCADE
);

GO

CREATE INDEX IX_auth_session_userId ON dbo.auth_session (userId);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Sesiones abiertas de Better Auth.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador generado por Better Auth.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que vence la sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'expiresAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Token de la sesión que guarda la cookie.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'token';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de creación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'createdAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de la última modificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'updatedAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Dirección IP desde la que se inició sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'ipAddress';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Navegador o dispositivo desde el que se inició sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'userAgent';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cuenta dueña de la sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_session', @level2type = N'COLUMN', @level2name = N'userId';
GO

-- >>> DDL/056_auth_account.sql
CREATE TABLE dbo.auth_account (
    id NVARCHAR(36) NOT NULL,
    accountId NVARCHAR(255) NOT NULL,
    providerId NVARCHAR(100) NOT NULL,
    userId NVARCHAR(36) NOT NULL,
    accessToken NVARCHAR(MAX) NULL,
    refreshToken NVARCHAR(MAX) NULL,
    idToken NVARCHAR(MAX) NULL,
    accessTokenExpiresAt DATETIME2(0) NULL,
    refreshTokenExpiresAt DATETIME2(0) NULL,
    scope NVARCHAR(500) NULL,
    password NVARCHAR(255) NULL,
    createdAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_account_createdAt DEFAULT GETDATE(),
    updatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_account_updatedAt DEFAULT GETDATE(),
    CONSTRAINT PK_auth_account PRIMARY KEY (id),
    CONSTRAINT UQ_auth_account_providerId_accountId UNIQUE (providerId, accountId),
    CONSTRAINT fk_auth_account_user FOREIGN KEY (userId) REFERENCES dbo.auth_user (id) ON DELETE CASCADE
);

GO

CREATE INDEX IX_auth_account_userId ON dbo.auth_account (userId);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Formas de acceso de cada cuenta de Better Auth: correo y contraseña o Google.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador generado por Better Auth.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador de la cuenta en el proveedor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'accountId';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Proveedor de acceso: credential (correo y contraseña) o google.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'providerId';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Cuenta de Better Auth a la que pertenece.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'userId';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Token de acceso entregado por el proveedor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'accessToken';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Token para renovar el acceso.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'refreshToken';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Token de identidad entregado por el proveedor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'idToken';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que vence el token de acceso.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'accessTokenExpiresAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que vence el token de renovación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'refreshTokenExpiresAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Permisos concedidos por el proveedor.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'scope';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Contraseña cifrada cuando el acceso es por correo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'password';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de creación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'createdAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de la última modificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_account', @level2type = N'COLUMN', @level2name = N'updatedAt';
GO

-- >>> DDL/057_auth_verification.sql
CREATE TABLE dbo.auth_verification (
    id NVARCHAR(36) NOT NULL,
    identifier NVARCHAR(255) NOT NULL,
    value NVARCHAR(MAX) NOT NULL,
    expiresAt DATETIME2(0) NOT NULL,
    createdAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_verification_createdAt DEFAULT GETDATE(),
    updatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_auth_verification_updatedAt DEFAULT GETDATE(),
    CONSTRAINT PK_auth_verification PRIMARY KEY (id)
);

GO

CREATE INDEX IX_auth_verification_identifier ON dbo.auth_verification (identifier);
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Códigos temporales de Better Auth: verificación de correo y estado del inicio con Google.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Identificador generado por Better Auth.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification', @level2type = N'COLUMN', @level2name = N'id';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'A quién o a qué proceso pertenece el código.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification', @level2type = N'COLUMN', @level2name = N'identifier';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Valor del código o del estado temporal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification', @level2type = N'COLUMN', @level2name = N'value';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora en que vence el código.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification', @level2type = N'COLUMN', @level2name = N'expiresAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de creación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification', @level2type = N'COLUMN', @level2name = N'createdAt';
EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Fecha y hora de la última modificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'TABLE', @level1name = N'auth_verification', @level2type = N'COLUMN', @level2name = N'updatedAt';
GO

-- >>> Vistas/01_vw_clientes_prestamos_vigentes.sql
CREATE OR ALTER VIEW dbo.vw_clientes_prestamos_vigentes
AS
SELECT
    cl.id                                   AS cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    pe.correo,
    ca.credencial_id,
    ca.vencimiento_credencial,
    p.id                                    AS prestamo_id,
    p.fecha_prestamo,
    p.fecha_vencimiento                     AS fecha_limite_devolucion,
    DATEDIFF(DAY, CAST(GETDATE() AS DATE), p.fecha_vencimiento) AS dias_restantes,
    l.id                                    AS libro_id,
    l.titulo,
    ej.codigo_barras,
    ep.nombre                               AS estado_prestamo
FROM dbo.prestamo p
INNER JOIN dbo.detalleprestamo dp ON dp.prestamo_id = p.id
INNER JOIN dbo.ejemplar ej        ON ej.id = dp.ejemplar_id
INNER JOIN dbo.libro l            ON l.id = ej.libro_id
INNER JOIN dbo.estadoprestamo ep  ON ep.id = p.estado_prestamo_id
INNER JOIN dbo.cliente cl         ON cl.id = p.cliente_id
INNER JOIN dbo.persona pe         ON pe.id = cl.persona_id
INNER JOIN (
    SELECT c.cliente_id,
           MAX(c.id)                AS credencial_id,
           MAX(c.fecha_vencimiento) AS vencimiento_credencial
    FROM dbo.credencial c
    WHERE c.estado = 'ACTIVA'
      AND (c.fecha_vencimiento IS NULL OR c.fecha_vencimiento >= CAST(GETDATE() AS DATE))
    GROUP BY c.cliente_id
) ca ON ca.cliente_id = cl.id
WHERE NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd WHERE dd.detalle_prestamo_id = dp.id)
  AND p.fecha_vencimiento >= CAST(GETDATE() AS DATE);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Clientes con credencial activa y libros prestados sin devolver dentro del plazo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_clientes_prestamos_vigentes';
GO

-- >>> Vistas/02_vw_clientes_prestamos_retrasados.sql
CREATE OR ALTER VIEW dbo.vw_clientes_prestamos_retrasados
AS
SELECT
    cl.id                                   AS cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    pe.correo,
    ca.credencial_id,
    ca.vencimiento_credencial,
    p.id                                    AS prestamo_id,
    p.fecha_prestamo,
    p.fecha_vencimiento                     AS fecha_limite_devolucion,
    DATEDIFF(DAY, p.fecha_vencimiento, CAST(GETDATE() AS DATE)) AS dias_retraso,
    l.id                                    AS libro_id,
    l.titulo,
    ej.codigo_barras,
    ep.nombre                               AS estado_prestamo
FROM dbo.prestamo p
INNER JOIN dbo.detalleprestamo dp ON dp.prestamo_id = p.id
INNER JOIN dbo.ejemplar ej        ON ej.id = dp.ejemplar_id
INNER JOIN dbo.libro l            ON l.id = ej.libro_id
INNER JOIN dbo.estadoprestamo ep  ON ep.id = p.estado_prestamo_id
INNER JOIN dbo.cliente cl         ON cl.id = p.cliente_id
INNER JOIN dbo.persona pe         ON pe.id = cl.persona_id
INNER JOIN (
    SELECT c.cliente_id,
           MAX(c.id)                AS credencial_id,
           MAX(c.fecha_vencimiento) AS vencimiento_credencial
    FROM dbo.credencial c
    WHERE c.estado = 'ACTIVA'
      AND (c.fecha_vencimiento IS NULL OR c.fecha_vencimiento >= CAST(GETDATE() AS DATE))
    GROUP BY c.cliente_id
) ca ON ca.cliente_id = cl.id
WHERE NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd WHERE dd.detalle_prestamo_id = dp.id)
  AND p.fecha_vencimiento < CAST(GETDATE() AS DATE);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Clientes con credencial activa y libros prestados con retraso en la devolución.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_clientes_prestamos_retrasados';
GO

-- >>> Vistas/03_vw_clientes_credenciales_inactivas.sql
CREATE OR ALTER VIEW dbo.vw_clientes_credenciales_inactivas
AS
SELECT
    cl.id                                   AS cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    pe.correo,
    tc.nombre                               AS tipo_cliente,
    c.id                                    AS credencial_id,
    c.fecha_registro,
    c.fecha_vencimiento,
    c.estado                                AS estado_credencial,
    CASE WHEN c.estado = 'ACTIVA' THEN N'VENCIDA POR FECHA' ELSE c.estado END AS situacion,
    CASE WHEN c.fecha_vencimiento < CAST(GETDATE() AS DATE)
         THEN DATEDIFF(DAY, c.fecha_vencimiento, CAST(GETDATE() AS DATE))
         ELSE 0 END                         AS dias_vencida,
    CASE WHEN EXISTS (SELECT 1
                      FROM dbo.credencial c2
                      WHERE c2.cliente_id = c.cliente_id
                        AND c2.estado = 'ACTIVA'
                        AND (c2.fecha_vencimiento IS NULL OR c2.fecha_vencimiento >= CAST(GETDATE() AS DATE)))
         THEN N'SI' ELSE N'NO' END          AS tiene_otra_credencial_activa
FROM dbo.credencial c
INNER JOIN dbo.cliente cl      ON cl.id = c.cliente_id
INNER JOIN dbo.persona pe      ON pe.id = cl.persona_id
INNER JOIN dbo.tipocliente tc  ON tc.id = cl.tipo_cliente_id
WHERE c.estado <> 'ACTIVA'
   OR c.fecha_vencimiento < CAST(GETDATE() AS DATE);

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Credenciales de clientes inactivas, suspendidas o vencidas.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_clientes_credenciales_inactivas';
GO

-- >>> Vistas/04_vw_empleados_credenciales.sql
CREATE OR ALTER VIEW dbo.vw_empleados_credenciales
AS
SELECT
    e.id                                    AS empleado_id,
    e.codigo_empleado,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS empleado,
    pe.correo,
    cg.nombre                               AS cargo,
    u.id                                    AS usuario_id,
    u.nombre_usuario,
    r.nombre                                AS rol,
    CASE WHEN u.id IS NULL THEN N'SIN CUENTA'
         WHEN u.estado = 1 THEN N'ACTIVA'
         ELSE N'INACTIVA' END               AS estado_cuenta,
    u.fecha_creacion                        AS fecha_creacion_cuenta,
    ISNULL(cr.activas, 0)                   AS credenciales_emitidas_activas,
    ISNULL(cr.inactivas, 0)                 AS credenciales_emitidas_inactivas
FROM dbo.empleado e
INNER JOIN dbo.persona pe   ON pe.id = e.persona_id
INNER JOIN dbo.cargo cg     ON cg.id = e.cargo_id
LEFT JOIN dbo.usuario u     ON u.persona_id = e.persona_id
LEFT JOIN dbo.rol r         ON r.id = u.rol_id
LEFT JOIN (
    SELECT c.empleado_id,
           SUM(CASE WHEN c.estado = 'ACTIVA'
                     AND (c.fecha_vencimiento IS NULL OR c.fecha_vencimiento >= CAST(GETDATE() AS DATE))
                    THEN 1 ELSE 0 END) AS activas,
           SUM(CASE WHEN c.estado = 'ACTIVA'
                     AND (c.fecha_vencimiento IS NULL OR c.fecha_vencimiento >= CAST(GETDATE() AS DATE))
                    THEN 0 ELSE 1 END) AS inactivas
    FROM dbo.credencial c
    WHERE c.empleado_id IS NOT NULL
    GROUP BY c.empleado_id
) cr ON cr.empleado_id = e.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Empleados con su cuenta de acceso y las credenciales de clientes que emitieron.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_empleados_credenciales';
GO

-- >>> Vistas/05_vw_historial_cliente.sql
CREATE OR ALTER VIEW dbo.vw_historial_cliente
AS
SELECT
    f.cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    N'COMPRA'                               AS tipo_movimiento,
    f.fecha                                 AS fecha_movimiento,
    f.id                                    AS numero_documento,
    l.id                                    AS libro_id,
    l.titulo,
    ed.isbn,
    df.cantidad,
    df.cantidad * df.precio_unitario - df.descuento + df.monto_impuesto AS monto_total,
    CAST(NULL AS DATE)                      AS fecha_limite_devolucion,
    CAST(NULL AS DATETIME2(0))              AS fecha_devolucion,
    N'COMPRADO'                             AS situacion
FROM dbo.factura f
INNER JOIN dbo.detallefactura df ON df.factura_id = f.id
INNER JOIN dbo.libro l           ON l.id = df.libro_id
INNER JOIN dbo.edicion ed        ON ed.id = l.edicion_id
INNER JOIN dbo.cliente cl        ON cl.id = f.cliente_id
INNER JOIN dbo.persona pe        ON pe.id = cl.persona_id

UNION ALL

SELECT
    p.cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    N'PRÉSTAMO'                             AS tipo_movimiento,
    CAST(p.fecha_prestamo AS DATETIME2(0))  AS fecha_movimiento,
    p.id                                    AS numero_documento,
    l.id                                    AS libro_id,
    l.titulo,
    ed.isbn,
    1                                       AS cantidad,
    CAST(NULL AS DECIMAL(12,2))             AS monto_total,
    p.fecha_vencimiento                     AS fecha_limite_devolucion,
    dev.fecha_devolucion,
    CASE WHEN dev.id IS NOT NULL THEN N'DEVUELTO'
         WHEN p.fecha_vencimiento < CAST(GETDATE() AS DATE) THEN N'RETRASADO'
         ELSE N'VIGENTE' END                AS situacion
FROM dbo.prestamo p
INNER JOIN dbo.detalleprestamo dp ON dp.prestamo_id = p.id
INNER JOIN dbo.ejemplar ej        ON ej.id = dp.ejemplar_id
INNER JOIN dbo.libro l            ON l.id = ej.libro_id
INNER JOIN dbo.edicion ed         ON ed.id = l.edicion_id
INNER JOIN dbo.cliente cl         ON cl.id = p.cliente_id
INNER JOIN dbo.persona pe         ON pe.id = cl.persona_id
LEFT JOIN dbo.detalledevolucion dd ON dd.detalle_prestamo_id = dp.id
LEFT JOIN dbo.devolucion dev       ON dev.id = dd.devolucion_id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Historial de libros comprados y prestados por cada cliente.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_historial_cliente';
GO

-- >>> Vistas/06_vw_inventario_libros.sql
CREATE OR ALTER VIEW dbo.vw_inventario_libros
AS
SELECT
    l.id                                    AS libro_id,
    l.titulo,
    l.descripcion,
    l.precio_venta,
    l.permite_digital,
    ed.isbn,
    ed.numero_edicion,
    ed.anio_publicacion,
    eo.nombre                               AS editorial,
    i.nombre                                AS idioma,
    fl.nombre                               AS formato,
    (SELECT STRING_AGG(CONCAT_WS(' ', pa.nombre, pa.segundo_nombre, pa.apellido, pa.segundo_apellido), ', ')
                WITHIN GROUP (ORDER BY la.orden_autoria)
     FROM dbo.libroautor la
     INNER JOIN dbo.autor a    ON a.id = la.autor_id
     INNER JOIN dbo.persona pa ON pa.id = a.persona_id
     WHERE la.libro_id = l.id)              AS autores,
    (SELECT STRING_AGG(c.nombre, ', ') WITHIN GROUP (ORDER BY c.nombre)
     FROM dbo.librocategoria lc
     INNER JOIN dbo.categoria c ON c.id = lc.categoria_id
     WHERE lc.libro_id = l.id)              AS categorias,
    ISNULL(ex.total_ejemplares, 0)          AS total_ejemplares,
    ISNULL(ex.ejemplares_disponibles, 0)    AS ejemplares_disponibles,
    ex.costo_promedio_adquisicion,
    ISNULL(inv.disponible, 0)               AS stock_disponible,
    ISNULL(inv.danada, 0)                   AS stock_danado,
    ISNULL(inv.reservada, 0)                AS stock_reservado
FROM dbo.libro l
INNER JOIN dbo.edicion ed        ON ed.id = l.edicion_id
INNER JOIN dbo.editorial eo      ON eo.id = ed.editorial_id
INNER JOIN dbo.idioma i          ON i.id = ed.idioma_id
INNER JOIN dbo.formatolibro fl   ON fl.id = ed.formato_libro_id
LEFT JOIN (
    SELECT ej.libro_id,
           COUNT(*) AS total_ejemplares,
           SUM(CASE WHEN ee.nombre = N'Disponible' THEN 1 ELSE 0 END) AS ejemplares_disponibles,
           AVG(ej.precio_adquisicion) AS costo_promedio_adquisicion
    FROM dbo.ejemplar ej
    INNER JOIN dbo.estadoejemplar ee ON ee.id = ej.estado_ejemplar_id
    GROUP BY ej.libro_id
) ex ON ex.libro_id = l.id
LEFT JOIN (
    SELECT libro_id,
           SUM(cantidad_disponible) AS disponible,
           SUM(cantidad_danada)     AS danada,
           SUM(cantidad_reservada)  AS reservada
    FROM dbo.inventariosucursal
    GROUP BY libro_id
) inv ON inv.libro_id = l.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Información general de cada libro con autores, categorías, ejemplares y stock.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_inventario_libros';
GO

-- >>> Vistas/07_vw_multas_pendientes_cliente.sql
CREATE OR ALTER VIEW dbo.vw_multas_pendientes_cliente
AS
SELECT
    cl.id                                   AS cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    pe.correo,
    COUNT(m.id)                             AS cantidad_multas_pendientes,
    SUM(m.monto)                            AS monto_total_pendiente,
    SUM(ISNULL(pg.total_pagado, 0))         AS total_abonado,
    SUM(m.monto - ISNULL(pg.total_pagado, 0)) AS saldo_pendiente,
    MIN(m.fecha_generacion)                 AS multa_mas_antigua
FROM dbo.multa m
INNER JOIN dbo.detalleprestamo dp ON dp.id = m.detalle_prestamo_id
INNER JOIN dbo.prestamo p         ON p.id = dp.prestamo_id
INNER JOIN dbo.cliente cl         ON cl.id = p.cliente_id
INNER JOIN dbo.persona pe         ON pe.id = cl.persona_id
LEFT JOIN (
    SELECT multa_id, SUM(monto) AS total_pagado
    FROM dbo.pagomulta
    GROUP BY multa_id
) pg ON pg.multa_id = m.id
WHERE m.estado = 'PENDIENTE'
GROUP BY cl.id, pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido, pe.correo;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Multas pendientes por cliente con monto total, abonos y saldo.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_multas_pendientes_cliente';
GO

-- >>> Vistas/08_vw_facturas.sql
CREATE OR ALTER VIEW dbo.vw_facturas
AS
SELECT
    t.factura_id,
    t.fecha,
    t.canal,
    t.cliente_id,
    t.cliente,
    t.empleado_id,
    t.empleado,
    t.lineas,
    t.unidades,
    t.subtotal,
    t.descuento_total,
    t.impuesto_total,
    t.total,
    t.formas_pago,
    t.total_pagado,
    t.total - t.total_pagado AS saldo_pendiente,
    CASE WHEN t.total_pagado = 0 THEN N'SIN PAGO'
         WHEN t.total_pagado < t.total THEN N'PAGO PARCIAL'
         ELSE N'PAGADA' END  AS estado_pago
FROM (
    SELECT
        f.id                                AS factura_id,
        f.fecha,
        CASE f.canal WHEN 'L' THEN N'EN LÍNEA' ELSE N'TIENDA' END AS canal,
        f.cliente_id,
        CASE WHEN f.cliente_id IS NULL THEN N'Consumidor final'
             ELSE CONCAT_WS(' ', pc.nombre, pc.segundo_nombre, pc.apellido, pc.segundo_apellido) END AS cliente,
        f.empleado_id,
        CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS empleado,
        ISNULL(d.lineas, 0)                 AS lineas,
        ISNULL(d.unidades, 0)               AS unidades,
        ISNULL(d.subtotal, 0)               AS subtotal,
        ISNULL(d.descuento, 0)              AS descuento_total,
        ISNULL(d.impuesto, 0)               AS impuesto_total,
        ISNULL(d.subtotal, 0) - ISNULL(d.descuento, 0) + ISNULL(d.impuesto, 0) AS total,
        pg.formas_pago,
        ISNULL(pg.total_pagado, 0)          AS total_pagado
    FROM dbo.factura f
    LEFT JOIN dbo.cliente cl   ON cl.id = f.cliente_id
    LEFT JOIN dbo.persona pc   ON pc.id = cl.persona_id
    INNER JOIN dbo.empleado em ON em.id = f.empleado_id
    INNER JOIN dbo.persona pe  ON pe.id = em.persona_id
    LEFT JOIN (
        SELECT factura_id,
               COUNT(*)                          AS lineas,
               SUM(cantidad)                     AS unidades,
               SUM(cantidad * precio_unitario)   AS subtotal,
               SUM(descuento)                    AS descuento,
               SUM(monto_impuesto)               AS impuesto
        FROM dbo.detallefactura
        GROUP BY factura_id
    ) d ON d.factura_id = f.id
    LEFT JOIN (
        SELECT ffp.factura_id,
               SUM(ffp.monto)                    AS total_pagado,
               STRING_AGG(fp.nombre, ', ')       AS formas_pago
        FROM dbo.facturaformapago ffp
        INNER JOIN dbo.formapago fp ON fp.id = ffp.forma_pago_id
        GROUP BY ffp.factura_id
    ) pg ON pg.factura_id = f.id
) t;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Facturas con totales, canal de venta, formas de pago y estado de pago.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_facturas';
GO

-- >>> Vistas/09_vw_inventario_sucursal.sql
CREATE OR ALTER VIEW dbo.vw_inventario_sucursal
AS
SELECT
    s.id                                    AS sucursal_id,
    s.nombre                                AS sucursal,
    s.direccion,
    s.telefono,
    ISNULL(inv.titulos, 0)                  AS titulos_distintos,
    ISNULL(inv.disponible, 0)               AS unidades_disponibles,
    ISNULL(inv.danada, 0)                   AS unidades_danadas,
    ISNULL(inv.reservada, 0)                AS unidades_reservadas,
    ISNULL(inv.disponible, 0) + ISNULL(inv.danada, 0) + ISNULL(inv.reservada, 0) AS total_unidades,
    ISNULL(ex.ejemplares, 0)                AS ejemplares_ubicados,
    inv.ultima_actualizacion
FROM dbo.sucursal s
LEFT JOIN (
    SELECT sucursal_id,
           COUNT(DISTINCT libro_id)    AS titulos,
           SUM(cantidad_disponible)    AS disponible,
           SUM(cantidad_danada)        AS danada,
           SUM(cantidad_reservada)     AS reservada,
           MAX(fecha_actualizacion)    AS ultima_actualizacion
    FROM dbo.inventariosucursal
    GROUP BY sucursal_id
) inv ON inv.sucursal_id = s.id
LEFT JOIN (
    SELECT es.sucursal_id, COUNT(ej.id) AS ejemplares
    FROM dbo.ejemplar ej
    INNER JOIN dbo.cubiculo cu ON cu.id = ej.cubiculo_id
    INNER JOIN dbo.estante es  ON es.id = cu.estante_id
    GROUP BY es.sucursal_id
) ex ON ex.sucursal_id = s.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Unidades disponibles, dañadas y reservadas por sucursal.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_inventario_sucursal';
GO

-- >>> Vistas/10_vw_ranking_libros.sql
CREATE OR ALTER VIEW dbo.vw_ranking_libros
AS
SELECT
    x.libro_id,
    x.titulo,
    x.cantidad_prestamos,
    x.cantidad_ventas,
    x.calificacion_promedio,
    x.total_resenas,
    RANK() OVER (ORDER BY x.cantidad_prestamos DESC)    AS ranking_prestamos,
    RANK() OVER (ORDER BY x.cantidad_ventas DESC)       AS ranking_ventas,
    RANK() OVER (ORDER BY x.calificacion_promedio DESC) AS ranking_calificacion,
    RANK() OVER (ORDER BY x.cantidad_prestamos DESC,
                          x.cantidad_ventas DESC,
                          x.calificacion_promedio DESC) AS ranking_general
FROM (
    SELECT
        l.id                                AS libro_id,
        l.titulo,
        ISNULL(pr.cantidad_prestamos, 0)    AS cantidad_prestamos,
        ISNULL(vt.cantidad_ventas, 0)       AS cantidad_ventas,
        rs.calificacion_promedio,
        ISNULL(rs.total_resenas, 0)         AS total_resenas
    FROM dbo.libro l
    LEFT JOIN (
        SELECT ej.libro_id, COUNT(dp.id) AS cantidad_prestamos
        FROM dbo.detalleprestamo dp
        INNER JOIN dbo.ejemplar ej ON ej.id = dp.ejemplar_id
        GROUP BY ej.libro_id
    ) pr ON pr.libro_id = l.id
    LEFT JOIN (
        SELECT libro_id, SUM(cantidad) AS cantidad_ventas
        FROM dbo.detallefactura
        GROUP BY libro_id
    ) vt ON vt.libro_id = l.id
    LEFT JOIN (
        SELECT libro_id,
               CAST(AVG(CAST(calificacion AS DECIMAL(5,2))) AS DECIMAL(4,2)) AS calificacion_promedio,
               COUNT(*) AS total_resenas
        FROM dbo.resenalibro
        WHERE estado = 1
        GROUP BY libro_id
    ) rs ON rs.libro_id = l.id
) x;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Ranking de libros por préstamos, ventas y calificación.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_ranking_libros';
GO

-- >>> Vistas/11_vw_cliente_limite_prestamos.sql
CREATE OR ALTER VIEW dbo.vw_cliente_limite_prestamos
AS
SELECT
    cl.id                                   AS cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    tc.nombre                               AS tipo_cliente,
    tc.limite_prestamos,
    tc.limite_renovaciones,
    ISNULL(pu.en_uso, 0)                    AS prestamos_en_uso,
    CASE WHEN tc.limite_prestamos - ISNULL(pu.en_uso, 0) > 0
         THEN tc.limite_prestamos - ISNULL(pu.en_uso, 0)
         ELSE 0 END                         AS cupos_disponibles,
    CASE WHEN cr.cliente_id IS NULL THEN N'NO' ELSE N'SI' END AS credencial_activa,
    ISNULL(mp.saldo_pendiente, 0)           AS saldo_multas_pendientes,
    CASE WHEN cr.cliente_id IS NULL THEN N'NO - CREDENCIAL INACTIVA O VENCIDA'
         WHEN ISNULL(mp.saldo_pendiente, 0) > 0 THEN N'NO - MULTAS PENDIENTES'
         WHEN ISNULL(pu.en_uso, 0) >= tc.limite_prestamos THEN N'NO - LÍMITE ALCANZADO'
         ELSE N'SI' END                     AS puede_prestar
FROM dbo.cliente cl
INNER JOIN dbo.persona pe      ON pe.id = cl.persona_id
INNER JOIN dbo.tipocliente tc  ON tc.id = cl.tipo_cliente_id
LEFT JOIN (
    SELECT p.cliente_id, COUNT(dp.id) AS en_uso
    FROM dbo.prestamo p
    INNER JOIN dbo.detalleprestamo dp ON dp.prestamo_id = p.id
    WHERE NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd WHERE dd.detalle_prestamo_id = dp.id)
    GROUP BY p.cliente_id
) pu ON pu.cliente_id = cl.id
LEFT JOIN (
    SELECT DISTINCT c.cliente_id
    FROM dbo.credencial c
    WHERE c.estado = 'ACTIVA'
      AND (c.fecha_vencimiento IS NULL OR c.fecha_vencimiento >= CAST(GETDATE() AS DATE))
) cr ON cr.cliente_id = cl.id
LEFT JOIN dbo.vw_multas_pendientes_cliente mp ON mp.cliente_id = cl.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Préstamos en uso contra el límite de cada cliente e indicador de si puede prestar.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_cliente_limite_prestamos';
GO

-- >>> Vistas/12_vw_reservas_pendientes.sql
CREATE OR ALTER VIEW dbo.vw_reservas_pendientes
AS
SELECT
    r.id                                    AS reserva_id,
    r.cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    r.libro_id,
    l.titulo,
    r.fecha_reserva,
    r.fecha_vencimiento,
    ROW_NUMBER() OVER (PARTITION BY r.libro_id ORDER BY r.fecha_reserva) AS posicion_fila,
    COUNT(*) OVER (PARTITION BY r.libro_id) AS total_en_fila,
    ISNULL(ed.disponibles, 0)               AS ejemplares_disponibles
FROM dbo.reserva r
INNER JOIN dbo.cliente cl  ON cl.id = r.cliente_id
INNER JOIN dbo.persona pe  ON pe.id = cl.persona_id
INNER JOIN dbo.libro l     ON l.id = r.libro_id
LEFT JOIN (
    SELECT ej.libro_id, COUNT(*) AS disponibles
    FROM dbo.ejemplar ej
    INNER JOIN dbo.estadoejemplar ee ON ee.id = ej.estado_ejemplar_id
    WHERE ee.nombre = N'Disponible'
    GROUP BY ej.libro_id
) ed ON ed.libro_id = r.libro_id
WHERE r.estado = 'PENDIENTE';

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Reservas pendientes con la posición del cliente en la fila.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_reservas_pendientes';
GO

-- >>> Vistas/13_vw_biblioteca_digital_cliente.sql
CREATE OR ALTER VIEW dbo.vw_biblioteca_digital_cliente
AS
SELECT
    pl.cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    l.id                                    AS libro_id,
    l.titulo,
    CASE rd.tipo WHEN 'T' THEN N'TEXTO' ELSE N'AUDIO' END AS tipo_recurso,
    pl.posicion_actual,
    CASE rd.tipo WHEN 'T' THEN rd.total_paginas ELSE rd.duracion_segundos END AS posicion_final,
    pl.porcentaje,
    CASE WHEN pl.porcentaje >= 100 THEN N'TERMINADO'
         WHEN rd.tipo = 'T' THEN N'LEYENDO'
         ELSE N'ESCUCHANDO' END             AS situacion,
    pl.fecha_inicio,
    pl.fecha_ultima_lectura,
    ISNULL(nt.total_notas, 0)               AS total_notas
FROM dbo.progresolectura pl
INNER JOIN dbo.recursodigital rd ON rd.id = pl.recurso_digital_id
INNER JOIN dbo.libro l           ON l.id = rd.libro_id
INNER JOIN dbo.cliente cl        ON cl.id = pl.cliente_id
INNER JOIN dbo.persona pe        ON pe.id = cl.persona_id
LEFT JOIN (
    SELECT nl.cliente_id, nl.recurso_digital_id, COUNT(*) AS total_notas
    FROM dbo.notalectura nl
    GROUP BY nl.cliente_id, nl.recurso_digital_id
) nt ON nt.cliente_id = pl.cliente_id AND nt.recurso_digital_id = pl.recurso_digital_id
WHERE rd.estado = 1;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Avance de lectura y audio de cada cliente en la biblioteca digital.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_biblioteca_digital_cliente';
GO

-- >>> Vistas/14_vw_catalogo_digital.sql
CREATE OR ALTER VIEW dbo.vw_catalogo_digital
AS
SELECT
    l.id                                    AS libro_id,
    l.titulo,
    CASE WHEN rt.id IS NULL THEN N'NO' ELSE N'SI' END AS tiene_texto,
    rt.total_paginas,
    CASE WHEN ra.id IS NULL THEN N'NO' ELSE N'SI' END AS tiene_audio,
    CASE WHEN ra.id IS NULL THEN NULL
         WHEN ra.generado_ia = 1 THEN N'SI' ELSE N'NO' END AS audio_generado_ia,
    ra.voz_narracion,
    CONVERT(VARCHAR(8), DATEADD(SECOND, ra.duracion_segundos, CAST('00:00:00' AS TIME(0))), 108) AS duracion_audio,
    ISNULL(lc.lectores, 0)                  AS lectores,
    lc.avance_promedio
FROM dbo.libro l
LEFT JOIN dbo.recursodigital rt ON rt.libro_id = l.id AND rt.tipo = 'T' AND rt.estado = 1
LEFT JOIN dbo.recursodigital ra ON ra.libro_id = l.id AND ra.tipo = 'A' AND ra.estado = 1
LEFT JOIN (
    SELECT rd.libro_id,
           COUNT(DISTINCT pl.cliente_id)               AS lectores,
           CAST(AVG(pl.porcentaje) AS DECIMAL(5,2))    AS avance_promedio
    FROM dbo.progresolectura pl
    INNER JOIN dbo.recursodigital rd ON rd.id = pl.recurso_digital_id
    GROUP BY rd.libro_id
) lc ON lc.libro_id = l.id
WHERE l.permite_digital = 1;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Libros con derechos digitales: texto, audio, IA, duración y lectores.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_catalogo_digital';
GO

-- >>> Vistas/15_vw_lista_deseos_detalle.sql
CREATE OR ALTER VIEW dbo.vw_lista_deseos_detalle
AS
SELECT
    ld.cliente_id,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente,
    l.id                                    AS libro_id,
    l.titulo,
    l.precio_venta,
    ISNULL(inv.disponible, 0)               AS unidades_disponibles,
    CASE WHEN l.permite_digital = 1 THEN N'SI' ELSE N'NO' END AS disponible_digital,
    CASE WHEN ld.notificar_descuento = 1 THEN N'SI' ELSE N'NO' END AS avisar_descuento,
    ld.fecha_agregado,
    DATEDIFF(DAY, ld.fecha_agregado, CAST(GETDATE() AS DATE)) AS dias_en_lista
FROM dbo.listadeseo ld
INNER JOIN dbo.cliente cl  ON cl.id = ld.cliente_id
INNER JOIN dbo.persona pe  ON pe.id = cl.persona_id
INNER JOIN dbo.libro l     ON l.id = ld.libro_id
LEFT JOIN (
    SELECT libro_id, SUM(cantidad_disponible) AS disponible
    FROM dbo.inventariosucursal
    GROUP BY libro_id
) inv ON inv.libro_id = l.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Lista de deseos de cada cliente con precio y disponibilidad.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_lista_deseos_detalle';
GO

-- >>> Vistas/16_vw_ventas_por_canal.sql
CREATE OR ALTER VIEW dbo.vw_ventas_por_canal
AS
SELECT
    CONVERT(CHAR(7), vf.fecha, 120)         AS periodo,
    vf.canal,
    COUNT(*)                                AS facturas,
    SUM(vf.unidades)                        AS unidades_vendidas,
    SUM(vf.subtotal)                        AS subtotal,
    SUM(vf.descuento_total)                 AS descuentos,
    SUM(vf.impuesto_total)                  AS impuestos,
    SUM(vf.total)                           AS total_vendido,
    CAST(AVG(vf.total) AS DECIMAL(10,2))    AS ticket_promedio
FROM dbo.vw_facturas vf
GROUP BY CONVERT(CHAR(7), vf.fecha, 120), vf.canal;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Ventas por mes separadas en tienda y en línea.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_ventas_por_canal';
GO

-- >>> Vistas/17_vw_compras_proveedor.sql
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

-- >>> Vistas/18_vw_proveedores.sql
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

-- >>> Vistas/19_vw_usuarios.sql
CREATE OR ALTER VIEW dbo.vw_usuarios
AS
SELECT
    u.id                                    AS usuario_id,
    u.nombre_usuario,
    CONCAT_WS(' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS nombre_completo,
    pe.correo,
    u.rol_id,
    r.nombre                                AS rol,
    CASE WHEN em.id IS NOT NULL THEN N'EMPLEADO'
         WHEN cl.id IS NOT NULL THEN N'CLIENTE'
         ELSE N'OTRO' END                   AS tipo,
    em.id                                   AS empleado_id,
    em.codigo_empleado,
    ca.nombre                               AS cargo,
    su.nombre                               AS sucursal,
    cl.id                                   AS cliente_id,
    u.estado,
    u.fecha_creacion,
    ac.ultimo_acceso,
    CASE WHEN au.id IS NULL THEN 0 ELSE 1 END AS tiene_acceso
FROM dbo.usuario u
INNER JOIN dbo.persona pe   ON pe.id = u.persona_id
INNER JOIN dbo.rol r        ON r.id = u.rol_id
LEFT JOIN dbo.empleado em   ON em.persona_id = pe.id
LEFT JOIN dbo.cargo ca      ON ca.id = em.cargo_id
LEFT JOIN dbo.sucursal su   ON su.id = em.sucursal_id
LEFT JOIN dbo.cliente cl    ON cl.persona_id = pe.id
LEFT JOIN dbo.auth_user au  ON au.usuarioId = u.id
LEFT JOIN (
    SELECT a.usuario_id, MAX(a.fecha_hora) AS ultimo_acceso
    FROM dbo.auditoria a
    WHERE a.accion = N'LOGIN'
    GROUP BY a.usuario_id
) ac ON ac.usuario_id = u.id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Usuarios con su persona, rol, tipo (empleado o cliente), cargo, sucursal, estado y último inicio de sesión.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_usuarios';
GO

-- >>> Vistas/20_vw_bitacora.sql
CREATE OR ALTER VIEW dbo.vw_bitacora
AS
SELECT
    a.id                                    AS auditoria_id,
    a.fecha_hora,
    a.usuario_id,
    u.nombre_usuario,
    CONCAT_WS(' ', pe.nombre, pe.apellido)  AS usuario,
    r.nombre                                AS rol,
    a.accion,
    a.tabla_afectada,
    a.registro_id,
    a.detalle
FROM dbo.auditoria a
LEFT JOIN dbo.usuario u  ON u.id = a.usuario_id
LEFT JOIN dbo.persona pe ON pe.id = u.persona_id
LEFT JOIN dbo.rol r      ON r.id = u.rol_id;

GO

EXEC sys.sp_addextendedproperty @name = N'MS_Description', @value = N'Bitácora de auditoría con el nombre y el rol de quien hizo cada acción.', @level0type = N'SCHEMA', @level0name = N'dbo', @level1type = N'VIEW', @level1name = N'vw_bitacora';
GO

-- >>> Funciones/fn_calcular_multa.sql
/* ============================================================
   Función: dbo.fn_calcular_multa
   Autor: Ángel Fabricio          Fecha: 2026-11-26
   Descripción: Calcula la multa de un ejemplar prestado: días de atraso
                (fecha de devolución menos vencimiento del préstamo) x L 5.00.
   Parámetros: @detalle_prestamo_id (ejemplar dentro del préstamo),
               @fecha_devolucion (fecha en que se devuelve)
   Devuelve: DECIMAL(10,2), la multa; 0 si no hay atraso o el detalle no existe
   ============================================================ */
CREATE OR ALTER FUNCTION dbo.fn_calcular_multa (@detalle_prestamo_id INT, @fecha_devolucion DATE)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @dias_atraso INT;

    SELECT @dias_atraso = DATEDIFF(DAY, p.fecha_vencimiento, @fecha_devolucion)
    FROM dbo.detalleprestamo d
    INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
    WHERE d.id = @detalle_prestamo_id;

    IF @dias_atraso IS NULL OR @dias_atraso <= 0
        RETURN 0.00;

    RETURN CAST(@dias_atraso * 5.00 AS DECIMAL(10,2));
END
GO

-- >>> Funciones/fn_calcular_porcentaje_progreso.sql
/* ============================================================
   Función: dbo.fn_calcular_porcentaje_progreso
   Autor: Ángela Baires          Fecha: 2026-11-27
   Descripción: Calcula qué porcentaje de un recurso digital lleva el
                cliente: página actual entre total de páginas (texto) o
                segundo actual entre duración (audiolibro), por 100.
   Parámetros: @recurso_digital_id (libro digital o audiolibro),
               @posicion (página o segundo donde va el cliente)
   Devuelve: DECIMAL(5,2) entre 0 y 100; 0 si el recurso no existe
             o no tiene total de páginas o duración
   ============================================================ */
CREATE OR ALTER FUNCTION dbo.fn_calcular_porcentaje_progreso (@recurso_digital_id INT, @posicion INT)
RETURNS DECIMAL(5,2)
AS
BEGIN
    DECLARE @total INT;

    SELECT @total = CASE r.tipo WHEN N'T' THEN r.total_paginas ELSE r.duracion_segundos END
    FROM dbo.recursodigital r
    WHERE r.id = @recurso_digital_id;

    IF @total IS NULL OR @total <= 0 OR @posicion IS NULL OR @posicion <= 0
        RETURN 0.00;

    IF @posicion >= @total
        RETURN 100.00;

    RETURN CAST(@posicion * 100.0 / @total AS DECIMAL(5,2));
END
GO

-- >>> Funciones/fn_ejemplares_disponibles.sql
/* ============================================================
   Función: dbo.fn_ejemplares_disponibles
   Autor: Ángel Fabricio          Fecha: 2026-11-26
   Descripción: Cuenta los ejemplares de un libro con estado 1 (Disponible).
   Parámetros: @libro_id (id del libro)
   Devuelve: INT, cantidad de ejemplares disponibles (0 si no hay o el libro no existe)
   ============================================================ */
CREATE OR ALTER FUNCTION dbo.fn_ejemplares_disponibles (@libro_id INT)
RETURNS INT
AS
BEGIN
    DECLARE @resultado INT;

    SELECT @resultado = COUNT(*)
    FROM dbo.ejemplar e
    WHERE e.libro_id = @libro_id
      AND e.estado_ejemplar_id = 1;

    RETURN @resultado;
END
GO

-- >>> Funciones/fn_historial_cliente.sql
-- Función: historial de un cliente específico
CREATE OR ALTER FUNCTION dbo.fn_historial_cliente (@cliente_id INT)
RETURNS TABLE
AS
RETURN
(
    SELECT * FROM dbo.vw_historial_cliente WHERE cliente_id = @cliente_id
);
GO

-- >>> Funciones/fn_precio_con_descuento.sql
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

-- >>> Funciones/fn_prestamos_activos_cliente.sql
/* ============================================================
   Función: dbo.fn_prestamos_activos_cliente
   Autor: Ángel Fabricio          Fecha: 2026-11-26
   Descripción: Cuenta los préstamos no devueltos de un cliente
                (estados 1 Activo, 3 Vencido, 4 Renovado y 8 En mora).
   Parámetros: @cliente_id (id del cliente)
   Devuelve: INT, cantidad de préstamos no devueltos (0 si no tiene o no existe)
   ============================================================ */
CREATE OR ALTER FUNCTION dbo.fn_prestamos_activos_cliente (@cliente_id INT)
RETURNS INT
AS
BEGIN
    DECLARE @resultado INT;

    SELECT @resultado = COUNT(*)
    FROM dbo.prestamo p
    WHERE p.cliente_id = @cliente_id
      AND p.estado_prestamo_id IN (1, 3, 4, 8);

    RETURN @resultado;
END
GO

-- >>> Funciones/fn_puede_prestar.sql
/* ============================================================
   Función: dbo.fn_puede_prestar
   Autor: Ángel Fabricio          Fecha: 2026-11-26
   Descripción: Indica si un cliente puede recibir un préstamo: credencial
                ACTIVA y vigente, sin multas PENDIENTE y por debajo de
                su límite de préstamos (tipocliente.limite_prestamos).
   Parámetros: @cliente_id (id del cliente)
   Devuelve: BIT, 1 si puede prestar; 0 si no (o si el cliente no existe)
   ============================================================ */
CREATE OR ALTER FUNCTION dbo.fn_puede_prestar (@cliente_id INT)
RETURNS BIT
AS
BEGIN
    DECLARE @resultado BIT;

    SELECT @resultado =
        CASE
            WHEN EXISTS (SELECT 1
                         FROM dbo.credencial cr
                         WHERE cr.cliente_id = c.id
                           AND cr.estado = N'ACTIVA'
                           AND cr.fecha_vencimiento >= CAST(GETDATE() AS DATE))
             AND NOT EXISTS (SELECT 1
                             FROM dbo.multa m
                             INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
                             INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
                             WHERE p.cliente_id = c.id
                               AND m.estado = N'PENDIENTE')
             AND dbo.fn_prestamos_activos_cliente(c.id) < tc.limite_prestamos
            THEN 1
            ELSE 0
        END
    FROM dbo.cliente c
    INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = @cliente_id;

    RETURN ISNULL(@resultado, 0);
END
GO

-- >>> Procedimientos/sp_actualizar_incidencia.sql
/* ============================================================
   Procedimiento: dbo.sp_actualizar_incidencia
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Cambia el estado de una incidencia (RF-17.5): ABIERTA,
                EN PROCESO o RESUELTA. Al resolverla guarda la fecha de
                resolución. Una incidencia RESUELTA ya no cambia.
   Parámetros: @incidencia_id, @estado
   Devuelve: incidencia_id, estado, fecha_resolucion
   Errores: 50001 La incidencia no existe, 50002 El estado no es válido,
            50003 La incidencia ya está resuelta
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_actualizar_incidencia
    @incidencia_id INT,
    @estado NVARCHAR(30)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_actual NVARCHAR(30);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado_actual = i.estado FROM dbo.incidenciaejemplar i WHERE i.id = @incidencia_id;

    IF @estado_actual IS NULL
        THROW 50001, N'La incidencia no existe.', 1;

    IF @estado IS NULL OR @estado NOT IN (N'ABIERTA', N'EN PROCESO', N'RESUELTA')
        THROW 50002, N'El estado no es válido; use ABIERTA, EN PROCESO o RESUELTA.', 1;

    IF @estado_actual = N'RESUELTA'
        THROW 50003, N'La incidencia ya está resuelta.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.incidenciaejemplar
            SET estado = @estado,
                fecha_resolucion = CASE WHEN @estado = N'RESUELTA' THEN GETDATE() ELSE NULL END
            WHERE id = @incidencia_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT i.id AS incidencia_id, i.estado, i.fecha_resolucion
        FROM dbo.incidenciaejemplar i
        WHERE i.id = @incidencia_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_cambiar_estado_ejemplar.sql
/* ============================================================
   Procedimiento: dbo.sp_cambiar_estado_ejemplar
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Cambia el estado de un ejemplar (RF-17.4), por ejemplo a
                En reparación, Dañado o Descartado. Prestado y Reservado
                los pone el sistema con los préstamos y las reservas, así
                que no se eligen aquí. Si pasa de Disponible a Dañado (o al
                revés), mueve la unidad entre disponibles y dañadas en las
                existencias de su sucursal.
   Parámetros: @ejemplar_id, @estado_ejemplar_id
   Devuelve: ejemplar_id, estado_ejemplar_id, estado
   Errores: 50001 El ejemplar no existe, 50002 El estado no existe,
            50003 Prestado y Reservado no se eligen a mano, 50004 El
            ejemplar está prestado, 50005 El ejemplar está apartado para
            una reserva pendiente
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cambiar_estado_ejemplar
    @ejemplar_id INT,
    @estado_ejemplar_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @disponible INT = 1, @prestado INT = 2, @reservado INT = 3, @danado INT = 5;
    DECLARE @estado_actual INT, @libro_id INT, @sucursal_id INT;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado_actual = e.estado_ejemplar_id, @libro_id = e.libro_id, @sucursal_id = es.sucursal_id
    FROM dbo.ejemplar e
      LEFT JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
      LEFT JOIN dbo.estante es ON es.id = cu.estante_id
    WHERE e.id = @ejemplar_id;

    IF @estado_actual IS NULL
        THROW 50001, N'El ejemplar no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.estadoejemplar ee WHERE ee.id = @estado_ejemplar_id)
        THROW 50002, N'El estado no existe.', 1;

    IF @estado_ejemplar_id IN (@prestado, @reservado) AND @estado_ejemplar_id <> @estado_actual
        THROW 50003, N'Prestado y Reservado los pone el sistema con los préstamos y las reservas.', 1;

    IF @estado_actual = @prestado AND @estado_ejemplar_id <> @prestado
        THROW 50004, N'El ejemplar está prestado; registre su devolución primero.', 1;

    IF @estado_actual = @reservado AND @estado_ejemplar_id <> @reservado
       AND EXISTS (SELECT 1 FROM dbo.reserva r WHERE r.ejemplar_id = @ejemplar_id AND r.estado = N'PENDIENTE')
        THROW 50005, N'El ejemplar está apartado para una reserva pendiente.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_ejemplar_id WHERE id = @ejemplar_id;

            IF @sucursal_id IS NOT NULL
               AND ((@estado_actual = @disponible AND @estado_ejemplar_id = @danado)
                    OR (@estado_actual = @danado AND @estado_ejemplar_id = @disponible))
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = CASE WHEN @estado_ejemplar_id = @danado
                                               THEN IIF(cantidad_disponible > 0, cantidad_disponible - 1, 0)
                                               ELSE cantidad_disponible + 1 END,
                    cantidad_danada = CASE WHEN @estado_ejemplar_id = @danado
                                           THEN cantidad_danada + 1
                                           ELSE IIF(cantidad_danada > 0, cantidad_danada - 1, 0) END,
                    fecha_actualizacion = GETDATE()
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @ejemplar_id AS ejemplar_id, ee.id AS estado_ejemplar_id, ee.nombre AS estado
        FROM dbo.estadoejemplar ee
        WHERE ee.id = @estado_ejemplar_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_cambiar_estado_usuario.sql
/* ============================================================
   Procedimiento: dbo.sp_cambiar_estado_usuario
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Activa o desactiva un usuario (RF-21.4). Al desactivarlo
                se cierran sus sesiones. No se puede desactivar a sí
                mismo ni al último Administrador activo. Queda en la
                bitácora.
   Parámetros: @usuario_id, @estado (1 activo, 0 inactivo),
               @usuario_admin_id (quien hace el cambio)
   Devuelve: usuario_id, estado, sesiones_cerradas
   Errores: 50001 El usuario no existe, 50002 El estado no es válido,
            50003 No puede desactivar su propio usuario, 50004 Debe quedar
            al menos un Administrador activo
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cambiar_estado_usuario
    @usuario_id INT,
    @estado SMALLINT,
    @usuario_admin_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_admin_id INT = 1;
    DECLARE @rol_id INT, @estado_actual SMALLINT, @sesiones INT = 0;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @rol_id = u.rol_id, @estado_actual = u.estado FROM dbo.usuario u WHERE u.id = @usuario_id;

    IF @rol_id IS NULL
        THROW 50001, N'El usuario no existe.', 1;

    IF @estado IS NULL OR @estado NOT IN (0, 1)
        THROW 50002, N'El estado no es válido; use 1 (activo) o 0 (inactivo).', 1;

    IF @estado = 0 AND @usuario_admin_id = @usuario_id
        THROW 50003, N'No puede desactivar su propio usuario.', 1;

    IF @estado = 0 AND @rol_id = @rol_admin_id
       AND NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.rol_id = @rol_admin_id AND u.estado = 1 AND u.id <> @usuario_id)
        THROW 50004, N'Debe quedar al menos un Administrador activo.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.usuario SET estado = @estado WHERE id = @usuario_id;

            IF @estado = 0
            BEGIN
                DELETE s
                FROM dbo.auth_session s
                  INNER JOIN dbo.auth_user au ON au.id = s.userId
                WHERE au.usuarioId = @usuario_id;
                SET @sesiones = @@ROWCOUNT;
            END

            IF @estado <> @estado_actual
                INSERT INTO dbo.auditoria (usuario_id, accion, tabla_afectada, registro_id, detalle)
                VALUES (@usuario_admin_id, N'UPDATE', N'usuario', CAST(@usuario_id AS NVARCHAR(100)),
                        CASE WHEN @estado = 1 THEN N'Usuario activado' ELSE N'Usuario desactivado' END);
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @usuario_id AS usuario_id, @estado AS estado, @sesiones AS sesiones_cerradas;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_cambiar_rol_usuario.sql
/* ============================================================
   Procedimiento: dbo.sp_cambiar_rol_usuario
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Cambia el rol de un usuario empleado (RF-21.3). El rol
                Cliente es solo para clientes, y siempre debe quedar al
                menos un Administrador activo. Queda en la bitácora.
   Parámetros: @usuario_id, @rol_id, @usuario_admin_id (quien hace el
               cambio; no puede cambiarse su propio rol)
   Devuelve: usuario_id, rol_id, rol
   Errores: 50001 El usuario no existe, 50002 El rol no existe,
            50003 Un cliente no puede tener un rol de empleado ni un
            empleado el rol Cliente, 50004 No puede cambiar su propio rol,
            50005 Debe quedar al menos un Administrador activo
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cambiar_rol_usuario
    @usuario_id INT,
    @rol_id INT,
    @usuario_admin_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_admin_id INT = 1, @rol_cliente_id INT = 16;
    DECLARE @rol_actual INT, @es_empleado BIT, @rol_anterior NVARCHAR(50), @rol_nuevo NVARCHAR(50);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @rol_actual = u.rol_id,
           @es_empleado = CASE WHEN EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.persona_id = u.persona_id) THEN 1 ELSE 0 END
    FROM dbo.usuario u
    WHERE u.id = @usuario_id;

    IF @rol_actual IS NULL
        THROW 50001, N'El usuario no existe.', 1;

    SELECT @rol_nuevo = r.nombre FROM dbo.rol r WHERE r.id = @rol_id;
    IF @rol_nuevo IS NULL
        THROW 50002, N'El rol no existe.', 1;

    IF (@es_empleado = 1 AND @rol_id = @rol_cliente_id) OR (@es_empleado = 0 AND @rol_id <> @rol_cliente_id)
        THROW 50003, N'Un cliente no puede tener un rol de empleado ni un empleado el rol Cliente.', 1;

    IF @usuario_admin_id = @usuario_id AND @rol_id <> @rol_actual
        THROW 50004, N'No puede cambiar su propio rol.', 1;

    IF @rol_actual = @rol_admin_id AND @rol_id <> @rol_admin_id
       AND NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.rol_id = @rol_admin_id AND u.estado = 1 AND u.id <> @usuario_id)
        THROW 50005, N'Debe quedar al menos un Administrador activo.', 1;

    SELECT @rol_anterior = r.nombre FROM dbo.rol r WHERE r.id = @rol_actual;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.usuario SET rol_id = @rol_id WHERE id = @usuario_id;

            INSERT INTO dbo.auditoria (usuario_id, accion, tabla_afectada, registro_id, detalle)
            VALUES (@usuario_admin_id, N'UPDATE', N'usuario', CAST(@usuario_id AS NVARCHAR(100)),
                    CONCAT(N'Cambio de rol: ', @rol_anterior, N' → ', @rol_nuevo));
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @usuario_id AS usuario_id, @rol_id AS rol_id, @rol_nuevo AS rol;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_cancelar_reserva.sql
/* ============================================================
   Procedimiento: dbo.sp_cancelar_reserva
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Cancela una reserva PENDIENTE. Si tenía un ejemplar
                apartado (estado Reservado), el ejemplar pasa a la
                siguiente reserva en espera del mismo libro; si no hay
                otra, vuelve a Disponible.
   Parámetros: @reserva_id
   Devuelve: reserva_id, estado (CANCELADA)
   Errores: 50001 La reserva no existe, 50002 La reserva ya fue
            atendida, cancelada o venció y no se puede cancelar
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_cancelar_reserva
    @reserva_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
    DECLARE @estado_reservado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Reservado');
    DECLARE @estado NVARCHAR(30);
    DECLARE @ejemplar_id INT;
    DECLARE @libro_id INT;
    DECLARE @siguiente_id INT;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado = r.estado, @ejemplar_id = r.ejemplar_id, @libro_id = r.libro_id
    FROM dbo.reserva r
    WHERE r.id = @reserva_id;

    IF @estado IS NULL
        THROW 50001, N'La reserva no existe.', 1;

    IF @estado <> N'PENDIENTE'
        THROW 50002, N'La reserva ya fue atendida, cancelada o venció y no se puede cancelar.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.reserva
            SET estado = N'CANCELADA',
                ejemplar_id = NULL
            WHERE id = @reserva_id;

            -- Si tenía un ejemplar apartado, se libera o pasa a la siguiente reserva
            IF @ejemplar_id IS NOT NULL
               AND EXISTS (SELECT 1 FROM dbo.ejemplar e
                           WHERE e.id = @ejemplar_id AND e.estado_ejemplar_id = @estado_reservado)
            BEGIN
                SELECT TOP 1 @siguiente_id = r.id
                FROM dbo.reserva r
                WHERE r.libro_id = @libro_id
                  AND r.estado = N'PENDIENTE'
                  AND r.tipo = N'R'
                  AND r.ejemplar_id IS NULL
                  AND r.id <> @reserva_id
                ORDER BY r.fecha_reserva, r.id;

                IF @siguiente_id IS NOT NULL
                BEGIN
                    UPDATE dbo.reserva SET ejemplar_id = @ejemplar_id WHERE id = @siguiente_id;
                END
                ELSE
                BEGIN
                    UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_disponible WHERE id = @ejemplar_id;
                END
            END
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @reserva_id AS reserva_id,
               N'CANCELADA' AS estado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_crear_reserva.sql
/* ============================================================
   Procedimiento: dbo.sp_crear_reserva
   Autor: Ángel Fabricio          Fecha: 2026-11-27
   Descripción: Crea una reserva PENDIENTE (tipo R) de un libro sin
                ejemplares disponibles para un cliente que puede prestar.
   Parámetros: @cliente_id, @libro_id
   Devuelve: reserva_id, estado (siempre PENDIENTE al crearla)
   Errores: 50001 El cliente no existe, 50002 El libro no existe,
            50003 El libro tiene ejemplares disponibles; no se puede
            reservar, 50004 El cliente ya tiene una reserva pendiente de
            este libro, 50005 El cliente no puede reservar porque no
            cumple las condiciones para préstamo
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_crear_reserva
    @cliente_id INT,
    @libro_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
    DECLARE @reserva_id INT;
    DECLARE @estado NVARCHAR(30);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id)
        THROW 50001, N'El cliente no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50002, N'El libro no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.ejemplar e
               WHERE e.libro_id = @libro_id AND e.estado_ejemplar_id = @estado_disponible)
        THROW 50003, N'El libro tiene ejemplares disponibles; no se puede reservar.', 1;

    IF EXISTS (SELECT 1 FROM dbo.reserva r
               WHERE r.cliente_id = @cliente_id AND r.libro_id = @libro_id AND r.estado = N'PENDIENTE')
        THROW 50004, N'El cliente ya tiene una reserva pendiente de este libro.', 1;

    IF dbo.fn_puede_prestar(@cliente_id) = 0
        THROW 50005, N'El cliente no puede reservar porque no cumple las condiciones para préstamo.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.reserva (cliente_id, libro_id)
            VALUES (@cliente_id, @libro_id);
            SET @reserva_id = SCOPE_IDENTITY();

            SELECT @estado = r.estado FROM dbo.reserva r WHERE r.id = @reserva_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @reserva_id AS reserva_id,
               @estado AS estado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_crear_usuario_empleado.sql
/* ============================================================
   Procedimiento: dbo.sp_crear_usuario_empleado
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Registra un empleado con su usuario en una transacción
                (RF-21.2): persona, teléfono, empleado (código EMP-###,
                cargo y sucursal) y usuario con el rol elegido.
   Parámetros: @nombre, @segundo_nombre, @apellido, @segundo_apellido,
               @correo, @telefono, @tipo_telefono (P, L o F), @cargo_id,
               @sucursal_id, @rol_id, @nombre_usuario, @contrasena_hash
               (lo calcula la API), @fecha_contratacion (por defecto hoy)
   Devuelve: empleado_id, codigo_empleado, persona_id, usuario_id
   Errores: 50001 El correo ya está registrado, 50002 El cargo no existe,
            50003 La sucursal no existe, 50004 El rol no existe o es el
            rol Cliente, 50005 El nombre de usuario ya existe, 50006 El
            tipo de teléfono no es válido
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_crear_usuario_empleado
    @nombre NVARCHAR(60),
    @segundo_nombre NVARCHAR(60) = NULL,
    @apellido NVARCHAR(60),
    @segundo_apellido NVARCHAR(60) = NULL,
    @correo NVARCHAR(120),
    @telefono NVARCHAR(25),
    @tipo_telefono NVARCHAR(1),
    @cargo_id INT,
    @sucursal_id INT,
    @rol_id INT,
    @nombre_usuario NVARCHAR(50),
    @contrasena_hash NVARCHAR(255),
    @fecha_contratacion DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_cliente_id INT = 16;
    DECLARE @persona_id INT, @empleado_id INT, @usuario_id INT;
    DECLARE @codigo NVARCHAR(20);

    -- 1. Validaciones (antes de escribir nada)
    IF EXISTS (SELECT 1 FROM dbo.persona p WHERE p.correo = @correo)
        THROW 50001, N'El correo ya está registrado.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.cargo c WHERE c.id = @cargo_id)
        THROW 50002, N'El cargo no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50003, N'La sucursal no existe.', 1;

    IF @rol_id = @rol_cliente_id OR NOT EXISTS (SELECT 1 FROM dbo.rol r WHERE r.id = @rol_id)
        THROW 50004, N'El rol no existe o es el rol Cliente.', 1;

    IF EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.nombre_usuario = @nombre_usuario)
        THROW 50005, N'El nombre de usuario ya existe.', 1;

    IF @tipo_telefono IS NULL OR @tipo_telefono NOT IN (N'P', N'L', N'F')
        THROW 50006, N'El tipo de teléfono no es válido; use P, L o F.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.persona (nombre, segundo_nombre, apellido, segundo_apellido, correo)
            VALUES (@nombre, @segundo_nombre, @apellido, @segundo_apellido, @correo);
            SET @persona_id = SCOPE_IDENTITY();

            INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES (@telefono, @persona_id, @tipo_telefono);

            -- Código consecutivo: EMP-001, EMP-002…
            SELECT @codigo = CONCAT(N'EMP-', RIGHT(CONCAT(N'000', ISNULL(MAX(e.id), 0) + 1), 3))
            FROM dbo.empleado e WITH (UPDLOCK, HOLDLOCK);

            INSERT INTO dbo.empleado (codigo_empleado, fecha_contratacion, persona_id, cargo_id, sucursal_id)
            VALUES (@codigo, ISNULL(@fecha_contratacion, CAST(GETDATE() AS DATE)), @persona_id, @cargo_id, @sucursal_id);
            SET @empleado_id = SCOPE_IDENTITY();

            INSERT INTO dbo.usuario (nombre_usuario, contrasena_hash, persona_id, rol_id)
            VALUES (@nombre_usuario, @contrasena_hash, @persona_id, @rol_id);
            SET @usuario_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @empleado_id AS empleado_id, @codigo AS codigo_empleado, @persona_id AS persona_id, @usuario_id AS usuario_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_editar_cliente.sql
/* ============================================================
   Procedimiento: dbo.sp_editar_cliente
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Edita los datos de un cliente desde el mostrador
                (RF-16.3) en una transacción: persona, teléfono principal,
                tipo de cliente y correo de inicio de sesión. Cada cambio
                queda en historialcliente.
   Parámetros: @cliente_id, @nombre, @segundo_nombre, @apellido,
               @segundo_apellido, @correo, @genero (M o F),
               @fecha_nacimiento, @telefono, @tipo_telefono (P, L o F),
               @tipo_cliente_id, @empleado_id (quien edita; opcional)
   Devuelve: cliente_id, cambios (cantidad de datos que cambiaron)
   Errores: 50001 El cliente no existe, 50002 El correo ya lo usa otra
            persona, 50003 El tipo de cliente no existe, 50004 El tipo
            de teléfono no es válido, 50005 El género no es válido,
            50006 El empleado no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_editar_cliente
    @cliente_id INT,
    @nombre NVARCHAR(60),
    @segundo_nombre NVARCHAR(60) = NULL,
    @apellido NVARCHAR(60),
    @segundo_apellido NVARCHAR(60) = NULL,
    @correo NVARCHAR(120),
    @genero NCHAR(1) = NULL,
    @fecha_nacimiento DATE = NULL,
    @telefono NVARCHAR(25),
    @tipo_telefono NVARCHAR(1),
    @tipo_cliente_id INT,
    @empleado_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @persona_id INT;
    DECLARE @tipo_anterior INT;
    DECLARE @telefono_id INT;
    DECLARE @cambios TABLE (tipo_cambio NVARCHAR(50), descripcion NVARCHAR(250));

    -- 1. Validaciones (antes de escribir nada)
    SELECT @persona_id = c.persona_id, @tipo_anterior = c.tipo_cliente_id
    FROM dbo.cliente c
    WHERE c.id = @cliente_id;

    IF @persona_id IS NULL
        THROW 50001, N'El cliente no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.persona p WHERE p.correo = @correo AND p.id <> @persona_id)
        THROW 50002, N'El correo ya lo usa otra persona.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id)
        THROW 50003, N'El tipo de cliente no existe.', 1;

    IF @tipo_telefono IS NULL OR @tipo_telefono NOT IN (N'P', N'L', N'F')
        THROW 50004, N'El tipo de teléfono no es válido; use P, L o F.', 1;

    IF @genero IS NOT NULL AND @genero NOT IN (N'M', N'F')
        THROW 50005, N'El género no es válido; use M o F.', 1;

    IF @empleado_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50006, N'El empleado no existe.', 1;

    -- Qué cambió (para el historial)
    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Actualización de datos personales',
           LEFT(CONCAT(N'Nombre: ', CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido),
                       N' → ', CONCAT_WS(N' ', @nombre, @segundo_nombre, @apellido, @segundo_apellido)), 250)
    FROM dbo.persona p
    WHERE p.id = @persona_id
      AND (p.nombre <> @nombre OR p.apellido <> @apellido
           OR ISNULL(p.segundo_nombre, N'') <> ISNULL(@segundo_nombre, N'')
           OR ISNULL(p.segundo_apellido, N'') <> ISNULL(@segundo_apellido, N'')
           OR ISNULL(p.genero, N'') <> ISNULL(@genero, N'')
           OR ISNULL(p.fecha_nacimiento, '19000101') <> ISNULL(@fecha_nacimiento, '19000101'));

    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Actualización de correo', LEFT(CONCAT(N'Correo: ', ISNULL(p.correo, N'sin correo'), N' → ', @correo), 250)
    FROM dbo.persona p
    WHERE p.id = @persona_id AND ISNULL(p.correo, N'') <> @correo;

    SELECT TOP (1) @telefono_id = t.id FROM dbo.telefono t WHERE t.persona_id = @persona_id ORDER BY t.id;

    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Actualización de teléfono', LEFT(CONCAT(N'Teléfono: ', ISNULL(t.numero, N'ninguno'), N' → ', @telefono, N' (', @tipo_telefono, N')'), 250)
    FROM (SELECT 1 AS x) uno
      LEFT JOIN dbo.telefono t ON t.id = @telefono_id
    WHERE t.id IS NULL OR t.numero <> @telefono OR t.tipo <> @tipo_telefono;

    INSERT INTO @cambios (tipo_cambio, descripcion)
    SELECT N'Cambio de tipo de cliente', CONCAT(N'Tipo de cliente: ', a.nombre, N' → ', n.nombre)
    FROM dbo.tipocliente a
      INNER JOIN dbo.tipocliente n ON n.id = @tipo_cliente_id
    WHERE a.id = @tipo_anterior AND @tipo_anterior <> @tipo_cliente_id;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.persona
            SET nombre = @nombre,
                segundo_nombre = @segundo_nombre,
                apellido = @apellido,
                segundo_apellido = @segundo_apellido,
                correo = @correo,
                genero = @genero,
                fecha_nacimiento = @fecha_nacimiento
            WHERE id = @persona_id;

            -- El correo también es el de inicio de sesión
            UPDATE au
            SET email = @correo
            FROM dbo.auth_user au
              INNER JOIN dbo.usuario u ON u.id = au.usuarioId
            WHERE u.persona_id = @persona_id AND au.email <> @correo;

            IF @telefono_id IS NULL
                INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES (@telefono, @persona_id, @tipo_telefono);
            ELSE
                UPDATE dbo.telefono SET numero = @telefono, tipo = @tipo_telefono WHERE id = @telefono_id;

            UPDATE dbo.cliente SET tipo_cliente_id = @tipo_cliente_id WHERE id = @cliente_id;

            INSERT INTO dbo.historialcliente (cliente_id, empleado_id, tipo_cambio, descripcion)
            SELECT @cliente_id, @empleado_id, c.tipo_cambio, c.descripcion FROM @cambios c;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @cliente_id AS cliente_id,
               (SELECT COUNT(*) FROM @cambios) AS cambios;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_editar_libro.sql
/* ============================================================
   Procedimiento: dbo.sp_editar_libro
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Edita un libro en una transacción (RF-17.2): su edición,
                sus datos, su categoría y sus autores (reemplaza los
                anteriores). Si un autor no existe, se crea (persona + autor).
   Parámetros: @libro_id, @titulo, @descripcion, @autores (ej. N'Ana López, Juan Pérez'),
               @categoria_id, @isbn, @numero_edicion, @anio_publicacion,
               @editorial_id, @idioma_id, @formato_libro_id, @precio_venta,
               @permite_digital (0 o 1)
   Devuelve: libro_id, edicion_id
   Errores: 50001 El título es obligatorio, 50002 La categoría no existe,
            50003 La editorial, el idioma o el formato no existen,
            50004 El ISBN ya está registrado, 50005 El precio no puede ser
            negativo, 50006 Cada autor debe tener nombre y apellido,
            50007 El libro no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_editar_libro
    @libro_id INT,
    @titulo NVARCHAR(180),
    @descripcion NVARCHAR(MAX) = NULL,
    @autores NVARCHAR(300),
    @categoria_id INT,
    @isbn NVARCHAR(20) = NULL,
    @numero_edicion NVARCHAR(30) = NULL,
    @anio_publicacion NUMERIC(4,0) = NULL,
    @editorial_id INT,
    @idioma_id INT,
    @formato_libro_id INT,
    @precio_venta DECIMAL(10,2) = NULL,
    @permite_digital SMALLINT = 0
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @edicion_id INT;
    DECLARE @autores_t TABLE (orden INT, nombre_completo NVARCHAR(150), autor_id INT NULL);
    SET @isbn = NULLIF(LTRIM(RTRIM(@isbn)), N'');

    -- 1. Validaciones (antes de escribir nada)
    SELECT @edicion_id = l.edicion_id FROM dbo.libro l WHERE l.id = @libro_id;

    IF @edicion_id IS NULL
        THROW 50007, N'El libro no existe.', 1;

    IF NULLIF(LTRIM(RTRIM(@titulo)), N'') IS NULL
        THROW 50001, N'El título es obligatorio.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.categoria c WHERE c.id = @categoria_id)
        THROW 50002, N'La categoría no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.editorial e WHERE e.id = @editorial_id)
       OR NOT EXISTS (SELECT 1 FROM dbo.idioma i WHERE i.id = @idioma_id)
       OR NOT EXISTS (SELECT 1 FROM dbo.formatolibro f WHERE f.id = @formato_libro_id)
        THROW 50003, N'La editorial, el idioma o el formato no existen.', 1;

    IF @isbn IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.edicion ed WHERE ed.isbn = @isbn AND ed.id <> @edicion_id)
        THROW 50004, N'El ISBN ya está registrado.', 1;

    IF @precio_venta < 0
        THROW 50005, N'El precio no puede ser negativo.', 1;

    -- Autores en el orden escrito, sin repetir
    INSERT INTO @autores_t (orden, nombre_completo)
    SELECT MIN(s.ordinal), LTRIM(RTRIM(s.value))
    FROM STRING_SPLIT(@autores, N',', 1) s
    WHERE LTRIM(RTRIM(s.value)) <> N''
    GROUP BY LTRIM(RTRIM(s.value));

    IF NOT EXISTS (SELECT 1 FROM @autores_t)
       OR EXISTS (SELECT 1 FROM @autores_t t WHERE CHARINDEX(N' ', t.nombre_completo) = 0)
        THROW 50006, N'Cada autor debe tener nombre y apellido.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.edicion
            SET numero_edicion = @numero_edicion,
                anio_publicacion = @anio_publicacion,
                isbn = @isbn,
                editorial_id = @editorial_id,
                idioma_id = @idioma_id,
                formato_libro_id = @formato_libro_id
            WHERE id = @edicion_id;

            UPDATE dbo.libro
            SET titulo = LTRIM(RTRIM(@titulo)),
                descripcion = @descripcion,
                precio_venta = @precio_venta,
                permite_digital = ISNULL(@permite_digital, 0)
            WHERE id = @libro_id;

            DELETE FROM dbo.librocategoria WHERE libro_id = @libro_id;
            INSERT INTO dbo.librocategoria (libro_id, categoria_id) VALUES (@libro_id, @categoria_id);

            DELETE FROM dbo.libroautor WHERE libro_id = @libro_id;

            -- Autores que ya existen (por nombre completo)
            UPDATE t
            SET autor_id = x.autor_id
            FROM @autores_t t
              CROSS APPLY (SELECT TOP (1) a.id AS autor_id
                           FROM dbo.autor a
                             INNER JOIN dbo.persona p ON p.id = a.persona_id
                           WHERE CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) = t.nombre_completo
                           ORDER BY a.id) x;

            -- Autores nuevos: la primera palabra es el nombre y el resto el apellido
            DECLARE @orden INT, @nombre NVARCHAR(150), @persona_id INT;
            WHILE EXISTS (SELECT 1 FROM @autores_t WHERE autor_id IS NULL)
            BEGIN
                SELECT TOP (1) @orden = t.orden, @nombre = t.nombre_completo FROM @autores_t t WHERE t.autor_id IS NULL ORDER BY t.orden;
                INSERT INTO dbo.persona (nombre, apellido)
                VALUES (LEFT(@nombre, CHARINDEX(N' ', @nombre) - 1), LEFT(LTRIM(SUBSTRING(@nombre, CHARINDEX(N' ', @nombre) + 1, 150)), 60));
                SET @persona_id = SCOPE_IDENTITY();
                INSERT INTO dbo.autor (fecha_registro, persona_id) VALUES (CAST(GETDATE() AS DATE), @persona_id);
                UPDATE @autores_t SET autor_id = SCOPE_IDENTITY() WHERE orden = @orden;
            END

            INSERT INTO dbo.libroautor (libro_id, autor_id, orden_autoria)
            SELECT @libro_id, t.autor_id, ROW_NUMBER() OVER (ORDER BY t.orden)
            FROM (SELECT autor_id, MIN(orden) AS orden FROM @autores_t GROUP BY autor_id) t;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @libro_id AS libro_id, @edicion_id AS edicion_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_editar_proveedor.sql
/* ============================================================
   Procedimiento: dbo.sp_editar_proveedor
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Edita los datos de un proveedor (RF-19.1).
   Parámetros: @proveedor_id, @nombre, @telefono, @correo, @direccion
   Devuelve: proveedor_id
   Errores: 50001 El nombre es obligatorio, 50002 Ya existe un proveedor
            con ese nombre, 50003 El proveedor no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_editar_proveedor
    @proveedor_id INT,
    @nombre NVARCHAR(100),
    @telefono NVARCHAR(25) = NULL,
    @correo NVARCHAR(120) = NULL,
    @direccion NVARCHAR(180) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.id = @proveedor_id)
        THROW 50003, N'El proveedor no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50001, N'El nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.nombre = @nombre AND p.id <> @proveedor_id)
        THROW 50002, N'Ya existe un proveedor con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.proveedor
            SET nombre = @nombre,
                telefono = NULLIF(LTRIM(RTRIM(@telefono)), N''),
                correo = NULLIF(LTRIM(RTRIM(@correo)), N''),
                direccion = NULLIF(LTRIM(RTRIM(@direccion)), N'')
            WHERE id = @proveedor_id;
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

-- >>> Procedimientos/sp_eliminar_cliente.sql
/* ============================================================
   Procedimiento: dbo.sp_eliminar_cliente
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Da de baja a un cliente desde el mostrador (RF-16.4).
                No borra filas: el historial de préstamos, ventas y multas
                debe conservarse. Desactiva su usuario, suspende sus
                credenciales activas, cierra sus sesiones y deja la baja
                en historialcliente. No permite la baja si el cliente
                tiene préstamos abiertos, multas pendientes o reservas
                pendientes.
   Parámetros: @cliente_id, @empleado_id (quien da la baja; opcional),
               @motivo (opcional)
   Devuelve: cliente_id, usuario_desactivado (0 o 1),
             credenciales_suspendidas
   Errores: 50001 El cliente no existe, 50002 Tiene préstamos abiertos,
            50003 Tiene multas pendientes, 50004 Tiene reservas
            pendientes, 50005 El empleado no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_eliminar_cliente
    @cliente_id INT,
    @empleado_id INT = NULL,
    @motivo NVARCHAR(150) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @persona_id INT;
    DECLARE @usuario_desactivado INT = 0;
    DECLARE @credenciales INT = 0;

    -- 1. Validaciones
    SELECT @persona_id = c.persona_id FROM dbo.cliente c WHERE c.id = @cliente_id;

    IF @persona_id IS NULL
        THROW 50001, N'El cliente no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.prestamo p
               WHERE p.cliente_id = @cliente_id AND p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14))
        THROW 50002, N'El cliente tiene préstamos abiertos; debe devolverlos antes de la baja.', 1;

    IF EXISTS (SELECT 1 FROM dbo.multa m
                 INNER JOIN dbo.detalleprestamo dp ON dp.id = m.detalle_prestamo_id
                 INNER JOIN dbo.prestamo p ON p.id = dp.prestamo_id
               WHERE p.cliente_id = @cliente_id AND m.estado = N'PENDIENTE')
        THROW 50003, N'El cliente tiene multas pendientes; debe pagarlas antes de la baja.', 1;

    IF EXISTS (SELECT 1 FROM dbo.reserva r WHERE r.cliente_id = @cliente_id AND r.estado = N'PENDIENTE')
        THROW 50004, N'El cliente tiene reservas pendientes; cancélelas antes de la baja.', 1;

    IF @empleado_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50005, N'El empleado no existe.', 1;

    -- 2. Baja dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.usuario SET estado = 0 WHERE persona_id = @persona_id AND estado = 1;
            SET @usuario_desactivado = @@ROWCOUNT;

            UPDATE dbo.credencial SET estado = N'SUSPENDIDA'
            WHERE cliente_id = @cliente_id AND estado = N'ACTIVA';
            SET @credenciales = @@ROWCOUNT;

            -- Cierra las sesiones abiertas para que no siga usando la app
            DELETE s
            FROM dbo.auth_session s
              INNER JOIN dbo.auth_user au ON au.id = s.userId
              INNER JOIN dbo.usuario u ON u.id = au.usuarioId
            WHERE u.persona_id = @persona_id;

            INSERT INTO dbo.historialcliente (cliente_id, empleado_id, tipo_cambio, descripcion)
            VALUES (@cliente_id, @empleado_id, N'Baja del cliente',
                    LEFT(CONCAT(N'Usuario desactivado y credenciales suspendidas. Motivo: ',
                                ISNULL(@motivo, N'no indicado')), 250));
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @cliente_id AS cliente_id,
               @usuario_desactivado AS usuario_desactivado,
               @credenciales AS credenciales_suspendidas;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_eliminar_libro.sql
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

-- >>> Procedimientos/sp_eliminar_proveedor.sql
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

-- >>> Procedimientos/sp_generar_notificaciones.sql
/* ============================================================
   Procedimiento: dbo.sp_generar_notificaciones
   Autor: Ángela Baires          Fecha: 2026-12-03
   Descripción: Crea los avisos automáticos de los clientes (RF-07.5):
                V  préstamo que vence hoy o mañana,
                R  reserva pendiente de un libro que ya tiene ejemplar
                   disponible,
                M  multa pendiente que todavía no se avisó,
                D  libro de la lista de deseos con un descuento vigente
                   (solo si el cliente pidió que le avisaran).
                No repite un aviso que ya se envió. Se puede llamar
                para un cliente o para todos.
   Parámetros: @cliente_id (opcional; NULL = todos los clientes)
   Devuelve: notificaciones_creadas
   Errores: 50001 El cliente no existe
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_generar_notificaciones
    @cliente_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @creadas INT = 0;

    IF @cliente_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id)
        THROW 50001, N'El cliente no existe.', 1;

    BEGIN TRANSACTION;

    -- Uno a la vez: si dos llamadas coinciden, no se duplican los avisos
    EXEC sp_getapplock @Resource = N'sp_generar_notificaciones', @LockMode = N'Exclusive', @LockOwner = N'Transaction';

    -- V: préstamos abiertos (1 Activo, 4 Renovado) que vencen hoy o mañana
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT p.cliente_id, N'V',
           CASE WHEN p.fecha_vencimiento = @hoy THEN N'Tu préstamo vence hoy' ELSE N'Tu préstamo vence mañana' END,
           CONCAT(N'Recuerda devolver los libros del préstamo #', p.id, N' antes del ',
                  CONVERT(NVARCHAR(10), p.fecha_vencimiento, 23), N' o renovarlo desde la app.'),
           p.id
    FROM dbo.prestamo p
    WHERE p.estado_prestamo_id IN (1, 4)
      AND p.fecha_vencimiento BETWEEN @hoy AND DATEADD(DAY, 1, @hoy)
      AND (@cliente_id IS NULL OR p.cliente_id = @cliente_id)
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = p.cliente_id
                        AND n.tipo = N'V'
                        AND n.referencia_id = p.id
                        AND n.fecha_envio >= DATEADD(DAY, -2, CAST(p.fecha_vencimiento AS DATETIME2(0))));
    SET @creadas += @@ROWCOUNT;

    -- R: reservas pendientes de libros que ya tienen un ejemplar disponible
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT r.cliente_id, N'R', N'Tu reserva está disponible',
           CONCAT(N'El libro "', l.titulo, N'" ya está disponible. Tienes 3 días para retirarlo.'),
           r.id
    FROM dbo.reserva r
    INNER JOIN dbo.libro l ON l.id = r.libro_id
    WHERE r.estado = N'PENDIENTE'
      AND r.tipo = N'R'
      AND (@cliente_id IS NULL OR r.cliente_id = @cliente_id)
      AND dbo.fn_ejemplares_disponibles(r.libro_id) > 0
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = r.cliente_id
                        AND n.tipo = N'R'
                        AND n.referencia_id = r.id);
    SET @creadas += @@ROWCOUNT;

    -- M: multas pendientes que todavía no se avisaron
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT p.cliente_id, N'M', N'Tienes una multa pendiente',
           CONCAT(N'Se generó una multa de L ', FORMAT(m.monto, N'N2', N'en-US'),
                  N' en tu cuenta. Puedes pagarla en caja o desde la app.'),
           m.id
    FROM dbo.multa m
    INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
    INNER JOIN dbo.prestamo p        ON p.id = d.prestamo_id
    WHERE m.estado = N'PENDIENTE'
      AND (@cliente_id IS NULL OR p.cliente_id = @cliente_id)
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = p.cliente_id
                        AND n.tipo = N'M'
                        AND n.referencia_id = m.id);
    SET @creadas += @@ROWCOUNT;

    -- D: el mejor descuento vigente de cada libro de la lista de deseos.
    --    Se avisa una vez por descuento (desde que empezó).
    INSERT INTO dbo.notificacion (cliente_id, tipo, titulo, mensaje, referencia_id)
    SELECT ld.cliente_id, N'D', N'Un libro de tu lista bajó de precio',
           CONCAT(N'"', l.titulo, N'" bajó de L ', FORMAT(l.precio_venta, N'N2', N'en-US'),
                  N' a L ', FORMAT(mejor.precio, N'N2', N'en-US'), N' con "', mejor.nombre, N'".'),
           l.id
    FROM dbo.listadeseo ld
    INNER JOIN dbo.cliente c ON c.id = ld.cliente_id
    INNER JOIN dbo.libro l   ON l.id = ld.libro_id
    CROSS APPLY (SELECT TOP (1) ds.nombre, ds.fecha_inicio,
                        dbo.fn_precio_con_descuento(l.id, ds.id) AS precio
                 FROM dbo.descuento ds
                 WHERE ds.estado = 1
                   AND ds.fecha_inicio <= @hoy
                   AND (ds.fecha_fin IS NULL OR ds.fecha_fin >= @hoy)
                   AND (ds.tipo_cliente_id IS NULL OR ds.tipo_cliente_id = c.tipo_cliente_id)
                 ORDER BY dbo.fn_precio_con_descuento(l.id, ds.id)) mejor
    WHERE ld.notificar_descuento = 1
      AND l.precio_venta IS NOT NULL
      AND mejor.precio < l.precio_venta
      AND (@cliente_id IS NULL OR ld.cliente_id = @cliente_id)
      AND NOT EXISTS (SELECT 1
                      FROM dbo.notificacion n
                      WHERE n.cliente_id = ld.cliente_id
                        AND n.tipo = N'D'
                        AND n.referencia_id = l.id
                        AND n.fecha_envio >= CAST(mejor.fecha_inicio AS DATETIME2(0)));
    SET @creadas += @@ROWCOUNT;

    COMMIT TRANSACTION;

    SELECT @creadas AS notificaciones_creadas;
END
GO

-- >>> Procedimientos/sp_guardar_catalogo.sql
/* ============================================================
   Procedimiento: dbo.sp_guardar_catalogo
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea o edita un registro de los catálogos simples
                (RF-22.4): categoría, editorial, idioma, formato de libro,
                forma de pago o cargo. Cada uno es una tabla con nombre
                único (categoría y cargo también tienen descripción).
   Parámetros: @catalogo (categoria, editorial, idioma, formatolibro,
               formapago o cargo), @id (NULL para crear), @nombre,
               @descripcion (solo categoría y cargo)
   Devuelve: catalogo, id
   Errores: 50001 El catálogo no es válido, 50002 El registro no existe,
            50003 El nombre es obligatorio, 50004 Ya existe un registro
            con ese nombre
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_catalogo
    @catalogo NVARCHAR(30),
    @id INT = NULL,
    @nombre NVARCHAR(100),
    @descripcion NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @existe BIT = 0, @repetido BIT = 0;
    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @catalogo IS NULL OR @catalogo NOT IN (N'categoria', N'editorial', N'idioma', N'formatolibro', N'formapago', N'cargo')
        THROW 50001, N'El catálogo no es válido.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50003, N'El nombre es obligatorio.', 1;

    -- Sin SQL dinámico: cada catálogo tiene su consulta
    IF @catalogo = N'categoria'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.categoria x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.categoria x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'editorial'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.editorial x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.editorial x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'idioma'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.idioma x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.idioma x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'formatolibro'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.formatolibro x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.formatolibro x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE IF @catalogo = N'formapago'
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.formapago x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.formapago x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);
    ELSE
        SELECT @existe = IIF(EXISTS (SELECT 1 FROM dbo.cargo x WHERE x.id = @id), 1, 0),
               @repetido = IIF(EXISTS (SELECT 1 FROM dbo.cargo x WHERE x.nombre = @nombre AND x.id <> ISNULL(@id, 0)), 1, 0);

    IF @id IS NOT NULL AND @existe = 0
        THROW 50002, N'El registro no existe.', 1;

    IF @repetido = 1
        THROW 50004, N'Ya existe un registro con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @catalogo = N'categoria'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.categoria (nombre, descripcion) VALUES (LEFT(@nombre, 80), @descripcion); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.categoria SET nombre = LEFT(@nombre, 80), descripcion = @descripcion WHERE id = @id;
            END
            ELSE IF @catalogo = N'editorial'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.editorial (nombre) VALUES (@nombre); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.editorial SET nombre = @nombre WHERE id = @id;
            END
            ELSE IF @catalogo = N'idioma'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.idioma (nombre) VALUES (LEFT(@nombre, 50)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.idioma SET nombre = LEFT(@nombre, 50) WHERE id = @id;
            END
            ELSE IF @catalogo = N'formatolibro'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.formatolibro (nombre) VALUES (LEFT(@nombre, 40)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.formatolibro SET nombre = LEFT(@nombre, 40) WHERE id = @id;
            END
            ELSE IF @catalogo = N'formapago'
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.formapago (nombre) VALUES (LEFT(@nombre, 40)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.formapago SET nombre = LEFT(@nombre, 40) WHERE id = @id;
            END
            ELSE
            BEGIN
                IF @id IS NULL BEGIN INSERT INTO dbo.cargo (nombre, descripcion) VALUES (LEFT(@nombre, 50), LEFT(@descripcion, 150)); SET @id = SCOPE_IDENTITY(); END
                ELSE UPDATE dbo.cargo SET nombre = LEFT(@nombre, 50), descripcion = LEFT(@descripcion, 150) WHERE id = @id;
            END
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @catalogo AS catalogo, @id AS id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_guardar_descuento.sql
/* ============================================================
   Procedimiento: dbo.sp_guardar_descuento
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea un descuento o edita uno existente (RF-22.2). Puede
                ser para un tipo de cliente, para una categoría o general.
                Para quitarlo de la venta se deja inactivo (estado 0): no
                se borra porque las facturas lo usan.
   Parámetros: @descuento_id (NULL para crear), @nombre, @descripcion,
               @tipo_descuento (PORCENTAJE o MONTO_FIJO), @valor,
               @fecha_inicio, @fecha_fin (opcional), @estado (1 o 0),
               @tipo_cliente_id (opcional), @categoria_id (opcional)
   Devuelve: descuento_id
   Errores: 50001 El descuento no existe, 50002 El nombre es obligatorio,
            50003 El tipo de descuento no es válido, 50004 El valor no es
            válido (un porcentaje va de 0 a 100), 50005 La fecha final es
            anterior a la inicial, 50006 El tipo de cliente o la categoría
            no existen
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_descuento
    @descuento_id INT = NULL,
    @nombre NVARCHAR(80),
    @descripcion NVARCHAR(250) = NULL,
    @tipo_descuento NVARCHAR(20),
    @valor DECIMAL(10,2),
    @fecha_inicio DATE,
    @fecha_fin DATE = NULL,
    @estado SMALLINT = 1,
    @tipo_cliente_id INT = NULL,
    @categoria_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @descuento_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.descuento d WHERE d.id = @descuento_id)
        THROW 50001, N'El descuento no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50002, N'El nombre es obligatorio.', 1;

    IF @tipo_descuento IS NULL OR @tipo_descuento NOT IN (N'PORCENTAJE', N'MONTO_FIJO')
        THROW 50003, N'El tipo de descuento no es válido; use PORCENTAJE o MONTO_FIJO.', 1;

    IF @valor IS NULL OR @valor < 0 OR (@tipo_descuento = N'PORCENTAJE' AND @valor > 100)
        THROW 50004, N'El valor no es válido (un porcentaje va de 0 a 100).', 1;

    IF @fecha_fin < @fecha_inicio
        THROW 50005, N'La fecha final es anterior a la inicial.', 1;

    IF (@tipo_cliente_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id))
       OR (@categoria_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.categoria c WHERE c.id = @categoria_id))
        THROW 50006, N'El tipo de cliente o la categoría no existen.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @descuento_id IS NULL
            BEGIN
                INSERT INTO dbo.descuento (nombre, descripcion, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, tipo_cliente_id, categoria_id)
                VALUES (@nombre, @descripcion, @tipo_descuento, @valor, @fecha_inicio, @fecha_fin, ISNULL(@estado, 1), @tipo_cliente_id, @categoria_id);
                SET @descuento_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.descuento
                SET nombre = @nombre, descripcion = @descripcion, tipo_descuento = @tipo_descuento, valor = @valor,
                    fecha_inicio = @fecha_inicio, fecha_fin = @fecha_fin, estado = ISNULL(@estado, 1),
                    tipo_cliente_id = @tipo_cliente_id, categoria_id = @categoria_id
                WHERE id = @descuento_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @descuento_id AS descuento_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_guardar_impuesto.sql
/* ============================================================
   Procedimiento: dbo.sp_guardar_impuesto
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea un impuesto o edita uno existente (RF-22.3). Para
                dejar de usarlo se deja inactivo (estado 0): no se borra
                porque las facturas lo usan.
   Parámetros: @impuesto_id (NULL para crear), @nombre, @porcentaje
               (0 a 100), @fecha_inicio, @fecha_fin (opcional), @estado
   Devuelve: impuesto_id
   Errores: 50001 El impuesto no existe, 50002 El nombre es obligatorio,
            50003 El porcentaje debe estar entre 0 y 100, 50004 La fecha
            final es anterior a la inicial
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_impuesto
    @impuesto_id INT = NULL,
    @nombre NVARCHAR(80),
    @porcentaje DECIMAL(5,2),
    @fecha_inicio DATE,
    @fecha_fin DATE = NULL,
    @estado SMALLINT = 1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @impuesto_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.impuesto i WHERE i.id = @impuesto_id)
        THROW 50001, N'El impuesto no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50002, N'El nombre es obligatorio.', 1;

    IF @porcentaje IS NULL OR @porcentaje NOT BETWEEN 0 AND 100
        THROW 50003, N'El porcentaje debe estar entre 0 y 100.', 1;

    IF @fecha_fin < @fecha_inicio
        THROW 50004, N'La fecha final es anterior a la inicial.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @impuesto_id IS NULL
            BEGIN
                INSERT INTO dbo.impuesto (nombre, porcentaje, fecha_inicio, fecha_fin, estado)
                VALUES (@nombre, @porcentaje, @fecha_inicio, @fecha_fin, ISNULL(@estado, 1));
                SET @impuesto_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.impuesto
                SET nombre = @nombre, porcentaje = @porcentaje, fecha_inicio = @fecha_inicio,
                    fecha_fin = @fecha_fin, estado = ISNULL(@estado, 1)
                WHERE id = @impuesto_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @impuesto_id AS impuesto_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_guardar_progreso_lectura.sql
/* ============================================================
   Procedimiento: dbo.sp_guardar_progreso_lectura
   Autor: Ángela Baires          Fecha: 2026-11-27
   Descripción: Guarda dónde va el cliente en un libro digital o
                audiolibro. Si es la primera vez crea el progreso; si no,
                lo actualiza. Calcula el porcentaje y el capítulo actual.
   Parámetros: @cliente_id (quien lee o escucha),
               @recurso_digital_id (libro digital o audiolibro),
               @posicion (página o segundo actual)
   Devuelve: progreso_id, posicion_actual, porcentaje, capitulo_numero,
             capitulo_titulo (NULL si el recurso no tiene capítulos)
   Errores: 50001 El cliente no existe, 50002 El recurso digital no
            existe o fue retirado, 50003 La posición no es válida
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_progreso_lectura
    @cliente_id INT,
    @recurso_digital_id INT,
    @posicion INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @total INT;
    DECLARE @porcentaje DECIMAL(5,2);
    DECLARE @progreso_id INT;
    DECLARE @capitulo_numero SMALLINT;
    DECLARE @capitulo_titulo NVARCHAR(150);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id)
        THROW 50001, N'El cliente no existe.', 1;

    SELECT @total = CASE r.tipo WHEN N'T' THEN r.total_paginas ELSE r.duracion_segundos END
    FROM dbo.recursodigital r
    WHERE r.id = @recurso_digital_id AND r.estado = 1;

    IF @@ROWCOUNT = 0
        THROW 50002, N'El recurso digital no existe o fue retirado.', 1;

    IF @posicion IS NULL OR @posicion < 0 OR (@total IS NOT NULL AND @posicion > @total)
        THROW 50003, N'La posición no es válida para este recurso.', 1;

    SET @porcentaje = dbo.fn_calcular_porcentaje_progreso(@recurso_digital_id, @posicion);

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            SELECT @progreso_id = pl.id
            FROM dbo.progresolectura pl WITH (UPDLOCK, HOLDLOCK)
            WHERE pl.cliente_id = @cliente_id AND pl.recurso_digital_id = @recurso_digital_id;

            IF @progreso_id IS NULL
            BEGIN
                INSERT INTO dbo.progresolectura (cliente_id, recurso_digital_id, posicion_actual, porcentaje)
                VALUES (@cliente_id, @recurso_digital_id, @posicion, @porcentaje);
                SET @progreso_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.progresolectura
                SET posicion_actual = @posicion,
                    porcentaje = @porcentaje,
                    fecha_ultima_lectura = GETDATE()
                WHERE id = @progreso_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT TOP 1 @capitulo_numero = cr.numero, @capitulo_titulo = cr.titulo
        FROM dbo.capitulorecurso cr
        WHERE cr.recurso_digital_id = @recurso_digital_id AND cr.posicion_inicio <= @posicion
        ORDER BY cr.posicion_inicio DESC;

        SELECT @progreso_id AS progreso_id,
               @posicion AS posicion_actual,
               @porcentaje AS porcentaje,
               @capitulo_numero AS capitulo_numero,
               @capitulo_titulo AS capitulo_titulo;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_guardar_sucursal.sql
/* ============================================================
   Procedimiento: dbo.sp_guardar_sucursal
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea una sucursal o edita una existente (RF-22.5). Una
                sucursal nueva recibe un estante (EST-01) con un cubículo
                (C-01) para poder ubicar sus primeros ejemplares.
   Parámetros: @sucursal_id (NULL para crear), @nombre, @direccion, @telefono
   Devuelve: sucursal_id
   Errores: 50001 La sucursal no existe, 50002 El nombre y la dirección son
            obligatorios, 50003 Ya existe una sucursal con ese nombre
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_sucursal
    @sucursal_id INT = NULL,
    @nombre NVARCHAR(80),
    @direccion NVARCHAR(180),
    @telefono NVARCHAR(25) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estante_id INT;
    SET @nombre = LTRIM(RTRIM(@nombre));
    SET @direccion = LTRIM(RTRIM(@direccion));

    -- 1. Validaciones (antes de escribir nada)
    IF @sucursal_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50001, N'La sucursal no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL OR NULLIF(@direccion, N'') IS NULL
        THROW 50002, N'El nombre y la dirección son obligatorios.', 1;

    IF EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.nombre = @nombre AND s.id <> ISNULL(@sucursal_id, 0))
        THROW 50003, N'Ya existe una sucursal con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @sucursal_id IS NULL
            BEGIN
                INSERT INTO dbo.sucursal (nombre, direccion, telefono)
                VALUES (@nombre, @direccion, NULLIF(LTRIM(RTRIM(@telefono)), N''));
                SET @sucursal_id = SCOPE_IDENTITY();

                INSERT INTO dbo.estante (codigo, sucursal_id) VALUES (N'EST-01', @sucursal_id);
                SET @estante_id = SCOPE_IDENTITY();
                INSERT INTO dbo.cubiculo (codigo, estante_id) VALUES (N'C-01', @estante_id);
            END
            ELSE
                UPDATE dbo.sucursal
                SET nombre = @nombre, direccion = @direccion, telefono = NULLIF(LTRIM(RTRIM(@telefono)), N'')
                WHERE id = @sucursal_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @sucursal_id AS sucursal_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_guardar_tipo_cliente.sql
/* ============================================================
   Procedimiento: dbo.sp_guardar_tipo_cliente
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Crea un tipo de cliente o edita uno existente (RF-22.1),
                con su límite de préstamos y de renovaciones.
   Parámetros: @tipo_cliente_id (NULL para crear), @nombre, @descripcion,
               @limite_prestamos (0 a 20), @limite_renovaciones (0 a 5)
   Devuelve: tipo_cliente_id
   Errores: 50001 El tipo de cliente no existe, 50002 El nombre es
            obligatorio, 50003 Ya existe un tipo de cliente con ese
            nombre, 50004 Los límites están fuera de rango
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_guardar_tipo_cliente
    @tipo_cliente_id INT = NULL,
    @nombre NVARCHAR(40),
    @descripcion NVARCHAR(150) = NULL,
    @limite_prestamos SMALLINT,
    @limite_renovaciones SMALLINT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF @tipo_cliente_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id)
        THROW 50001, N'El tipo de cliente no existe.', 1;

    IF NULLIF(@nombre, N'') IS NULL
        THROW 50002, N'El nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.nombre = @nombre AND tc.id <> ISNULL(@tipo_cliente_id, 0))
        THROW 50003, N'Ya existe un tipo de cliente con ese nombre.', 1;

    IF @limite_prestamos NOT BETWEEN 0 AND 20 OR @limite_renovaciones NOT BETWEEN 0 AND 5
        THROW 50004, N'Los límites están fuera de rango (préstamos de 0 a 20, renovaciones de 0 a 5).', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @tipo_cliente_id IS NULL
            BEGIN
                INSERT INTO dbo.tipocliente (nombre, descripcion, limite_prestamos, limite_renovaciones)
                VALUES (@nombre, @descripcion, @limite_prestamos, @limite_renovaciones);
                SET @tipo_cliente_id = SCOPE_IDENTITY();
            END
            ELSE
                UPDATE dbo.tipocliente
                SET nombre = @nombre, descripcion = @descripcion,
                    limite_prestamos = @limite_prestamos, limite_renovaciones = @limite_renovaciones
                WHERE id = @tipo_cliente_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @tipo_cliente_id AS tipo_cliente_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_publicar_texto_digital.sql
/* ============================================================
   Procedimiento: dbo.sp_publicar_texto_digital
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Sube o reemplaza el texto (eBook) de un libro con sus
                capítulos (RF-20.2). Si el libro ya tenía texto, se
                reemplaza en el mismo recurso para conservar el progreso
                de los lectores; si alguno quedó más allá de la última
                página, se ajusta a la última.
   Parámetros: @libro_id, @ruta_archivo (archivo con las páginas),
               @total_paginas, @capitulos (JSON, ej.
               '[{"numero":1,"titulo":"Capítulo 1","posicion_inicio":1}]';
               posicion_inicio es la página donde empieza)
   Devuelve: recurso_digital_id, libro_id, total_paginas, capitulos
             (cantidad registrada), reemplazado (1 si ya tenía texto)
   Errores: 50001 El libro no existe, 50002 El total de páginas debe
            ser mayor que 0, 50003 El libro no tiene derechos digitales,
            50004 Los capítulos no tienen un formato válido, 50005 Un
            capítulo empieza fuera de las páginas del libro
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_publicar_texto_digital
    @libro_id INT,
    @ruta_archivo NVARCHAR(300),
    @total_paginas INT,
    @capitulos NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @recurso_id INT;
    DECLARE @reemplazado INT;
    DECLARE @permite SMALLINT;
    DECLARE @lista TABLE (numero SMALLINT, titulo NVARCHAR(150), posicion_inicio INT);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @permite = l.permite_digital
    FROM dbo.libro l
    WHERE l.id = @libro_id;

    IF @permite IS NULL
        THROW 50001, N'El libro no existe.', 1;

    IF @total_paginas IS NULL OR @total_paginas <= 0
        THROW 50002, N'El total de páginas debe ser mayor que 0.', 1;

    IF @permite <> 1
        THROW 50003, N'El libro no tiene derechos digitales.', 1;

    IF @capitulos IS NOT NULL
    BEGIN
        IF ISJSON(@capitulos) = 0
            THROW 50004, N'Los capítulos no tienen un formato válido.', 1;

        INSERT INTO @lista (numero, titulo, posicion_inicio)
        SELECT j.numero, j.titulo, j.posicion_inicio
        FROM OPENJSON(@capitulos)
            WITH (numero SMALLINT, titulo NVARCHAR(150), posicion_inicio INT) j;

        IF EXISTS (SELECT 1 FROM @lista c WHERE c.numero IS NULL OR c.titulo IS NULL OR c.posicion_inicio IS NULL)
           OR EXISTS (SELECT c.numero FROM @lista c GROUP BY c.numero HAVING COUNT(*) > 1)
            THROW 50004, N'Los capítulos no tienen un formato válido.', 1;

        IF EXISTS (SELECT 1 FROM @lista c WHERE c.posicion_inicio < 1 OR c.posicion_inicio > @total_paginas)
            THROW 50005, N'Un capítulo empieza fuera de las páginas del libro.', 1;
    END

    SELECT @recurso_id = r.id
    FROM dbo.recursodigital r
    WHERE r.libro_id = @libro_id AND r.tipo = N'T';
    SET @reemplazado = CASE WHEN @recurso_id IS NULL THEN 0 ELSE 1 END;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @recurso_id IS NULL
            BEGIN
                INSERT INTO dbo.recursodigital (libro_id, tipo, ruta_archivo, total_paginas, duracion_segundos, generado_ia, voz_narracion)
                VALUES (@libro_id, N'T', @ruta_archivo, @total_paginas, NULL, 0, NULL);
                SET @recurso_id = SCOPE_IDENTITY();
            END
            ELSE
            BEGIN
                UPDATE dbo.recursodigital
                SET ruta_archivo = @ruta_archivo,
                    total_paginas = @total_paginas,
                    fecha_publicacion = GETDATE(),
                    estado = 1
                WHERE id = @recurso_id;

                DELETE FROM dbo.capitulorecurso WHERE recurso_digital_id = @recurso_id;

                -- Lectores que quedaron más allá de la nueva última página
                UPDATE dbo.progresolectura
                SET posicion_actual = @total_paginas,
                    porcentaje = 100
                WHERE recurso_digital_id = @recurso_id
                  AND posicion_actual > @total_paginas;

                UPDATE dbo.progresolectura
                SET porcentaje = dbo.fn_calcular_porcentaje_progreso(@recurso_id, posicion_actual)
                WHERE recurso_digital_id = @recurso_id;
            END

            INSERT INTO dbo.capitulorecurso (recurso_digital_id, numero, titulo, posicion_inicio)
            SELECT @recurso_id, c.numero, c.titulo, c.posicion_inicio
            FROM @lista c;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @recurso_id AS recurso_digital_id,
               @libro_id AS libro_id,
               @total_paginas AS total_paginas,
               (SELECT COUNT(*) FROM @lista) AS capitulos,
               @reemplazado AS reemplazado;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_audiolibro.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_audiolibro
   Autor: Ángela Baires          Fecha: 2026-11-27
   Descripción: Publica el audiolibro de un libro con sus capítulos.
                Si el libro tuvo un audiolibro retirado, lo reemplaza y
                lo vuelve a activar.
   Parámetros: @libro_id, @ruta_archivo (ruta o URL del MP3),
               @duracion_segundos, @generado_ia (1: Generado con IA;
               0: Grabado), @voz_narracion (nombre de la voz; opcional),
               @capitulos (JSON opcional, ej.
               '[{"numero":1,"titulo":"Capítulo 1","posicion_inicio":0}]')
   Devuelve: recurso_digital_id, libro_id, duracion_segundos,
             capitulos (cantidad registrada)
   Errores: 50001 El libro no existe, 50002 La duración debe ser mayor
            que 0, 50003 El libro ya tiene un audiolibro activo,
            50004 Los capítulos no tienen un formato válido,
            50005 Un capítulo empieza fuera de la duración del audio,
            50006 generado_ia debe ser 0 o 1
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_audiolibro
    @libro_id INT,
    @ruta_archivo NVARCHAR(300),
    @duracion_segundos INT,
    @generado_ia SMALLINT = 1,
    @voz_narracion NVARCHAR(60) = NULL,
    @capitulos NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @recurso_id INT;
    DECLARE @estado_actual SMALLINT;
    DECLARE @lista TABLE (numero SMALLINT, titulo NVARCHAR(150), posicion_inicio INT);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50001, N'El libro no existe.', 1;

    IF @duracion_segundos IS NULL OR @duracion_segundos <= 0
        THROW 50002, N'La duración debe ser mayor que 0.', 1;

    SELECT @recurso_id = r.id, @estado_actual = r.estado
    FROM dbo.recursodigital r
    WHERE r.libro_id = @libro_id AND r.tipo = N'A';

    IF @estado_actual = 1
        THROW 50003, N'El libro ya tiene un audiolibro activo; retírelo antes de publicar otro.', 1;

    IF @capitulos IS NOT NULL
    BEGIN
        IF ISJSON(@capitulos) = 0
            THROW 50004, N'Los capítulos no tienen un formato válido.', 1;

        INSERT INTO @lista (numero, titulo, posicion_inicio)
        SELECT j.numero, j.titulo, j.posicion_inicio
        FROM OPENJSON(@capitulos)
            WITH (numero SMALLINT, titulo NVARCHAR(150), posicion_inicio INT) j;

        IF EXISTS (SELECT 1 FROM @lista c WHERE c.numero IS NULL OR c.titulo IS NULL OR c.posicion_inicio IS NULL)
           OR EXISTS (SELECT c.numero FROM @lista c GROUP BY c.numero HAVING COUNT(*) > 1)
            THROW 50004, N'Los capítulos no tienen un formato válido.', 1;

        IF EXISTS (SELECT 1 FROM @lista c WHERE c.posicion_inicio < 0 OR c.posicion_inicio >= @duracion_segundos)
            THROW 50005, N'Un capítulo empieza fuera de la duración del audio.', 1;
    END

    IF @generado_ia IS NULL OR @generado_ia NOT IN (0, 1)
        THROW 50006, N'generado_ia debe ser 0 o 1.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF @recurso_id IS NULL
            BEGIN
                INSERT INTO dbo.recursodigital (libro_id, tipo, ruta_archivo, total_paginas, duracion_segundos, generado_ia, voz_narracion)
                VALUES (@libro_id, N'A', @ruta_archivo, NULL, @duracion_segundos, @generado_ia, @voz_narracion);
                SET @recurso_id = SCOPE_IDENTITY();
            END
            ELSE
            BEGIN
                UPDATE dbo.recursodigital
                SET ruta_archivo = @ruta_archivo,
                    duracion_segundos = @duracion_segundos,
                    generado_ia = @generado_ia,
                    voz_narracion = @voz_narracion,
                    fecha_publicacion = GETDATE(),
                    estado = 1
                WHERE id = @recurso_id;

                DELETE FROM dbo.capitulorecurso WHERE recurso_digital_id = @recurso_id;
            END

            INSERT INTO dbo.capitulorecurso (recurso_digital_id, numero, titulo, posicion_inicio)
            SELECT @recurso_id, c.numero, c.titulo, c.posicion_inicio
            FROM @lista c;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @recurso_id AS recurso_digital_id,
               @libro_id AS libro_id,
               @duracion_segundos AS duracion_segundos,
               (SELECT COUNT(*) FROM @lista) AS capitulos;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_auditoria.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_auditoria
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Registra una acción en la bitácora de auditoría. La
                acción se guarda en mayúsculas.
   Parámetros: @usuario_id (opcional), @accion (INSERT, UPDATE, DELETE,
               LOGIN o LOGOUT), @tabla_afectada, @registro_id (opcional),
               @detalle (opcional)
   Devuelve: auditoria_id
   Errores: 50001 El usuario no existe, 50002 La acción no es válida;
            use INSERT, UPDATE, DELETE, LOGIN o LOGOUT, 50003 La tabla
            afectada es obligatoria
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_auditoria
    @usuario_id INT = NULL,
    @accion NVARCHAR(50),
    @tabla_afectada NVARCHAR(100),
    @registro_id NVARCHAR(100) = NULL,
    @detalle NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @accion_norm NVARCHAR(50) = UPPER(LTRIM(RTRIM(@accion)));
    DECLARE @tabla NVARCHAR(100) = NULLIF(LTRIM(RTRIM(@tabla_afectada)), N'');
    DECLARE @auditoria_id INT;

    -- 1. Validaciones (antes de escribir nada)
    IF @usuario_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.id = @usuario_id)
        THROW 50001, N'El usuario no existe.', 1;

    IF @accion_norm IS NULL OR @accion_norm NOT IN (N'INSERT', N'UPDATE', N'DELETE', N'LOGIN', N'LOGOUT')
        THROW 50002, N'La acción no es válida; use INSERT, UPDATE, DELETE, LOGIN o LOGOUT.', 1;

    IF @tabla IS NULL
        THROW 50003, N'La tabla afectada es obligatoria.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.auditoria (usuario_id, accion, tabla_afectada, registro_id, detalle)
            VALUES (@usuario_id, @accion_norm, @tabla, @registro_id, @detalle);
            SET @auditoria_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @auditoria_id AS auditoria_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_cliente.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_cliente
   Autor: Ángel Fabricio          Fecha: 2026-11-26
   Descripción: Registra un cliente completo en una transacción: persona,
                teléfono, cliente, credencial ACTIVA por un año y usuario
                con rol Cliente.
   Parámetros: @nombre, @segundo_nombre, @apellido, @segundo_apellido,
               @correo, @genero (M o F), @fecha_nacimiento, @telefono,
               @tipo_telefono (P, L o F), @tipo_cliente_id,
               @nombre_usuario, @contrasena_hash (lo calcula la API),
               @empleado_id (quien registra; opcional)
   Devuelve: cliente_id, persona_id, credencial_id, usuario_id,
             fecha_vencimiento (de la credencial)
   Errores: 50001 El correo ya está registrado, 50002 El tipo de cliente
            no existe, 50003 El empleado no existe, 50004 El nombre de
            usuario ya existe, 50005 El tipo de teléfono no es válido,
            50006 El género no es válido
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_cliente
    @nombre NVARCHAR(60),
    @segundo_nombre NVARCHAR(60) = NULL,
    @apellido NVARCHAR(60),
    @segundo_apellido NVARCHAR(60) = NULL,
    @correo NVARCHAR(120),
    @genero NCHAR(1) = NULL,
    @fecha_nacimiento DATE = NULL,
    @telefono NVARCHAR(25),
    @tipo_telefono NVARCHAR(1),
    @tipo_cliente_id INT,
    @nombre_usuario NVARCHAR(50),
    @contrasena_hash NVARCHAR(255),
    @empleado_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @rol_cliente_id INT = 16;  -- rol Cliente
    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @fecha_vencimiento DATE = DATEADD(YEAR, 1, @hoy);
    DECLARE @persona_id INT;
    DECLARE @cliente_id INT;
    DECLARE @credencial_id INT;
    DECLARE @usuario_id INT;

    -- 1. Validaciones (antes de escribir nada)
    IF EXISTS (SELECT 1 FROM dbo.persona p WHERE p.correo = @correo)
        THROW 50001, N'El correo ya está registrado.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.tipocliente tc WHERE tc.id = @tipo_cliente_id)
        THROW 50002, N'El tipo de cliente no existe.', 1;

    IF @empleado_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50003, N'El empleado no existe.', 1;

    IF EXISTS (SELECT 1 FROM dbo.usuario u WHERE u.nombre_usuario = @nombre_usuario)
        THROW 50004, N'El nombre de usuario ya existe.', 1;

    IF @tipo_telefono NOT IN (N'P', N'L', N'F')
        THROW 50005, N'El tipo de teléfono no es válido; use P, L o F.', 1;

    IF @genero IS NOT NULL AND @genero NOT IN (N'M', N'F')
        THROW 50006, N'El género no es válido; use M o F.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.persona (nombre, segundo_nombre, apellido, segundo_apellido, correo, genero, fecha_nacimiento)
            VALUES (@nombre, @segundo_nombre, @apellido, @segundo_apellido, @correo, @genero, @fecha_nacimiento);
            SET @persona_id = SCOPE_IDENTITY();

            INSERT INTO dbo.telefono (numero, persona_id, tipo)
            VALUES (@telefono, @persona_id, @tipo_telefono);

            INSERT INTO dbo.cliente (fecha_registro, persona_id, tipo_cliente_id)
            VALUES (@hoy, @persona_id, @tipo_cliente_id);
            SET @cliente_id = SCOPE_IDENTITY();

            INSERT INTO dbo.credencial (fecha_registro, fecha_vencimiento, estado, cliente_id, empleado_id)
            VALUES (@hoy, @fecha_vencimiento, N'ACTIVA', @cliente_id, @empleado_id);
            SET @credencial_id = SCOPE_IDENTITY();

            INSERT INTO dbo.usuario (nombre_usuario, contrasena_hash, persona_id, rol_id)
            VALUES (@nombre_usuario, @contrasena_hash, @persona_id, @rol_cliente_id);
            SET @usuario_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @cliente_id AS cliente_id,
               @persona_id AS persona_id,
               @credencial_id AS credencial_id,
               @usuario_id AS usuario_id,
               @fecha_vencimiento AS fecha_vencimiento;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_compra_proveedor.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_compra_proveedor
   Autor: Ángel Fabricio          Fecha: 2026-11-27
   Descripción: Registra una compra a un proveedor en una transacción:
                compra, detalle, existencias de la sucursal (suma al
                inventario) y movimiento ENTRADA por cada libro.
   Parámetros: @proveedor_id, @empleado_id, @sucursal_id,
               @numero_factura (opcional), @detalle (JSON, ej.
               '[{"libro_id":3,"cantidad":10,"costo_unitario":120.00}]')
   Devuelve: compra_proveedor_id, total
   Errores: 50001 El proveedor no existe, 50002 El empleado no existe,
            50003 La sucursal no existe, 50004 Debe indicar al menos un
            libro, 50005 Uno de los libros no existe, 50006 La cantidad
            y el costo deben ser mayores a cero
   Modificado: Ángela Baires, 2026-12-05 (guarda el libro_id del movimiento)
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_compra_proveedor
    @proveedor_id INT,
    @empleado_id INT,
    @sucursal_id INT,
    @numero_factura NVARCHAR(40) = NULL,
    @detalle NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @compra_id INT;
    DECLARE @total DECIMAL(10,2);
    DECLARE @lineas TABLE (libro_id INT NULL, cantidad INT NULL, costo_unitario DECIMAL(10,2) NULL);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.id = @proveedor_id)
        THROW 50001, N'El proveedor no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50002, N'El empleado no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50003, N'La sucursal no existe.', 1;

    IF @detalle IS NULL OR ISJSON(@detalle) = 0
        THROW 50004, N'Debe indicar al menos un libro.', 1;

    INSERT INTO @lineas (libro_id, cantidad, costo_unitario)
    SELECT j.libro_id, j.cantidad, j.costo_unitario
    FROM OPENJSON(@detalle)
         WITH (libro_id INT '$.libro_id',
               cantidad INT '$.cantidad',
               costo_unitario DECIMAL(10,2) '$.costo_unitario') j;

    IF NOT EXISTS (SELECT 1 FROM @lineas)
        THROW 50004, N'Debe indicar al menos un libro.', 1;

    IF EXISTS (SELECT 1 FROM @lineas l
               WHERE l.libro_id IS NULL
                  OR NOT EXISTS (SELECT 1 FROM dbo.libro b WHERE b.id = l.libro_id))
        THROW 50005, N'Uno de los libros no existe.', 1;

    IF EXISTS (SELECT 1 FROM @lineas l
               WHERE l.cantidad IS NULL OR l.cantidad <= 0
                  OR l.costo_unitario IS NULL OR l.costo_unitario <= 0)
        THROW 50006, N'La cantidad y el costo deben ser mayores a cero.', 1;

    SELECT @total = SUM(l.cantidad * l.costo_unitario) FROM @lineas l;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.compraproveedor (fecha_compra, numero_factura, proveedor_id, empleado_id)
            VALUES (@hoy, @numero_factura, @proveedor_id, @empleado_id);
            SET @compra_id = SCOPE_IDENTITY();

            INSERT INTO dbo.detallecompra (compra_proveedor_id, libro_id, cantidad, costo_unitario)
            SELECT @compra_id, l.libro_id, l.cantidad, l.costo_unitario
            FROM @lineas l;

            -- Inventario: suma a la fila existente o crea la del libro en la sucursal
            UPDATE i
            SET cantidad_disponible = i.cantidad_disponible + t.cantidad
            FROM dbo.inventariosucursal i
            INNER JOIN (SELECT libro_id, SUM(cantidad) AS cantidad FROM @lineas GROUP BY libro_id) t
                    ON t.libro_id = i.libro_id
            WHERE i.sucursal_id = @sucursal_id;

            INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible)
            SELECT @sucursal_id, t.libro_id, t.cantidad
            FROM (SELECT libro_id, SUM(cantidad) AS cantidad FROM @lineas GROUP BY libro_id) t
            WHERE NOT EXISTS (SELECT 1 FROM dbo.inventariosucursal i
                              WHERE i.sucursal_id = @sucursal_id AND i.libro_id = t.libro_id);

            INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
            SELECT @sucursal_id, t.libro_id, NULL, @empleado_id, N'ENTRADA', t.cantidad,
                   CONCAT(N'Compra a proveedor ', @compra_id, N', libro ', t.libro_id)
            FROM (SELECT libro_id, SUM(cantidad) AS cantidad FROM @lineas GROUP BY libro_id) t;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @compra_id AS compra_proveedor_id,
               @total AS total;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_devolucion.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_devolucion
   Autor: Ángel Fabricio          Fecha: 2026-11-27
   Descripción: Registra la devolución de uno o varios ejemplares en una
                transacción: devolución y detalle, multa automática por
                atraso (fn_calcular_multa), estado del ejemplar, estado del
                préstamo (Devuelto o Parcialmente devuelto), historial y
                reserva en espera (el ejemplar queda apartado para la
                reserva pendiente más antigua de ese libro).
   Parámetros: @empleado_id, @ejemplares (JSON, ej.
               '[{"ejemplar_id":5,"condicion_entrega":"Buen estado"}]'),
               @observacion (opcional)
   Devuelve: devolucion_id, multa_total (0 si no hubo atraso)
   Errores: 50001 El empleado no existe, 50002 Debe indicar al menos un
            ejemplar, 50003 Uno de los ejemplares no tiene un préstamo
            pendiente de devolución
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_devolucion
    @empleado_id INT,
    @ejemplares NVARCHAR(MAX),
    @observacion NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @ahora DATETIME2(0) = CAST(GETDATE() AS DATETIME2(0));
    DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
    DECLARE @estado_reservado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Reservado');
    DECLARE @estado_danado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Dañado');
    DECLARE @estado_devuelto INT = 2;   -- Devuelto
    DECLARE @estado_parcial INT = 12;   -- Parcialmente devuelto
    DECLARE @devolucion_id INT;
    DECLARE @multa_total DECIMAL(10,2);

    DECLARE @items TABLE (
        ejemplar_id INT PRIMARY KEY,
        condicion_entrega NVARCHAR(40) NOT NULL,
        detalle_prestamo_id INT NULL,
        prestamo_id INT NULL,
        multa DECIMAL(10,2) NOT NULL DEFAULT 0,
        estado_nuevo INT NULL
    );
    DECLARE @prestamos TABLE (prestamo_id INT PRIMARY KEY, estado_anterior INT, estado_nuevo INT);
    DECLARE @reservados TABLE (ejemplar_id INT);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50001, N'El empleado no existe.', 1;

    IF @ejemplares IS NULL OR ISJSON(@ejemplares) = 0
        THROW 50002, N'Debe indicar al menos un ejemplar.', 1;

    INSERT INTO @items (ejemplar_id, condicion_entrega)
    SELECT j.ejemplar_id,
           MAX(ISNULL(NULLIF(LTRIM(RTRIM(j.condicion_entrega)), N''), N'Buen estado'))
    FROM OPENJSON(@ejemplares)
         WITH (ejemplar_id INT '$.ejemplar_id',
               condicion_entrega NVARCHAR(40) '$.condicion_entrega') j
    WHERE j.ejemplar_id IS NOT NULL
    GROUP BY j.ejemplar_id;

    IF NOT EXISTS (SELECT 1 FROM @items)
        THROW 50002, N'Debe indicar al menos un ejemplar.', 1;

    -- Préstamo abierto de cada ejemplar: el último detalle sin devolución
    -- (estados 1 Activo, 3, 4 Renovado, 8 En mora, 11, 12 y 14)
    UPDATE it
    SET detalle_prestamo_id = x.id,
        prestamo_id = x.prestamo_id
    FROM @items it
    CROSS APPLY (SELECT TOP 1 d.id, d.prestamo_id
                 FROM dbo.detalleprestamo d
                 INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
                 WHERE d.ejemplar_id = it.ejemplar_id
                   AND p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14)
                   AND NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd
                                   WHERE dd.detalle_prestamo_id = d.id)
                 ORDER BY d.id DESC) x;

    IF EXISTS (SELECT 1 FROM @items WHERE detalle_prestamo_id IS NULL)
        THROW 50003, N'Uno de los ejemplares no tiene un préstamo pendiente de devolución.', 1;

    UPDATE @items
    SET multa = dbo.fn_calcular_multa(detalle_prestamo_id, @hoy),
        estado_nuevo = CASE WHEN condicion_entrega LIKE N'%dañ%'
                            THEN @estado_danado ELSE @estado_disponible END;

    SELECT @multa_total = ISNULL(SUM(multa), 0) FROM @items;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.devolucion (fecha_devolucion, observacion, empleado_id)
            VALUES (@ahora, @observacion, @empleado_id);
            SET @devolucion_id = SCOPE_IDENTITY();

            INSERT INTO dbo.detalledevolucion (devolucion_id, detalle_prestamo_id, condicion_entrega)
            SELECT @devolucion_id, it.detalle_prestamo_id, it.condicion_entrega
            FROM @items it;

            -- Multa automática por atraso
            INSERT INTO dbo.multa (fecha_generacion, monto, motivo, detalle_prestamo_id)
            SELECT @hoy, it.multa, N'Atraso en la devolución', it.detalle_prestamo_id
            FROM @items it
            WHERE it.multa > 0;

            -- Estado del ejemplar
            UPDATE e
            SET estado_ejemplar_id = it.estado_nuevo
            FROM dbo.ejemplar e
            INNER JOIN @items it ON it.ejemplar_id = e.id;

            -- Reserva en espera: el ejemplar disponible se aparta para la
            -- reserva pendiente más antigua de su libro
            ;WITH ej AS (
                SELECT it.ejemplar_id, e.libro_id,
                       ROW_NUMBER() OVER (PARTITION BY e.libro_id ORDER BY it.ejemplar_id) AS rn
                FROM @items it
                INNER JOIN dbo.ejemplar e ON e.id = it.ejemplar_id
                WHERE it.estado_nuevo = @estado_disponible
            ),
            rs AS (
                SELECT r.id, r.libro_id,
                       ROW_NUMBER() OVER (PARTITION BY r.libro_id ORDER BY r.fecha_reserva, r.id) AS rn
                FROM dbo.reserva r
                WHERE r.estado = N'PENDIENTE' AND r.tipo = N'R' AND r.ejemplar_id IS NULL
            )
            UPDATE r
            SET r.ejemplar_id = ej.ejemplar_id
            OUTPUT inserted.ejemplar_id INTO @reservados (ejemplar_id)
            FROM dbo.reserva r
            INNER JOIN rs ON rs.id = r.id
            INNER JOIN ej ON ej.libro_id = rs.libro_id AND ej.rn = rs.rn;

            UPDATE dbo.ejemplar
            SET estado_ejemplar_id = @estado_reservado
            WHERE id IN (SELECT ejemplar_id FROM @reservados);

            -- Estado del préstamo: Devuelto si ya no le quedan ejemplares
            INSERT INTO @prestamos (prestamo_id, estado_anterior, estado_nuevo)
            SELECT DISTINCT it.prestamo_id, p.estado_prestamo_id,
                   CASE WHEN NOT EXISTS (SELECT 1
                                         FROM dbo.detalleprestamo d
                                         WHERE d.prestamo_id = it.prestamo_id
                                           AND NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd
                                                           WHERE dd.detalle_prestamo_id = d.id))
                        THEN @estado_devuelto ELSE @estado_parcial END
            FROM @items it
            INNER JOIN dbo.prestamo p ON p.id = it.prestamo_id;

            UPDATE p
            SET estado_prestamo_id = pr.estado_nuevo
            FROM dbo.prestamo p
            INNER JOIN @prestamos pr ON pr.prestamo_id = p.id;

            INSERT INTO dbo.historialprestamo (prestamo_id, empleado_id, estado_anterior, estado_nuevo, observacion)
            SELECT pr.prestamo_id, @empleado_id, ea.nombre, en.nombre, N'Devolución registrada'
            FROM @prestamos pr
            INNER JOIN dbo.estadoprestamo ea ON ea.id = pr.estado_anterior
            INNER JOIN dbo.estadoprestamo en ON en.id = pr.estado_nuevo;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @devolucion_id AS devolucion_id,
               @multa_total AS multa_total;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_ejemplar.sql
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

-- >>> Procedimientos/sp_registrar_incidencia.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_incidencia
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Reporta una incidencia de un ejemplar (RF-17.5): daño,
                humedad, pérdida, etiqueta u otro. Queda ABIERTA.
   Parámetros: @ejemplar_id, @empleado_id, @tipo_incidencia, @descripcion
   Devuelve: incidencia_id
   Errores: 50001 El ejemplar no existe, 50002 El empleado no existe,
            50003 Escriba el tipo y la descripción de la incidencia
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_incidencia
    @ejemplar_id INT,
    @empleado_id INT,
    @tipo_incidencia NVARCHAR(40),
    @descripcion NVARCHAR(250)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @incidencia_id INT;

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.id = @ejemplar_id)
        THROW 50001, N'El ejemplar no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50002, N'El empleado no existe.', 1;

    IF NULLIF(LTRIM(RTRIM(@tipo_incidencia)), N'') IS NULL OR NULLIF(LTRIM(RTRIM(@descripcion)), N'') IS NULL
        THROW 50003, N'Escriba el tipo y la descripción de la incidencia.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.incidenciaejemplar (ejemplar_id, empleado_id, tipo_incidencia, descripcion, estado)
            VALUES (@ejemplar_id, @empleado_id, LTRIM(RTRIM(@tipo_incidencia)), LTRIM(RTRIM(@descripcion)), N'ABIERTA');
            SET @incidencia_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @incidencia_id AS incidencia_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_libro.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_libro
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Registra un libro nuevo en una transacción (RF-17.1):
                edición, libro, su categoría y sus autores. Los autores
                llegan separados por coma; si un autor no existe, se crea
                (persona + autor).
   Parámetros: @titulo, @descripcion, @autores (ej. N'Ana López, Juan Pérez'),
               @categoria_id, @isbn, @numero_edicion, @anio_publicacion,
               @editorial_id, @idioma_id, @formato_libro_id, @precio_venta,
               @permite_digital (0 o 1)
   Devuelve: libro_id, edicion_id
   Errores: 50001 El título es obligatorio, 50002 La categoría no existe,
            50003 La editorial, el idioma o el formato no existen,
            50004 El ISBN ya está registrado, 50005 El precio no puede ser
            negativo, 50006 Cada autor debe tener nombre y apellido
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_libro
    @titulo NVARCHAR(180),
    @descripcion NVARCHAR(MAX) = NULL,
    @autores NVARCHAR(300),
    @categoria_id INT,
    @isbn NVARCHAR(20) = NULL,
    @numero_edicion NVARCHAR(30) = NULL,
    @anio_publicacion NUMERIC(4,0) = NULL,
    @editorial_id INT,
    @idioma_id INT,
    @formato_libro_id INT,
    @precio_venta DECIMAL(10,2) = NULL,
    @permite_digital SMALLINT = 0
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @edicion_id INT;
    DECLARE @libro_id INT;
    DECLARE @autores_t TABLE (orden INT, nombre_completo NVARCHAR(150), autor_id INT NULL);
    SET @isbn = NULLIF(LTRIM(RTRIM(@isbn)), N'');

    -- 1. Validaciones (antes de escribir nada)
    IF NULLIF(LTRIM(RTRIM(@titulo)), N'') IS NULL
        THROW 50001, N'El título es obligatorio.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.categoria c WHERE c.id = @categoria_id)
        THROW 50002, N'La categoría no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.editorial e WHERE e.id = @editorial_id)
       OR NOT EXISTS (SELECT 1 FROM dbo.idioma i WHERE i.id = @idioma_id)
       OR NOT EXISTS (SELECT 1 FROM dbo.formatolibro f WHERE f.id = @formato_libro_id)
        THROW 50003, N'La editorial, el idioma o el formato no existen.', 1;

    IF @isbn IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.edicion ed WHERE ed.isbn = @isbn)
        THROW 50004, N'El ISBN ya está registrado.', 1;

    IF @precio_venta < 0
        THROW 50005, N'El precio no puede ser negativo.', 1;

    -- Autores en el orden escrito, sin repetir
    INSERT INTO @autores_t (orden, nombre_completo)
    SELECT MIN(s.ordinal), LTRIM(RTRIM(s.value))
    FROM STRING_SPLIT(@autores, N',', 1) s
    WHERE LTRIM(RTRIM(s.value)) <> N''
    GROUP BY LTRIM(RTRIM(s.value));

    IF NOT EXISTS (SELECT 1 FROM @autores_t)
       OR EXISTS (SELECT 1 FROM @autores_t t WHERE CHARINDEX(N' ', t.nombre_completo) = 0)
        THROW 50006, N'Cada autor debe tener nombre y apellido.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.edicion (numero_edicion, anio_publicacion, isbn, editorial_id, idioma_id, formato_libro_id)
            VALUES (@numero_edicion, @anio_publicacion, @isbn, @editorial_id, @idioma_id, @formato_libro_id);
            SET @edicion_id = SCOPE_IDENTITY();

            INSERT INTO dbo.libro (titulo, descripcion, edicion_id, precio_venta, permite_digital)
            VALUES (LTRIM(RTRIM(@titulo)), @descripcion, @edicion_id, @precio_venta, ISNULL(@permite_digital, 0));
            SET @libro_id = SCOPE_IDENTITY();

            INSERT INTO dbo.librocategoria (libro_id, categoria_id) VALUES (@libro_id, @categoria_id);

            -- Autores que ya existen (por nombre completo)
            UPDATE t
            SET autor_id = x.autor_id
            FROM @autores_t t
              CROSS APPLY (SELECT TOP (1) a.id AS autor_id
                           FROM dbo.autor a
                             INNER JOIN dbo.persona p ON p.id = a.persona_id
                           WHERE CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) = t.nombre_completo
                           ORDER BY a.id) x;

            -- Autores nuevos: la primera palabra es el nombre y el resto el apellido
            DECLARE @orden INT, @nombre NVARCHAR(150), @persona_id INT;
            WHILE EXISTS (SELECT 1 FROM @autores_t WHERE autor_id IS NULL)
            BEGIN
                SELECT TOP (1) @orden = t.orden, @nombre = t.nombre_completo FROM @autores_t t WHERE t.autor_id IS NULL ORDER BY t.orden;
                INSERT INTO dbo.persona (nombre, apellido)
                VALUES (LEFT(@nombre, CHARINDEX(N' ', @nombre) - 1), LEFT(LTRIM(SUBSTRING(@nombre, CHARINDEX(N' ', @nombre) + 1, 150)), 60));
                SET @persona_id = SCOPE_IDENTITY();
                INSERT INTO dbo.autor (fecha_registro, persona_id) VALUES (CAST(GETDATE() AS DATE), @persona_id);
                UPDATE @autores_t SET autor_id = SCOPE_IDENTITY() WHERE orden = @orden;
            END

            INSERT INTO dbo.libroautor (libro_id, autor_id, orden_autoria)
            SELECT @libro_id, t.autor_id, ROW_NUMBER() OVER (ORDER BY t.orden)
            FROM (SELECT autor_id, MIN(orden) AS orden FROM @autores_t GROUP BY autor_id) t;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @libro_id AS libro_id, @edicion_id AS edicion_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_movimiento_inventario.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_movimiento_inventario
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Registra un movimiento de inventario de un libro en una
                sucursal y actualiza su existencia en una transacción.
                ENTRADA suma, SALIDA resta, AJUSTE deja la existencia en
                la cantidad indicada (conteo físico) y TRASLADO resta en
                el origen y suma en el destino (dos movimientos TRASLADO).
                Si la fila de inventario no existe, se crea.
   Parámetros: @sucursal_id, @libro_id, @empleado_id, @tipo_movimiento
               (ENTRADA, SALIDA, AJUSTE o TRASLADO), @cantidad,
               @ejemplar_id (opcional), @observacion (opcional),
               @sucursal_destino_id (obligatoria si es TRASLADO)
   Devuelve: movimiento_id (en un traslado, el de la salida del origen),
             cantidad_disponible (existencia resultante en el origen)
   Errores: 50001 La sucursal no existe, 50002 El empleado no existe,
            50003 El libro no existe, 50004 El tipo de movimiento no es
            válido, 50005 La cantidad debe ser mayor a cero, 50006 No hay
            existencias suficientes para la salida, 50007 La sucursal de
            destino no existe, 50008 Un traslado necesita una sucursal de
            destino distinta a la de origen, 50009 El ejemplar no existe
            o no pertenece al libro
   Modificado: Ángela Baires, 2026-12-05 (guarda el libro_id del movimiento)
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_movimiento_inventario
    @sucursal_id INT,
    @libro_id INT,
    @empleado_id INT,
    @tipo_movimiento NVARCHAR(30),
    @cantidad INT,
    @ejemplar_id INT = NULL,
    @observacion NVARCHAR(250) = NULL,
    @sucursal_destino_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @tipo NVARCHAR(30) = UPPER(LTRIM(RTRIM(@tipo_movimiento)));
    DECLARE @extra NVARCHAR(260) = CASE WHEN @observacion IS NULL THEN N'' ELSE CONCAT(N'. ', @observacion) END;
    DECLARE @disponible INT;
    DECLARE @movimiento_id INT;
    DECLARE @nota NVARCHAR(250);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50001, N'La sucursal no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50002, N'El empleado no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50003, N'El libro no existe.', 1;

    IF @tipo IS NULL OR @tipo NOT IN (N'ENTRADA', N'SALIDA', N'AJUSTE', N'TRASLADO')
        THROW 50004, N'El tipo de movimiento no es válido; use ENTRADA, SALIDA, AJUSTE o TRASLADO.', 1;

    IF @cantidad IS NULL OR @cantidad <= 0
        THROW 50005, N'La cantidad debe ser mayor a cero.', 1;

    IF @ejemplar_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.ejemplar e WHERE e.id = @ejemplar_id AND e.libro_id = @libro_id)
        THROW 50009, N'El ejemplar no existe o no pertenece al libro.', 1;

    IF @tipo = N'TRASLADO'
    BEGIN
        IF @sucursal_destino_id IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_destino_id)
            THROW 50007, N'La sucursal de destino no existe.', 1;

        IF @sucursal_destino_id IS NULL OR @sucursal_destino_id = @sucursal_id
            THROW 50008, N'Un traslado necesita una sucursal de destino distinta a la de origen.', 1;
    END

    SELECT @disponible = ISNULL((SELECT i.cantidad_disponible
                                 FROM dbo.inventariosucursal i
                                 WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id), 0);

    IF @tipo IN (N'SALIDA', N'TRASLADO') AND @disponible < @cantidad
        THROW 50006, N'No hay existencias suficientes para la salida.', 1;

    SET @nota = LEFT(CASE @tipo
                         WHEN N'ENTRADA' THEN CONCAT(N'Libro ', @libro_id, N': entrada', @extra)
                         WHEN N'SALIDA'  THEN CONCAT(N'Libro ', @libro_id, N': salida', @extra)
                         WHEN N'AJUSTE'  THEN CONCAT(N'Libro ', @libro_id, N': ajuste de existencia de ', @disponible, N' a ', @cantidad, @extra)
                         ELSE CONCAT(N'Libro ', @libro_id, N': traslado hacia sucursal ', @sucursal_destino_id, @extra)
                     END, 250);

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            IF NOT EXISTS (SELECT 1 FROM dbo.inventariosucursal i
                           WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id)
            BEGIN
                INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible)
                VALUES (@sucursal_id, @libro_id, 0);
            END

            IF @tipo = N'ENTRADA'
            BEGIN
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = cantidad_disponible + @cantidad
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;
            END
            ELSE IF @tipo = N'AJUSTE'
            BEGIN
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = @cantidad
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id;
            END
            ELSE
            BEGIN
                -- SALIDA o TRASLADO: resta solo si todavía alcanzan las existencias
                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = cantidad_disponible - @cantidad
                WHERE sucursal_id = @sucursal_id AND libro_id = @libro_id
                  AND cantidad_disponible >= @cantidad;

                IF @@ROWCOUNT = 0
                    THROW 50006, N'No hay existencias suficientes para la salida.', 1;
            END

            INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
            VALUES (@sucursal_id, @libro_id, @ejemplar_id, @empleado_id, @tipo, @cantidad, @nota);
            SET @movimiento_id = SCOPE_IDENTITY();

            -- Traslado: entrada en la sucursal de destino
            IF @tipo = N'TRASLADO'
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM dbo.inventariosucursal i
                               WHERE i.sucursal_id = @sucursal_destino_id AND i.libro_id = @libro_id)
                BEGIN
                    INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible)
                    VALUES (@sucursal_destino_id, @libro_id, 0);
                END

                UPDATE dbo.inventariosucursal
                SET cantidad_disponible = cantidad_disponible + @cantidad
                WHERE sucursal_id = @sucursal_destino_id AND libro_id = @libro_id;

                INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
                VALUES (@sucursal_destino_id, @libro_id, @ejemplar_id, @empleado_id, @tipo, @cantidad,
                        LEFT(CONCAT(N'Libro ', @libro_id, N': traslado desde sucursal ', @sucursal_id, @extra), 250));
            END

            SELECT @disponible = i.cantidad_disponible
            FROM dbo.inventariosucursal i
            WHERE i.sucursal_id = @sucursal_id AND i.libro_id = @libro_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @movimiento_id AS movimiento_id,
               @disponible AS cantidad_disponible;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_pago_multa.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_pago_multa
   Autor: Ángel Fabricio          Fecha: 2026-11-30
   Descripción: Registra un pago parcial o total de una multa. El saldo
                es el monto de la multa menos lo ya pagado; cuando queda
                en 0, la multa pasa a PAGADA.
   Parámetros: @multa_id, @monto, @forma_pago_id
   Devuelve: pago_multa_id, saldo_pendiente, estado_multa (PAGADA si el
             saldo queda en 0; si no, PENDIENTE)
   Errores: 50001 La multa no existe, 50002 La multa ya está pagada,
            50003 La forma de pago no existe, 50004 El monto debe ser
            mayor a cero y no puede superar el saldo pendiente
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_pago_multa
    @multa_id INT,
    @monto DECIMAL(10,2),
    @forma_pago_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @ahora DATETIME2(0) = CAST(GETDATE() AS DATETIME2(0));
    DECLARE @monto_multa DECIMAL(10,2);
    DECLARE @estado NVARCHAR(20);
    DECLARE @pagado DECIMAL(10,2);
    DECLARE @saldo DECIMAL(10,2);
    DECLARE @pago_multa_id INT;
    DECLARE @estado_multa NVARCHAR(20);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @monto_multa = m.monto, @estado = m.estado
    FROM dbo.multa m
    WHERE m.id = @multa_id;

    IF @estado IS NULL
        THROW 50001, N'La multa no existe.', 1;

    IF @estado = N'PAGADA'
        THROW 50002, N'La multa ya está pagada.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.formapago f WHERE f.id = @forma_pago_id)
        THROW 50003, N'La forma de pago no existe.', 1;

    SELECT @pagado = ISNULL(SUM(pm.monto), 0)
    FROM dbo.pagomulta pm
    WHERE pm.multa_id = @multa_id;

    SET @saldo = @monto_multa - @pagado;

    IF @monto IS NULL OR @monto <= 0 OR @monto > @saldo
        THROW 50004, N'El monto debe ser mayor a cero y no puede superar el saldo pendiente.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.pagomulta (fecha_pago, monto, multa_id, forma_pago_id)
            VALUES (@ahora, @monto, @multa_id, @forma_pago_id);
            SET @pago_multa_id = SCOPE_IDENTITY();

            SET @saldo = @saldo - @monto;
            SET @estado_multa = @estado;

            IF @saldo = 0
            BEGIN
                UPDATE dbo.multa SET estado = N'PAGADA' WHERE id = @multa_id;
                SET @estado_multa = N'PAGADA';
            END
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @pago_multa_id AS pago_multa_id,
               @saldo AS saldo_pendiente,
               @estado_multa AS estado_multa;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_prestamo.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_prestamo
   Autor: Ángel Fabricio          Fecha: 2026-11-27
   Descripción: Registra un préstamo de uno o varios ejemplares en una
                transacción: préstamo Activo a 15 días, detalle, ejemplares
                en estado Prestado e historial. Acepta ejemplares Reservados
                para este mismo cliente (reserva o solicitud en línea) y deja
                esas reservas ATENDIDA con el préstamo.
   Modificado: Ángela Baires, 2026-12-05 (retiro de reservas y solicitudes)
   Parámetros: @cliente_id, @empleado_id, @ejemplares (JSON con ids de
               ejemplar, ej. '[5,12]'), @observacion (opcional)
   Devuelve: prestamo_id, fecha_vencimiento
   Errores: 50001 El cliente no existe, 50002 La credencial no está activa
            o está vencida, 50003 El cliente tiene multas pendientes,
            50004 El cliente alcanzó su límite de préstamos, 50005 Uno de
            los ejemplares no está disponible, 50006 El empleado no existe,
            50007 Debe indicar al menos un ejemplar (JSON válido)
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_prestamo
    @cliente_id INT,
    @empleado_id INT,
    @ejemplares NVARCHAR(MAX),
    @observacion NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @dias_prestamo INT = 15;
    DECLARE @fecha_vencimiento DATE = DATEADD(DAY, @dias_prestamo, @hoy);
    DECLARE @estado_prestamo_activo INT = 1;  -- Activo
    DECLARE @estado_disponible INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Disponible');
    DECLARE @estado_prestado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Prestado');
    DECLARE @estado_reservado INT = (SELECT id FROM dbo.estadoejemplar WHERE nombre = N'Reservado');
    DECLARE @nombre_estado NVARCHAR(30) = (SELECT nombre FROM dbo.estadoprestamo WHERE id = @estado_prestamo_activo);
    DECLARE @prestamo_id INT;
    DECLARE @total INT;
    DECLARE @ids TABLE (ejemplar_id INT PRIMARY KEY);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id)
        THROW 50001, N'El cliente no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50006, N'El empleado no existe.', 1;

    IF @ejemplares IS NULL OR ISJSON(@ejemplares) = 0
        THROW 50007, N'Debe indicar al menos un ejemplar (JSON válido, ej. [5,12]).', 1;

    INSERT INTO @ids (ejemplar_id)
    SELECT DISTINCT TRY_CAST(j.value AS INT)
    FROM OPENJSON(@ejemplares) j
    WHERE TRY_CAST(j.value AS INT) IS NOT NULL;

    SELECT @total = COUNT(*) FROM @ids;
    IF @total = 0
        THROW 50007, N'Debe indicar al menos un ejemplar (JSON válido, ej. [5,12]).', 1;

    IF NOT EXISTS (SELECT 1
                   FROM dbo.credencial cr
                   WHERE cr.cliente_id = @cliente_id
                     AND cr.estado = N'ACTIVA'
                     AND cr.fecha_vencimiento >= @hoy)
        THROW 50002, N'La credencial no está activa o está vencida.', 1;

    IF EXISTS (SELECT 1
               FROM dbo.multa m
               INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
               INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
               WHERE p.cliente_id = @cliente_id
                 AND m.estado = N'PENDIENTE')
        THROW 50003, N'El cliente tiene multas pendientes.', 1;

    IF dbo.fn_prestamos_activos_cliente(@cliente_id) >=
       (SELECT tc.limite_prestamos
        FROM dbo.cliente c
        INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
        WHERE c.id = @cliente_id)
        THROW 50004, N'El cliente alcanzó su límite de préstamos.', 1;

    -- Disponible, o Reservado para este cliente (su reserva o solicitud pendiente)
    IF EXISTS (SELECT 1
               FROM @ids i
               WHERE NOT EXISTS (SELECT 1
                                 FROM dbo.ejemplar e
                                 WHERE e.id = i.ejemplar_id
                                   AND (e.estado_ejemplar_id = @estado_disponible
                                        OR (e.estado_ejemplar_id = @estado_reservado
                                            AND EXISTS (SELECT 1 FROM dbo.reserva r
                                                        WHERE r.ejemplar_id = e.id
                                                          AND r.cliente_id = @cliente_id
                                                          AND r.estado = N'PENDIENTE')))))
        THROW 50005, N'Uno de los ejemplares no está disponible.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.prestamo (fecha_prestamo, fecha_vencimiento, observacion, cliente_id, empleado_id, estado_prestamo_id)
            VALUES (@hoy, @fecha_vencimiento, @observacion, @cliente_id, @empleado_id, @estado_prestamo_activo);
            SET @prestamo_id = SCOPE_IDENTITY();

            INSERT INTO dbo.detalleprestamo (prestamo_id, ejemplar_id)
            SELECT @prestamo_id, i.ejemplar_id FROM @ids i;

            -- Solo pasan a Prestado los que siguen disponibles (evita choques entre dos cajas)
            UPDATE e
            SET estado_ejemplar_id = @estado_prestado
            FROM dbo.ejemplar e
            WHERE e.id IN (SELECT i.ejemplar_id FROM @ids i)
              AND (e.estado_ejemplar_id = @estado_disponible
                   OR (e.estado_ejemplar_id = @estado_reservado
                       AND EXISTS (SELECT 1 FROM dbo.reserva r
                                   WHERE r.ejemplar_id = e.id
                                     AND r.cliente_id = @cliente_id
                                     AND r.estado = N'PENDIENTE')));

            IF @@ROWCOUNT <> @total
                THROW 50005, N'Uno de los ejemplares no está disponible.', 1;

            -- Las reservas y solicitudes pendientes del cliente de estos libros quedan atendidas.
            -- Si alguna tenía apartado otro ejemplar, ese vuelve a Disponible.
            UPDATE e
            SET estado_ejemplar_id = @estado_disponible
            FROM dbo.ejemplar e
              INNER JOIN dbo.reserva r ON r.ejemplar_id = e.id
            WHERE r.cliente_id = @cliente_id
              AND r.estado = N'PENDIENTE'
              AND e.estado_ejemplar_id = @estado_reservado
              AND e.id NOT IN (SELECT i.ejemplar_id FROM @ids i)
              AND r.libro_id IN (SELECT x.libro_id FROM dbo.ejemplar x WHERE x.id IN (SELECT i.ejemplar_id FROM @ids i));

            UPDATE dbo.reserva
            SET estado = N'ATENDIDA',
                fecha_atencion = GETDATE(),
                prestamo_id = @prestamo_id
            WHERE cliente_id = @cliente_id
              AND estado = N'PENDIENTE'
              AND libro_id IN (SELECT x.libro_id FROM dbo.ejemplar x WHERE x.id IN (SELECT i.ejemplar_id FROM @ids i));

            INSERT INTO dbo.historialprestamo (prestamo_id, empleado_id, estado_anterior, estado_nuevo, observacion)
            VALUES (@prestamo_id, @empleado_id, NULL, @nombre_estado, N'Préstamo registrado');
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @prestamo_id AS prestamo_id,
               @fecha_vencimiento AS fecha_vencimiento;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_registrar_proveedor.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_proveedor
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Registra un proveedor (RF-19.1).
   Parámetros: @nombre, @telefono, @correo, @direccion (opcionales los tres)
   Devuelve: proveedor_id
   Errores: 50001 El nombre es obligatorio, 50002 Ya existe un proveedor
            con ese nombre
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_proveedor
    @nombre NVARCHAR(100),
    @telefono NVARCHAR(25) = NULL,
    @correo NVARCHAR(120) = NULL,
    @direccion NVARCHAR(180) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @proveedor_id INT;
    SET @nombre = LTRIM(RTRIM(@nombre));

    -- 1. Validaciones (antes de escribir nada)
    IF NULLIF(@nombre, N'') IS NULL
        THROW 50001, N'El nombre es obligatorio.', 1;

    IF EXISTS (SELECT 1 FROM dbo.proveedor p WHERE p.nombre = @nombre)
        THROW 50002, N'Ya existe un proveedor con ese nombre.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.proveedor (nombre, telefono, correo, direccion)
            VALUES (@nombre, NULLIF(LTRIM(RTRIM(@telefono)), N''), NULLIF(LTRIM(RTRIM(@correo)), N''), NULLIF(LTRIM(RTRIM(@direccion)), N''));
            SET @proveedor_id = SCOPE_IDENTITY();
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

-- >>> Procedimientos/sp_registrar_venta.sql
/* ============================================================
   Procedimiento: dbo.sp_registrar_venta
   Autor: Ángel Fabricio          Fecha: 2026-11-27
   Descripción: Registra una venta en una transacción: factura, detalle
                (precio, descuento e impuesto por línea), formas de pago
                e inventario de la sucursal (descuenta existencias y
                registra el movimiento SALIDA).
   Parámetros: @empleado_id, @sucursal_id, @cliente_id (opcional),
               @detalle (JSON, ej. '[{"libro_id":3,"cantidad":2,
               "descuento_id":null,"impuesto_id":1}]'),
               @pagos (JSON, ej. '[{"forma_pago_id":1,"monto":250.00,
               "referencia":null}]'), @canal (T: tienda; L: en línea;
               por defecto T)
   Devuelve: factura_id, subtotal, descuento_total, impuesto_total, total
   Errores: 50001 El empleado no existe, 50002 La sucursal no existe,
            50003 El cliente no existe, 50004 Debe indicar al menos un
            libro y una forma de pago, 50005 Uno de los libros no existe,
            50006 No hay existencias suficientes en la sucursal, 50007 La
            suma de los pagos no coincide con el total, 50008 El descuento
            no existe, no está activo o no está vigente, 50009 El impuesto
            no existe o no está vigente, 50010 La forma de pago no existe,
            50011 La cantidad de cada libro debe ser mayor a cero,
            50012 El canal no es válido, 50013 Una forma de pago no puede
            repetirse, 50014 Uno de los libros no tiene precio de venta,
            50015 El monto de cada pago debe ser mayor a cero
   Modificado: Ángela Baires, 2026-12-05 (guarda el libro_id del movimiento)
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_registrar_venta
    @empleado_id INT,
    @sucursal_id INT,
    @cliente_id INT = NULL,
    @detalle NVARCHAR(MAX),
    @pagos NVARCHAR(MAX),
    @canal NVARCHAR(1) = N'T'
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @ahora DATETIME2(0) = CAST(GETDATE() AS DATETIME2(0));
    DECLARE @factura_id INT;
    DECLARE @subtotal DECIMAL(10,2);
    DECLARE @descuento_total DECIMAL(10,2);
    DECLARE @impuesto_total DECIMAL(10,2);
    DECLARE @total DECIMAL(10,2);
    DECLARE @suma_pagos DECIMAL(10,2);
    DECLARE @filas INT;

    DECLARE @lineas TABLE (
        linea INT IDENTITY(1,1) PRIMARY KEY,
        libro_id INT NULL,
        cantidad INT NULL,
        descuento_id INT NULL,
        impuesto_id INT NULL,
        precio_unitario DECIMAL(10,2) NULL,
        descuento DECIMAL(10,2) NOT NULL DEFAULT 0,
        monto_impuesto DECIMAL(10,2) NOT NULL DEFAULT 0
    );
    DECLARE @pagos_t TABLE (forma_pago_id INT NULL, monto DECIMAL(10,2) NULL, referencia NVARCHAR(80) NULL);

    -- 1. Validaciones (antes de escribir nada)
    IF NOT EXISTS (SELECT 1 FROM dbo.empleado e WHERE e.id = @empleado_id)
        THROW 50001, N'El empleado no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.sucursal s WHERE s.id = @sucursal_id)
        THROW 50002, N'La sucursal no existe.', 1;

    IF @cliente_id IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.cliente c WHERE c.id = @cliente_id)
        THROW 50003, N'El cliente no existe.', 1;

    IF @canal IS NULL OR @canal NOT IN (N'T', N'L')
        THROW 50012, N'El canal no es válido; use T o L.', 1;

    IF @detalle IS NULL OR ISJSON(@detalle) = 0 OR @pagos IS NULL OR ISJSON(@pagos) = 0
        THROW 50004, N'Debe indicar al menos un libro y una forma de pago.', 1;

    INSERT INTO @lineas (libro_id, cantidad, descuento_id, impuesto_id)
    SELECT j.libro_id, j.cantidad, j.descuento_id, j.impuesto_id
    FROM OPENJSON(@detalle)
         WITH (libro_id INT '$.libro_id',
               cantidad INT '$.cantidad',
               descuento_id INT '$.descuento_id',
               impuesto_id INT '$.impuesto_id') j;

    INSERT INTO @pagos_t (forma_pago_id, monto, referencia)
    SELECT j.forma_pago_id, j.monto, j.referencia
    FROM OPENJSON(@pagos)
         WITH (forma_pago_id INT '$.forma_pago_id',
               monto DECIMAL(10,2) '$.monto',
               referencia NVARCHAR(80) '$.referencia') j;

    IF NOT EXISTS (SELECT 1 FROM @lineas) OR NOT EXISTS (SELECT 1 FROM @pagos_t)
        THROW 50004, N'Debe indicar al menos un libro y una forma de pago.', 1;

    IF EXISTS (SELECT 1 FROM @lineas l WHERE l.cantidad IS NULL OR l.cantidad <= 0)
        THROW 50011, N'La cantidad de cada libro debe ser mayor a cero.', 1;

    IF EXISTS (SELECT 1 FROM @lineas l
               WHERE l.libro_id IS NULL
                  OR NOT EXISTS (SELECT 1 FROM dbo.libro b WHERE b.id = l.libro_id))
        THROW 50005, N'Uno de los libros no existe.', 1;

    UPDATE l
    SET precio_unitario = b.precio_venta
    FROM @lineas l
    INNER JOIN dbo.libro b ON b.id = l.libro_id;

    IF EXISTS (SELECT 1 FROM @lineas l WHERE l.precio_unitario IS NULL)
        THROW 50014, N'Uno de los libros no tiene precio de venta.', 1;

    IF EXISTS (SELECT 1 FROM @lineas l
               WHERE l.descuento_id IS NOT NULL
                 AND NOT EXISTS (SELECT 1 FROM dbo.descuento d
                                 WHERE d.id = l.descuento_id
                                   AND d.estado = 1
                                   AND d.fecha_inicio <= @hoy
                                   AND (d.fecha_fin IS NULL OR d.fecha_fin >= @hoy)))
        THROW 50008, N'El descuento no existe, no está activo o no está vigente.', 1;

    IF EXISTS (SELECT 1 FROM @lineas l
               WHERE l.impuesto_id IS NOT NULL
                 AND NOT EXISTS (SELECT 1 FROM dbo.impuesto i
                                 WHERE i.id = l.impuesto_id
                                   AND i.estado = 1
                                   AND i.fecha_inicio <= @hoy
                                   AND (i.fecha_fin IS NULL OR i.fecha_fin >= @hoy)))
        THROW 50009, N'El impuesto no existe o no está vigente.', 1;

    IF EXISTS (SELECT 1
               FROM (SELECT libro_id, SUM(cantidad) AS pedido FROM @lineas GROUP BY libro_id) t
               WHERE ISNULL((SELECT i.cantidad_disponible
                             FROM dbo.inventariosucursal i
                             WHERE i.sucursal_id = @sucursal_id AND i.libro_id = t.libro_id), 0) < t.pedido)
        THROW 50006, N'No hay existencias suficientes en la sucursal.', 1;

    IF EXISTS (SELECT 1 FROM @pagos_t p
               WHERE p.forma_pago_id IS NULL
                  OR NOT EXISTS (SELECT 1 FROM dbo.formapago f WHERE f.id = p.forma_pago_id))
        THROW 50010, N'La forma de pago no existe.', 1;

    IF EXISTS (SELECT 1 FROM @pagos_t p WHERE p.monto IS NULL OR p.monto <= 0)
        THROW 50015, N'El monto de cada pago debe ser mayor a cero.', 1;

    IF EXISTS (SELECT 1 FROM @pagos_t GROUP BY forma_pago_id HAVING COUNT(*) > 1)
        THROW 50013, N'Una forma de pago no puede repetirse.', 1;

    -- Descuento por línea: PORCENTAJE o MONTO_FIJO por unidad, sin pasar del precio
    UPDATE l
    SET descuento = CAST(CASE WHEN x.du > l.precio_unitario THEN l.precio_unitario ELSE x.du END
                         * l.cantidad AS DECIMAL(10,2))
    FROM @lineas l
    INNER JOIN dbo.descuento d ON d.id = l.descuento_id
    CROSS APPLY (SELECT CASE WHEN d.tipo_descuento = N'PORCENTAJE'
                             THEN ROUND(l.precio_unitario * d.valor / 100.0, 2)
                             ELSE d.valor END AS du) x;

    -- Impuesto por línea sobre (precio x cantidad - descuento)
    UPDATE l
    SET monto_impuesto = CAST(ROUND((l.precio_unitario * l.cantidad - l.descuento) * i.porcentaje / 100.0, 2)
                              AS DECIMAL(10,2))
    FROM @lineas l
    INNER JOIN dbo.impuesto i ON i.id = l.impuesto_id;

    SELECT @subtotal = SUM(precio_unitario * cantidad),
           @descuento_total = SUM(descuento),
           @impuesto_total = SUM(monto_impuesto)
    FROM @lineas;

    SET @total = @subtotal - @descuento_total + @impuesto_total;

    SELECT @suma_pagos = SUM(monto) FROM @pagos_t;
    IF @suma_pagos <> @total
        THROW 50007, N'La suma de los pagos no coincide con el total.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            INSERT INTO dbo.factura (fecha, cliente_id, empleado_id, canal)
            VALUES (@ahora, @cliente_id, @empleado_id, @canal);
            SET @factura_id = SCOPE_IDENTITY();

            INSERT INTO dbo.detallefactura (factura_id, libro_id, cantidad, precio_unitario, descuento, descuento_id, impuesto_id, monto_impuesto)
            SELECT @factura_id, l.libro_id, l.cantidad, l.precio_unitario, l.descuento, l.descuento_id, l.impuesto_id, l.monto_impuesto
            FROM @lineas l;

            INSERT INTO dbo.facturaformapago (factura_id, forma_pago_id, monto, referencia)
            SELECT @factura_id, p.forma_pago_id, p.monto, p.referencia
            FROM @pagos_t p;

            -- Inventario: solo descuenta si todavía alcanzan las existencias
            UPDATE i
            SET cantidad_disponible = i.cantidad_disponible - t.pedido
            FROM dbo.inventariosucursal i
            INNER JOIN (SELECT libro_id, SUM(cantidad) AS pedido FROM @lineas GROUP BY libro_id) t
                    ON t.libro_id = i.libro_id
            WHERE i.sucursal_id = @sucursal_id
              AND i.cantidad_disponible >= t.pedido;
            SET @filas = @@ROWCOUNT;

            IF @filas <> (SELECT COUNT(DISTINCT libro_id) FROM @lineas)
                THROW 50006, N'No hay existencias suficientes en la sucursal.', 1;

            INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
            SELECT @sucursal_id, t.libro_id, NULL, @empleado_id, N'SALIDA', t.pedido,
                   CONCAT(N'Venta factura ', @factura_id, N', libro ', t.libro_id)
            FROM (SELECT libro_id, SUM(cantidad) AS pedido FROM @lineas GROUP BY libro_id) t;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @factura_id AS factura_id,
               @subtotal AS subtotal,
               @descuento_total AS descuento_total,
               @impuesto_total AS impuesto_total,
               @total AS total;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_renovar_credencial.sql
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

-- >>> Procedimientos/sp_renovar_prestamo.sql
/* ============================================================
   Procedimiento: dbo.sp_renovar_prestamo
   Autor: Ángel Fabricio          Fecha: 2026-12-02
   Descripción: Renueva un préstamo abierto: suma 15 días a su fecha de
                vencimiento actual, lo pasa a Renovado, cuenta la
                renovación y deja el cambio en el historial. No se puede
                renovar si otro cliente tiene una reserva PENDIENTE de
                alguno de los libros del préstamo.
   Parámetros: @prestamo_id
   Devuelve: prestamo_id, fecha_vencimiento (la nueva),
             estado_prestamo_id (4 Renovado), numero_renovaciones
   Errores: 50001 El préstamo no existe, 50002 El préstamo ya fue
            devuelto y no se puede renovar, 50003 El préstamo alcanzó su
            límite de renovaciones, 50004 El préstamo está vencido y no
            se puede renovar, 50005 El cliente tiene multas pendientes,
            50006 Otro cliente tiene una reserva pendiente de este libro
            y no se puede renovar
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_renovar_prestamo
    @prestamo_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @hoy DATE = CAST(GETDATE() AS DATE);
    DECLARE @dias_renovacion INT = 15;
    DECLARE @estado_renovado INT = 4;  -- Renovado
    DECLARE @estado_actual INT;
    DECLARE @cliente_id INT;
    DECLARE @fecha_vencimiento DATE;
    DECLARE @renovaciones INT;
    DECLARE @limite INT;
    DECLARE @nueva_fecha DATE;
    DECLARE @nombre_anterior NVARCHAR(30);
    DECLARE @nombre_nuevo NVARCHAR(30) = (SELECT nombre FROM dbo.estadoprestamo WHERE id = @estado_renovado);

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado_actual = p.estado_prestamo_id,
           @cliente_id = p.cliente_id,
           @fecha_vencimiento = p.fecha_vencimiento,
           @renovaciones = p.numero_renovaciones
    FROM dbo.prestamo p
    WHERE p.id = @prestamo_id;

    IF @estado_actual IS NULL
        THROW 50001, N'El préstamo no existe.', 1;

    -- Préstamo abierto: 1 Activo, 3 Vencido, 4 Renovado, 8 En mora,
    -- 11 Pendiente de devolución, 12 Parcialmente devuelto y 14 Extendido
    IF @estado_actual NOT IN (1, 3, 4, 8, 11, 12, 14)
        THROW 50002, N'El préstamo ya fue devuelto y no se puede renovar.', 1;

    SELECT @limite = tc.limite_renovaciones
    FROM dbo.cliente c
    INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = @cliente_id;

    IF @renovaciones >= @limite
        THROW 50003, N'El préstamo alcanzó su límite de renovaciones.', 1;

    IF @estado_actual = 3 OR @fecha_vencimiento < @hoy
        THROW 50004, N'El préstamo está vencido y no se puede renovar.', 1;

    IF EXISTS (SELECT 1
               FROM dbo.multa m
               INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
               INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
               WHERE p.cliente_id = @cliente_id
                 AND m.estado = N'PENDIENTE')
        THROW 50005, N'El cliente tiene multas pendientes.', 1;

    IF EXISTS (SELECT 1
               FROM dbo.detalleprestamo d
               INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
               INNER JOIN dbo.reserva r ON r.libro_id = e.libro_id
               WHERE d.prestamo_id = @prestamo_id
                 AND r.estado = N'PENDIENTE'
                 AND r.tipo = N'R'
                 AND r.cliente_id <> @cliente_id)
        THROW 50006, N'Otro cliente tiene una reserva pendiente de este libro y no se puede renovar.', 1;

    SET @nueva_fecha = DATEADD(DAY, @dias_renovacion, @fecha_vencimiento);
    SELECT @nombre_anterior = nombre FROM dbo.estadoprestamo WHERE id = @estado_actual;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.prestamo
            SET fecha_vencimiento = @nueva_fecha,
                estado_prestamo_id = @estado_renovado,
                numero_renovaciones = numero_renovaciones + 1
            WHERE id = @prestamo_id;

            INSERT INTO dbo.historialprestamo (prestamo_id, empleado_id, estado_anterior, estado_nuevo, observacion)
            VALUES (@prestamo_id, NULL, @nombre_anterior, @nombre_nuevo, N'Préstamo renovado');
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @prestamo_id AS prestamo_id,
               @nueva_fecha AS fecha_vencimiento,
               @estado_renovado AS estado_prestamo_id,
               @renovaciones + 1 AS numero_renovaciones;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_retirar_recurso_digital.sql
/* ============================================================
   Procedimiento: dbo.sp_retirar_recurso_digital
   Autor: Ángela Baires          Fecha: 2026-11-27
   Descripción: Retira del catálogo un libro digital o audiolibro
                (estado 0). No borra nada: el progreso, las notas y los
                capítulos se conservan por si se vuelve a publicar.
   Parámetros: @recurso_digital_id
   Devuelve: recurso_digital_id, libro_id, tipo (T: Texto; A: Audio),
             lectores_afectados (clientes que tenían progreso)
   Errores: 50001 El recurso digital no existe, 50002 El recurso
            digital ya estaba retirado
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_retirar_recurso_digital
    @recurso_digital_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado SMALLINT;

    -- 1. Validaciones (antes de escribir nada)
    SELECT @estado = r.estado FROM dbo.recursodigital r WHERE r.id = @recurso_digital_id;

    IF @estado IS NULL
        THROW 50001, N'El recurso digital no existe.', 1;

    IF @estado = 0
        THROW 50002, N'El recurso digital ya estaba retirado.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE dbo.recursodigital SET estado = 0 WHERE id = @recurso_digital_id;
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT r.id AS recurso_digital_id,
               r.libro_id,
               r.tipo,
               (SELECT COUNT(*) FROM dbo.progresolectura pl WHERE pl.recurso_digital_id = r.id) AS lectores_afectados
        FROM dbo.recursodigital r
        WHERE r.id = @recurso_digital_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> Procedimientos/sp_solicitar_prestamo.sql
/* ============================================================
   Procedimiento: dbo.sp_solicitar_prestamo
   Autor: Ángela Baires          Fecha: 2026-12-05
   Descripción: Solicitud de préstamo en línea (RF-03.3). Aparta un
                ejemplar disponible del libro (pasa a Reservado) en la
                sucursal que elige el cliente y crea una reserva tipo S
                (Solicitud de préstamo) PENDIENTE que el cliente retira
                ahí en un máximo de 3 días. Si no elige sucursal, se usa
                la que tenga más ejemplares disponibles. El préstamo se
                registra en el mostrador al retirarlo.
   Parámetros: @cliente_id, @libro_id, @sucursal_id (opcional)
   Devuelve: reserva_id, sucursal_id, sucursal, fecha_limite_retiro,
             prestamos_activos, limite_prestamos, plazo_dias
   Errores: 50001 El cliente no existe, 50002 El libro no existe,
            50003 El cliente no puede prestar (credencial, multas o
            límite de préstamos), 50004 El cliente ya tiene una
            solicitud o reserva pendiente de este libro, 50005 No hay
            ejemplares disponibles de este libro, 50006 No hay
            ejemplares disponibles en la sucursal elegida
   ============================================================ */
CREATE OR ALTER PROCEDURE dbo.sp_solicitar_prestamo
    @cliente_id INT,
    @libro_id INT,
    @sucursal_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @estado_disponible INT = 1;  -- Disponible
    DECLARE @estado_reservado INT = 3;   -- Reservado
    DECLARE @dias_para_retiro INT = 3;
    DECLARE @plazo_dias INT = 15;
    DECLARE @limite INT;
    DECLARE @activos INT;
    DECLARE @solicitudes INT;
    DECLARE @ejemplar_id INT;
    DECLARE @sucursal_retiro INT;
    DECLARE @reserva_id INT;
    DECLARE @limite_retiro DATETIME2(0) = DATEADD(DAY, @dias_para_retiro, CAST(GETDATE() AS DATETIME2(0)));

    -- 1. Validaciones (antes de escribir nada)
    SELECT @limite = tc.limite_prestamos
    FROM dbo.cliente c
    INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = @cliente_id;

    IF @limite IS NULL
        THROW 50001, N'El cliente no existe.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.id = @libro_id)
        THROW 50002, N'El libro no existe.', 1;

    -- Las solicitudes pendientes también ocupan un lugar del límite
    SET @activos = dbo.fn_prestamos_activos_cliente(@cliente_id);
    SELECT @solicitudes = COUNT(*)
    FROM dbo.reserva r
    WHERE r.cliente_id = @cliente_id AND r.tipo = N'S' AND r.estado = N'PENDIENTE';

    IF dbo.fn_puede_prestar(@cliente_id) = 0 OR @activos + @solicitudes >= @limite
        THROW 50003, N'No puedes solicitar préstamos: revisa tu credencial, tus multas o tu límite de préstamos.', 1;

    IF EXISTS (SELECT 1 FROM dbo.reserva r
               WHERE r.cliente_id = @cliente_id AND r.libro_id = @libro_id AND r.estado = N'PENDIENTE')
        THROW 50004, N'Ya tienes una solicitud o reserva pendiente de este libro.', 1;

    -- 2. Escritura dentro de una transacción
    BEGIN TRY
        BEGIN TRANSACTION;
            -- Ejemplar disponible en la sucursal elegida o, si no eligió,
            -- en la sucursal con más ejemplares disponibles del libro
            SELECT TOP (1) @ejemplar_id = e.id, @sucursal_retiro = es.sucursal_id
            FROM dbo.ejemplar e WITH (UPDLOCK, ROWLOCK)
              INNER JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
              INNER JOIN dbo.estante es ON es.id = cu.estante_id
            WHERE e.libro_id = @libro_id
              AND e.estado_ejemplar_id = @estado_disponible
              AND (@sucursal_id IS NULL OR es.sucursal_id = @sucursal_id)
            ORDER BY (SELECT COUNT(*)
                      FROM dbo.ejemplar e2
                        INNER JOIN dbo.cubiculo c2 ON c2.id = e2.cubiculo_id
                        INNER JOIN dbo.estante s2 ON s2.id = c2.estante_id
                      WHERE e2.libro_id = @libro_id
                        AND e2.estado_ejemplar_id = @estado_disponible
                        AND s2.sucursal_id = es.sucursal_id) DESC, e.id;

            IF @ejemplar_id IS NULL AND @sucursal_id IS NOT NULL
                THROW 50006, N'No hay ejemplares disponibles en la sucursal elegida.', 1;

            IF @ejemplar_id IS NULL
                THROW 50005, N'No hay ejemplares disponibles de este libro.', 1;

            UPDATE dbo.ejemplar SET estado_ejemplar_id = @estado_reservado WHERE id = @ejemplar_id;

            INSERT INTO dbo.reserva (cliente_id, libro_id, fecha_vencimiento, estado, tipo, sucursal_id, ejemplar_id)
            VALUES (@cliente_id, @libro_id, @limite_retiro, N'PENDIENTE', N'S', @sucursal_retiro, @ejemplar_id);
            SET @reserva_id = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        -- 3. Resultado para la API
        SELECT @reserva_id AS reserva_id,
               @sucursal_retiro AS sucursal_id,
               s.nombre AS sucursal,
               @limite_retiro AS fecha_limite_retiro,
               @activos AS prestamos_activos,
               @limite AS limite_prestamos,
               @plazo_dias AS plazo_dias
        FROM dbo.sucursal s
        WHERE s.id = @sucursal_retiro;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- >>> DML/001_cargo.sql
-- cargo
SET IDENTITY_INSERT dbo.cargo ON;
INSERT INTO dbo.cargo (id, nombre, descripcion) VALUES
  (1, N'Director general', N'Dirige la operación general de la biblioteca-librería.'),
  (2, N'Gerente de sucursal', N'Administra el personal y las ventas de una sucursal.'),
  (3, N'Bibliotecario', N'Atiende préstamos, devoluciones y consultas de lectores.'),
  (4, N'Auxiliar de biblioteca', N'Apoya la organización y el orden de los ejemplares.'),
  (5, N'Cajero', N'Registra cobros y emite facturas en caja.'),
  (6, N'Vendedor de mostrador', N'Asesora y vende libros a los clientes.'),
  (7, N'Encargado de inventario', N'Controla existencias y movimientos de inventario.'),
  (8, N'Analista de compras', N'Gestiona cotizaciones y compras a proveedores.'),
  (9, N'Contador', N'Lleva la contabilidad y los reportes financieros.'),
  (10, N'Asistente administrativo', N'Apoya tareas administrativas y de archivo.'),
  (11, N'Coordinador de préstamos', N'Supervisa el proceso de préstamos y devoluciones.'),
  (12, N'Encargado de atención al cliente', N'Resuelve consultas, reclamos y sugerencias.'),
  (13, N'Técnico de sistemas', N'Mantiene los equipos y el sistema informático.'),
  (14, N'Supervisor de almacén', N'Supervisa la recepción y el resguardo de mercadería.'),
  (15, N'Archivista', N'Cataloga y conserva el material bibliográfico.');
SET IDENTITY_INSERT dbo.cargo OFF;
GO

-- >>> DML/002_persona.sql
-- persona
SET IDENTITY_INSERT dbo.persona ON;
INSERT INTO dbo.persona (id, nombre, segundo_nombre, apellido, segundo_apellido, correo, genero, fecha_nacimiento) VALUES
  (1, N'José', N'Alberto', N'Martínez', N'Banegas', N'jose.martinez01@example.com', N'M', '1988-11-02'),
  (2, N'María', NULL, N'López', N'Cálix', N'maria.lopez02@example.com', N'F', '1991-07-01'),
  (3, N'Carlos', NULL, N'Hernández', N'Ordóñez', N'carlos.hernandez03@example.com', N'M', '1993-03-27'),
  (4, N'Ana', N'Isabel', N'Rodríguez', N'Mendoza', N'ana.rodriguez04@example.com', N'F', '1995-10-26'),
  (5, N'Luis', N'Eduardo', N'Flores', NULL, N'luis.flores05@example.com', N'M', '1975-10-15'),
  (6, N'Karla', N'Isabel', N'Reyes', N'Lagos', N'karla.reyes06@example.com', N'F', '2001-08-11'),
  (7, N'Miguel', NULL, N'Mejía', N'Maradiaga', N'miguel.mejia07@example.com', N'M', '2000-01-29'),
  (8, N'Sandra', N'Isabel', N'Zelaya', N'Euceda', N'sandra.zelaya08@example.com', N'F', '2002-03-06'),
  (9, N'Jorge', NULL, N'Cruz', N'Cerrato', N'jorge.cruz09@example.com', N'M', '1989-04-06'),
  (10, N'Gloria', N'Beatriz', N'Pineda', NULL, N'gloria.pineda10@example.com', N'F', '1976-05-22'),
  (11, N'Marvin', N'Ramón', N'Banegas', N'Sarmiento', N'marvin.banegas11@example.com', N'M', '1980-04-08'),
  (12, N'Daniela', N'Isabel', N'Cálix', N'Villanueva', N'daniela.calix12@example.com', N'F', '1998-02-10'),
  (13, N'Kevin', NULL, N'Ordóñez', N'Figueroa', N'kevin.ordonez13@example.com', N'M', '1990-06-29'),
  (14, N'Lesly', NULL, N'Mendoza', N'Varela', N'lesly.mendoza14@example.com', N'F', '1991-01-21'),
  (15, N'Óscar', NULL, N'Aguilar', NULL, N'oscar.aguilar15@example.com', N'M', '1994-06-23'),
  (16, N'Marcela', N'Elena', N'Lagos', N'Midence', N'marcela.lagos16@example.com', N'F', '1995-02-10'),
  (17, N'Edwin', N'Ramón', N'Maradiaga', N'Rivera', N'edwin.maradiaga17@example.com', N'M', '2000-01-17'),
  (18, N'Patricia', N'Elena', N'Euceda', N'Paz', N'patricia.euceda18@example.com', N'F', '1994-08-03'),
  (19, N'Wilmer', NULL, N'Cerrato', N'Alvarado', N'wilmer.cerrato19@example.com', N'M', '1992-07-07'),
  (20, N'Gabriela', NULL, N'Amaya', NULL, N'gabriela.amaya20@example.com', N'F', '1991-06-26'),
  (21, N'Daniel', N'Ramón', N'Sarmiento', N'Martínez', N'daniel.sarmiento21@example.com', N'M', '1989-06-05'),
  (22, N'Rosa', N'Lucía', N'Villanueva', N'López', N'rosa.villanueva22@example.com', N'F', '1983-03-17'),
  (23, N'Roberto', N'Alberto', N'Figueroa', N'Hernández', N'roberto.figueroa23@example.com', N'M', '1970-06-01'),
  (24, N'Mayra', N'Isabel', N'Varela', N'Rodríguez', N'mayra.varela24@example.com', N'F', '1976-09-21'),
  (25, N'Fernando', NULL, N'Castellanos', NULL, N'fernando.castellanos25@example.com', N'M', '1996-10-16'),
  (26, N'Claudia', N'Beatriz', N'Midence', N'Reyes', N'claudia.midence26@example.com', N'F', '1993-06-16'),
  (27, N'Allan', N'Ramón', N'Rivera', N'Mejía', N'allan.rivera27@example.com', N'M', '1986-02-23'),
  (28, N'Wendy', N'Lucía', N'Paz', N'Zelaya', N'wendy.paz28@example.com', N'F', '1981-09-01'),
  (29, N'Henry', NULL, N'Alvarado', N'Cruz', N'henry.alvarado29@example.com', N'M', '1991-10-13'),
  (30, N'Fabiola', N'Beatriz', N'Sierra', NULL, N'fabiola.sierra30@example.com', N'F', '1992-12-07');
SET IDENTITY_INSERT dbo.persona OFF;
GO

-- >>> DML/003_empleado.sql
-- empleado
SET IDENTITY_INSERT dbo.empleado ON;
INSERT INTO dbo.empleado (id, codigo_empleado, fecha_contratacion, persona_id, cargo_id) VALUES
  (1, N'EMP-001', '2026-08-07', 1, 14),
  (2, N'EMP-002', '2023-07-30', 2, 13),
  (3, N'EMP-003', '2022-11-14', 3, 9),
  (4, N'EMP-004', '2025-06-12', 4, 15),
  (5, N'EMP-005', '2018-05-18', 5, 14),
  (6, N'EMP-006', '2021-04-03', 6, 6),
  (7, N'EMP-007', '2023-02-18', 7, 15),
  (8, N'EMP-008', '2019-02-07', 8, 8),
  (9, N'EMP-009', '2025-09-24', 9, 12),
  (10, N'EMP-010', '2023-10-12', 10, 5),
  (11, N'EMP-011', '2023-01-30', 11, 15),
  (12, N'EMP-012', '2020-01-20', 12, 7),
  (13, N'EMP-013', '2026-03-01', 13, 8),
  (14, N'EMP-014', '2018-09-21', 14, 11),
  (15, N'EMP-015', '2020-12-27', 15, 15),
  (16, N'EMP-016', '2023-08-04', 16, 6),
  (17, N'EMP-017', '2019-01-31', 17, 4),
  (18, N'EMP-018', '2026-05-20', 18, 14),
  (19, N'EMP-019', '2022-08-12', 19, 3),
  (20, N'EMP-020', '2023-01-15', 20, 15),
  (21, N'EMP-021', '2018-02-27', 21, 2),
  (22, N'EMP-022', '2018-01-01', 22, 8),
  (23, N'EMP-023', '2024-07-06', 23, 9),
  (24, N'EMP-024', '2018-12-07', 24, 10),
  (25, N'EMP-025', '2020-03-25', 25, 4),
  (26, N'EMP-026', '2019-05-10', 26, 10),
  (27, N'EMP-027', '2018-07-02', 27, 13),
  (28, N'EMP-028', '2024-02-17', 28, 5),
  (29, N'EMP-029', '2025-07-01', 29, 13),
  (30, N'EMP-030', '2025-02-15', 30, 6);
SET IDENTITY_INSERT dbo.empleado OFF;
GO

-- >>> DML/004_rol.sql
-- rol
SET IDENTITY_INSERT dbo.rol ON;
INSERT INTO dbo.rol (id, nombre, descripcion) VALUES
  (1, N'Administrador', N'Acceso total al sistema y a su configuración.'),
  (2, N'Gerente', N'Acceso a reportes y aprobaciones de su sucursal.'),
  (3, N'Bibliotecario', N'Gestiona préstamos, devoluciones y multas.'),
  (4, N'Cajero', N'Registra facturas y cobros.'),
  (5, N'Vendedor', N'Consulta catálogo y registra ventas.'),
  (6, N'Inventario', N'Administra existencias y movimientos.'),
  (7, N'Compras', N'Registra compras y proveedores.'),
  (8, N'Contabilidad', N'Consulta facturación, pagos e impuestos.'),
  (9, N'Auditor', N'Acceso de solo lectura a la bitácora de auditoría.'),
  (10, N'Soporte técnico', N'Acceso técnico para mantenimiento del sistema.'),
  (11, N'Atención al cliente', N'Gestiona clientes, reservas y reseñas.'),
  (12, N'Consulta', N'Acceso de solo lectura al catálogo.'),
  (13, N'Supervisor', N'Supervisa la operación diaria del personal.'),
  (14, N'Invitado', N'Acceso limitado y temporal.'),
  (15, N'Operador de préstamos', N'Registra préstamos y devoluciones únicamente.');
SET IDENTITY_INSERT dbo.rol OFF;

SET IDENTITY_INSERT dbo.rol ON;
INSERT INTO dbo.rol (id, nombre, descripcion) VALUES
  (16, N'Cliente', N'Acceso a la app: catálogo, préstamos, reservas, compras y biblioteca digital.');
SET IDENTITY_INSERT dbo.rol OFF;
GO

-- >>> DML/005_usuario.sql
-- usuario
SET IDENTITY_INSERT dbo.usuario ON;
INSERT INTO dbo.usuario (id, nombre_usuario, contrasena_hash, persona_id, rol_id, fecha_creacion, estado) VALUES
  (1, N'jmartinez', N'TEST$9543c6c3aa220078503dc86b01504585279e6933', 1, 10, '2026-08-07 09:00:00', 1),
  (2, N'mlopez', N'TEST$7df2fc58dc56dc87f32efa03ed1ba5c8c4ffc64e', 2, 12, '2023-07-30 09:00:00', 1),
  (3, N'chernandez', N'TEST$3911c9b08bb9c91222867c53f000e394b870e4e1', 3, 8, '2022-11-14 09:00:00', 1),
  (4, N'arodriguez', N'TEST$e0412118991f77c9f551abfd219763c59682e074', 4, 12, '2025-06-12 09:00:00', 1),
  (5, N'lflores', N'TEST$ab2669816af38f6c159d6a384a6a03b381356bc5', 5, 3, '2018-05-18 09:00:00', 1),
  (6, N'kreyes', N'TEST$ea3e7f73c84c1884c88f63d622a60b44ef5fd31c', 6, 10, '2021-04-03 09:00:00', 1),
  (7, N'mmejia', N'TEST$ced8c28463f1bbbc697b65cb81f8c04a4e564cbf', 7, 3, '2023-02-18 09:00:00', 1),
  (8, N'szelaya', N'TEST$039e257a6041f10e325abdecce9182088520bf0c', 8, 2, '2019-02-07 09:00:00', 1),
  (9, N'jcruz', N'TEST$d573e7bb0d26efa012cc86e3e344f1c363ac4f14', 9, 6, '2025-09-24 09:00:00', 1),
  (10, N'gpineda', N'TEST$f1f02f49c50029abef3e41445a789b32a5721c6a', 10, 1, '2023-10-12 09:00:00', 1),
  (11, N'mbanegas', N'TEST$aecb9e6853e8153679dcbc8182a8c712068c8f90', 11, 5, '2023-01-30 09:00:00', 1),
  (12, N'dcalix', N'TEST$7f60b9fa1f124a78e9f914845377899a733c6676', 12, 8, '2020-01-20 09:00:00', 1),
  (13, N'kordonez', N'TEST$27655f912bb53283ce1075039e5cf6e992559248', 13, 10, '2026-03-01 09:00:00', 1),
  (14, N'lmendoza', N'TEST$561f8bfe9f93693f6f00e7c434fd02f6850567c2', 14, 8, '2018-09-21 09:00:00', 1),
  (15, N'oaguilar', N'TEST$11cb4ea7b5fc684aadb210953bbb492b9924eb8b', 15, 9, '2020-12-27 09:00:00', 1),
  (16, N'mlagos', N'TEST$ebe48123a5b0e526320be3f808be3b07662f286b', 16, 3, '2023-08-04 09:00:00', 1),
  (17, N'emaradiaga', N'TEST$d6c769cbee532f038b75d02aa5f274190b94a014', 17, 1, '2019-01-31 09:00:00', 1),
  (18, N'peuceda', N'TEST$304374b3a40eecb5c134a79bde3b7dd373aa881e', 18, 8, '2026-05-20 09:00:00', 1),
  (19, N'wcerrato', N'TEST$210f4de3053d82cbe0b89bcbadbafed0b600860c', 19, 11, '2022-08-12 09:00:00', 1),
  (20, N'gamaya', N'TEST$845074a1e1f66c3ac9108f8937fe43eb87a9ec13', 20, 15, '2023-01-15 09:00:00', 1),
  (21, N'dsarmiento', N'TEST$d828f123a945e7bb290f5d0f2341bbbef4e2ea68', 21, 3, '2018-02-27 09:00:00', 1),
  (22, N'rvillanueva', N'TEST$6a01977b887367376ce4048f45d6ac4263d52b10', 22, 14, '2018-01-01 09:00:00', 1),
  (23, N'rfigueroa', N'TEST$5814b53f2fec42754e0e889662186f4b1422fbef', 23, 3, '2024-07-06 09:00:00', 1),
  (24, N'mvarela', N'TEST$c7be5613ffce69737f62df2676c3266043710baf', 24, 14, '2018-12-07 09:00:00', 1),
  (25, N'fcastellanos', N'TEST$5366ece22d4d666177bb365449a4c2226a6dc402', 25, 9, '2020-03-25 09:00:00', 1),
  (26, N'cmidence', N'TEST$cbee23b086f9fa211ebf3deb71d02f517b67cfa6', 26, 9, '2019-05-10 09:00:00', 1),
  (27, N'arivera', N'TEST$d90e013a18357aebd0ef5c364619e5dbcbf5514c', 27, 4, '2018-07-02 09:00:00', 1),
  (28, N'wpaz', N'TEST$e0ed4a6217d6af8ff423f8be014182233b38c237', 28, 8, '2024-02-17 09:00:00', 1),
  (29, N'halvarado', N'TEST$c887417c8b890fec6872d96b5497db67a54b3b83', 29, 14, '2025-07-01 09:00:00', 1),
  (30, N'fsierra', N'TEST$f6111cf22eb52387ab9f4430d8ae93fbd978673a', 30, 1, '2025-02-15 09:00:00', 1);
SET IDENTITY_INSERT dbo.usuario OFF;
GO

-- >>> DML/006_auditoria.sql
-- auditoria
SET IDENTITY_INSERT dbo.auditoria ON;
INSERT INTO dbo.auditoria (id, usuario_id, fecha_hora, accion, tabla_afectada, registro_id, detalle) VALUES
  (1, 18, '2026-10-25 16:13:07', N'DELETE', N'factura', N'12', N'DELETE sobre factura (id 12) realizado desde el sistema.'),
  (2, 25, '2026-10-22 11:36:18', N'LOGOUT', N'ejemplar', N'18', N'LOGOUT sobre ejemplar (id 18) realizado desde el sistema.'),
  (3, 18, '2026-03-13 09:50:16', N'LOGOUT', N'ejemplar', N'22', N'LOGOUT sobre ejemplar (id 22) realizado desde el sistema.'),
  (4, 4, '2026-02-04 13:46:51', N'INSERT', N'reserva', N'6', N'INSERT sobre reserva (id 6) realizado desde el sistema.'),
  (5, 11, '2026-05-26 17:53:04', N'UPDATE', N'prestamo', N'17', N'UPDATE sobre prestamo (id 17) realizado desde el sistema.'),
  (6, 9, '2026-05-16 09:00:26', N'DELETE', N'multa', N'6', N'DELETE sobre multa (id 6) realizado desde el sistema.'),
  (7, 2, '2026-02-23 11:01:19', N'DELETE', N'reserva', N'1', N'DELETE sobre reserva (id 1) realizado desde el sistema.'),
  (8, 18, '2026-10-27 13:20:49', N'INSERT', N'prestamo', N'22', N'INSERT sobre prestamo (id 22) realizado desde el sistema.'),
  (9, 13, '2026-06-15 17:13:38', N'LOGIN', N'libro', N'30', N'LOGIN sobre libro (id 30) realizado desde el sistema.'),
  (10, 29, '2026-03-07 18:23:55', N'LOGIN', N'reserva', N'22', N'LOGIN sobre reserva (id 22) realizado desde el sistema.'),
  (11, 10, '2026-07-06 08:47:45', N'LOGOUT', N'ejemplar', N'13', N'LOGOUT sobre ejemplar (id 13) realizado desde el sistema.'),
  (12, 23, '2026-06-23 12:46:49', N'LOGIN', N'libro', N'10', N'LOGIN sobre libro (id 10) realizado desde el sistema.'),
  (13, 14, '2026-06-17 17:57:01', N'INSERT', N'ejemplar', N'25', N'INSERT sobre ejemplar (id 25) realizado desde el sistema.'),
  (14, 18, '2026-02-02 09:10:39', N'LOGOUT', N'multa', N'7', N'LOGOUT sobre multa (id 7) realizado desde el sistema.'),
  (15, 5, '2026-09-29 13:38:41', N'INSERT', N'prestamo', N'2', N'INSERT sobre prestamo (id 2) realizado desde el sistema.'),
  (16, 19, '2026-03-10 13:26:24', N'DELETE', N'libro', N'14', N'DELETE sobre libro (id 14) realizado desde el sistema.'),
  (17, 14, '2026-04-27 10:11:34', N'LOGIN', N'cliente', N'25', N'LOGIN sobre cliente (id 25) realizado desde el sistema.'),
  (18, 9, '2026-03-21 11:01:01', N'INSERT', N'reserva', N'29', N'INSERT sobre reserva (id 29) realizado desde el sistema.'),
  (19, 9, '2026-06-15 10:40:37', N'DELETE', N'empleado', N'14', N'DELETE sobre empleado (id 14) realizado desde el sistema.'),
  (20, 2, '2026-09-25 12:21:40', N'INSERT', N'factura', N'18', N'INSERT sobre factura (id 18) realizado desde el sistema.'),
  (21, 22, '2026-01-10 18:15:30', N'LOGOUT', N'multa', N'2', N'LOGOUT sobre multa (id 2) realizado desde el sistema.'),
  (22, 17, '2026-03-23 14:45:23', N'INSERT', N'cliente', N'22', N'INSERT sobre cliente (id 22) realizado desde el sistema.'),
  (23, 28, '2026-04-17 13:22:29', N'UPDATE', N'ejemplar', N'11', N'UPDATE sobre ejemplar (id 11) realizado desde el sistema.'),
  (24, 26, '2026-10-29 12:12:10', N'LOGIN', N'empleado', N'29', N'LOGIN sobre empleado (id 29) realizado desde el sistema.'),
  (25, 29, '2026-01-07 13:52:53', N'LOGIN', N'factura', N'16', N'LOGIN sobre factura (id 16) realizado desde el sistema.'),
  (26, 2, '2026-04-03 09:19:23', N'LOGOUT', N'reserva', N'26', N'LOGOUT sobre reserva (id 26) realizado desde el sistema.'),
  (27, 23, '2026-02-25 08:34:13', N'LOGOUT', N'ejemplar', N'5', N'LOGOUT sobre ejemplar (id 5) realizado desde el sistema.'),
  (28, 2, '2026-07-25 14:34:33', N'LOGOUT', N'ejemplar', N'19', N'LOGOUT sobre ejemplar (id 19) realizado desde el sistema.'),
  (29, 5, '2026-07-23 13:35:16', N'UPDATE', N'prestamo', N'3', N'UPDATE sobre prestamo (id 3) realizado desde el sistema.'),
  (30, 19, '2026-04-12 10:57:18', N'DELETE', N'libro', N'24', N'DELETE sobre libro (id 24) realizado desde el sistema.');
SET IDENTITY_INSERT dbo.auditoria OFF;
GO

-- >>> DML/007_autor.sql
-- autor
SET IDENTITY_INSERT dbo.autor ON;
INSERT INTO dbo.autor (id, fecha_registro, persona_id) VALUES
  (1, '2024-10-29', 1),
  (2, '2025-07-08', 2),
  (3, '2024-10-19', 3),
  (4, '2024-12-31', 4),
  (5, '2024-05-17', 5),
  (6, '2025-02-01', 6),
  (7, '2024-07-12', 7),
  (8, '2026-02-03', 8),
  (9, '2025-10-06', 9),
  (10, '2024-01-10', 10),
  (11, '2026-05-17', 11),
  (12, '2025-09-12', 12),
  (13, '2025-10-25', 13),
  (14, '2025-05-06', 14),
  (15, '2025-03-08', 15),
  (16, '2024-12-30', 16),
  (17, '2026-04-11', 17),
  (18, '2026-03-01', 18),
  (19, '2026-03-06', 19),
  (20, '2026-06-17', 20),
  (21, '2025-07-04', 21),
  (22, '2024-06-23', 22),
  (23, '2026-01-09', 23),
  (24, '2025-06-12', 24),
  (25, '2024-01-31', 25),
  (26, '2024-07-02', 26),
  (27, '2024-11-18', 27),
  (28, '2025-07-06', 28),
  (29, '2024-05-28', 29),
  (30, '2024-06-16', 30);
SET IDENTITY_INSERT dbo.autor OFF;
GO

-- >>> DML/008_categoria.sql
-- categoria
SET IDENTITY_INSERT dbo.categoria ON;
INSERT INTO dbo.categoria (id, nombre, descripcion) VALUES
  (1, N'Ficción', N'Novelas y cuentos de narrativa literaria.'),
  (2, N'Ciencia', N'Divulgación y textos de ciencias naturales.'),
  (3, N'Tecnología', N'Informática, programación y tecnología.'),
  (4, N'Historia', N'Historia nacional, regional y universal.'),
  (5, N'Biografía', N'Biografías, memorias y testimonios.'),
  (6, N'Infantil', N'Libros para lectores de primera infancia.'),
  (7, N'Juvenil', N'Literatura para adolescentes y jóvenes.'),
  (8, N'Poesía', N'Poemarios y antologías poéticas.'),
  (9, N'Arte', N'Artes visuales, música y fotografía.'),
  (10, N'Cocina', N'Recetarios y gastronomía.'),
  (11, N'Salud', N'Salud, nutrición y bienestar.'),
  (12, N'Educación', N'Pedagogía y material de apoyo escolar.'),
  (13, N'Negocios', N'Finanzas, emprendimiento y administración.'),
  (14, N'Autoayuda', N'Desarrollo personal y hábitos.'),
  (15, N'Filosofía', N'Pensamiento, ética y filosofía.');
SET IDENTITY_INSERT dbo.categoria OFF;
GO

-- >>> DML/009_tipocliente.sql
-- tipocliente
SET IDENTITY_INSERT dbo.tipocliente ON;
INSERT INTO dbo.tipocliente (id, nombre, descripcion, limite_prestamos, limite_renovaciones) VALUES
  (1, N'Estudiante', N'Lector inscrito en un centro educativo.', 3, 1),
  (2, N'Docente', N'Educador de cualquier nivel.', 5, 2),
  (3, N'Investigador', N'Persona que consulta fuentes con fines de estudio.', 5, 2),
  (4, N'Adulto mayor', N'Cliente de 60 años o más.', 3, 1),
  (5, N'Niño o niña', N'Lector menor de 12 años.', 2, 0),
  (6, N'Joven', N'Lector de entre 12 y 25 años.', 3, 1),
  (7, N'Empleado público', N'Trabajador de una institución del Estado.', 3, 1),
  (8, N'Empresa', N'Cliente corporativo.', 10, 2),
  (9, N'Institución educativa', N'Escuela, colegio o universidad.', 10, 2),
  (10, N'Biblioteca aliada', N'Biblioteca con convenio de intercambio.', 8, 2),
  (11, N'Cliente frecuente', N'Cliente con compras o préstamos recurrentes.', 5, 2),
  (12, N'Cliente ocasional', N'Cliente con visitas esporádicas.', 2, 0),
  (13, N'Socio premium', N'Cliente con membresía de beneficios.', 7, 3),
  (14, N'Visitante', N'Persona que consulta en sala.', 0, 0),
  (15, N'Jubilado', N'Cliente jubilado o pensionado.', 3, 1);
SET IDENTITY_INSERT dbo.tipocliente OFF;
GO

-- >>> DML/010_cliente.sql
-- cliente
SET IDENTITY_INSERT dbo.cliente ON;
INSERT INTO dbo.cliente (id, fecha_registro, persona_id, tipo_cliente_id) VALUES
  (1, '2024-01-30', 1, 15),
  (2, '2024-04-29', 2, 9),
  (3, '2025-11-14', 3, 15),
  (4, '2025-12-22', 4, 11),
  (5, '2026-02-24', 5, 1),
  (6, '2026-05-12', 6, 6),
  (7, '2024-03-06', 7, 6),
  (8, '2024-11-05', 8, 4),
  (9, '2025-06-28', 9, 3),
  (10, '2025-09-05', 10, 10),
  (11, '2024-09-11', 11, 3),
  (12, '2024-04-18', 12, 6),
  (13, '2025-05-11', 13, 2),
  (14, '2026-06-13', 14, 14),
  (15, '2026-01-14', 15, 2),
  (16, '2025-01-25', 16, 5),
  (17, '2025-09-23', 17, 5),
  (18, '2025-10-25', 18, 2),
  (19, '2024-12-22', 19, 8),
  (20, '2025-05-25', 20, 2),
  (21, '2025-07-22', 21, 9),
  (22, '2024-09-09', 22, 14),
  (23, '2025-01-02', 23, 11),
  (24, '2026-04-14', 24, 8),
  (25, '2025-08-22', 25, 6),
  (26, '2024-03-25', 26, 2),
  (27, '2026-03-08', 27, 2),
  (28, '2026-04-07', 28, 8),
  (29, '2026-03-07', 29, 5),
  (30, '2024-09-28', 30, 13);
SET IDENTITY_INSERT dbo.cliente OFF;
GO

-- >>> DML/011_proveedor.sql
-- proveedor
SET IDENTITY_INSERT dbo.proveedor ON;
INSERT INTO dbo.proveedor (id, nombre, telefono, correo, direccion) VALUES
  (1, N'Distribuidora Libros del Sur', N'+504 2565-7166', N'ventas01@distribuidoralibro.example.com', N'Colonia Los Pinos, bloque 1, Comayagua'),
  (2, N'Importadora Letras Vivas', N'+504 2963-9414', N'ventas02@importadoraletrasv.example.com', N'Colonia Los Pinos, bloque 2, El Progreso'),
  (3, N'Papelería y Libros Central', N'+504 2853-2250', N'ventas03@papeleriaylibrosce.example.com', N'Colonia Los Pinos, bloque 3, Santa Rosa de Copán'),
  (4, N'Mayorista Páginas S.A.', N'+504 2940-6577', N'ventas04@mayoristapaginass..example.com', N'Colonia Los Pinos, bloque 4, Choloma'),
  (5, N'Comercial Lectura Plus', N'+504 2291-9815', N'ventas05@comerciallecturapl.example.com', N'Colonia Los Pinos, bloque 5, Siguatepeque'),
  (6, N'Distribuciones El Saber', N'+504 2499-5712', N'ventas06@distribucioneselsa.example.com', N'Colonia Los Pinos, bloque 6, Comayagua'),
  (7, N'Grupo Editorial Norte', N'+504 2668-3308', N'ventas07@grupoeditorialnort.example.com', N'Colonia Los Pinos, bloque 7, El Progreso'),
  (8, N'Libros y Más Honduras', N'+504 2860-6062', N'ventas08@librosymashonduras.example.com', N'Colonia Los Pinos, bloque 8, Santa Rosa de Copán'),
  (9, N'Surtidora Académica', N'+504 2225-7043', N'ventas09@surtidoraacademica.example.com', N'Colonia Los Pinos, bloque 9, Choloma'),
  (10, N'Importaciones Bibliomundo', N'+504 2572-8554', N'ventas10@importacionesbibli.example.com', N'Colonia Los Pinos, bloque 10, Siguatepeque'),
  (11, N'Distribuidora Cuentos y Letras', N'+504 2632-2485', N'ventas11@distribuidoracuent.example.com', N'Colonia Los Pinos, bloque 11, Comayagua'),
  (12, N'Comercializadora Tinta y Papel', N'+504 2608-9166', N'ventas12@comercializadorati.example.com', N'Colonia Los Pinos, bloque 12, El Progreso'),
  (13, N'Libros Express Centroamérica', N'+504 2319-7970', N'ventas13@librosexpresscentr.example.com', N'Colonia Los Pinos, bloque 13, Santa Rosa de Copán'),
  (14, N'Proveedora Universal de Textos', N'+504 2718-9045', N'ventas14@proveedorauniversa.example.com', N'Colonia Los Pinos, bloque 14, Choloma'),
  (15, N'Distribuidora Ágora', N'+504 2607-9595', N'ventas15@distribuidoraagora.example.com', N'Colonia Los Pinos, bloque 15, Siguatepeque');
SET IDENTITY_INSERT dbo.proveedor OFF;
GO

-- >>> DML/012_compraproveedor.sql
-- compraproveedor
SET IDENTITY_INSERT dbo.compraproveedor ON;
INSERT INTO dbo.compraproveedor (id, fecha_compra, numero_factura, proveedor_id, empleado_id) VALUES
  (1, '2025-09-21', N'F-2026-0001', 1, 1),
  (2, '2025-12-07', N'F-2026-0002', 2, 23),
  (3, '2025-08-16', N'F-2026-0003', 3, 22),
  (4, '2025-09-26', N'F-2026-0004', 4, 11),
  (5, '2025-04-18', N'F-2026-0005', 5, 22),
  (6, '2026-03-28', N'F-2026-0006', 6, 30),
  (7, '2025-11-09', N'F-2026-0007', 7, 30),
  (8, '2026-02-11', N'F-2026-0008', 8, 28),
  (9, '2026-01-19', N'F-2026-0009', 9, 27),
  (10, '2026-02-05', N'F-2026-0010', 10, 25),
  (11, '2025-12-05', N'F-2026-0011', 11, 17),
  (12, '2025-06-16', N'F-2026-0012', 12, 14),
  (13, '2025-08-28', N'F-2026-0013', 13, 21),
  (14, '2025-08-17', N'F-2026-0014', 14, 2),
  (15, '2025-09-21', N'F-2026-0015', 15, 24),
  (16, '2025-05-28', N'F-2026-0016', 1, 1),
  (17, '2025-07-15', N'F-2026-0017', 2, 18),
  (18, '2026-02-23', N'F-2026-0018', 3, 9),
  (19, '2025-05-06', N'F-2026-0019', 4, 11),
  (20, '2025-12-22', N'F-2026-0020', 5, 21),
  (21, '2026-01-08', N'F-2026-0021', 6, 14),
  (22, '2025-10-30', N'F-2026-0022', 7, 28),
  (23, '2025-11-03', N'F-2026-0023', 8, 11),
  (24, '2025-03-07', N'F-2026-0024', 9, 2),
  (25, '2026-03-23', N'F-2026-0025', 10, 8),
  (26, '2026-01-20', N'F-2026-0026', 11, 4),
  (27, '2026-02-02', N'F-2026-0027', 12, 28),
  (28, '2025-07-16', N'F-2026-0028', 13, 11),
  (29, '2025-03-10', N'F-2026-0029', 14, 25),
  (30, '2025-06-16', N'F-2026-0030', 15, 26);
SET IDENTITY_INSERT dbo.compraproveedor OFF;
GO

-- >>> DML/013_credencial.sql
-- credencial
SET IDENTITY_INSERT dbo.credencial ON;
INSERT INTO dbo.credencial (id, fecha_registro, fecha_vencimiento, estado, cliente_id, empleado_id) VALUES
  (1, '2024-01-30', '2025-01-29', N'VENCIDA', 1, 22),
  (2, '2024-04-29', '2025-04-29', N'VENCIDA', 2, 8),
  (3, '2025-11-14', '2026-11-14', N'VENCIDA', 3, 6),
  (4, '2025-12-22', '2026-12-22', N'ACTIVA', 4, 11),
  (5, '2026-02-24', '2027-02-24', N'ACTIVA', 5, 14),
  (6, '2026-05-12', '2027-05-12', N'ACTIVA', 6, 17),
  (7, '2024-03-06', '2025-03-06', N'VENCIDA', 7, 18),
  (8, '2024-11-05', '2025-11-05', N'VENCIDA', 8, 11),
  (9, '2025-06-28', '2026-06-28', N'VENCIDA', 9, 11),
  (10, '2025-09-05', '2026-09-05', N'SUSPENDIDA', 10, 30),
  (11, '2024-09-11', '2025-09-11', N'VENCIDA', 11, 29),
  (12, '2024-04-18', '2025-04-18', N'VENCIDA', 12, 24),
  (13, '2025-05-11', '2026-05-11', N'VENCIDA', 13, 22),
  (14, '2026-06-13', '2027-06-13', N'ACTIVA', 14, 28),
  (15, '2026-01-14', '2027-01-14', N'ACTIVA', 15, 16),
  (16, '2025-01-25', '2026-01-25', N'VENCIDA', 16, 13),
  (17, '2025-09-23', '2026-09-23', N'VENCIDA', 17, 11),
  (18, '2025-10-25', '2026-10-25', N'VENCIDA', 18, 6),
  (19, '2024-12-22', '2025-12-22', N'VENCIDA', 19, 7),
  (20, '2025-05-25', '2026-05-25', N'SUSPENDIDA', 20, 26),
  (21, '2025-07-22', '2026-07-22', N'VENCIDA', 21, 15),
  (22, '2024-09-09', '2025-09-09', N'VENCIDA', 22, 8),
  (23, '2025-01-02', '2026-01-02', N'VENCIDA', 23, 28),
  (24, '2026-04-14', '2027-04-14', N'ACTIVA', 24, 23),
  (25, '2025-08-22', '2026-08-22', N'VENCIDA', 25, 30),
  (26, '2024-03-25', '2025-03-25', N'VENCIDA', 26, 12),
  (27, '2026-03-08', '2027-03-08', N'ACTIVA', 27, 25),
  (28, '2026-04-07', '2027-04-07', N'ACTIVA', 28, 26),
  (29, '2026-03-07', '2027-03-07', N'ACTIVA', 29, 12),
  (30, '2024-09-28', '2025-09-28', N'SUSPENDIDA', 30, 14);
SET IDENTITY_INSERT dbo.credencial OFF;
GO

-- >>> DML/014_sucursal.sql
-- sucursal
SET IDENTITY_INSERT dbo.sucursal ON;
INSERT INTO dbo.sucursal (id, nombre, direccion, telefono) VALUES
  (1, N'Sucursal Siguatepeque', N'Barrio El Centro, frente al parque central, Siguatepeque', N'+504 2321-6234'),
  (2, N'Sucursal Tegucigalpa', N'Barrio El Centro, frente al parque central, Tegucigalpa', N'+504 2714-9385'),
  (3, N'Sucursal San Pedro Sula', N'Barrio El Centro, frente al parque central, San Pedro Sula', N'+504 2862-2681'),
  (4, N'Sucursal Comayagua', N'Barrio El Centro, frente al parque central, Comayagua', N'+504 2428-7891'),
  (5, N'Sucursal La Ceiba', N'Barrio El Centro, frente al parque central, La Ceiba', N'+504 2786-9975'),
  (6, N'Sucursal Choluteca', N'Barrio El Centro, frente al parque central, Choluteca', N'+504 2948-9042'),
  (7, N'Sucursal El Progreso', N'Barrio El Centro, frente al parque central, El Progreso', N'+504 2969-8226'),
  (8, N'Sucursal Danlí', N'Barrio El Centro, frente al parque central, Danlí', N'+504 2445-1041'),
  (9, N'Sucursal Juticalpa', N'Barrio El Centro, frente al parque central, Juticalpa', N'+504 2828-2322'),
  (10, N'Sucursal Santa Rosa de Copán', N'Barrio El Centro, frente al parque central, Santa Rosa de Copán', N'+504 2313-5706'),
  (11, N'Sucursal Tela', N'Barrio El Centro, frente al parque central, Tela', N'+504 2300-8367'),
  (12, N'Sucursal Puerto Cortés', N'Barrio El Centro, frente al parque central, Puerto Cortés', N'+504 2211-9032'),
  (13, N'Sucursal Choloma', N'Barrio El Centro, frente al parque central, Choloma', N'+504 2895-6148'),
  (14, N'Sucursal La Esperanza', N'Barrio El Centro, frente al parque central, La Esperanza', N'+504 2415-7508'),
  (15, N'Sucursal Catacamas', N'Barrio El Centro, frente al parque central, Catacamas', N'+504 2457-6696');
SET IDENTITY_INSERT dbo.sucursal OFF;

-- Sucursal de cada empleado (30 empleados en 15 sucursales, dos por sucursal)
UPDATE dbo.empleado SET sucursal_id = ((id - 1) % 15) + 1;
GO

-- >>> DML/015_estante.sql
-- estante
SET IDENTITY_INSERT dbo.estante ON;
INSERT INTO dbo.estante (id, codigo, sucursal_id) VALUES
  (1, N'EST-01', 1),
  (2, N'EST-02', 2),
  (3, N'EST-03', 3),
  (4, N'EST-04', 4),
  (5, N'EST-05', 5),
  (6, N'EST-06', 6),
  (7, N'EST-07', 7),
  (8, N'EST-08', 8),
  (9, N'EST-09', 9),
  (10, N'EST-10', 10),
  (11, N'EST-11', 11),
  (12, N'EST-12', 12),
  (13, N'EST-13', 13),
  (14, N'EST-14', 14),
  (15, N'EST-15', 15),
  (16, N'EST-16', 1),
  (17, N'EST-17', 2),
  (18, N'EST-18', 3),
  (19, N'EST-19', 4),
  (20, N'EST-20', 5),
  (21, N'EST-21', 6),
  (22, N'EST-22', 7),
  (23, N'EST-23', 8),
  (24, N'EST-24', 9),
  (25, N'EST-25', 10),
  (26, N'EST-26', 11),
  (27, N'EST-27', 12),
  (28, N'EST-28', 13),
  (29, N'EST-29', 14),
  (30, N'EST-30', 15);
SET IDENTITY_INSERT dbo.estante OFF;
GO

-- >>> DML/016_cubiculo.sql
-- cubiculo
SET IDENTITY_INSERT dbo.cubiculo ON;
INSERT INTO dbo.cubiculo (id, codigo, estante_id) VALUES
  (1, N'C-01', 1),
  (2, N'C-02', 2),
  (3, N'C-03', 3),
  (4, N'C-04', 4),
  (5, N'C-05', 5),
  (6, N'C-06', 6),
  (7, N'C-07', 7),
  (8, N'C-08', 8),
  (9, N'C-09', 9),
  (10, N'C-10', 10),
  (11, N'C-11', 11),
  (12, N'C-12', 12),
  (13, N'C-13', 13),
  (14, N'C-14', 14),
  (15, N'C-15', 15),
  (16, N'C-16', 16),
  (17, N'C-17', 17),
  (18, N'C-18', 18),
  (19, N'C-19', 19),
  (20, N'C-20', 20),
  (21, N'C-21', 21),
  (22, N'C-22', 22),
  (23, N'C-23', 23),
  (24, N'C-24', 24),
  (25, N'C-25', 25),
  (26, N'C-26', 26),
  (27, N'C-27', 27),
  (28, N'C-28', 28),
  (29, N'C-29', 29),
  (30, N'C-30', 30);
SET IDENTITY_INSERT dbo.cubiculo OFF;
GO

-- >>> DML/017_descuento.sql
-- descuento
SET IDENTITY_INSERT dbo.descuento ON;
INSERT INTO dbo.descuento (id, nombre, descripcion, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, tipo_cliente_id, categoria_id) VALUES
  (1, N'Descuento estudiante', N'Para estudiantes con carné vigente.', N'PORCENTAJE', 10.00, '2025-01-10', NULL, 1, 1, NULL),
  (2, N'Cliente frecuente', N'Beneficio por compras recurrentes.', N'PORCENTAJE', 5.00, '2025-01-10', NULL, 1, NULL, NULL),
  (3, N'Promoción de temporada', N'Descuento por temporada alta.', N'PORCENTAJE', 15.00, '2025-06-01', NULL, 1, NULL, 1),
  (4, N'Adulto mayor', N'Para clientes de 60 años o más.', N'PORCENTAJE', 20.00, '2025-01-10', NULL, 1, 4, NULL),
  (5, N'Día del libro', N'Celebración del Día del Libro.', N'PORCENTAJE', 25.00, '2025-04-01', NULL, 1, NULL, NULL),
  (6, N'Liquidación de inventario', N'Salida de títulos con poca rotación.', N'PORCENTAJE', 30.00, '2025-08-01', NULL, 1, NULL, 4),
  (7, N'Cupón de bienvenida', N'Monto fijo para nuevos clientes.', N'MONTO_FIJO', 50.00, '2025-03-01', NULL, 1, NULL, NULL),
  (8, N'Bono lector', N'Monto fijo por lectura del mes.', N'MONTO_FIJO', 25.00, '2025-03-01', NULL, 1, NULL, NULL),
  (9, N'Descuento a empleados', N'Beneficio interno del personal.', N'PORCENTAJE', 15.00, '2025-01-10', NULL, 1, NULL, NULL),
  (10, N'Compra mayorista', N'Para compras de gran volumen.', N'PORCENTAJE', 12.00, '2025-02-01', NULL, 1, 8, NULL),
  (11, N'Aniversario de la librería', N'Promoción por aniversario.', N'PORCENTAJE', 18.00, '2025-05-05', '2025-05-31', 0, NULL, NULL),
  (12, N'Black Friday 2025', N'Promoción de fin de noviembre.', N'PORCENTAJE', 35.00, '2025-11-28', '2025-11-30', 0, NULL, NULL),
  (13, N'Fin de año', N'Descuento de temporada navideña.', N'PORCENTAJE', 20.00, '2025-12-01', NULL, 1, NULL, NULL),
  (14, N'Regreso a clases', N'Campaña escolar de inicio de año.', N'PORCENTAJE', 10.00, '2025-12-15', NULL, 1, NULL, 12),
  (15, N'Membresía premium', N'Beneficio exclusivo de socios.', N'PORCENTAJE', 8.00, '2025-01-10', NULL, 1, NULL, NULL);
SET IDENTITY_INSERT dbo.descuento OFF;
GO

-- >>> DML/018_editorial.sql
-- editorial
SET IDENTITY_INSERT dbo.editorial ON;
INSERT INTO dbo.editorial (id, nombre) VALUES
  (1, N'Editorial Horizonte'),
  (2, N'Ediciones del Valle'),
  (3, N'Editorial Cumbre'),
  (4, N'Ediciones Mesoamérica'),
  (5, N'Editorial Faro'),
  (6, N'Ediciones Río Blanco'),
  (7, N'Editorial Sendero'),
  (8, N'Ediciones Pico Bonito'),
  (9, N'Editorial Aurora Boreal'),
  (10, N'Ediciones La Ceiba'),
  (11, N'Editorial Cordillera'),
  (12, N'Ediciones Lago Azul'),
  (13, N'Editorial Mirador'),
  (14, N'Ediciones Ceibal'),
  (15, N'Editorial Tierra Firme');
SET IDENTITY_INSERT dbo.editorial OFF;
GO

-- >>> DML/019_formatolibro.sql
-- formatolibro
SET IDENTITY_INSERT dbo.formatolibro ON;
INSERT INTO dbo.formatolibro (id, nombre) VALUES
  (1, N'Tapa dura'),
  (2, N'Tapa blanda'),
  (3, N'Edición de bolsillo'),
  (4, N'eBook (EPUB)'),
  (5, N'Audiolibro'),
  (6, N'PDF digital'),
  (7, N'Rústica'),
  (8, N'Cartoné'),
  (9, N'Espiral'),
  (10, N'Braille'),
  (11, N'Edición de lujo'),
  (12, N'Álbum ilustrado'),
  (13, N'Cómic'),
  (14, N'Revista encuadernada'),
  (15, N'Libro de tela');
SET IDENTITY_INSERT dbo.formatolibro OFF;
GO

-- >>> DML/020_idioma.sql
-- idioma
SET IDENTITY_INSERT dbo.idioma ON;
INSERT INTO dbo.idioma (id, nombre) VALUES
  (1, N'Español'),
  (2, N'Inglés'),
  (3, N'Francés'),
  (4, N'Portugués'),
  (5, N'Italiano'),
  (6, N'Alemán'),
  (7, N'Catalán'),
  (8, N'Latín'),
  (9, N'Náhuatl'),
  (10, N'Garífuna'),
  (11, N'Chino mandarín'),
  (12, N'Japonés'),
  (13, N'Árabe'),
  (14, N'Ruso'),
  (15, N'Miskito');
SET IDENTITY_INSERT dbo.idioma OFF;
GO

-- >>> DML/021_edicion.sql
-- edicion
SET IDENTITY_INSERT dbo.edicion ON;
INSERT INTO dbo.edicion (id, numero_edicion, anio_publicacion, isbn, editorial_id, idioma_id, formato_libro_id) VALUES
  (1, N'4.ª edición', 2021, N'978-4-9518-3801-1', 3, 1, 4),
  (2, N'4.ª edición', 2011, N'978-9-2419-6898-0', 3, 1, 1),
  (3, N'3.ª edición', 2018, N'978-0-2883-7555-7', 6, 2, 8),
  (4, N'3.ª edición', 2020, N'978-5-4072-0754-2', 14, 4, 8),
  (5, N'2.ª edición', 2016, N'978-4-8643-9061-3', 12, 3, 5),
  (6, N'4.ª edición', 2024, N'978-1-8895-7555-1', 3, 1, 3),
  (7, N'3.ª edición', 2021, N'978-8-6193-0733-8', 7, 2, 3),
  (8, N'2.ª edición', 2013, N'978-7-2855-6898-2', 4, 1, 3),
  (9, N'2.ª edición', 2009, N'978-9-0044-2248-3', 12, 1, 3),
  (10, N'4.ª edición', 2010, N'978-2-0226-9780-2', 5, 1, 6),
  (11, N'1.ª edición', 2019, N'978-6-2528-0700-0', 2, 1, 5),
  (12, N'3.ª edición', 2005, N'978-2-8316-6323-4', 4, 3, 8),
  (13, N'2.ª edición', 2016, N'978-2-8667-5347-4', 15, 2, 8),
  (14, N'1.ª edición', 2011, N'978-3-1159-2123-1', 11, 1, 4),
  (15, N'4.ª edición', 2005, N'978-8-2445-6078-8', 8, 1, 6),
  (16, N'4.ª edición', 2009, N'978-1-2835-7699-4', 1, 3, 6),
  (17, N'3.ª edición', 2007, N'978-7-7588-8144-0', 1, 1, 1),
  (18, N'1.ª edición', 2021, N'978-7-9169-7978-1', 1, 1, 6),
  (19, N'2.ª edición', 2005, N'978-1-6128-4001-7', 13, 2, 2),
  (20, N'3.ª edición', 2009, N'978-4-7357-3638-0', 14, 4, 6),
  (21, N'4.ª edición', 2006, N'978-7-3927-3197-2', 10, 1, 8),
  (22, N'1.ª edición', 2020, N'978-3-6087-2438-7', 6, 1, 7),
  (23, N'1.ª edición', 2016, N'978-9-8281-9539-6', 2, 2, 3),
  (24, N'4.ª edición', 2017, N'978-1-1660-3304-0', 13, 4, 3),
  (25, N'3.ª edición', 2016, N'978-1-4203-8178-8', 11, 1, 6),
  (26, N'4.ª edición', 2021, N'978-0-3704-1214-6', 4, 1, 5),
  (27, N'1.ª edición', 2020, N'978-4-1828-8983-7', 8, 4, 1),
  (28, N'3.ª edición', 2012, N'978-8-6713-0066-7', 9, 1, 8),
  (29, N'2.ª edición', 2010, N'978-3-2838-5642-7', 8, 1, 1),
  (30, N'3.ª edición', 2007, N'978-2-9837-2527-9', 9, 1, 3);
SET IDENTITY_INSERT dbo.edicion OFF;
GO

-- >>> DML/022_libro.sql
-- libro
SET IDENTITY_INSERT dbo.libro ON;
INSERT INTO dbo.libro (id, titulo, descripcion, edicion_id, precio_venta, permite_digital, ruta_portada) VALUES
  (1, N'La sombra del río', N'Novela sobre una familia ribereña y sus secretos.', 1, 570.00, 1, N'/portadas/libro_001.jpg'),
  (2, N'Fundamentos de física moderna', N'Introducción a la mecánica cuántica y la relatividad.', 2, 425.00, 1, N'/portadas/libro_002.jpg'),
  (3, N'Programación en C# desde cero', N'Curso práctico para aprender a programar.', 3, 310.00, 1, N'/portadas/libro_003.jpg'),
  (4, N'Historia de Honduras: de la colonia a hoy', N'Recorrido por los hitos de la historia nacional.', 4, 270.00, 1, N'/portadas/libro_004.jpg'),
  (5, N'Memorias de un maestro rural', N'Testimonio de cuatro décadas de enseñanza en el campo.', 5, 465.00, 1, N'/portadas/libro_005.jpg'),
  (6, N'El pequeño explorador', N'Aventuras ilustradas para primeros lectores.', 6, 555.00, 1, N'/portadas/libro_006.jpg'),
  (7, N'Misión en la montaña', N'Novela juvenil de aventuras y amistad.', 7, 250.00, 1, N'/portadas/libro_007.jpg'),
  (8, N'Versos del amanecer', N'Poemario sobre la naturaleza y la esperanza.', 8, 460.00, 1, N'/portadas/libro_008.jpg'),
  (9, N'Historia del arte centroamericano', N'Panorama de las artes visuales de la región.', 9, 345.00, 0, N'/portadas/libro_009.jpg'),
  (10, N'Cocina tradicional hondureña', N'Recetas clásicas con ingredientes locales.', 10, 390.00, 0, N'/portadas/libro_010.jpg'),
  (11, N'Guía de nutrición familiar', N'Consejos para una alimentación equilibrada.', 11, 245.00, 1, N'/portadas/libro_011.jpg'),
  (12, N'Pedagogía para el siglo XXI', N'Métodos activos para el aula moderna.', 12, 380.00, 1, N'/portadas/libro_012.jpg'),
  (13, N'Finanzas para emprendedores', N'Manejo del dinero para nuevos negocios.', 13, 345.00, 1, N'/portadas/libro_013.jpg'),
  (14, N'El poder de los hábitos pequeños', N'Cómo lograr cambios duraderos paso a paso.', 14, 470.00, 1, N'/portadas/libro_014.jpg'),
  (15, N'Pensar con claridad', N'Introducción al razonamiento y la lógica.', 15, 345.00, 1, N'/portadas/libro_015.jpg'),
  (16, N'Las luces de la ciudad vieja', N'Narraciones urbanas de ficción contemporánea.', 16, 260.00, 1, N'/portadas/libro_016.jpg'),
  (17, N'Biología celular ilustrada', N'La célula explicada con esquemas a color.', 17, 540.00, 0, N'/portadas/libro_017.jpg'),
  (18, N'Bases de datos relacionales', N'Modelado, SQL y normalización.', 18, 595.00, 1, N'/portadas/libro_018.jpg'),
  (19, N'Rutas comerciales de Centroamérica', N'Estudio del comercio regional a través del tiempo.', 19, 345.00, 0, N'/portadas/libro_019.jpg'),
  (20, N'Una vida entre libros', N'Biografía de una bibliotecaria incansable.', 20, 325.00, 1, N'/portadas/libro_020.jpg'),
  (21, N'El dragón de papel', N'Cuento infantil sobre la imaginación.', 21, 390.00, 1, N'/portadas/libro_021.jpg'),
  (22, N'Diario de verano', N'Novela juvenil de vacaciones y descubrimientos.', 22, 260.00, 1, N'/portadas/libro_022.jpg'),
  (23, N'Poemas para una tarde de lluvia', N'Antología de poesía breve.', 23, 550.00, 1, N'/portadas/libro_023.jpg'),
  (24, N'Fotografía paso a paso', N'Técnicas básicas de composición y luz.', 24, 245.00, 0, N'/portadas/libro_024.jpg'),
  (25, N'Postres de la abuela', N'Recetario de dulces caseros.', 25, 345.00, 0, N'/portadas/libro_025.jpg'),
  (26, N'Primeros auxilios básicos', N'Manual rápido de atención de emergencias.', 26, 365.00, 0, N'/portadas/libro_026.jpg'),
  (27, N'Matemáticas divertidas', N'Ejercicios y juegos para aprender cálculo.', 27, 560.00, 1, N'/portadas/libro_027.jpg'),
  (28, N'Contabilidad básica para pequeños negocios', N'Registros esenciales para comercios.', 28, 480.00, 0, N'/portadas/libro_028.jpg'),
  (29, N'Equilibrio emocional', N'Herramientas para manejar el estrés.', 29, 600.00, 1, N'/portadas/libro_029.jpg'),
  (30, N'Introducción a la ética', N'Principales corrientes del pensamiento moral.', 30, 440.00, 1, N'/portadas/libro_030.jpg');
SET IDENTITY_INSERT dbo.libro OFF;
GO

-- >>> DML/023_detallecompra.sql
-- detallecompra
SET IDENTITY_INSERT dbo.detallecompra ON;
INSERT INTO dbo.detallecompra (id, compra_proveedor_id, libro_id, cantidad, costo_unitario) VALUES
  (1, 1, 1, 10, 422.00),
  (2, 2, 2, 34, 315.00),
  (3, 3, 3, 15, 228.00),
  (4, 4, 4, 41, 199.00),
  (5, 5, 5, 50, 346.00),
  (6, 6, 6, 36, 410.00),
  (7, 7, 7, 46, 185.00),
  (8, 8, 8, 31, 340.00),
  (9, 9, 9, 42, 257.00),
  (10, 10, 10, 32, 288.00),
  (11, 11, 11, 15, 180.00),
  (12, 12, 12, 47, 283.00),
  (13, 13, 13, 11, 256.00),
  (14, 14, 14, 26, 347.00),
  (15, 15, 15, 25, 254.00),
  (16, 16, 16, 17, 194.00),
  (17, 17, 17, 34, 399.00),
  (18, 18, 18, 25, 440.00),
  (19, 19, 19, 29, 257.00),
  (20, 20, 20, 48, 239.00),
  (21, 21, 21, 46, 289.00),
  (22, 22, 22, 46, 193.00),
  (23, 23, 23, 21, 407.00),
  (24, 24, 24, 29, 183.00),
  (25, 25, 25, 44, 257.00),
  (26, 26, 26, 10, 270.00),
  (27, 27, 27, 11, 414.00),
  (28, 28, 28, 31, 354.00),
  (29, 29, 29, 21, 444.00),
  (30, 30, 30, 39, 325.00);
SET IDENTITY_INSERT dbo.detallecompra OFF;
GO

-- >>> DML/024_estadoejemplar.sql
-- estadoejemplar
SET IDENTITY_INSERT dbo.estadoejemplar ON;
INSERT INTO dbo.estadoejemplar (id, nombre, descripcion) VALUES
  (1, N'Disponible', N'Listo para préstamo o venta.'),
  (2, N'Prestado', N'Actualmente en poder de un cliente.'),
  (3, N'Reservado', N'Apartado para un cliente.'),
  (4, N'En reparación', N'En proceso de encuadernación o reparación.'),
  (5, N'Dañado', N'Con daños que impiden su uso.'),
  (6, N'Perdido', N'No localizado tras inventario.'),
  (7, N'En catalogación', N'Pendiente de registro y clasificación.'),
  (8, N'En tránsito', N'En traslado entre sucursales.'),
  (9, N'Descartado', N'Dado de baja definitivamente.'),
  (10, N'En exhibición', N'Expuesto en sala o vitrina.'),
  (11, N'En restauración', N'En proceso de restauración.'),
  (12, N'En cuarentena', N'Aislado por revisión de calidad.'),
  (13, N'Donado', N'Entregado como donación.'),
  (14, N'Retirado de circulación', N'Fuera de uso por decisión administrativa.'),
  (15, N'Solo consulta en sala', N'No sale de la sucursal.');
SET IDENTITY_INSERT dbo.estadoejemplar OFF;
GO

-- >>> DML/025_ejemplar.sql
-- ejemplar
SET IDENTITY_INSERT dbo.ejemplar ON;
INSERT INTO dbo.ejemplar (id, codigo_barras, fecha_adquisicion, precio_adquisicion, libro_id, cubiculo_id, estado_ejemplar_id) VALUES
  (1, N'7500000000001', '2025-09-25', 422.00, 1, 1, 1),
  (2, N'7500000000002', '2025-12-13', 315.00, 2, 2, 1),
  (3, N'7500000000003', '2025-08-24', 228.00, 3, 3, 1),
  (4, N'7500000000004', '2025-10-06', 199.00, 4, 4, 1),
  (5, N'7500000000005', '2025-05-03', 346.00, 5, 5, 1),
  (6, N'7500000000006', '2026-04-01', 410.00, 6, 6, 10),
  (7, N'7500000000007', '2025-11-18', 185.00, 7, 7, 10),
  (8, N'7500000000008', '2026-02-18', 340.00, 8, 8, 1),
  (9, N'7500000000009', '2026-01-29', 257.00, 9, 9, 1),
  (10, N'7500000000010', '2026-02-20', 288.00, 10, 10, 4),
  (11, N'7500000000011', '2025-12-15', 180.00, 11, 11, 8),
  (12, N'7500000000012', '2025-06-30', 283.00, 12, 12, 3),
  (13, N'7500000000013', '2025-09-04', 256.00, 13, 13, 1),
  (14, N'7500000000014', '2025-08-24', 347.00, 14, 14, 1),
  (15, N'7500000000015', '2025-10-01', 254.00, 15, 15, 15),
  (16, N'7500000000016', '2025-06-11', 194.00, 16, 16, 1),
  (17, N'7500000000017', '2025-07-27', 399.00, 17, 17, 1),
  (18, N'7500000000018', '2026-03-04', 440.00, 18, 18, 1),
  (19, N'7500000000019', '2025-05-16', 257.00, 19, 19, 1),
  (20, N'7500000000020', '2025-12-29', 239.00, 20, 20, 12),
  (21, N'7500000000021', '2026-01-16', 289.00, 21, 21, 2),
  (22, N'7500000000022', '2025-11-04', 193.00, 22, 22, 1),
  (23, N'7500000000023', '2025-11-07', 407.00, 23, 23, 1),
  (24, N'7500000000024', '2025-03-19', 183.00, 24, 24, 1),
  (25, N'7500000000025', '2026-04-03', 257.00, 25, 25, 2),
  (26, N'7500000000026', '2026-01-23', 270.00, 26, 26, 1),
  (27, N'7500000000027', '2026-02-08', 414.00, 27, 27, 5),
  (28, N'7500000000028', '2025-07-22', 354.00, 28, 28, 1),
  (29, N'7500000000029', '2025-03-24', 444.00, 29, 29, 1),
  (30, N'7500000000030', '2025-06-23', 325.00, 30, 30, 1);
SET IDENTITY_INSERT dbo.ejemplar OFF;
GO

-- >>> DML/026_estadoprestamo.sql
-- estadoprestamo
SET IDENTITY_INSERT dbo.estadoprestamo ON;
INSERT INTO dbo.estadoprestamo (id, nombre, descripcion) VALUES
  (1, N'Activo', N'Préstamo vigente.'),
  (2, N'Devuelto', N'Todos los ejemplares fueron devueltos.'),
  (3, N'Vencido', N'Pasó la fecha límite sin devolución.'),
  (4, N'Renovado', N'Se amplió el plazo de entrega.'),
  (5, N'Reservado', N'Préstamo apartado, aún sin entrega.'),
  (6, N'Perdido', N'El ejemplar fue reportado como perdido.'),
  (7, N'Dañado', N'Se devolvió con daños.'),
  (8, N'En mora', N'Con multas pendientes de pago.'),
  (9, N'Cancelado', N'Cancelado antes de la entrega.'),
  (10, N'Pendiente de entrega', N'Aprobado, falta entregar al cliente.'),
  (11, N'Pendiente de devolución', N'Esperando la devolución del ejemplar.'),
  (12, N'Parcialmente devuelto', N'Devolvió solo parte de los ejemplares.'),
  (13, N'En revisión', N'Bajo revisión administrativa.'),
  (14, N'Extendido', N'Con plazo extendido por excepción.'),
  (15, N'Cerrado', N'Préstamo finalizado y sin saldo pendiente.');
SET IDENTITY_INSERT dbo.estadoprestamo OFF;
GO

-- >>> DML/027_prestamo.sql
-- prestamo
SET IDENTITY_INSERT dbo.prestamo ON;
INSERT INTO dbo.prestamo (id, fecha_prestamo, fecha_vencimiento, observacion, cliente_id, empleado_id, estado_prestamo_id, numero_renovaciones) VALUES
  (1, '2026-07-30', '2026-08-06', N'Préstamo por 7 días.', 26, 6, 2, 0),
  (2, '2026-07-26', '2026-08-02', N'Préstamo por 7 días.', 18, 30, 15, 0),
  (3, '2026-08-24', '2026-08-31', N'Préstamo por 7 días.', 10, 17, 2, 0),
  (4, '2026-03-10', '2026-03-24', N'Préstamo por 14 días.', 16, 21, 15, 1),
  (5, '2026-09-25', '2026-10-09', N'Préstamo por 14 días.', 14, 27, 2, 0),
  (6, '2026-09-21', '2026-10-05', N'Préstamo por 14 días.', 13, 25, 15, 0),
  (7, '2026-07-10', '2026-07-17', N'Préstamo por 7 días.', 28, 12, 2, 0),
  (8, '2026-07-25', '2026-08-08', N'Préstamo por 14 días.', 17, 14, 15, 0),
  (9, '2026-03-09', '2026-03-23', N'Préstamo por 14 días.', 17, 21, 2, 0),
  (10, '2026-02-07', '2026-02-21', N'Préstamo por 14 días.', 21, 15, 15, 1),
  (11, '2026-03-09', '2026-03-16', N'Préstamo por 7 días.', 5, 8, 2, 0),
  (12, '2026-02-20', '2026-02-27', N'Préstamo por 7 días.', 29, 14, 15, 0),
  (13, '2026-02-24', '2026-03-03', N'Préstamo por 7 días.', 14, 6, 2, 0),
  (14, '2026-07-03', '2026-07-10', N'Préstamo por 7 días.', 5, 28, 15, 0),
  (15, '2026-02-12', '2026-02-26', N'Préstamo por 14 días.', 25, 19, 2, 0),
  (16, '2026-05-14', '2026-05-21', N'Préstamo por 7 días.', 15, 17, 15, 0),
  (17, '2026-08-19', '2026-08-26', N'Préstamo por 7 días.', 17, 27, 2, 0),
  (18, '2026-04-16', '2026-05-07', N'Préstamo por 21 días.', 11, 23, 15, 1),
  (19, '2026-07-16', '2026-08-06', N'Préstamo por 21 días.', 28, 12, 2, 0),
  (20, '2026-07-06', '2026-07-20', N'Préstamo por 14 días.', 9, 26, 15, 0),
  (21, '2026-01-16', '2026-02-06', N'Préstamo por 21 días.', 18, 18, 2, 0),
  (22, '2026-05-16', '2026-05-23', N'Préstamo por 7 días.', 2, 7, 15, 0),
  (23, '2026-10-08', '2026-10-22', N'Préstamo por 14 días.', 20, 22, 2, 0),
  (24, '2026-08-07', '2026-08-14', N'Préstamo por 7 días.', 3, 23, 15, 0),
  (25, '2026-01-17', '2026-01-31', N'Préstamo por 14 días.', 12, 30, 2, 0),
  (26, '2026-01-31', '2026-02-14', N'Préstamo por 14 días.', 9, 5, 15, 0),
  (27, '2026-08-04', '2026-08-18', N'Préstamo por 14 días.', 21, 21, 2, 0),
  (28, '2026-05-23', '2026-06-13', N'Préstamo por 21 días.', 20, 17, 15, 1),
  (29, '2026-02-26', '2026-03-05', N'Préstamo por 7 días.', 3, 13, 2, 0),
  (30, '2026-02-21', '2026-03-07', N'Préstamo por 14 días.', 11, 7, 15, 0);
SET IDENTITY_INSERT dbo.prestamo OFF;
GO

-- >>> DML/028_detalleprestamo.sql
-- detalleprestamo
SET IDENTITY_INSERT dbo.detalleprestamo ON;
INSERT INTO dbo.detalleprestamo (id, prestamo_id, ejemplar_id) VALUES
  (1, 1, 1),
  (2, 2, 2),
  (3, 3, 3),
  (4, 4, 4),
  (5, 5, 5),
  (6, 6, 6),
  (7, 7, 7),
  (8, 8, 8),
  (9, 9, 9),
  (10, 10, 10),
  (11, 11, 11),
  (12, 12, 12),
  (13, 13, 13),
  (14, 14, 14),
  (15, 15, 15),
  (16, 16, 16),
  (17, 17, 17),
  (18, 18, 18),
  (19, 19, 19),
  (20, 20, 20),
  (21, 21, 21),
  (22, 22, 22),
  (23, 23, 23),
  (24, 24, 24),
  (25, 25, 25),
  (26, 26, 26),
  (27, 27, 27),
  (28, 28, 28),
  (29, 29, 29),
  (30, 30, 30);
SET IDENTITY_INSERT dbo.detalleprestamo OFF;
GO

-- >>> DML/029_devolucion.sql
-- devolucion
SET IDENTITY_INSERT dbo.devolucion ON;
INSERT INTO dbo.devolucion (id, fecha_devolucion, observacion, empleado_id) VALUES
  (1, '2026-08-11 10:14:00', N'Devolución registrada en mostrador.', 13),
  (2, '2026-08-06 17:24:00', N'Devolución registrada en mostrador.', 23),
  (3, '2026-08-31 09:47:00', N'Devolución registrada en mostrador.', 20),
  (4, '2026-03-31 09:39:00', N'Devolución registrada en mostrador.', 10),
  (5, '2026-10-13 12:44:00', N'Devolución registrada en mostrador.', 21),
  (6, '2026-10-11 17:14:00', N'Devolución registrada en mostrador.', 1),
  (7, '2026-07-24 09:06:00', N'Devolución registrada en mostrador.', 8),
  (8, '2026-08-08 12:23:00', N'Devolución registrada en mostrador.', 1),
  (9, '2026-03-29 10:26:00', N'Devolución registrada en mostrador.', 8),
  (10, '2026-02-20 15:06:00', N'Devolución registrada en mostrador.', 21),
  (11, '2026-03-22 16:29:00', N'Devolución registrada en mostrador.', 28),
  (12, '2026-03-08 10:28:00', N'Devolución registrada en mostrador.', 16),
  (13, '2026-03-11 10:16:00', N'Devolución registrada en mostrador.', 23),
  (14, '2026-07-05 13:16:00', N'Devolución registrada en mostrador.', 25),
  (15, '2026-02-23 13:20:00', N'Devolución registrada en mostrador.', 14),
  (16, '2026-05-24 13:26:00', N'Devolución registrada en mostrador.', 24),
  (17, '2026-09-01 13:16:00', N'Devolución registrada en mostrador.', 10),
  (18, '2026-05-12 10:42:00', N'Devolución registrada en mostrador.', 11),
  (19, '2026-08-04 15:48:00', N'Devolución registrada en mostrador.', 22),
  (20, '2026-07-26 16:00:00', N'Devolución registrada en mostrador.', 12),
  (21, '2026-02-10 09:07:00', N'Devolución registrada en mostrador.', 25),
  (22, '2026-05-24 10:14:00', N'Devolución registrada en mostrador.', 6),
  (23, '2026-10-20 17:33:00', N'Devolución registrada en mostrador.', 21),
  (24, '2026-08-12 10:50:00', N'Devolución registrada en mostrador.', 26),
  (25, '2026-02-08 17:43:00', N'Devolución registrada en mostrador.', 27),
  (26, '2026-02-18 17:10:00', N'Devolución registrada en mostrador.', 20),
  (27, '2026-08-27 11:50:00', N'Devolución registrada en mostrador.', 1),
  (28, '2026-06-22 11:13:00', N'Devolución registrada en mostrador.', 11),
  (29, '2026-03-14 14:25:00', N'Devolución registrada en mostrador.', 3),
  (30, '2026-03-09 13:05:00', N'Devolución registrada en mostrador.', 10);
SET IDENTITY_INSERT dbo.devolucion OFF;
GO

-- >>> DML/030_detalledevolucion.sql
-- detalledevolucion
SET IDENTITY_INSERT dbo.detalledevolucion ON;
INSERT INTO dbo.detalledevolucion (id, devolucion_id, detalle_prestamo_id, condicion_entrega, observacion) VALUES
  (1, 1, 1, N'Con desgaste normal', N'Se anotó: con desgaste normal.'),
  (2, 2, 2, N'Páginas dobladas', N'Se anotó: páginas dobladas.'),
  (3, 3, 3, N'Lomo despegado', N'Se anotó: lomo despegado.'),
  (4, 4, 4, N'Con anotaciones', N'Se anotó: con anotaciones.'),
  (5, 5, 5, N'Con manchas', N'Se anotó: con manchas.'),
  (6, 6, 6, N'Portada dañada', N'Se anotó: portada dañada.'),
  (7, 7, 7, N'Con desgaste normal', N'Se anotó: con desgaste normal.'),
  (8, 8, 8, N'Con manchas', N'Se anotó: con manchas.'),
  (9, 9, 9, N'Páginas dobladas', N'Se anotó: páginas dobladas.'),
  (10, 10, 10, N'Buen estado', NULL),
  (11, 11, 11, N'Buen estado', NULL),
  (12, 12, 12, N'Buen estado', NULL),
  (13, 13, 13, N'Con manchas', N'Se anotó: con manchas.'),
  (14, 14, 14, N'Lomo despegado', N'Se anotó: lomo despegado.'),
  (15, 15, 15, N'Lomo despegado', N'Se anotó: lomo despegado.'),
  (16, 16, 16, N'Lomo despegado', N'Se anotó: lomo despegado.'),
  (17, 17, 17, N'Buen estado', NULL),
  (18, 18, 18, N'Portada dañada', N'Se anotó: portada dañada.'),
  (19, 19, 19, N'Portada dañada', N'Se anotó: portada dañada.'),
  (20, 20, 20, N'Portada dañada', N'Se anotó: portada dañada.'),
  (21, 21, 21, N'Páginas dobladas', N'Se anotó: páginas dobladas.'),
  (22, 22, 22, N'Buen estado', NULL),
  (23, 23, 23, N'Con manchas', N'Se anotó: con manchas.'),
  (24, 24, 24, N'Buen estado', NULL),
  (25, 25, 25, N'Lomo despegado', N'Se anotó: lomo despegado.'),
  (26, 26, 26, N'Portada dañada', N'Se anotó: portada dañada.'),
  (27, 27, 27, N'Páginas dobladas', N'Se anotó: páginas dobladas.'),
  (28, 28, 28, N'Con desgaste normal', N'Se anotó: con desgaste normal.'),
  (29, 29, 29, N'Lomo despegado', N'Se anotó: lomo despegado.'),
  (30, 30, 30, N'Con manchas', N'Se anotó: con manchas.');
SET IDENTITY_INSERT dbo.detalledevolucion OFF;
GO

-- >>> DML/031_factura.sql
-- factura
SET IDENTITY_INSERT dbo.factura ON;
INSERT INTO dbo.factura (id, fecha, cliente_id, empleado_id, canal) VALUES
  (1, '2026-02-26 16:22:54', 30, 8, N'T'),
  (2, '2026-02-18 12:09:17', 15, 13, N'T'),
  (3, '2026-07-08 09:16:43', 27, 14, N'L'),
  (4, '2026-07-03 10:44:58', 27, 2, N'T'),
  (5, '2026-09-11 09:56:12', 21, 7, N'T'),
  (6, '2026-02-16 13:12:01', NULL, 21, N'T'),
  (7, '2026-10-25 14:43:21', 18, 24, N'L'),
  (8, '2026-08-03 18:36:45', 16, 30, N'L'),
  (9, '2026-09-08 08:40:41', 11, 28, N'T'),
  (10, '2026-10-27 13:51:25', 18, 28, N'L'),
  (11, '2026-02-11 14:29:59', 22, 2, N'T'),
  (12, '2026-09-30 10:55:42', NULL, 16, N'T'),
  (13, '2026-08-02 09:16:07', 8, 14, N'T'),
  (14, '2026-06-23 11:29:43', 1, 4, N'T'),
  (15, '2026-10-02 13:11:25', 29, 26, N'L'),
  (16, '2026-07-05 10:19:48', 14, 10, N'T'),
  (17, '2026-09-10 11:05:25', 13, 28, N'T'),
  (18, '2026-10-09 12:49:20', NULL, 23, N'T'),
  (19, '2026-07-20 16:05:54', 7, 24, N'L'),
  (20, '2026-09-24 10:14:46', 25, 8, N'T'),
  (21, '2026-09-27 15:02:17', 28, 24, N'L'),
  (22, '2026-02-24 12:53:56', 25, 15, N'T'),
  (23, '2026-03-07 14:56:33', 17, 14, N'T'),
  (24, '2026-03-19 09:44:43', NULL, 9, N'T'),
  (25, '2026-10-26 10:15:20', 26, 19, N'L'),
  (26, '2026-06-19 08:43:18', 30, 6, N'T'),
  (27, '2026-10-05 12:29:33', 25, 23, N'L'),
  (28, '2026-04-07 12:51:17', 13, 1, N'T'),
  (29, '2026-08-09 14:48:35', 23, 1, N'L'),
  (30, '2026-03-08 08:56:01', NULL, 23, N'T');
SET IDENTITY_INSERT dbo.factura OFF;
GO

-- >>> DML/032_impuesto.sql
-- impuesto
SET IDENTITY_INSERT dbo.impuesto ON;
INSERT INTO dbo.impuesto (id, nombre, porcentaje, fecha_inicio, fecha_fin, estado) VALUES
  (1, N'ISV 15%', 15.00, '2024-01-01', NULL, 1),
  (2, N'ISV 18%', 18.00, '2024-01-01', NULL, 1),
  (3, N'Exento', 0.00, '2024-01-01', NULL, 1),
  (4, N'Impuesto selectivo 5%', 5.00, '2024-01-01', NULL, 1),
  (5, N'Impuesto selectivo 10%', 10.00, '2024-01-01', NULL, 1),
  (6, N'Tasa municipal 1%', 1.00, '2024-01-01', NULL, 1),
  (7, N'Tasa municipal 2%', 2.00, '2024-01-01', NULL, 1),
  (8, N'Impuesto de turismo 4%', 4.00, '2024-01-01', NULL, 1),
  (9, N'Contribución especial 3%', 3.00, '2024-01-01', NULL, 1),
  (10, N'Impuesto cultural 2%', 2.00, '2024-01-01', NULL, 1),
  (11, N'Impuesto educativo 1%', 1.00, '2024-01-01', NULL, 1),
  (12, N'Impuesto ambiental 2.5%', 2.50, '2024-01-01', NULL, 1),
  (13, N'Recargo regional 0.5%', 0.50, '2024-01-01', NULL, 1),
  (14, N'Impuesto temporal 6%', 6.00, '2024-01-01', '2025-12-31', 0),
  (15, N'Impuesto de lujo 12%', 12.00, '2024-01-01', '2025-12-31', 0);
SET IDENTITY_INSERT dbo.impuesto OFF;
GO

-- >>> DML/033_detallefactura.sql
-- detallefactura
SET IDENTITY_INSERT dbo.detallefactura ON;
INSERT INTO dbo.detallefactura (id, factura_id, libro_id, cantidad, precio_unitario, descuento, descuento_id, impuesto_id, monto_impuesto) VALUES
  (1, 1, 17, 3, 538.65, 0.00, NULL, 1, 242.39),
  (2, 2, 21, 3, 390.15, 0.00, NULL, 1, 175.57),
  (3, 3, 16, 1, 261.90, 25.00, 8, 1, 35.54),
  (4, 4, 2, 1, 425.25, 0.00, NULL, 1, 63.79),
  (5, 5, 22, 3, 260.55, 0.00, NULL, 1, 117.25),
  (6, 6, 1, 2, 569.70, 56.97, 2, 1, 162.36),
  (7, 7, 27, 3, 558.90, 0.00, NULL, 2, 301.81),
  (8, 8, 25, 3, 346.95, 0.00, NULL, 1, 156.13),
  (9, 9, 30, 2, 438.75, 175.50, 4, 1, 105.30),
  (10, 10, 14, 1, 468.45, 0.00, NULL, 3, 0.00),
  (11, 11, 20, 3, 322.65, 0.00, NULL, 1, 145.19),
  (12, 12, 29, 2, 599.40, 59.94, 2, 1, 170.83),
  (13, 13, 28, 1, 477.90, 0.00, NULL, 1, 71.69),
  (14, 14, 11, 1, 243.00, 0.00, NULL, 2, 43.74),
  (15, 15, 10, 3, 388.80, 174.96, 3, 1, 148.72),
  (16, 16, 19, 2, 346.95, 0.00, NULL, 1, 104.09),
  (17, 17, 13, 2, 345.60, 0.00, NULL, 1, 103.68),
  (18, 18, 4, 1, 268.65, 26.87, 14, 1, 36.27),
  (19, 19, 9, 2, 346.95, 0.00, NULL, 1, 104.09),
  (20, 20, 26, 2, 364.50, 0.00, NULL, 3, 0.00),
  (21, 21, 7, 2, 249.75, 49.95, 14, 2, 80.92),
  (22, 22, 24, 2, 247.05, 0.00, NULL, 1, 74.12),
  (23, 23, 6, 3, 553.50, 0.00, NULL, 1, 249.08),
  (24, 24, 5, 1, 467.10, 46.71, 14, 1, 63.06),
  (25, 25, 12, 2, 382.05, 0.00, NULL, 1, 114.62),
  (26, 26, 18, 3, 594.00, 0.00, NULL, 1, 267.30),
  (27, 27, 15, 3, 342.90, 51.44, 2, 1, 146.59),
  (28, 28, 8, 1, 459.00, 0.00, NULL, 2, 82.62),
  (29, 29, 23, 3, 549.45, 0.00, NULL, 1, 247.25),
  (30, 30, 3, 1, 307.80, 61.56, 13, 3, 0.00);
SET IDENTITY_INSERT dbo.detallefactura OFF;
GO

-- >>> DML/034_formapago.sql
-- formapago
SET IDENTITY_INSERT dbo.formapago ON;
INSERT INTO dbo.formapago (id, nombre) VALUES
  (1, N'Efectivo'),
  (2, N'Tarjeta de crédito'),
  (3, N'Tarjeta de débito'),
  (4, N'Transferencia bancaria'),
  (5, N'Cheque'),
  (6, N'Depósito bancario'),
  (7, N'Billetera móvil'),
  (8, N'Pago en línea'),
  (9, N'Vale de regalo'),
  (10, N'Nota de crédito'),
  (11, N'Pago mixto'),
  (12, N'Pago a plazos'),
  (13, N'Código QR'),
  (14, N'Cupón de canje'),
  (15, N'Pago contra entrega');
SET IDENTITY_INSERT dbo.formapago OFF;
GO

-- >>> DML/035_facturaformapago.sql
-- facturaformapago
INSERT INTO dbo.facturaformapago (factura_id, forma_pago_id, monto, referencia) VALUES
  (1, 5, 1858.34, N'REF-596758'),
  (2, 2, 1346.02, N'REF-317923'),
  (3, 6, 272.44, N'REF-397741'),
  (4, 5, 489.04, N'REF-893101'),
  (5, 1, 898.90, NULL),
  (6, 5, 1244.79, N'REF-623147'),
  (7, 4, 1978.51, N'REF-144808'),
  (8, 8, 1196.98, N'REF-823476'),
  (9, 9, 807.30, N'REF-366346'),
  (10, 11, 468.45, N'REF-779136'),
  (11, 10, 1113.14, N'REF-141436'),
  (12, 12, 1309.69, N'REF-776802'),
  (13, 11, 549.59, N'REF-317688'),
  (14, 12, 286.74, N'REF-653146'),
  (15, 14, 1140.16, N'REF-308585'),
  (16, 14, 797.99, N'REF-557298'),
  (17, 14, 794.88, N'REF-325583'),
  (18, 15, 278.05, N'REF-946527'),
  (19, 3, 797.99, N'REF-183068'),
  (20, 10, 729.00, N'REF-525987'),
  (21, 2, 530.47, N'REF-761440'),
  (22, 12, 568.22, N'REF-948764'),
  (23, 6, 1909.58, N'REF-539272'),
  (24, 1, 483.45, NULL),
  (25, 4, 878.72, N'REF-378144'),
  (26, 15, 2049.30, N'REF-387090'),
  (27, 13, 1123.85, N'REF-676215'),
  (28, 7, 541.62, N'REF-197350'),
  (29, 9, 1895.60, N'REF-100472'),
  (30, 6, 246.24, N'REF-765551');
GO

-- >>> DML/036_historialcliente.sql
-- historialcliente
SET IDENTITY_INSERT dbo.historialcliente ON;
INSERT INTO dbo.historialcliente (id, cliente_id, empleado_id, fecha_cambio, tipo_cambio, descripcion) VALUES
  (1, 1, 1, '2026-01-15 15:03:49', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (2, 2, 19, '2026-03-01 15:49:03', N'Actualización de correo', N'Se actualizó la dirección de correo del cliente.'),
  (3, 3, 25, '2026-11-05 10:31:12', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (4, 4, 2, '2026-07-15 15:02:12', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (5, 5, 10, '2026-09-30 16:30:28', N'Actualización de correo', N'Se actualizó la dirección de correo del cliente.'),
  (6, 6, 23, '2026-02-23 14:45:25', N'Actualización de dirección', N'Se actualizó la dirección de residencia.'),
  (7, 7, 29, '2026-02-27 12:25:15', N'Actualización de correo', N'Se actualizó la dirección de correo del cliente.'),
  (8, 8, 3, '2026-02-15 08:11:01', N'Cambio de tipo de cliente', N'Se modificó la categoría asignada al cliente.'),
  (9, 9, 17, '2026-05-08 08:03:54', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (10, 10, 1, '2026-04-20 08:00:19', N'Cambio de tipo de cliente', N'Se modificó la categoría asignada al cliente.'),
  (11, 11, 13, '2026-04-15 15:05:56', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (12, 12, 16, '2026-02-24 13:58:22', N'Renovación de credencial', N'Se renovó la credencial por un año.'),
  (13, 13, 27, '2026-11-03 11:58:02', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (14, 14, 29, '2026-03-16 14:28:02', N'Actualización de correo', N'Se actualizó la dirección de correo del cliente.'),
  (15, 15, 23, '2026-02-21 10:49:38', N'Actualización de dirección', N'Se actualizó la dirección de residencia.'),
  (16, 16, 16, '2026-01-15 13:50:31', N'Renovación de credencial', N'Se renovó la credencial por un año.'),
  (17, 17, 24, '2026-04-03 17:45:39', N'Actualización de dirección', N'Se actualizó la dirección de residencia.'),
  (18, 18, 7, '2026-11-05 16:04:47', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (19, 19, 7, '2026-09-13 08:53:08', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (20, 20, 22, '2026-02-25 16:26:07', N'Renovación de credencial', N'Se renovó la credencial por un año.'),
  (21, 21, 18, '2026-03-07 10:52:37', N'Cambio de tipo de cliente', N'Se modificó la categoría asignada al cliente.'),
  (22, 22, 20, '2026-02-28 12:31:59', N'Actualización de dirección', N'Se actualizó la dirección de residencia.'),
  (23, 23, 22, '2026-07-30 15:52:21', N'Actualización de correo', N'Se actualizó la dirección de correo del cliente.'),
  (24, 24, 9, '2026-10-10 13:03:27', N'Cambio de tipo de cliente', N'Se modificó la categoría asignada al cliente.'),
  (25, 25, 8, '2026-06-22 09:25:31', N'Renovación de credencial', N'Se renovó la credencial por un año.'),
  (26, 26, 26, '2026-09-27 10:57:52', N'Renovación de credencial', N'Se renovó la credencial por un año.'),
  (27, 27, 19, '2026-08-30 11:16:35', N'Cambio de tipo de cliente', N'Se modificó la categoría asignada al cliente.'),
  (28, 28, 5, '2026-05-21 09:29:57', N'Actualización de correo', N'Se actualizó la dirección de correo del cliente.'),
  (29, 29, 13, '2026-05-20 11:52:47', N'Cambio de teléfono', N'Se registró un nuevo número de contacto.'),
  (30, 30, 13, '2026-03-23 16:51:10', N'Renovación de credencial', N'Se renovó la credencial por un año.');
SET IDENTITY_INSERT dbo.historialcliente OFF;
GO

-- >>> DML/037_historialprestamo.sql
-- historialprestamo
SET IDENTITY_INSERT dbo.historialprestamo ON;
INSERT INTO dbo.historialprestamo (id, prestamo_id, empleado_id, fecha_cambio, estado_anterior, estado_nuevo, observacion) VALUES
  (1, 1, 18, '2026-08-11 10:14:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (2, 2, 30, '2026-08-06 17:24:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (3, 3, 19, '2026-08-31 09:47:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (4, 4, 20, '2026-03-31 09:39:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (5, 5, 22, '2026-10-13 12:44:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (6, 6, 20, '2026-10-11 17:14:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (7, 7, 20, '2026-07-24 09:06:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (8, 8, 13, '2026-08-08 12:23:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (9, 9, 29, '2026-03-29 10:26:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (10, 10, 6, '2026-02-20 15:06:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (11, 11, 5, '2026-03-22 16:29:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (12, 12, 24, '2026-03-08 10:28:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (13, 13, 4, '2026-03-11 10:16:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (14, 14, 30, '2026-07-05 13:16:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (15, 15, 14, '2026-02-23 13:20:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (16, 16, 23, '2026-05-24 13:26:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (17, 17, 30, '2026-09-01 13:16:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (18, 18, 15, '2026-05-12 10:42:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (19, 19, 1, '2026-08-04 15:48:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (20, 20, 20, '2026-07-26 16:00:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (21, 21, 10, '2026-02-10 09:07:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (22, 22, 28, '2026-05-24 10:14:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (23, 23, 28, '2026-10-20 17:33:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (24, 24, 27, '2026-08-12 10:50:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (25, 25, 30, '2026-02-08 17:43:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (26, 26, 15, '2026-02-18 17:10:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (27, 27, 7, '2026-08-27 11:50:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (28, 28, 29, '2026-06-22 11:13:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.'),
  (29, 29, 19, '2026-03-14 14:25:00', N'Activo', N'Devuelto', N'Cambio de estado registrado automáticamente.'),
  (30, 30, 18, '2026-03-09 13:05:00', N'Devuelto', N'Cerrado', N'Cambio de estado registrado automáticamente.');
SET IDENTITY_INSERT dbo.historialprestamo OFF;
GO

-- >>> DML/038_incidenciaejemplar.sql
-- incidenciaejemplar
SET IDENTITY_INSERT dbo.incidenciaejemplar ON;
INSERT INTO dbo.incidenciaejemplar (id, ejemplar_id, empleado_id, tipo_incidencia, fecha_reporte, descripcion, estado, fecha_resolucion) VALUES
  (1, 29, 23, N'HUMEDAD', '2026-04-09 08:33:46', N'Se detectó humedad en el lomo.', N'ABIERTA', NULL),
  (2, 24, 10, N'PÉRDIDA', '2026-03-30 18:09:01', N'Ejemplar no localizado en el estante.', N'RESUELTA', '2026-04-02 18:09:01'),
  (3, 1, 26, N'ETIQUETA', '2026-10-04 11:29:44', N'Etiqueta de código ilegible.', N'EN PROCESO', NULL),
  (4, 21, 4, N'HUMEDAD', '2026-02-01 14:03:56', N'Se detectó humedad en el lomo.', N'RESUELTA', '2026-02-10 14:03:56'),
  (5, 4, 15, N'HUMEDAD', '2026-01-15 12:07:20', N'Se detectó humedad en el lomo.', N'RESUELTA', '2026-01-30 12:07:20'),
  (6, 21, 5, N'HUMEDAD', '2026-03-04 11:14:47', N'Se detectó humedad en el lomo.', N'ABIERTA', NULL),
  (7, 24, 14, N'DESGASTE', '2026-07-25 17:23:56', N'Desgaste excesivo en la portada.', N'EN PROCESO', NULL),
  (8, 13, 23, N'PÉRDIDA', '2026-10-06 10:58:29', N'Ejemplar no localizado en el estante.', N'RESUELTA', '2026-10-07 10:58:29'),
  (9, 4, 6, N'HUMEDAD', '2026-02-27 17:25:40', N'Se detectó humedad en el lomo.', N'EN PROCESO', NULL),
  (10, 15, 2, N'DAÑO', '2026-10-07 13:25:03', N'Ejemplar con páginas rasgadas.', N'EN PROCESO', NULL),
  (11, 25, 23, N'DAÑO', '2026-03-16 11:34:25', N'Ejemplar con páginas rasgadas.', N'EN PROCESO', NULL),
  (12, 5, 16, N'HUMEDAD', '2026-06-30 11:16:14', N'Se detectó humedad en el lomo.', N'RESUELTA', '2026-07-05 11:16:14'),
  (13, 28, 24, N'ETIQUETA', '2026-06-23 08:04:12', N'Etiqueta de código ilegible.', N'RESUELTA', '2026-06-29 08:04:12'),
  (14, 29, 24, N'DAÑO', '2026-02-06 14:12:56', N'Ejemplar con páginas rasgadas.', N'ABIERTA', NULL),
  (15, 6, 25, N'ETIQUETA', '2026-09-09 09:41:07', N'Etiqueta de código ilegible.', N'ABIERTA', NULL),
  (16, 14, 11, N'DESGASTE', '2026-05-10 18:23:04', N'Desgaste excesivo en la portada.', N'EN PROCESO', NULL),
  (17, 21, 14, N'HUMEDAD', '2026-01-28 17:55:35', N'Se detectó humedad en el lomo.', N'RESUELTA', '2026-02-06 17:55:35'),
  (18, 13, 3, N'DAÑO', '2026-06-25 12:13:06', N'Ejemplar con páginas rasgadas.', N'ABIERTA', NULL),
  (19, 1, 6, N'DAÑO', '2026-01-22 10:11:22', N'Ejemplar con páginas rasgadas.', N'EN PROCESO', NULL),
  (20, 4, 3, N'DAÑO', '2026-04-01 08:23:45', N'Ejemplar con páginas rasgadas.', N'RESUELTA', '2026-04-06 08:23:45'),
  (21, 7, 10, N'HUMEDAD', '2026-05-18 09:51:32', N'Se detectó humedad en el lomo.', N'EN PROCESO', NULL),
  (22, 17, 13, N'DAÑO', '2026-10-07 10:51:13', N'Ejemplar con páginas rasgadas.', N'ABIERTA', NULL),
  (23, 29, 24, N'DAÑO', '2026-07-20 10:46:07', N'Ejemplar con páginas rasgadas.', N'EN PROCESO', NULL),
  (24, 26, 17, N'PÉRDIDA', '2026-04-09 11:44:51', N'Ejemplar no localizado en el estante.', N'EN PROCESO', NULL),
  (25, 13, 2, N'ETIQUETA', '2026-09-17 16:29:31', N'Etiqueta de código ilegible.', N'EN PROCESO', NULL),
  (26, 10, 27, N'DESGASTE', '2026-07-13 12:58:10', N'Desgaste excesivo en la portada.', N'ABIERTA', NULL),
  (27, 5, 25, N'ETIQUETA', '2026-06-05 18:09:16', N'Etiqueta de código ilegible.', N'RESUELTA', '2026-06-13 18:09:16'),
  (28, 20, 26, N'ETIQUETA', '2026-02-15 18:45:10', N'Etiqueta de código ilegible.', N'RESUELTA', '2026-03-02 18:45:10'),
  (29, 13, 2, N'ETIQUETA', '2026-05-20 18:28:25', N'Etiqueta de código ilegible.', N'RESUELTA', '2026-05-25 18:28:25'),
  (30, 24, 2, N'ETIQUETA', '2026-05-04 17:14:25', N'Etiqueta de código ilegible.', N'ABIERTA', NULL);
SET IDENTITY_INSERT dbo.incidenciaejemplar OFF;
GO

-- >>> DML/039_inventariosucursal.sql
-- inventariosucursal
SET IDENTITY_INSERT dbo.inventariosucursal ON;
INSERT INTO dbo.inventariosucursal (id, sucursal_id, libro_id, cantidad_disponible, cantidad_danada, cantidad_reservada, fecha_actualizacion) VALUES
  (1, 1, 1, 25, 2, 0, '2026-10-07 17:25:23'),
  (2, 2, 2, 31, 0, 4, '2026-10-23 08:21:27'),
  (3, 3, 3, 18, 1, 1, '2026-09-27 16:29:59'),
  (4, 4, 4, 40, 1, 3, '2026-11-09 15:29:06'),
  (5, 5, 5, 2, 3, 2, '2026-10-03 12:25:53'),
  (6, 6, 6, 40, 2, 0, '2026-10-02 15:11:01'),
  (7, 7, 7, 22, 3, 4, '2026-10-02 10:52:26'),
  (8, 8, 8, 26, 0, 3, '2026-10-14 14:32:37'),
  (9, 9, 9, 26, 2, 0, '2026-10-23 12:34:03'),
  (10, 10, 10, 33, 1, 0, '2026-10-02 17:27:10'),
  (11, 11, 11, 13, 0, 4, '2026-11-20 16:56:28'),
  (12, 12, 12, 28, 2, 1, '2026-11-18 15:05:07'),
  (13, 13, 13, 2, 0, 4, '2026-11-06 17:50:31'),
  (14, 14, 14, 28, 0, 0, '2026-09-23 16:51:08'),
  (15, 15, 15, 12, 0, 3, '2026-09-03 09:40:58'),
  (16, 1, 16, 29, 1, 4, '2026-11-06 12:19:11'),
  (17, 2, 17, 33, 1, 0, '2026-10-19 10:17:54'),
  (18, 3, 18, 19, 1, 0, '2026-10-30 15:17:27'),
  (19, 4, 19, 26, 2, 1, '2026-09-22 18:13:07'),
  (20, 5, 20, 29, 3, 3, '2026-10-28 17:10:05'),
  (21, 6, 21, 20, 0, 5, '2026-10-18 11:54:48'),
  (22, 7, 22, 20, 2, 3, '2026-11-17 18:25:28'),
  (23, 8, 23, 10, 2, 1, '2026-09-09 16:58:37'),
  (24, 9, 24, 38, 0, 1, '2026-09-28 10:04:08'),
  (25, 10, 25, 29, 3, 4, '2026-10-24 17:10:56'),
  (26, 11, 26, 12, 3, 0, '2026-09-29 16:12:49'),
  (27, 12, 27, 9, 1, 4, '2026-10-05 15:05:23'),
  (28, 13, 28, 3, 1, 5, '2026-11-19 13:09:39'),
  (29, 14, 29, 13, 0, 3, '2026-10-08 10:21:24'),
  (30, 15, 30, 22, 3, 4, '2026-11-04 11:30:06');
SET IDENTITY_INSERT dbo.inventariosucursal OFF;
GO

-- >>> DML/040_libroautor.sql
-- libroautor
INSERT INTO dbo.libroautor (libro_id, autor_id, orden_autoria) VALUES
  (1, 1, 1),
  (2, 2, 1),
  (3, 3, 1),
  (4, 4, 1),
  (5, 5, 1),
  (6, 6, 1),
  (7, 7, 1),
  (8, 8, 1),
  (9, 9, 1),
  (10, 10, 1),
  (11, 11, 1),
  (12, 12, 1),
  (13, 13, 1),
  (14, 14, 1),
  (15, 15, 1),
  (16, 16, 1),
  (17, 17, 1),
  (18, 18, 1),
  (19, 19, 1),
  (20, 20, 1),
  (21, 21, 1),
  (22, 22, 1),
  (23, 23, 1),
  (24, 24, 1),
  (25, 25, 1),
  (26, 26, 1),
  (27, 27, 1),
  (28, 28, 1),
  (29, 29, 1),
  (30, 30, 1);
GO

-- >>> DML/041_librocategoria.sql
-- librocategoria
INSERT INTO dbo.librocategoria (libro_id, categoria_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3),
  (4, 4),
  (5, 5),
  (6, 6),
  (7, 7),
  (8, 8),
  (9, 9),
  (10, 10),
  (11, 11),
  (12, 12),
  (13, 13),
  (14, 14),
  (15, 15),
  (16, 1),
  (17, 2),
  (18, 3),
  (19, 4),
  (20, 5),
  (21, 6),
  (22, 7),
  (23, 8),
  (24, 9),
  (25, 10),
  (26, 11),
  (27, 12),
  (28, 13),
  (29, 14),
  (30, 15);
GO

-- >>> DML/042_movimientoinventario.sql
-- movimientoinventario
SET IDENTITY_INSERT dbo.movimientoinventario ON;
INSERT INTO dbo.movimientoinventario (id, sucursal_id, ejemplar_id, empleado_id, tipo_movimiento, fecha_movimiento, cantidad, observacion) VALUES
  (1, 8, 23, 13, N'TRASLADO', '2026-04-26 12:20:09', 1, N'Movimiento de tipo traslado registrado.'),
  (2, 13, 28, 26, N'TRASLADO', '2026-01-22 14:57:46', 1, N'Movimiento de tipo traslado registrado.'),
  (3, 6, NULL, 28, N'AJUSTE', '2026-02-10 09:18:23', 10, N'Movimiento de tipo ajuste registrado.'),
  (4, 14, 14, 2, N'AJUSTE', '2026-10-25 14:23:53', 1, N'Movimiento de tipo ajuste registrado.'),
  (5, 11, 11, 24, N'AJUSTE', '2026-01-28 08:29:40', 1, N'Movimiento de tipo ajuste registrado.'),
  (6, 12, NULL, 11, N'AJUSTE', '2026-03-05 12:34:07', 43, N'Movimiento de tipo ajuste registrado.'),
  (7, 4, 4, 7, N'ENTRADA', '2026-05-06 09:51:50', 1, N'Movimiento de tipo entrada registrado.'),
  (8, 14, 14, 2, N'AJUSTE', '2026-05-17 18:01:35', 1, N'Movimiento de tipo ajuste registrado.'),
  (9, 15, NULL, 17, N'SALIDA', '2026-02-10 17:21:53', 39, N'Movimiento de tipo salida registrado.'),
  (10, 3, 3, 30, N'TRASLADO', '2026-01-12 09:03:07', 1, N'Movimiento de tipo traslado registrado.'),
  (11, 8, 23, 29, N'AJUSTE', '2026-05-31 12:19:24', 1, N'Movimiento de tipo ajuste registrado.'),
  (12, 6, NULL, 12, N'ENTRADA', '2026-09-11 13:47:42', 16, N'Movimiento de tipo entrada registrado.'),
  (13, 5, 20, 21, N'SALIDA', '2026-03-14 09:03:42', 1, N'Movimiento de tipo salida registrado.'),
  (14, 12, 12, 10, N'SALIDA', '2026-10-24 08:54:40', 1, N'Movimiento de tipo salida registrado.'),
  (15, 11, NULL, 18, N'SALIDA', '2026-09-20 17:52:57', 14, N'Movimiento de tipo salida registrado.'),
  (16, 10, 10, 19, N'ENTRADA', '2026-11-10 13:15:56', 1, N'Movimiento de tipo entrada registrado.'),
  (17, 11, 26, 10, N'ENTRADA', '2026-04-06 11:31:40', 1, N'Movimiento de tipo entrada registrado.'),
  (18, 4, NULL, 21, N'SALIDA', '2026-10-21 15:36:20', 34, N'Movimiento de tipo salida registrado.'),
  (19, 14, 14, 17, N'ENTRADA', '2026-06-21 12:09:17', 1, N'Movimiento de tipo entrada registrado.'),
  (20, 10, 10, 9, N'TRASLADO', '2026-09-22 08:21:37', 1, N'Movimiento de tipo traslado registrado.'),
  (21, 10, NULL, 2, N'AJUSTE', '2026-07-17 13:23:33', 42, N'Movimiento de tipo ajuste registrado.'),
  (22, 15, 30, 14, N'AJUSTE', '2026-03-16 13:11:34', 1, N'Movimiento de tipo ajuste registrado.'),
  (23, 11, 11, 25, N'AJUSTE', '2026-08-15 09:33:51', 1, N'Movimiento de tipo ajuste registrado.'),
  (24, 12, NULL, 9, N'TRASLADO', '2026-01-19 18:22:25', 23, N'Movimiento de tipo traslado registrado.'),
  (25, 7, 7, 12, N'ENTRADA', '2026-09-15 13:01:26', 1, N'Movimiento de tipo entrada registrado.'),
  (26, 6, 6, 14, N'AJUSTE', '2026-07-21 18:39:34', 1, N'Movimiento de tipo ajuste registrado.'),
  (27, 11, NULL, 22, N'ENTRADA', '2026-04-22 11:04:29', 29, N'Movimiento de tipo entrada registrado.'),
  (28, 15, 30, 9, N'ENTRADA', '2026-04-28 08:31:17', 1, N'Movimiento de tipo entrada registrado.'),
  (29, 15, 15, 15, N'TRASLADO', '2026-07-21 11:43:56', 1, N'Movimiento de tipo traslado registrado.'),
  (30, 11, NULL, 3, N'TRASLADO', '2026-10-07 08:19:47', 46, N'Movimiento de tipo traslado registrado.');
SET IDENTITY_INSERT dbo.movimientoinventario OFF;

-- Libro de cada movimiento: el de su ejemplar; los que no tienen ejemplar se reparten entre los libros
UPDATE m
SET libro_id = e.libro_id
FROM dbo.movimientoinventario m
  INNER JOIN dbo.ejemplar e ON e.id = m.ejemplar_id;
UPDATE dbo.movimientoinventario SET libro_id = ((id - 1) % 30) + 1 WHERE libro_id IS NULL;
GO

-- >>> DML/043_multa.sql
-- multa
SET IDENTITY_INSERT dbo.multa ON;
INSERT INTO dbo.multa (id, fecha_generacion, monto, motivo, estado, detalle_prestamo_id) VALUES
  (1, '2026-08-11', 25.00, N'Retraso en la devolución', N'PAGADA', 1),
  (2, '2026-08-06', 20.00, N'Retraso en la devolución', N'PAGADA', 2),
  (3, '2026-08-31', 100.00, N'Páginas dobladas', N'PENDIENTE', 3),
  (4, '2026-03-31', 35.00, N'Retraso en la devolución', N'PAGADA', 4),
  (5, '2026-10-13', 20.00, N'Retraso en la devolución', N'PAGADA', 5),
  (6, '2026-10-11', 30.00, N'Retraso en la devolución', N'PENDIENTE', 6),
  (7, '2026-07-24', 35.00, N'Retraso en la devolución', N'PAGADA', 7),
  (8, '2026-08-08', 71.00, N'Portada dañada', N'PAGADA', 8),
  (9, '2026-03-29', 30.00, N'Retraso en la devolución', N'PENDIENTE', 9),
  (10, '2026-02-20', 98.00, N'Lomo despegado', N'PAGADA', 10),
  (11, '2026-03-22', 30.00, N'Retraso en la devolución', N'PAGADA', 11),
  (12, '2026-03-08', 45.00, N'Retraso en la devolución', N'PENDIENTE', 12),
  (13, '2026-03-11', 40.00, N'Retraso en la devolución', N'PAGADA', 13),
  (14, '2026-07-05', 161.00, N'Portada dañada', N'PAGADA', 14),
  (15, '2026-02-23', 207.00, N'Páginas dobladas', N'PENDIENTE', 15),
  (16, '2026-05-24', 15.00, N'Retraso en la devolución', N'PAGADA', 16),
  (17, '2026-09-01', 30.00, N'Retraso en la devolución', N'PAGADA', 17),
  (18, '2026-05-12', 25.00, N'Retraso en la devolución', N'PENDIENTE', 18),
  (19, '2026-08-04', 199.00, N'Páginas dobladas', N'PAGADA', 19),
  (20, '2026-07-26', 30.00, N'Retraso en la devolución', N'PAGADA', 20),
  (21, '2026-02-10', 20.00, N'Retraso en la devolución', N'PENDIENTE', 21),
  (22, '2026-05-24', 5.00, N'Retraso en la devolución', N'PAGADA', 22),
  (23, '2026-10-20', 63.00, N'Páginas dobladas', N'PAGADA', 23),
  (24, '2026-08-12', 200.00, N'Lomo despegado', N'PENDIENTE', 24),
  (25, '2026-02-08', 40.00, N'Retraso en la devolución', N'PAGADA', 25),
  (26, '2026-02-18', 20.00, N'Retraso en la devolución', N'PAGADA', 26),
  (27, '2026-08-27', 45.00, N'Retraso en la devolución', N'PENDIENTE', 27),
  (28, '2026-06-22', 45.00, N'Retraso en la devolución', N'PAGADA', 28),
  (29, '2026-03-14', 45.00, N'Retraso en la devolución', N'PAGADA', 29),
  (30, '2026-03-09', 10.00, N'Retraso en la devolución', N'PENDIENTE', 30);
SET IDENTITY_INSERT dbo.multa OFF;
GO

-- >>> DML/044_pagomulta.sql
-- pagomulta
SET IDENTITY_INSERT dbo.pagomulta ON;
INSERT INTO dbo.pagomulta (id, fecha_pago, monto, multa_id, forma_pago_id) VALUES
  (1, '2026-08-13 17:30:00', 25.00, 1, 11),
  (2, '2026-08-08 17:30:00', 20.00, 2, 14),
  (3, '2026-09-03 17:30:00', 40.00, 3, 11),
  (4, '2026-03-31 17:30:00', 35.00, 4, 13),
  (5, '2026-10-15 17:30:00', 20.00, 5, 13),
  (6, '2026-10-14 17:30:00', 18.00, 6, 7),
  (7, '2026-07-25 17:30:00', 35.00, 7, 8),
  (8, '2026-08-08 17:30:00', 71.00, 8, 4),
  (9, '2026-03-29 17:30:00', 15.00, 9, 2),
  (10, '2026-02-22 17:30:00', 98.00, 10, 10),
  (11, '2026-03-25 17:30:00', 30.00, 11, 13),
  (12, '2026-03-11 17:30:00', 22.50, 12, 6),
  (13, '2026-03-12 17:30:00', 40.00, 13, 7),
  (14, '2026-07-06 17:30:00', 161.00, 14, 6),
  (15, '2026-02-24 17:30:00', 82.80, 15, 9),
  (16, '2026-05-26 17:30:00', 15.00, 16, 4),
  (17, '2026-09-02 17:30:00', 30.00, 17, 1),
  (18, '2026-05-15 17:30:00', 15.00, 18, 10),
  (19, '2026-08-07 17:30:00', 199.00, 19, 6),
  (20, '2026-07-29 17:30:00', 30.00, 20, 1),
  (21, '2026-02-12 17:30:00', 10.00, 21, 7),
  (22, '2026-05-26 17:30:00', 5.00, 22, 15),
  (23, '2026-10-21 17:30:00', 63.00, 23, 2),
  (24, '2026-08-13 17:30:00', 80.00, 24, 8),
  (25, '2026-02-11 17:30:00', 40.00, 25, 4),
  (26, '2026-02-18 17:30:00', 20.00, 26, 2),
  (27, '2026-08-28 17:30:00', 18.00, 27, 7),
  (28, '2026-06-24 17:30:00', 45.00, 28, 1),
  (29, '2026-03-14 17:30:00', 45.00, 29, 6),
  (30, '2026-03-09 17:30:00', 6.00, 30, 14);
SET IDENTITY_INSERT dbo.pagomulta OFF;
GO

-- >>> DML/045_resenalibro.sql
-- resenalibro
SET IDENTITY_INSERT dbo.resenalibro ON;
INSERT INTO dbo.resenalibro (id, cliente_id, libro_id, calificacion, comentario, fecha_resena, estado) VALUES
  (1, 1, 12, 3, N'Buen libro, pero algo extenso.', '2026-09-13 16:07:58', 1),
  (2, 2, 16, 4, N'Contenido claro y bien explicado.', '2026-06-24 14:25:18', 1),
  (3, 3, 29, 1, N'Contenido claro y bien explicado.', '2026-04-17 08:11:32', 1),
  (4, 4, 25, 3, N'Una lectura entretenida.', '2026-04-07 18:21:52', 1),
  (5, 5, 20, 5, N'Muy recomendable.', '2026-04-22 18:23:57', 1),
  (6, 6, 1, 4, N'Lo recomiendo a mis amigos.', '2026-11-01 09:53:31', 1),
  (7, 7, 22, 4, N'Lo recomiendo a mis amigos.', '2026-10-20 12:36:36', 1),
  (8, 8, 7, 5, N'Buen libro, pero algo extenso.', '2026-04-03 15:38:29', 1),
  (9, 9, 13, 5, N'Una lectura entretenida.', '2026-07-13 15:21:26', 1),
  (10, 10, 6, 4, N'Muy recomendable.', '2026-08-10 13:48:18', 1),
  (11, 11, 10, 5, N'Podría ser más profundo.', '2026-08-30 15:03:34', 1),
  (12, 12, 15, 5, N'Lo recomiendo a mis amigos.', '2026-10-16 13:12:04', 1),
  (13, 13, 5, 4, N'Contenido claro y bien explicado.', '2026-06-14 12:56:33', 1),
  (14, 14, 19, 4, N'Me gustó mucho, lo volvería a leer.', '2026-10-09 15:16:33', 1),
  (15, 15, 4, 2, N'Buen libro, pero algo extenso.', '2026-06-23 08:52:12', 1),
  (16, 16, 18, 2, N'Muy recomendable.', '2026-03-09 17:05:28', 1),
  (17, 17, 11, 2, N'Contenido claro y bien explicado.', '2026-02-28 11:49:20', 1),
  (18, 18, 24, 4, N'Una lectura entretenida.', '2026-02-17 13:33:02', 1),
  (19, 19, 2, 4, N'Lo recomiendo a mis amigos.', '2026-09-28 16:51:21', 1),
  (20, 20, 27, 3, N'Una lectura entretenida.', '2026-10-02 17:05:01', 1),
  (21, 21, 21, 1, N'Buen libro, pero algo extenso.', '2026-05-03 17:13:47', 1),
  (22, 22, 8, 5, N'Podría ser más profundo.', '2026-04-13 15:05:30', 1),
  (23, 23, 30, 3, N'Una lectura entretenida.', '2026-04-05 12:13:20', 1),
  (24, 24, 14, 1, N'Me gustó mucho, lo volvería a leer.', '2026-07-17 17:13:31', 1),
  (25, 25, 17, 5, N'Lo recomiendo a mis amigos.', '2026-05-08 14:25:30', 1),
  (26, 26, 3, 3, N'Lo recomiendo a mis amigos.', '2026-03-11 12:29:12', 1),
  (27, 27, 9, 2, N'Podría ser más profundo.', '2026-03-19 10:48:17', 1),
  (28, 28, 23, 3, N'Contenido claro y bien explicado.', '2026-11-09 15:30:07', 1),
  (29, 29, 28, 2, N'Contenido claro y bien explicado.', '2026-09-18 12:16:55', 1),
  (30, 30, 26, 1, N'Excelente para principiantes.', '2026-05-26 08:36:49', 1);
SET IDENTITY_INSERT dbo.resenalibro OFF;
GO

-- >>> DML/046_reserva.sql
-- reserva
SET IDENTITY_INSERT dbo.reserva ON;
INSERT INTO dbo.reserva (id, cliente_id, libro_id, fecha_reserva, fecha_vencimiento, estado, fecha_atencion) VALUES
  (1, 10, 30, '2026-09-01 12:11:33', '2026-09-04 12:11:33', N'ATENDIDA', '2026-09-01 12:11:33'),
  (2, 11, 19, '2026-04-04 12:53:13', '2026-04-07 12:53:13', N'ATENDIDA', '2026-04-04 12:53:13'),
  (3, 21, 10, '2026-10-21 11:58:32', '2026-10-24 11:58:32', N'PENDIENTE', NULL),
  (4, 3, 26, '2026-07-21 15:18:55', '2026-07-24 15:18:55', N'VENCIDA', NULL),
  (5, 28, 21, '2026-07-18 16:24:25', '2026-07-21 16:24:25', N'ATENDIDA', '2026-07-19 16:24:25'),
  (6, 1, 26, '2026-03-11 10:23:44', '2026-03-14 10:23:44', N'ATENDIDA', '2026-03-13 10:23:44'),
  (7, 29, 3, '2026-07-03 18:09:25', '2026-07-06 18:09:25', N'VENCIDA', NULL),
  (8, 6, 13, '2026-03-13 18:43:50', '2026-03-16 18:43:50', N'CANCELADA', NULL),
  (9, 6, 16, '2026-07-24 16:15:22', '2026-07-27 16:15:22', N'PENDIENTE', NULL),
  (10, 18, 27, '2026-03-11 08:45:23', '2026-03-14 08:45:23', N'ATENDIDA', '2026-03-12 08:45:23'),
  (11, 11, 12, '2026-08-01 17:19:27', '2026-08-04 17:19:27', N'PENDIENTE', NULL),
  (12, 1, 28, '2026-03-20 18:32:14', '2026-03-23 18:32:14', N'PENDIENTE', NULL),
  (13, 11, 28, '2026-02-19 15:04:19', '2026-02-22 15:04:19', N'CANCELADA', NULL),
  (14, 23, 6, '2026-08-06 13:28:49', '2026-08-09 13:28:49', N'ATENDIDA', '2026-08-06 13:28:49'),
  (15, 2, 30, '2026-06-17 16:34:33', '2026-06-20 16:34:33', N'ATENDIDA', '2026-06-17 16:34:33'),
  (16, 20, 26, '2026-04-18 14:45:21', '2026-04-21 14:45:21', N'VENCIDA', NULL),
  (17, 8, 8, '2026-02-18 16:37:33', '2026-02-21 16:37:33', N'ATENDIDA', '2026-02-20 16:37:33'),
  (18, 28, 26, '2026-06-17 11:00:50', '2026-06-20 11:00:50', N'VENCIDA', NULL),
  (19, 5, 26, '2026-02-02 14:07:58', '2026-02-05 14:07:58', N'ATENDIDA', '2026-02-03 14:07:58'),
  (20, 10, 18, '2026-08-09 13:14:55', '2026-08-12 13:14:55', N'VENCIDA', NULL),
  (21, 10, 22, '2026-06-03 12:18:31', '2026-06-06 12:18:31', N'VENCIDA', NULL),
  (22, 29, 30, '2026-07-30 09:38:57', '2026-08-02 09:38:57', N'VENCIDA', NULL),
  (23, 20, 29, '2026-08-04 17:40:12', '2026-08-07 17:40:12', N'ATENDIDA', '2026-08-06 17:40:12'),
  (24, 23, 14, '2026-03-17 15:02:48', '2026-03-20 15:02:48', N'ATENDIDA', '2026-03-17 15:02:48'),
  (25, 21, 8, '2026-05-09 16:28:13', '2026-05-12 16:28:13', N'PENDIENTE', NULL),
  (26, 17, 1, '2026-09-18 13:09:55', '2026-09-21 13:09:55', N'CANCELADA', NULL),
  (27, 2, 11, '2026-07-12 15:33:48', '2026-07-15 15:33:48', N'CANCELADA', NULL),
  (28, 25, 24, '2026-03-31 18:51:41', '2026-04-03 18:51:41', N'ATENDIDA', '2026-04-02 18:51:41'),
  (29, 8, 19, '2026-10-01 14:07:09', '2026-10-04 14:07:09', N'VENCIDA', NULL),
  (30, 15, 2, '2026-05-06 13:30:20', '2026-05-09 13:30:20', N'ATENDIDA', '2026-05-08 13:30:20');
SET IDENTITY_INSERT dbo.reserva OFF;
GO

-- >>> DML/047_telefono.sql
-- telefono
SET IDENTITY_INSERT dbo.telefono ON;
INSERT INTO dbo.telefono (id, numero, persona_id, tipo) VALUES
  (1, N'+504 3127-9203', 1, N'L'),
  (2, N'+504 9149-9810', 2, N'P'),
  (3, N'+504 3557-8652', 3, N'L'),
  (4, N'+504 3531-5485', 4, N'P'),
  (5, N'+504 8262-9086', 5, N'P'),
  (6, N'+504 3531-1183', 6, N'P'),
  (7, N'+504 3222-1751', 7, N'P'),
  (8, N'+504 9808-2679', 8, N'P'),
  (9, N'+504 3515-2459', 9, N'L'),
  (10, N'+504 9796-3231', 10, N'P'),
  (11, N'+504 8204-6263', 11, N'P'),
  (12, N'+504 3505-6545', 12, N'P'),
  (13, N'+504 8557-6877', 13, N'L'),
  (14, N'+504 8121-6956', 14, N'P'),
  (15, N'+504 2893-2438', 15, N'F'),
  (16, N'+504 2720-6691', 16, N'F'),
  (17, N'+504 2998-4184', 17, N'F'),
  (18, N'+504 2424-3582', 18, N'F'),
  (19, N'+504 2810-1479', 19, N'F'),
  (20, N'+504 8138-2567', 20, N'L'),
  (21, N'+504 3559-6614', 21, N'P'),
  (22, N'+504 3498-1771', 22, N'L'),
  (23, N'+504 8709-7198', 23, N'P'),
  (24, N'+504 8411-5393', 24, N'L'),
  (25, N'+504 9563-9376', 25, N'L'),
  (26, N'+504 8541-9261', 26, N'P'),
  (27, N'+504 2881-2948', 27, N'F'),
  (28, N'+504 9565-8077', 28, N'L'),
  (29, N'+504 3396-3054', 29, N'P'),
  (30, N'+504 8421-7854', 30, N'P');
SET IDENTITY_INSERT dbo.telefono OFF;
GO

-- >>> DML/048_persona_app.sql
-- persona (clientes de la app)
SET IDENTITY_INSERT dbo.persona ON;
INSERT INTO dbo.persona (id, nombre, segundo_nombre, apellido, segundo_apellido, correo, genero, fecha_nacimiento) VALUES
  (31, N'Andrea', N'Sofía', N'Castro', N'Molina', N'andrea.castro31@example.com', N'F', '2004-05-14'),
  (32, N'Diego', NULL, N'Ramos', N'Suazo', N'diego.ramos32@example.com', N'M', '2003-09-02'),
  (33, N'Valeria', N'Nicole', N'Bonilla', NULL, N'valeria.bonilla33@example.com', N'F', '2005-01-23'),
  (34, N'Josué', N'David', N'Matute', N'Cano', N'josue.matute34@example.com', N'M', '1999-11-30'),
  (35, N'Camila', NULL, N'Turcios', N'Ávila', N'camila.turcios35@example.com', N'F', '2006-07-08'),
  (36, N'Ricardo', N'José', N'Espinoza', N'Galeas', N'ricardo.espinoza36@example.com', N'M', '1987-03-19'),
  (37, N'Nicole', N'María', N'Fiallos', N'Ponce', N'nicole.fiallos37@example.com', N'F', '2002-12-01'),
  (38, N'Elías', NULL, N'Barahona', N'Soto', N'elias.barahona38@example.com', N'M', '1958-04-27'),
  (39, N'Paola', N'Andrea', N'Reyes', N'Díaz', N'paola.reyes39@example.com', N'F', '1995-08-15'),
  (40, N'Samuel', N'Isaac', N'Zúniga', NULL, N'samuel.zuniga40@example.com', N'M', '2001-02-11');
SET IDENTITY_INSERT dbo.persona OFF;
GO

-- >>> DML/049_telefono_app.sql
-- telefono (clientes de la app)
SET IDENTITY_INSERT dbo.telefono ON;
INSERT INTO dbo.telefono (id, numero, persona_id, tipo) VALUES
  (31, N'+504 3427-9233', 31, N'P'),
  (32, N'+504 3328-7891', 32, N'P'),
  (33, N'+504 9869-8226', 33, N'P'),
  (34, N'+504 4102-2322', 34, N'P'),
  (35, N'+504 3394-2606', 35, N'P'),
  (36, N'+504 9111-9032', 36, N'P'),
  (37, N'+504 8315-7508', 37, N'P'),
  (38, N'+504 8456-6843', 38, N'P'),
  (39, N'+504 9863-9414', 39, N'P'),
  (40, N'+504 3840-6577', 40, N'P');
SET IDENTITY_INSERT dbo.telefono OFF;
GO

-- >>> DML/050_cliente_app.sql
-- cliente (clientes de la app)
SET IDENTITY_INSERT dbo.cliente ON;
INSERT INTO dbo.cliente (id, fecha_registro, persona_id, tipo_cliente_id) VALUES
  (31, '2026-08-03', 31, 1),
  (32, '2026-08-15', 32, 1),
  (33, '2026-09-01', 33, 6),
  (34, '2026-09-10', 34, 2),
  (35, '2026-09-22', 35, 6),
  (36, '2026-10-02', 36, 3),
  (37, '2026-10-14', 37, 1),
  (38, '2026-10-20', 38, 4),
  (39, '2026-11-02', 39, 11),
  (40, '2026-11-09', 40, 13);
SET IDENTITY_INSERT dbo.cliente OFF;
GO

-- >>> DML/051_credencial_app.sql
-- credencial (clientes de la app)
SET IDENTITY_INSERT dbo.credencial ON;
INSERT INTO dbo.credencial (id, fecha_registro, fecha_vencimiento, estado, cliente_id, empleado_id) VALUES
  (31, '2026-08-03', '2027-08-03', N'ACTIVA', 31, 14),
  (32, '2026-08-15', '2027-08-15', N'ACTIVA', 32, 16),
  (33, '2026-09-01', '2027-09-01', N'ACTIVA', 33, 16),
  (34, '2026-09-10', '2027-09-10', N'ACTIVA', 34, 7),
  (35, '2026-09-22', '2027-09-22', N'ACTIVA', 35, 19),
  (36, '2026-10-02', '2027-10-02', N'ACTIVA', 36, 16),
  (37, '2026-10-14', '2027-10-14', N'ACTIVA', 37, 14),
  (38, '2026-10-20', '2027-10-20', N'ACTIVA', 38, 16),
  (39, '2026-11-02', '2027-11-02', N'ACTIVA', 39, 16),
  (40, '2026-11-09', '2027-11-09', N'ACTIVA', 40, 7);
SET IDENTITY_INSERT dbo.credencial OFF;
GO

-- >>> DML/052_usuario_app.sql
-- usuario (clientes de la app)
SET IDENTITY_INSERT dbo.usuario ON;
INSERT INTO dbo.usuario (id, nombre_usuario, contrasena_hash, rol_id, fecha_creacion, estado, persona_id) VALUES
  (31, N'acastro', N'TEST$ee0f70c2d400d43377c81620f588f65796dc67d9', 16, '2026-08-03 10:00:00', 1, 31),
  (32, N'dramos', N'TEST$a37fc90d301d429b649c01dac38e71fed6c873b4', 16, '2026-08-15 10:00:00', 1, 32),
  (33, N'vbonilla', N'TEST$48edc1faabb1544b78a07e251d8af6f465c32c0c', 16, '2026-09-01 10:00:00', 1, 33),
  (34, N'jmatute', N'TEST$7ac683889959ef0e4a405c77227e1fd66f69bccd', 16, '2026-09-10 10:00:00', 1, 34),
  (35, N'cturcios', N'TEST$4c9e53726510e10a0853118ec98d47ca224829ea', 16, '2026-09-22 10:00:00', 1, 35),
  (36, N'respinoza', N'TEST$380a6969f7edc5a114a837dfd233a1368dbe58aa', 16, '2026-10-02 10:00:00', 1, 36),
  (37, N'nfiallos', N'TEST$ed3bbfd712ab673f49486190e60f963e8de2ee85', 16, '2026-10-14 10:00:00', 1, 37),
  (38, N'ebarahona', N'TEST$b0ed56a78ab1aa6e0ae9d41e58aca0f1bc15c633', 16, '2026-10-20 10:00:00', 1, 38),
  (39, N'preyes', N'TEST$5a32772450484cadfe63e49fd301e3f517afce25', 16, '2026-11-02 10:00:00', 1, 39),
  (40, N'szuniga', N'TEST$b7732acd32cec38498e0aa9889b7fdfc46a8c767', 16, '2026-11-09 10:00:00', 1, 40);
SET IDENTITY_INSERT dbo.usuario OFF;
GO

-- >>> DML/053_recursodigital.sql
-- recursodigital
SET IDENTITY_INSERT dbo.recursodigital ON;
INSERT INTO dbo.recursodigital (id, libro_id, tipo, ruta_archivo, total_paginas, duracion_segundos, generado_ia, voz_narracion, fecha_publicacion, estado) VALUES
  (1, 1, N'T', N'/biblioteca-digital/texto/libro_001.epub', 336, NULL, 0, NULL, '2026-09-11 15:00:00', 1),
  (2, 2, N'T', N'/biblioteca-digital/texto/libro_002.epub', 166, NULL, 0, NULL, '2026-07-22 13:00:00', 1),
  (3, 3, N'T', N'/biblioteca-digital/texto/libro_003.epub', 324, NULL, 0, NULL, '2026-08-08 09:00:00', 1),
  (4, 4, N'T', N'/biblioteca-digital/texto/libro_004.epub', 419, NULL, 0, NULL, '2026-06-09 11:00:00', 1),
  (5, 5, N'T', N'/biblioteca-digital/texto/libro_005.epub', 403, NULL, 0, NULL, '2026-09-26 17:00:00', 1),
  (6, 6, N'T', N'/biblioteca-digital/texto/libro_006.epub', 375, NULL, 0, NULL, '2026-10-04 14:00:00', 1),
  (7, 7, N'T', N'/biblioteca-digital/texto/libro_007.epub', 179, NULL, 0, NULL, '2026-07-22 13:00:00', 1),
  (8, 8, N'T', N'/biblioteca-digital/texto/libro_008.epub', 337, NULL, 0, NULL, '2026-10-03 16:00:00', 1),
  (9, 11, N'T', N'/biblioteca-digital/texto/libro_011.epub', 379, NULL, 0, NULL, '2026-10-09 16:00:00', 0),
  (10, 12, N'T', N'/biblioteca-digital/texto/libro_012.epub', 427, NULL, 0, NULL, '2026-09-20 17:00:00', 1),
  (11, 13, N'T', N'/biblioteca-digital/texto/libro_013.epub', 371, NULL, 0, NULL, '2026-06-09 13:00:00', 1),
  (12, 14, N'T', N'/biblioteca-digital/texto/libro_014.epub', 323, NULL, 0, NULL, '2026-08-21 16:00:00', 1),
  (13, 15, N'T', N'/biblioteca-digital/texto/libro_015.epub', 388, NULL, 0, NULL, '2026-06-26 16:00:00', 1),
  (14, 16, N'T', N'/biblioteca-digital/texto/libro_016.epub', 252, NULL, 0, NULL, '2026-10-10 13:00:00', 1),
  (15, 18, N'T', N'/biblioteca-digital/texto/libro_018.epub', 335, NULL, 0, NULL, '2026-09-24 11:00:00', 1),
  (16, 20, N'T', N'/biblioteca-digital/texto/libro_020.epub', 408, NULL, 0, NULL, '2026-09-17 16:00:00', 1),
  (17, 21, N'T', N'/biblioteca-digital/texto/libro_021.epub', 365, NULL, 0, NULL, '2026-06-17 13:00:00', 1),
  (18, 22, N'T', N'/biblioteca-digital/texto/libro_022.epub', 382, NULL, 0, NULL, '2026-10-06 14:00:00', 1),
  (19, 23, N'T', N'/biblioteca-digital/texto/libro_023.epub', 385, NULL, 0, NULL, '2026-06-25 12:00:00', 1),
  (20, 27, N'T', N'/biblioteca-digital/texto/libro_027.epub', 132, NULL, 0, NULL, '2026-09-14 11:00:00', 1),
  (21, 29, N'T', N'/biblioteca-digital/texto/libro_029.epub', 414, NULL, 0, NULL, '2026-09-24 09:00:00', 1),
  (22, 30, N'T', N'/biblioteca-digital/texto/libro_030.epub', 234, NULL, 0, NULL, '2026-06-24 09:00:00', 1),
  (23, 1, N'A', N'/biblioteca-digital/audio/libro_001.mp3', NULL, 21120, 1, N'Voz IA Mateo (español neutro)', '2026-10-18 10:00:00', 1),
  (24, 2, N'A', N'/biblioteca-digital/audio/libro_002.mp3', NULL, 13500, 1, N'Voz IA Camila (español latino)', '2026-07-21 12:00:00', 1),
  (25, 4, N'A', N'/biblioteca-digital/audio/libro_004.mp3', NULL, 42960, 1, N'Voz IA Lucía (español neutro)', '2026-06-12 17:00:00', 1),
  (26, 5, N'A', N'/biblioteca-digital/audio/libro_005.mp3', NULL, 17100, 0, N'Narración de estudio', '2026-08-08 14:00:00', 1),
  (27, 6, N'A', N'/biblioteca-digital/audio/libro_006.mp3', NULL, 34200, 1, N'Voz IA Lucía (español neutro)', '2026-06-02 14:00:00', 1),
  (28, 7, N'A', N'/biblioteca-digital/audio/libro_007.mp3', NULL, 19800, 1, N'Voz IA Camila (español latino)', '2026-10-04 11:00:00', 1),
  (29, 8, N'A', N'/biblioteca-digital/audio/libro_008.mp3', NULL, 24840, 1, N'Voz IA Camila (español latino)', '2026-07-28 16:00:00', 1),
  (30, 11, N'A', N'/biblioteca-digital/audio/libro_011.mp3', NULL, 16800, 1, N'Voz IA Camila (español latino)', '2026-07-04 17:00:00', 1),
  (31, 13, N'A', N'/biblioteca-digital/audio/libro_013.mp3', NULL, 38580, 1, N'Voz IA Mateo (español neutro)', '2026-06-22 15:00:00', 1),
  (32, 14, N'A', N'/biblioteca-digital/audio/libro_014.mp3', NULL, 38700, 1, N'Voz IA Camila (español latino)', '2026-07-11 11:00:00', 1),
  (33, 16, N'A', N'/biblioteca-digital/audio/libro_016.mp3', NULL, 40560, 1, N'Voz IA Camila (español latino)', '2026-08-18 17:00:00', 1),
  (34, 20, N'A', N'/biblioteca-digital/audio/libro_020.mp3', NULL, 41100, 0, N'Narración de estudio', '2026-09-14 15:00:00', 1),
  (35, 21, N'A', N'/biblioteca-digital/audio/libro_021.mp3', NULL, 27300, 1, N'Voz IA Lucía (español neutro)', '2026-10-12 12:00:00', 1),
  (36, 29, N'A', N'/biblioteca-digital/audio/libro_029.mp3', NULL, 42240, 1, N'Voz IA Mateo (español neutro)', '2026-06-04 10:00:00', 1),
  (37, 30, N'A', N'/biblioteca-digital/audio/libro_030.mp3', NULL, 39060, 1, N'Voz IA Mateo (español neutro)', '2026-06-19 09:00:00', 1);
SET IDENTITY_INSERT dbo.recursodigital OFF;
GO

-- >>> DML/054_capitulorecurso.sql
-- capitulorecurso
SET IDENTITY_INSERT dbo.capitulorecurso ON;
INSERT INTO dbo.capitulorecurso (id, recurso_digital_id, numero, titulo, posicion_inicio) VALUES
  (1, 23, 1, N'Capítulo 1: Introducción', 0),
  (2, 23, 2, N'Capítulo 2: Primera parte', 7040),
  (3, 23, 3, N'Capítulo 3: Desenlace', 14080),
  (4, 24, 1, N'Capítulo 1: Introducción', 0),
  (5, 24, 2, N'Capítulo 2: Primera parte', 4500),
  (6, 24, 3, N'Capítulo 3: Desenlace', 9000),
  (7, 25, 1, N'Capítulo 1: Introducción', 0),
  (8, 25, 2, N'Capítulo 2: Primera parte', 14320),
  (9, 25, 3, N'Capítulo 3: Desenlace', 28640),
  (10, 26, 1, N'Capítulo 1: Introducción', 0),
  (11, 26, 2, N'Capítulo 2: Primera parte', 5700),
  (12, 26, 3, N'Capítulo 3: Desenlace', 11400),
  (13, 27, 1, N'Capítulo 1: Introducción', 0),
  (14, 27, 2, N'Capítulo 2: Primera parte', 11400),
  (15, 27, 3, N'Capítulo 3: Desenlace', 22800),
  (16, 28, 1, N'Capítulo 1: Introducción', 0),
  (17, 28, 2, N'Capítulo 2: Primera parte', 6600),
  (18, 28, 3, N'Capítulo 3: Desenlace', 13200),
  (19, 29, 1, N'Capítulo 1: Introducción', 0),
  (20, 29, 2, N'Capítulo 2: Primera parte', 8280),
  (21, 29, 3, N'Capítulo 3: Desenlace', 16560),
  (22, 30, 1, N'Capítulo 1: Introducción', 0),
  (23, 30, 2, N'Capítulo 2: Primera parte', 5600),
  (24, 30, 3, N'Capítulo 3: Desenlace', 11200),
  (25, 31, 1, N'Capítulo 1: Introducción', 0),
  (26, 31, 2, N'Capítulo 2: Primera parte', 12860),
  (27, 31, 3, N'Capítulo 3: Desenlace', 25720),
  (28, 32, 1, N'Capítulo 1: Introducción', 0),
  (29, 32, 2, N'Capítulo 2: Primera parte', 12900),
  (30, 32, 3, N'Capítulo 3: Desenlace', 25800),
  (31, 33, 1, N'Capítulo 1: Introducción', 0),
  (32, 33, 2, N'Capítulo 2: Primera parte', 13520),
  (33, 33, 3, N'Capítulo 3: Desenlace', 27040),
  (34, 34, 1, N'Capítulo 1: Introducción', 0),
  (35, 34, 2, N'Capítulo 2: Primera parte', 13700),
  (36, 34, 3, N'Capítulo 3: Desenlace', 27400),
  (37, 35, 1, N'Capítulo 1: Introducción', 0),
  (38, 35, 2, N'Capítulo 2: Primera parte', 9100),
  (39, 35, 3, N'Capítulo 3: Desenlace', 18200),
  (40, 36, 1, N'Capítulo 1: Introducción', 0),
  (41, 36, 2, N'Capítulo 2: Primera parte', 14080),
  (42, 36, 3, N'Capítulo 3: Desenlace', 28160),
  (43, 37, 1, N'Capítulo 1: Introducción', 0),
  (44, 37, 2, N'Capítulo 2: Primera parte', 13020),
  (45, 37, 3, N'Capítulo 3: Desenlace', 26040);
SET IDENTITY_INSERT dbo.capitulorecurso OFF;
GO

-- >>> DML/055_progresolectura.sql
-- progresolectura
SET IDENTITY_INSERT dbo.progresolectura ON;
INSERT INTO dbo.progresolectura (id, cliente_id, recurso_digital_id, posicion_actual, porcentaje, fecha_inicio, fecha_ultima_lectura) VALUES
  (1, 23, 24, 675, 5.00, '2026-07-04 16:00:00', '2026-07-19 21:35:00'),
  (2, 20, 30, 10080, 60.00, '2026-07-16 15:00:00', '2026-08-15 22:57:00'),
  (3, 37, 12, 80, 25.00, '2026-09-14 16:00:00', '2026-09-20 23:24:00'),
  (4, 40, 23, 18585, 88.00, '2026-09-15 11:00:00', '2026-10-06 12:11:00'),
  (5, 36, 27, 1710, 5.00, '2026-07-26 18:00:00', '2026-08-24 20:57:00'),
  (6, 3, 36, 2112, 5.00, '2026-08-27 20:00:00', '2026-09-16 23:13:00'),
  (7, 31, 2, 41, 25.00, '2026-09-21 16:00:00', '2026-09-28 00:49:00'),
  (8, 9, 12, 80, 25.00, '2026-08-19 12:00:00', '2026-09-01 21:05:00'),
  (9, 27, 6, 273, 73.00, '2026-08-09 10:00:00', '2026-08-20 12:58:00'),
  (10, 17, 31, 33950, 88.00, '2026-10-08 14:00:00', '2026-10-17 21:58:00'),
  (11, 12, 22, 234, 100.00, '2026-08-31 15:00:00', '2026-09-03 23:59:00'),
  (12, 34, 19, 46, 12.00, '2026-07-28 11:00:00', '2026-07-28 12:35:00'),
  (13, 30, 23, 15417, 73.00, '2026-09-08 20:00:00', '2026-10-04 23:06:00'),
  (14, 2, 24, 3375, 25.00, '2026-08-15 16:00:00', '2026-09-06 01:46:00'),
  (15, 35, 15, 40, 12.00, '2026-09-18 19:00:00', '2026-09-27 04:29:00'),
  (16, 37, 15, 335, 100.00, '2026-08-07 17:00:00', '2026-08-16 02:29:00'),
  (17, 9, 7, 84, 47.00, '2026-07-13 14:00:00', '2026-07-18 15:48:00'),
  (18, 4, 24, 3375, 25.00, '2026-09-21 18:00:00', '2026-09-25 02:38:00'),
  (19, 21, 19, 385, 100.00, '2026-07-09 12:00:00', '2026-08-07 17:22:00'),
  (20, 11, 18, 179, 47.00, '2026-07-09 08:00:00', '2026-07-22 12:23:00'),
  (21, 27, 1, 16, 5.00, '2026-07-13 11:00:00', '2026-07-13 16:17:00'),
  (22, 8, 7, 179, 100.00, '2026-09-12 13:00:00', '2026-09-22 20:46:00'),
  (23, 39, 3, 236, 73.00, '2026-08-10 17:00:00', '2026-08-17 00:53:00'),
  (24, 28, 8, 202, 60.00, '2026-09-03 18:00:00', '2026-10-02 22:17:00'),
  (25, 25, 20, 79, 60.00, '2026-07-08 19:00:00', '2026-07-31 02:27:00'),
  (26, 2, 20, 79, 60.00, '2026-08-07 19:00:00', '2026-09-06 21:05:00'),
  (27, 20, 28, 11880, 60.00, '2026-09-13 08:00:00', '2026-09-30 13:50:00'),
  (28, 13, 37, 1953, 5.00, '2026-10-01 09:00:00', '2026-10-06 11:05:00'),
  (29, 8, 3, 81, 25.00, '2026-09-05 13:00:00', '2026-09-24 18:09:00'),
  (30, 2, 29, 24840, 100.00, '2026-07-17 13:00:00', '2026-07-30 19:33:00'),
  (31, 25, 17, 266, 73.00, '2026-09-23 11:00:00', '2026-10-17 13:08:00'),
  (32, 12, 36, 2112, 5.00, '2026-09-23 19:00:00', '2026-10-23 04:14:00'),
  (33, 17, 11, 140, 38.00, '2026-07-03 08:00:00', '2026-07-11 17:14:00'),
  (34, 31, 28, 9306, 47.00, '2026-08-10 10:00:00', '2026-09-09 11:31:00'),
  (35, 12, 37, 1953, 5.00, '2026-09-22 16:00:00', '2026-10-18 20:31:00');
SET IDENTITY_INSERT dbo.progresolectura OFF;
GO

-- >>> DML/056_notalectura.sql
-- notalectura
SET IDENTITY_INSERT dbo.notalectura ON;
INSERT INTO dbo.notalectura (id, cliente_id, recurso_digital_id, tipo, posicion, texto_seleccionado, nota, color, fecha_creacion) VALUES
  (1, 37, 12, N'N', 70, N'La lectura es el camino más corto hacia otros mundos.', N'Repasar para el examen.', NULL, '2026-09-19 18:09:00'),
  (2, 31, 2, N'M', 40, NULL, NULL, NULL, '2026-09-22 20:25:00'),
  (3, 9, 12, N'S', 68, N'La disciplina vence al talento cuando el talento no trabaja.', NULL, N'#A8E6A1', '2026-08-20 16:52:00'),
  (4, 27, 6, N'N', 263, N'Todo cambio empieza con un pequeño paso.', N'Comparar con el capítulo anterior.', NULL, '2026-08-11 14:00:00'),
  (5, 12, 22, N'M', 219, NULL, NULL, NULL, '2026-09-05 17:44:00'),
  (6, 34, 19, N'S', 41, N'La disciplina vence al talento cuando el talento no trabaja.', NULL, N'#F4A6C1', '2026-07-29 15:13:00'),
  (7, 35, 15, N'S', 29, N'Cada página era una puerta abierta.', NULL, N'#F4A6C1', '2026-09-18 20:33:00'),
  (8, 37, 15, N'S', 326, N'El río guardaba los secretos de la familia.', NULL, N'#A8E6A1', '2026-08-08 17:56:00'),
  (9, 9, 7, N'S', 78, N'La disciplina vence al talento cuando el talento no trabaja.', NULL, N'#A8E6A1', '2026-07-17 14:27:00'),
  (10, 21, 19, N'M', 373, NULL, NULL, NULL, '2026-07-13 16:29:00'),
  (11, 11, 18, N'S', 176, N'La lectura es el camino más corto hacia otros mundos.', NULL, N'#7EC8E3', '2026-07-14 11:24:00'),
  (12, 27, 1, N'N', 8, N'El río guardaba los secretos de la familia.', N'Repasar para el examen.', NULL, '2026-07-18 12:42:00'),
  (13, 8, 7, N'S', 170, N'El río guardaba los secretos de la familia.', NULL, N'#A8E6A1', '2026-09-14 14:13:00'),
  (14, 39, 3, N'M', 230, NULL, NULL, NULL, '2026-08-15 17:09:00'),
  (15, 28, 8, N'M', 189, NULL, NULL, NULL, '2026-09-05 22:40:00'),
  (16, 25, 20, N'S', 79, N'Todo cambio empieza con un pequeño paso.', NULL, N'#A8E6A1', '2026-07-12 20:19:00'),
  (17, 2, 20, N'S', 79, N'La lectura es el camino más corto hacia otros mundos.', NULL, N'#F5C542', '2026-08-09 19:37:00'),
  (18, 8, 3, N'N', 72, N'Todo cambio empieza con un pequeño paso.', N'Cita para el ensayo.', NULL, '2026-09-06 15:12:00'),
  (19, 25, 17, N'S', 263, N'El río guardaba los secretos de la familia.', NULL, N'#F4A6C1', '2026-09-23 11:42:00'),
  (20, 17, 11, N'M', 132, NULL, NULL, NULL, '2026-07-07 10:39:00'),
  (21, 37, 12, N'S', 69, N'Comprender el pasado ayuda a decidir el futuro.', NULL, N'#F4A6C1', '2026-09-14 20:49:00'),
  (22, 31, 2, N'S', 30, N'La disciplina vence al talento cuando el talento no trabaja.', NULL, N'#F4A6C1', '2026-09-25 19:01:00'),
  (23, 9, 12, N'S', 78, N'La lectura es el camino más corto hacia otros mundos.', NULL, N'#F4A6C1', '2026-08-21 14:20:00'),
  (24, 27, 6, N'S', 268, N'El río guardaba los secretos de la familia.', NULL, N'#F4A6C1', '2026-08-13 14:52:00'),
  (25, 12, 22, N'N', 224, N'La disciplina vence al talento cuando el talento no trabaja.', N'Buscar más información sobre esto.', NULL, '2026-09-03 17:45:00'),
  (26, 34, 19, N'S', 40, N'Comprender el pasado ayuda a decidir el futuro.', NULL, N'#7EC8E3', '2026-08-02 14:03:00'),
  (27, 35, 15, N'N', 27, N'Cada página era una puerta abierta.', N'Buscar más información sobre esto.', NULL, '2026-09-19 20:24:00'),
  (28, 37, 15, N'M', 331, NULL, NULL, NULL, '2026-08-10 19:22:00'),
  (29, 9, 7, N'N', 81, N'El río guardaba los secretos de la familia.', N'Comparar con el capítulo anterior.', NULL, '2026-07-16 16:19:00'),
  (30, 21, 19, N'S', 377, N'Todo cambio empieza con un pequeño paso.', NULL, N'#A8E6A1', '2026-07-10 16:52:00'),
  (31, 11, 18, N'S', 171, N'El río guardaba los secretos de la familia.', NULL, N'#F4A6C1', '2026-07-14 11:30:00'),
  (32, 27, 1, N'M', 16, NULL, NULL, NULL, '2026-07-17 13:53:00');
SET IDENTITY_INSERT dbo.notalectura OFF;
GO

-- >>> DML/057_listadeseo.sql
-- listadeseo
SET IDENTITY_INSERT dbo.listadeseo ON;
INSERT INTO dbo.listadeseo (id, cliente_id, libro_id, fecha_agregado, notificar_descuento) VALUES
  (1, 27, 11, '2026-06-25 18:49:00', 0),
  (2, 35, 17, '2026-07-24 14:22:00', 1),
  (3, 4, 30, '2026-09-11 19:11:00', 1),
  (4, 18, 18, '2026-08-04 10:21:00', 0),
  (5, 31, 28, '2026-10-02 13:00:00', 1),
  (6, 15, 21, '2026-07-01 18:54:00', 1),
  (7, 21, 1, '2026-07-24 20:29:00', 1),
  (8, 40, 21, '2026-09-03 09:35:00', 1),
  (9, 35, 25, '2026-06-03 09:09:00', 1),
  (10, 15, 15, '2026-07-23 17:43:00', 1),
  (11, 20, 3, '2026-10-24 14:45:00', 1),
  (12, 7, 1, '2026-08-09 14:02:00', 1),
  (13, 36, 24, '2026-10-10 11:58:00', 0),
  (14, 22, 11, '2026-08-28 13:38:00', 0),
  (15, 17, 16, '2026-08-23 21:16:00', 1),
  (16, 32, 5, '2026-06-06 15:51:00', 1),
  (17, 17, 27, '2026-09-28 11:23:00', 1),
  (18, 33, 27, '2026-09-11 12:13:00', 1),
  (19, 27, 28, '2026-06-17 19:46:00', 1),
  (20, 31, 20, '2026-06-24 21:32:00', 1),
  (21, 32, 11, '2026-11-17 13:23:00', 1),
  (22, 5, 18, '2026-07-15 20:16:00', 0),
  (23, 7, 30, '2026-11-03 11:01:00', 0),
  (24, 16, 7, '2026-09-18 16:54:00', 1),
  (25, 33, 7, '2026-08-09 20:55:00', 0),
  (26, 9, 18, '2026-08-23 13:41:00', 0),
  (27, 35, 20, '2026-10-17 11:09:00', 1),
  (28, 10, 5, '2026-11-16 17:03:00', 1),
  (29, 18, 26, '2026-08-16 21:11:00', 1),
  (30, 23, 5, '2026-09-26 10:11:00', 1);
SET IDENTITY_INSERT dbo.listadeseo OFF;
GO

-- >>> DML/058_notificacion.sql
-- notificacion
SET IDENTITY_INSERT dbo.notificacion ON;
INSERT INTO dbo.notificacion (id, cliente_id, tipo, titulo, mensaje, referencia_id, fecha_envio, leida, fecha_lectura) VALUES
  (1, 26, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #1 antes del 2026-08-06 o renovarlo desde la app.', 1, '2026-08-05 08:00:00', 0, NULL),
  (2, 10, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #3 antes del 2026-08-31 o renovarlo desde la app.', 3, '2026-08-30 08:00:00', 1, '2026-08-30 13:00:00'),
  (3, 14, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #5 antes del 2026-10-09 o renovarlo desde la app.', 5, '2026-10-08 08:00:00', 1, '2026-10-09 05:00:00'),
  (4, 28, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #7 antes del 2026-07-17 o renovarlo desde la app.', 7, '2026-07-16 08:00:00', 1, '2026-07-17 00:00:00'),
  (5, 17, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #9 antes del 2026-03-23 o renovarlo desde la app.', 9, '2026-03-22 08:00:00', 1, '2026-03-22 09:00:00'),
  (6, 5, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #11 antes del 2026-03-16 o renovarlo desde la app.', 11, '2026-03-15 08:00:00', 1, '2026-03-15 16:00:00'),
  (7, 14, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #13 antes del 2026-03-03 o renovarlo desde la app.', 13, '2026-03-02 08:00:00', 1, '2026-03-02 20:00:00'),
  (8, 25, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #15 antes del 2026-02-26 o renovarlo desde la app.', 15, '2026-02-25 08:00:00', 1, '2026-02-25 11:00:00'),
  (9, 17, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #17 antes del 2026-08-26 o renovarlo desde la app.', 17, '2026-08-25 08:00:00', 1, '2026-08-26 06:00:00'),
  (10, 28, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #19 antes del 2026-08-06 o renovarlo desde la app.', 19, '2026-08-05 08:00:00', 1, '2026-08-05 22:00:00'),
  (11, 18, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #21 antes del 2026-02-06 o renovarlo desde la app.', 21, '2026-02-05 08:00:00', 0, NULL),
  (12, 20, N'V', N'Tu préstamo vence mañana', N'Recuerda devolver los libros del préstamo #23 antes del 2026-10-22 o renovarlo desde la app.', 23, '2026-10-21 08:00:00', 1, '2026-10-21 13:00:00'),
  (13, 10, N'R', N'Tu reserva está disponible', N'El libro "Introducción a la ética" ya está disponible. Tienes 3 días para retirarlo.', 1, '2026-09-01 12:11:33', 1, '2026-09-02 05:11:33'),
  (14, 11, N'R', N'Tu reserva está disponible', N'El libro "Rutas comerciales de Centroamérica" ya está disponible. Tienes 3 días para retirarlo.', 2, '2026-04-04 12:53:13', 0, NULL),
  (15, 28, N'R', N'Tu reserva está disponible', N'El libro "El dragón de papel" ya está disponible. Tienes 3 días para retirarlo.', 5, '2026-07-19 16:24:25', 1, '2026-07-19 17:24:25'),
  (16, 1, N'R', N'Tu reserva está disponible', N'El libro "Primeros auxilios básicos" ya está disponible. Tienes 3 días para retirarlo.', 6, '2026-03-13 10:23:44', 0, NULL),
  (17, 23, N'R', N'Tu reserva está disponible', N'El libro "El pequeño explorador" ya está disponible. Tienes 3 días para retirarlo.', 14, '2026-08-06 13:28:49', 0, NULL),
  (18, 8, N'R', N'Tu reserva está disponible', N'El libro "Versos del amanecer" ya está disponible. Tienes 3 días para retirarlo.', 17, '2026-02-20 16:37:33', 1, '2026-02-21 11:37:33'),
  (19, 20, N'R', N'Tu reserva está disponible', N'El libro "Equilibrio emocional" ya está disponible. Tienes 3 días para retirarlo.', 23, '2026-08-06 17:40:12', 1, '2026-08-07 16:40:12'),
  (20, 15, N'R', N'Tu reserva está disponible', N'El libro "Fundamentos de física moderna" ya está disponible. Tienes 3 días para retirarlo.', 30, '2026-05-08 13:30:20', 1, '2026-05-09 00:30:20'),
  (21, 10, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 100.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 3, '2026-08-31 09:00:00', 0, NULL),
  (22, 13, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 30.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 6, '2026-10-11 09:00:00', 0, NULL),
  (23, 17, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 30.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 9, '2026-03-29 09:00:00', 1, '2026-03-29 16:00:00'),
  (24, 29, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 45.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 12, '2026-03-08 09:00:00', 0, NULL),
  (25, 25, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 207.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 15, '2026-02-23 09:00:00', 1, '2026-02-24 07:00:00'),
  (26, 11, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 25.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 18, '2026-05-12 09:00:00', 1, '2026-05-12 16:00:00'),
  (27, 3, N'M', N'Tienes una multa pendiente', N'Se generó una multa de L 200.00 en tu cuenta. Puedes pagarla en caja o desde la app.', 24, '2026-08-12 09:00:00', 0, NULL),
  (28, 35, N'D', N'Un libro de tu lista bajó de precio', N'"Biología celular ilustrada" tiene 15% de descuento por la promoción de fin de año.', 17, '2026-11-20 10:00:00', 0, NULL),
  (29, 4, N'D', N'Un libro de tu lista bajó de precio', N'"Introducción a la ética" tiene 15% de descuento por la promoción de fin de año.', 30, '2026-11-20 10:00:00', 0, NULL),
  (30, 31, N'D', N'Un libro de tu lista bajó de precio', N'"Contabilidad básica para pequeños negocios" tiene 15% de descuento por la promoción de fin de año.', 28, '2026-11-20 10:00:00', 1, '2026-11-21 02:00:00'),
  (31, 15, N'D', N'Un libro de tu lista bajó de precio', N'"El dragón de papel" tiene 15% de descuento por la promoción de fin de año.', 21, '2026-11-20 10:00:00', 0, NULL),
  (32, 21, N'D', N'Un libro de tu lista bajó de precio', N'"La sombra del río" tiene 15% de descuento por la promoción de fin de año.', 1, '2026-11-20 10:00:00', 1, '2026-11-20 16:00:00'),
  (33, 31, N'G', N'¡Bienvenido a Mucho Texto!', N'Ya puedes leer y escuchar libros desde la biblioteca digital de la app.', NULL, '2026-08-03 10:05:00', 1, '2026-08-04 14:05:00'),
  (34, 32, N'G', N'¡Bienvenido a Mucho Texto!', N'Ya puedes leer y escuchar libros desde la biblioteca digital de la app.', NULL, '2026-08-15 10:05:00', 1, '2026-08-16 10:05:00'),
  (35, 33, N'G', N'¡Bienvenido a Mucho Texto!', N'Ya puedes leer y escuchar libros desde la biblioteca digital de la app.', NULL, '2026-09-01 10:05:00', 1, '2026-09-02 01:05:00');
SET IDENTITY_INSERT dbo.notificacion OFF;
GO

-- >>> DML/900_datos_faker.sql
/* ============================================================
   900_datos_faker.sql - datos de prueba con volumen (FakerJS)
   GENERADO con scripts/generar-dml.ts (semilla 20261201). No editar a mano:
   para regenerarlo corre pnpm db:faker y luego pnpm db:script.
   Fecha de referencia de los datos: 2026-12-01.
   Solo agrega filas (ids desde 1001); no modifica los datos de la segunda entrega.
   Contenido: 120 clientes, 114 ejemplares nuevos,
   283 préstamos (245 devoluciones, 66 multas),
   89 reservas y 170 ventas.
   ============================================================ */

-- persona (120 filas)
SET IDENTITY_INSERT dbo.persona ON;
INSERT INTO dbo.persona (id, nombre, segundo_nombre, apellido, segundo_apellido, correo, genero, fecha_nacimiento) VALUES
  (1001, N'Uriel', N'Rodrigo', N'Menchaca Quiñones', N'Garibay Rivas', N'uriel.menchacaquinones1001@example.com', N'M', '2002-09-15'),
  (1002, N'Débora', NULL, N'Alcaraz Mesa', N'Vega Partida', N'debora.alcarazmesa1002@example.com', N'F', '1961-06-21'),
  (1003, N'Marcela', NULL, N'Gálvez Bañuelos', N'Cazares Carrero', N'marcela.galvezbanuelos1003@example.com', N'F', '1998-05-23'),
  (1004, N'Matías', NULL, N'Xairo Belmonte Armenta', N'Saldivar Patiño', N'matias.xairobelmontearmenta1004@example.com', N'M', '2005-06-03'),
  (1005, N'José Emilio', NULL, N'Garay Chacón', N'Jaimes de Tamez', N'joseemilio.garaychacon1005@example.com', N'M', '2007-11-27'),
  (1006, N'Verónica', NULL, N'Mendoza de Huerta', N'Galindo de Orellana', N'veronica.mendozadehuerta1006@example.com', N'F', '1982-04-03'),
  (1007, N'Víctor', NULL, N'Rodarte Benítez', N'Gallegos Macías', N'victor.rodartebenitez1007@example.com', N'M', '2001-12-21'),
  (1008, N'Alondra Romina', NULL, N'Méndez Herrera', N'Xenia Briones', N'alondraromina.mendezherrera1008@example.com', N'F', '2002-06-03'),
  (1009, N'José María', N'Victor Manuel', N'Lebrón de Sedillo', N'Peres Peña', N'josemaria.lebrondesedillo1009@example.com', N'M', '2009-03-28'),
  (1010, N'Luis Ángel', NULL, N'Karam Correa', N'Villalpando Kano', N'luisangel.karamcorrea1010@example.com', N'M', '2002-04-21'),
  (1011, N'Victor Manuel', N'Alejandro', N'Monroy de Santana', N'Estévez de Vélez', N'victormanuel.monroydesantana1011@example.com', N'M', '1997-03-22'),
  (1012, N'Carolina', NULL, N'Collado de Noriega', N'Leyva Barraza', N'carolina.colladodenoriega1012@example.com', N'F', '1970-04-21'),
  (1013, N'Lucia', NULL, N'Almanza de Carrasco', N'Cervantes Ávalos', N'lucia.almanzadecarrasco1013@example.com', N'F', '1984-03-09'),
  (1014, N'Hugo', NULL, N'Carrion Muro', N'Santiago Ruelas', N'hugo.carrionmuro1014@example.com', N'M', '2011-09-12'),
  (1015, N'Cecilia', N'Camila', N'Rodarte Tejada', NULL, N'cecilia.rodartetejada1015@example.com', N'F', '1966-04-21'),
  (1016, N'Paola', NULL, N'Jaramillo de Delrío', N'Villagómez Nieves', N'paola.jaramillodedelrio1016@example.com', N'F', '2002-06-05'),
  (1017, N'Miguel Ángel', N'Benito', N'Anguiano Aragón', N'Gil Ojeda', N'miguelangel.anguianoaragon1017@example.com', N'M', '2002-06-03'),
  (1018, N'Laura', NULL, N'Quintero Naranjo', N'Yanes Munguía', N'laura.quinteronaranjo1018@example.com', N'F', '2018-12-27'),
  (1019, N'María de los Ángeles', N'Yaretzi', N'Salcido Campos', N'Garibay Valle', N'mariadelosangeles.salcidocampos1019@example.com', N'F', '1998-11-04'),
  (1020, N'Salvador', NULL, N'Sandoval Báez', N'Colón Zamarreno', N'salvador.sandovalbaez1020@example.com', N'M', '2004-05-18'),
  (1021, N'Rodrigo', NULL, N'Mares Yanes', N'Sanabria Palomo', N'rodrigo.maresyanes1021@example.com', N'M', '2002-06-12'),
  (1022, N'Ximena Guadalupe', NULL, N'Sáenz Carvajal', N'Rivera Benítez', N'ximenaguadalupe.saenzcarvajal1022@example.com', N'F', '2006-02-27'),
  (1023, N'Lorenzo', N'Erick', N'Zambrano Morales', NULL, N'lorenzo.zambranomorales1023@example.com', N'M', '1997-08-07'),
  (1024, N'Mario', N'Benjamín', N'Moya Flores', N'Benítez Chapa', N'mario.moyaflores1024@example.com', N'M', '2000-02-04'),
  (1025, N'Miguel Ángel', N'Alfredo', N'Bravo de Venegas', N'Lomeli Alejandro', N'miguelangel.bravodevenegas1025@example.com', N'M', '2015-11-12'),
  (1026, N'Saúl', N'Miguel', N'Tafoya Delgado', N'Zaragoza Hinojosa', N'saul.tafoyadelgado1026@example.com', N'M', '2003-12-05'),
  (1027, N'Daniela', NULL, N'Caldera Ríos', N'Rendón Rojas', N'daniela.calderarios1027@example.com', N'F', '2012-12-10'),
  (1028, N'Francisco Javier', NULL, N'Carranza Rodrígez', NULL, N'franciscojavier.carranzarodrigez1028@example.com', N'M', '2006-12-25'),
  (1029, N'José', N'Luis', N'Quinta Muñiz', N'Jaime Carrasco', N'jose.quintamuniz1029@example.com', N'M', '1945-08-12'),
  (1030, N'Camila', NULL, N'Palomino Ortega', N'Baca Marrero', N'camila.palominoortega1030@example.com', N'F', '1974-05-04'),
  (1031, N'Guadalupe', NULL, N'García Ferrer', NULL, N'guadalupe.garciaferrer1031@example.com', N'F', '2009-10-18'),
  (1032, N'Lucia', N'Clara', N'Perales de Xana', N'Pacheco Pizarro', N'lucia.peralesdexana1032@example.com', N'F', '1993-09-25'),
  (1033, N'Norma', N'Lilia', N'Zayas Delao', N'Ávalos Villaseñor', N'norma.zayasdelao1033@example.com', N'F', '1980-05-13'),
  (1034, N'Cecilia', NULL, N'Madrid Barajas', N'Riojas de Sosa', N'cecilia.madridbarajas1034@example.com', N'F', '2000-05-25'),
  (1035, N'Magdalena', N'María Fernanda', N'Sandoval Mateo', N'Kanzaki Villalobos', N'magdalena.sandovalmateo1035@example.com', N'F', '2013-10-16'),
  (1036, N'Sancho', NULL, N'Valverde de Bustos', N'Franco Soto', N'sancho.valverdedebustos1036@example.com', N'M', '2002-05-16'),
  (1037, N'Cristobal', NULL, N'Saldaña Villaseñor', NULL, N'cristobal.saldanavillasenor1037@example.com', N'M', '1995-11-10'),
  (1038, N'María de Jesús', N'Leticia', N'Zaragoza Gamboa', NULL, N'mariadejesus.zaragozagamboa1038@example.com', N'F', '2004-12-18'),
  (1039, N'Ana', NULL, N'Colunga Gaona', N'Segura Salcedo', N'ana.colungagaona1039@example.com', N'F', '2003-07-20'),
  (1040, N'Gerardo', NULL, N'Echevarría de Peña', N'Gómez de Olivo', N'gerardo.echevarriadepena1040@example.com', N'M', '2005-04-05'),
  (1041, N'Gabriela', N'Lola', N'Salgado Caldera', N'Tello Aguayo', N'gabriela.salgadocaldera1041@example.com', N'F', '1957-05-24'),
  (1042, N'María Guadalupe', N'Virginia', N'Carrasquillo Paz', N'Valdivia de Santiago', N'mariaguadalupe.carrasquillopaz1042@example.com', N'F', '2005-08-22'),
  (1043, N'Lucia', N'Eloisa', N'Rocha de Lozada', N'Alarcón Salinas', N'lucia.rochadelozada1043@example.com', N'F', '2005-11-06'),
  (1044, N'Esteban', NULL, N'Olvera Urrutia', NULL, N'esteban.olveraurrutia1044@example.com', N'M', '1995-08-21'),
  (1045, N'Isabel', NULL, N'Mejía Salgado', N'Farías de Lomeli', N'isabel.mejiasalgado1045@example.com', N'F', '2010-06-20'),
  (1046, N'Gregorio', N'Jose Daniel', N'Amaya Muñiz', N'Lira de Toro', N'gregorio.amayamuniz1046@example.com', N'M', '2001-08-17'),
  (1047, N'Juan', NULL, N'Ferrer Casárez', N'Juárez Pineda', N'juan.ferrercasarez1047@example.com', N'M', '2001-02-04'),
  (1048, N'Luis Ángel', NULL, N'Sauceda Arevalo', NULL, N'luisangel.saucedaarevalo1048@example.com', N'M', '1961-02-22'),
  (1049, N'Adela', N'Rosalia', N'Rosas Paredes', N'Gaitán Sepúlveda', N'adela.rosasparedes1049@example.com', N'F', '2006-11-16'),
  (1050, N'María de los Ángeles', N'Emily', N'Soria Gastélum', N'Casares de Araña', N'mariadelosangeles.soriagastelum1050@example.com', N'F', '2006-12-23'),
  (1051, N'Abraham', NULL, N'Benavides Kamat', N'Saavedra de Kano', N'abraham.benavideskamat1051@example.com', N'M', '2002-10-16'),
  (1052, N'Guillermina', N'Araceli', N'Saavedra Montes', N'Varela Navarro', N'guillermina.saavedramontes1052@example.com', N'F', '1968-11-26'),
  (1053, N'Mariano', N'Iker', N'Alvarado Delatorre', N'Loera Barrientos', N'mariano.alvaradodelatorre1053@example.com', N'M', '1993-12-19'),
  (1054, N'Naomi', NULL, N'Kuzmina de Salazar', N'Hernández Riojas', N'naomi.kuzminadesalazar1054@example.com', N'F', '1988-04-18'),
  (1055, N'José Emilio', NULL, N'Serrano Longoria', N'Domínguez Gil', N'joseemilio.serranolongoria1055@example.com', N'M', '2003-12-05'),
  (1056, N'Catalina', N'Zoe', N'Cepeda Meza', N'Cazares Pichardo', N'catalina.cepedameza1056@example.com', N'F', '2008-04-10'),
  (1057, N'Josefina', NULL, N'Becerra Garay', N'Castañeda Franco', N'josefina.becerragaray1057@example.com', N'F', '2002-12-13'),
  (1058, N'Ana Luisa', N'Elvira', N'Carrera de Delapaz', N'Bravo Heredia', N'analuisa.carreradedelapaz1058@example.com', N'F', '2005-10-19'),
  (1059, N'Marta', NULL, N'Rodríguez Alcala', N'Mascareñas Domínguez', N'marta.rodriguezalcala1059@example.com', N'F', '2009-07-08'),
  (1060, N'Gregorio', NULL, N'Kara Sanches', N'Garay de Saiz', N'gregorio.karasanches1060@example.com', N'M', '2016-07-21'),
  (1061, N'Graciela', NULL, N'Quiñónez de Xairo Belmonte', N'Paredes Gallegos', N'graciela.quinonezdexairobelmonte1061@example.com', N'F', '2010-05-10'),
  (1062, N'Evelyn', N'Yamileth', N'Molina Ceballos', NULL, N'evelyn.molinaceballos1062@example.com', N'F', '1968-07-24'),
  (1063, N'Florencia', NULL, N'Patiño Bañuelos', N'Solorio Caballero', N'florencia.patinobanuelos1063@example.com', N'F', '2008-06-10'),
  (1064, N'Bernardo', NULL, N'Terrazas Gallegos', NULL, N'bernardo.terrazasgallegos1064@example.com', N'M', '2017-01-10'),
  (1065, N'Elena', NULL, N'Griego Ochoa', NULL, N'elena.griegoochoa1065@example.com', N'F', '2002-01-15'),
  (1066, N'Barbara', N'Juana', N'Cerda Verdugo', N'Deleón Benítez', N'barbara.cerdaverdugo1066@example.com', N'F', '1985-11-07'),
  (1067, N'Juan Pablo', NULL, N'Zamarripa Figueroa', NULL, N'juanpablo.zamarripafigueroa1067@example.com', N'M', '2008-07-18'),
  (1068, N'Eloisa', N'Paola', N'Iglesias de Heredia', N'Beltrán Tafoya', N'eloisa.iglesiasdeheredia1068@example.com', N'F', '1987-07-29'),
  (1069, N'Melissa', N'Liliana', N'Peres Quiñones', N'Espinosa Salcedo', N'melissa.peresquinones1069@example.com', N'F', '2003-07-28'),
  (1070, N'Andrés', NULL, N'Pabón Márquez', N'Prado Bermúdez', N'andres.pabonmarquez1070@example.com', N'M', '1994-07-06'),
  (1071, N'Débora', NULL, N'Aparicio Cervantes', N'Alonso de Castañeda', N'debora.apariciocervantes1071@example.com', N'F', '2009-10-06'),
  (1072, N'Vanessa', NULL, N'Kranz sans de Alcaraz', N'Tello Godoy', N'vanessa.kranzsansdealcaraz1072@example.com', N'F', '2008-12-30'),
  (1073, N'Ricardo', N'Manuel', N'Padilla Escobar', N'Lomeli Alcala', N'ricardo.padillaescobar1073@example.com', N'M', '2000-05-01'),
  (1074, N'Javier', N'Jesús', N'Munguía de Valle', N'Fonseca Camacho', N'javier.munguiadevalle1074@example.com', N'M', '1984-02-10'),
  (1075, N'Valeria', NULL, N'Pabón Archuleta', N'Trejo Muñoz', N'valeria.pabonarchuleta1075@example.com', N'F', '1968-07-26'),
  (1076, N'Barbara', NULL, N'Arredondo de Xacon', N'Krauel natera Luevano', N'barbara.arredondodexacon1076@example.com', N'F', '1958-10-27'),
  (1077, N'Ana Luisa', NULL, N'Medina Cabán', N'Sánchez Carrera', N'analuisa.medinacaban1077@example.com', N'F', '1979-07-23'),
  (1078, N'Benjamín', NULL, N'Suárez de Vásquez', NULL, N'benjamin.suarezdevasquez1078@example.com', N'M', '2001-02-05'),
  (1079, N'Octavio', NULL, N'Lucero de Anaya', N'Delacrúz Matos', N'octavio.lucerodeanaya1079@example.com', N'M', '1970-07-28'),
  (1080, N'Renata', N'Manuela', N'Gastélum Dávila', N'Burgos Ceballos', N'renata.gastelumdavila1080@example.com', N'F', '2002-01-14'),
  (1081, N'Carlos', NULL, N'Salcedo Velázquez', N'Olvera Gollum', N'carlos.salcedovelazquez1081@example.com', N'M', '1984-07-10'),
  (1082, N'Guadalupe', N'Rosalia', N'Matías Vaca', N'Zavala Galindo', N'guadalupe.matiasvaca1082@example.com', N'F', '2002-01-24'),
  (1083, N'Liliana', N'Lucia', N'Mireles Lugo', N'Juárez Garay', N'liliana.mireleslugo1083@example.com', N'F', '2007-12-03'),
  (1084, N'Sancho', NULL, N'Quintairos Terán', N'Tijerina de Anda', N'sancho.quintairosteran1084@example.com', N'M', '2003-08-02'),
  (1085, N'Yaretzi', N'Esperanza', N'Pedroza Carmona', N'Zamarripa de Quiñónez', N'yaretzi.pedrozacarmona1085@example.com', N'F', '2000-01-20'),
  (1086, N'Uriel', NULL, N'Robles de Zúñiga', N'Sánchez Ontiveros', N'uriel.roblesdezuniga1086@example.com', N'M', '1944-11-25'),
  (1087, N'Lilia', N'Lilia', N'Velázquez Cordero', N'Concepción Huixtlacatl', N'lilia.velazquezcordero1087@example.com', N'F', '2008-02-23'),
  (1088, N'Cristobal', NULL, N'Serna Valdés', N'Fajardo Cisneros', N'cristobal.sernavaldes1088@example.com', N'M', '1950-03-18'),
  (1089, N'Guillermina', NULL, N'Negrón Tamez', N'Padrón de Corral', N'guillermina.negrontamez1089@example.com', N'F', '2001-03-01'),
  (1090, N'Dolores', NULL, N'Solorzano Quiros', NULL, N'dolores.solorzanoquiros1090@example.com', N'F', '1993-04-22'),
  (1091, N'Elena', NULL, N'Tejada Chacón', NULL, N'elena.tejadachacon1091@example.com', N'F', '1990-07-02'),
  (1092, N'Guillermina', N'Sonia', N'Valdez Xenia', NULL, N'guillermina.valdezxenia1092@example.com', N'F', '2003-11-16'),
  (1093, N'Cristobal', N'Juan Carlos', N'Castañeda Rubio', N'Candelaria Godínez', N'cristobal.castanedarubio1093@example.com', N'M', '2006-12-21'),
  (1094, N'Esmeralda', NULL, N'Rentería Delgado', N'Yago Acevedo', N'esmeralda.renteriadelgado1094@example.com', N'F', '2010-06-29'),
  (1095, N'Sebastian', N'Benjamín', N'Echevarría Mares', N'Parra Báez', N'sebastian.echevarriamares1095@example.com', N'M', '2005-08-18'),
  (1096, N'Elisa', N'Dorotea', N'Loera Corral', N'Kardache soto Yanes', N'elisa.loeracorral1096@example.com', N'F', '1972-09-08'),
  (1097, N'Eduardo', N'Emmanuel', N'Flores Magaña', N'Sanabria Marroquín', N'eduardo.floresmagana1097@example.com', N'M', '1968-10-17'),
  (1098, N'Rosalia', NULL, N'Nava Lovato', N'Salas Garay', N'rosalia.navalovato1098@example.com', N'F', '2000-08-05'),
  (1099, N'Patricia', NULL, N'Cortez Ramírez', N'Cantú Linares', N'patricia.cortezramirez1099@example.com', N'F', '2005-05-03'),
  (1100, N'Virginia', N'Dorotea', N'Fonseca Zavala', N'Padrón Rincón', N'virginia.fonsecazavala1100@example.com', N'F', '1968-09-04'),
  (1101, N'Elizabeth', NULL, N'Quintanilla Cervantes', N'Quiroz Meza', N'elizabeth.quintanillacervantes1101@example.com', N'F', '2000-04-02'),
  (1102, N'Emmanuel', N'Luis Miguel', N'Osorio Carrasquillo', N'Otero Camarillo', N'emmanuel.osoriocarrasquillo1102@example.com', N'M', '1972-03-27'),
  (1103, N'José Luis', N'Alexis', N'Galarza Arriaga', N'Osorio Yunta', N'joseluis.galarzaarriaga1103@example.com', N'M', '1996-09-11'),
  (1104, N'Jorge', NULL, N'Madrigal Curiel', N'Krauel natera de Villalpando', N'jorge.madrigalcuriel1104@example.com', N'M', '1998-06-13'),
  (1105, N'Samuel', NULL, N'Mondragón Tejeda', N'Espinoza Tórrez', N'samuel.mondragontejeda1105@example.com', N'M', '2012-08-19'),
  (1106, N'Luis Ángel', NULL, N'Pabón Ochoa', N'Aguayo Villa', N'luisangel.pabonochoa1106@example.com', N'M', '2000-04-28'),
  (1107, N'María Eugenia', NULL, N'Castañeda Mireles', N'Barela de Ayala', N'mariaeugenia.castanedamireles1107@example.com', N'F', '2011-04-11'),
  (1108, N'Francisca', NULL, N'Ojeda Sandoval', N'Loya Chacón', N'francisca.ojedasandoval1108@example.com', N'F', '1992-03-04'),
  (1109, N'Kimberly', N'Liliana', N'Barajas Adame', N'Jimínez Huerta', N'kimberly.barajasadame1109@example.com', N'F', '2004-04-07'),
  (1110, N'Josefina', N'Sofia', N'Benavides Gaona', NULL, N'josefina.benavidesgaona1110@example.com', N'F', '2019-03-16'),
  (1111, N'Camila', NULL, N'Muro Angulo', N'Otero Regalado', N'camila.muroangulo1111@example.com', N'F', '2001-09-18'),
  (1112, N'María Luisa', N'Dorotea', N'Koenig Pedraza', N'Kortajarena Gamez', N'marialuisa.koenigpedraza1112@example.com', N'F', '2017-08-30'),
  (1113, N'Kevin', N'Ivan', N'Cortez Lozada', N'Bahena Madrigal', N'kevin.cortezlozada1113@example.com', N'M', '1973-04-13'),
  (1114, N'Maximiliano', N'Ricardo', N'Alcántar Lomeli', N'Parra Vallejo', N'maximiliano.alcantarlomeli1114@example.com', N'M', '2003-04-28'),
  (1115, N'Hernán', NULL, N'Casárez Barrera', N'Kamal Saldaña', N'hernan.casarezbarrera1115@example.com', N'M', '1961-03-22'),
  (1116, N'Marcos', N'Rafael', N'Quintero Cadena', N'Luevano Xairo Belmonte', N'marcos.quinterocadena1116@example.com', N'M', '2008-02-12'),
  (1117, N'Juan Pablo', N'Sancho', N'Sierra Ochoa', N'Cortez de Rojas', N'juanpablo.sierraochoa1117@example.com', N'M', '2004-03-26'),
  (1118, N'Alexander', NULL, N'Barrera Acevedo', N'Coronado Berríos', N'alexander.barreraacevedo1118@example.com', N'M', '1990-05-19'),
  (1119, N'Lourdes', NULL, N'Naranjo Rendón', N'Quesada Otero', N'lourdes.naranjorendon1119@example.com', N'F', '2004-10-16'),
  (1120, N'Luis Ángel', NULL, N'Cotto Xana', N'Amador Verdugo', N'luisangel.cottoxana1120@example.com', N'M', '2007-01-19');
SET IDENTITY_INSERT dbo.persona OFF;
GO

-- telefono (158 filas)
INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES
  (N'+504 3850-7658', 1001, N'P'),
  (N'+504 9859-9668', 1002, N'P'),
  (N'+504 2960-1400', 1002, N'F'),
  (N'+504 3981-3829', 1003, N'P'),
  (N'+504 9983-5818', 1004, N'P'),
  (N'+504 2995-5544', 1004, N'F'),
  (N'+504 8898-1763', 1005, N'P'),
  (N'+504 8257-1257', 1006, N'P'),
  (N'+504 7213-5637', 1006, N'L'),
  (N'+504 3326-6775', 1007, N'P'),
  (N'+504 8363-8698', 1007, N'L'),
  (N'+504 7117-2537', 1008, N'P'),
  (N'+504 8931-5683', 1009, N'P'),
  (N'+504 8201-5814', 1010, N'P'),
  (N'+504 7662-6713', 1010, N'L'),
  (N'+504 3831-6103', 1011, N'P'),
  (N'+504 2210-3064', 1011, N'F'),
  (N'+504 9804-7491', 1012, N'P'),
  (N'+504 7836-2576', 1012, N'L'),
  (N'+504 7945-7877', 1013, N'P'),
  (N'+504 7156-6924', 1014, N'P'),
  (N'+504 3587-2230', 1014, N'L'),
  (N'+504 9643-2524', 1015, N'P'),
  (N'+504 3132-5140', 1016, N'P'),
  (N'+504 2120-1964', 1016, N'F'),
  (N'+504 3873-8234', 1017, N'P'),
  (N'+504 8323-4723', 1018, N'P'),
  (N'+504 7247-4744', 1019, N'P'),
  (N'+504 3384-7252', 1020, N'P'),
  (N'+504 3243-5356', 1021, N'P'),
  (N'+504 3694-1292', 1022, N'P'),
  (N'+504 2529-5644', 1022, N'F'),
  (N'+504 9801-2253', 1023, N'P'),
  (N'+504 9830-4011', 1023, N'L'),
  (N'+504 8305-3454', 1024, N'P'),
  (N'+504 2663-7102', 1024, N'F'),
  (N'+504 3449-7485', 1025, N'P'),
  (N'+504 9410-6861', 1026, N'P'),
  (N'+504 9604-6537', 1026, N'L'),
  (N'+504 3788-7207', 1027, N'P'),
  (N'+504 7577-4324', 1028, N'P'),
  (N'+504 7852-3547', 1029, N'P'),
  (N'+504 2970-2673', 1029, N'F'),
  (N'+504 7534-8453', 1030, N'P'),
  (N'+504 2607-4879', 1030, N'F'),
  (N'+504 9384-2654', 1031, N'P'),
  (N'+504 7213-2779', 1032, N'P'),
  (N'+504 9972-5140', 1033, N'P'),
  (N'+504 3753-8165', 1033, N'L'),
  (N'+504 3487-5237', 1034, N'P'),
  (N'+504 9705-2934', 1035, N'P'),
  (N'+504 3744-2820', 1036, N'P'),
  (N'+504 2738-8131', 1036, N'F'),
  (N'+504 8110-4692', 1037, N'P'),
  (N'+504 9968-7334', 1038, N'P'),
  (N'+504 7718-6057', 1039, N'P'),
  (N'+504 2810-9350', 1039, N'F'),
  (N'+504 8447-1213', 1040, N'P'),
  (N'+504 9767-7566', 1041, N'P'),
  (N'+504 8721-3693', 1042, N'P'),
  (N'+504 7394-9653', 1043, N'P'),
  (N'+504 7544-5625', 1044, N'P'),
  (N'+504 7681-3385', 1045, N'P'),
  (N'+504 8739-9029', 1046, N'P'),
  (N'+504 8673-8224', 1047, N'P'),
  (N'+504 7502-7738', 1048, N'P'),
  (N'+504 8172-5194', 1049, N'P'),
  (N'+504 8867-4623', 1050, N'P'),
  (N'+504 2840-1143', 1050, N'F'),
  (N'+504 3436-8046', 1051, N'P'),
  (N'+504 3110-3806', 1052, N'P'),
  (N'+504 8655-6154', 1052, N'L'),
  (N'+504 7769-8018', 1053, N'P'),
  (N'+504 9263-3710', 1054, N'P'),
  (N'+504 8395-7484', 1055, N'P'),
  (N'+504 9926-4159', 1056, N'P'),
  (N'+504 3618-6646', 1057, N'P'),
  (N'+504 8952-4592', 1058, N'P'),
  (N'+504 3122-8686', 1059, N'P'),
  (N'+504 9106-1628', 1060, N'P'),
  (N'+504 9388-5927', 1061, N'P'),
  (N'+504 7146-1811', 1062, N'P'),
  (N'+504 8604-5875', 1063, N'P'),
  (N'+504 2371-9920', 1063, N'F'),
  (N'+504 7660-8932', 1064, N'P'),
  (N'+504 9422-9790', 1064, N'L'),
  (N'+504 9121-4035', 1065, N'P'),
  (N'+504 2826-8823', 1065, N'F'),
  (N'+504 9740-7652', 1066, N'P'),
  (N'+504 8207-8985', 1067, N'P'),
  (N'+504 9843-6450', 1067, N'L'),
  (N'+504 8492-2891', 1068, N'P'),
  (N'+504 9144-8960', 1069, N'P'),
  (N'+504 3478-4596', 1070, N'P'),
  (N'+504 3886-3390', 1071, N'P'),
  (N'+504 3324-6136', 1072, N'P'),
  (N'+504 7398-2145', 1073, N'P'),
  (N'+504 3154-6624', 1073, N'L'),
  (N'+504 7748-1072', 1074, N'P'),
  (N'+504 8345-8869', 1075, N'P'),
  (N'+504 3948-5113', 1075, N'L'),
  (N'+504 9498-3166', 1076, N'P'),
  (N'+504 7115-1866', 1077, N'P'),
  (N'+504 8424-2662', 1078, N'P'),
  (N'+504 9275-5424', 1079, N'P'),
  (N'+504 7232-1316', 1080, N'P'),
  (N'+504 2449-2051', 1080, N'F'),
  (N'+504 7920-6497', 1081, N'P'),
  (N'+504 9249-8224', 1082, N'P'),
  (N'+504 7599-1387', 1083, N'P'),
  (N'+504 7964-1756', 1084, N'P'),
  (N'+504 7189-4143', 1084, N'L'),
  (N'+504 9318-1782', 1085, N'P'),
  (N'+504 3804-9556', 1086, N'P'),
  (N'+504 8418-3545', 1087, N'P'),
  (N'+504 7789-3724', 1088, N'P'),
  (N'+504 8221-7268', 1089, N'P'),
  (N'+504 8380-8433', 1090, N'P'),
  (N'+504 8975-5818', 1091, N'P'),
  (N'+504 3547-6843', 1092, N'P'),
  (N'+504 3316-5715', 1093, N'P'),
  (N'+504 3830-6870', 1093, N'L'),
  (N'+504 3744-2667', 1094, N'P'),
  (N'+504 2950-2787', 1094, N'F'),
  (N'+504 8446-2203', 1095, N'P'),
  (N'+504 7177-1106', 1096, N'P'),
  (N'+504 9678-5637', 1097, N'P'),
  (N'+504 3318-2053', 1098, N'P'),
  (N'+504 3420-1300', 1099, N'P'),
  (N'+504 9963-3226', 1100, N'P'),
  (N'+504 9336-9876', 1101, N'P'),
  (N'+504 3119-6229', 1102, N'P'),
  (N'+504 2330-3814', 1102, N'F'),
  (N'+504 3836-9774', 1103, N'P'),
  (N'+504 8524-7870', 1104, N'P'),
  (N'+504 2707-1933', 1104, N'F'),
  (N'+504 8409-8425', 1105, N'P'),
  (N'+504 2393-3515', 1105, N'F'),
  (N'+504 3343-6975', 1106, N'P'),
  (N'+504 3298-1083', 1107, N'P'),
  (N'+504 9334-5316', 1108, N'P'),
  (N'+504 8670-4587', 1108, N'L'),
  (N'+504 7431-1043', 1109, N'P'),
  (N'+504 8178-3181', 1110, N'P'),
  (N'+504 9252-2938', 1110, N'L'),
  (N'+504 9424-1376', 1111, N'P'),
  (N'+504 9167-9362', 1111, N'L'),
  (N'+504 8993-3582', 1112, N'P'),
  (N'+504 3477-6660', 1113, N'P'),
  (N'+504 8679-3098', 1114, N'P'),
  (N'+504 3872-1934', 1115, N'P'),
  (N'+504 8405-8814', 1116, N'P'),
  (N'+504 3841-1190', 1117, N'P'),
  (N'+504 8927-2992', 1118, N'P'),
  (N'+504 2356-8243', 1118, N'F'),
  (N'+504 8644-1603', 1119, N'P'),
  (N'+504 3605-7704', 1120, N'P'),
  (N'+504 2521-6904', 1120, N'F');
GO

-- cliente (120 filas)
SET IDENTITY_INSERT dbo.cliente ON;
INSERT INTO dbo.cliente (id, fecha_registro, persona_id, tipo_cliente_id) VALUES
  (1001, '2025-03-29', 1001, 1),
  (1002, '2026-08-26', 1002, 12),
  (1003, '2025-11-19', 1003, 7),
  (1004, '2025-03-01', 1004, 1),
  (1005, '2025-10-25', 1005, 6),
  (1006, '2025-10-08', 1006, 2),
  (1007, '2025-04-09', 1007, 1),
  (1008, '2025-07-13', 1008, 1),
  (1009, '2026-07-29', 1009, 1),
  (1010, '2025-08-13', 1010, 1),
  (1011, '2026-01-11', 1011, 11),
  (1012, '2025-05-13', 1012, 2),
  (1013, '2025-05-30', 1013, 11),
  (1014, '2025-04-26', 1014, 6),
  (1015, '2025-07-23', 1015, 7),
  (1016, '2026-11-05', 1016, 1),
  (1017, '2026-01-18', 1017, 12),
  (1018, '2026-03-19', 1018, 5),
  (1019, '2026-02-07', 1019, 13),
  (1020, '2025-11-11', 1020, 1),
  (1021, '2026-10-18', 1021, 6),
  (1022, '2025-08-21', 1022, 1),
  (1023, '2025-08-22', 1023, 2),
  (1024, '2025-06-14', 1024, 7),
  (1025, '2025-05-15', 1025, 5),
  (1026, '2026-01-02', 1026, 7),
  (1027, '2026-01-14', 1027, 6),
  (1028, '2025-05-31', 1028, 6),
  (1029, '2025-08-31', 1029, 4),
  (1030, '2026-10-08', 1030, 2),
  (1031, '2026-01-12', 1031, 6),
  (1032, '2025-03-06', 1032, 3),
  (1033, '2025-04-01', 1033, 12),
  (1034, '2026-09-30', 1034, 1),
  (1035, '2025-07-10', 1035, 6),
  (1036, '2026-05-16', 1036, 6),
  (1037, '2026-08-29', 1037, 7),
  (1038, '2026-10-28', 1038, 1),
  (1039, '2025-12-15', 1039, 6),
  (1040, '2026-10-30', 1040, 1),
  (1041, '2025-08-16', 1041, 4),
  (1042, '2025-05-06', 1042, 1),
  (1043, '2026-01-06', 1043, 1),
  (1044, '2026-09-28', 1044, 7),
  (1045, '2026-06-08', 1045, 1),
  (1046, '2025-12-12', 1046, 1),
  (1047, '2026-08-29', 1047, 1),
  (1048, '2026-11-02', 1048, 4),
  (1049, '2025-09-24', 1049, 1),
  (1050, '2026-01-29', 1050, 6),
  (1051, '2026-10-31', 1051, 1),
  (1052, '2026-08-11', 1052, 11),
  (1053, '2025-12-01', 1053, 11),
  (1054, '2026-05-24', 1054, 12),
  (1055, '2026-02-19', 1055, 1),
  (1056, '2026-09-25', 1056, 6),
  (1057, '2026-09-12', 1057, 6),
  (1058, '2026-05-29', 1058, 1),
  (1059, '2025-08-06', 1059, 1),
  (1060, '2025-05-24', 1060, 5),
  (1061, '2026-10-25', 1061, 1),
  (1062, '2026-02-15', 1062, 2),
  (1063, '2026-05-21', 1063, 1),
  (1064, '2026-04-29', 1064, 5),
  (1065, '2025-04-22', 1065, 1),
  (1066, '2026-07-23', 1066, 2),
  (1067, '2026-09-13', 1067, 1),
  (1068, '2025-07-22', 1068, 7),
  (1069, '2026-02-17', 1069, 1),
  (1070, '2025-04-16', 1070, 3),
  (1071, '2025-06-01', 1071, 1),
  (1072, '2025-07-14', 1072, 1),
  (1073, '2026-05-27', 1073, 1),
  (1074, '2026-08-15', 1074, 7),
  (1075, '2026-07-11', 1075, 2),
  (1076, '2026-04-25', 1076, 4),
  (1077, '2026-08-10', 1077, 7),
  (1078, '2025-04-23', 1078, 6),
  (1079, '2025-06-11', 1079, 12),
  (1080, '2026-08-20', 1080, 1),
  (1081, '2025-05-29', 1081, 7),
  (1082, '2026-08-11', 1082, 1),
  (1083, '2026-08-06', 1083, 1),
  (1084, '2026-11-08', 1084, 6),
  (1085, '2025-11-28', 1085, 13),
  (1086, '2025-09-17', 1086, 4),
  (1087, '2026-04-05', 1087, 1),
  (1088, '2026-04-13', 1088, 4),
  (1089, '2025-03-06', 1089, 12),
  (1090, '2025-12-18', 1090, 2),
  (1091, '2026-06-29', 1091, 7),
  (1092, '2026-10-02', 1092, 7),
  (1093, '2026-03-05', 1093, 6),
  (1094, '2026-03-10', 1094, 1),
  (1095, '2026-01-14', 1095, 1),
  (1096, '2025-05-25', 1096, 2),
  (1097, '2026-09-19', 1097, 2),
  (1098, '2025-05-11', 1098, 1),
  (1099, '2025-12-14', 1099, 1),
  (1100, '2025-12-20', 1100, 11),
  (1101, '2026-01-12', 1101, 11),
  (1102, '2025-07-20', 1102, 2),
  (1103, '2025-06-01', 1103, 2),
  (1104, '2025-09-04', 1104, 7),
  (1105, '2025-05-29', 1105, 6),
  (1106, '2026-08-13', 1106, 1),
  (1107, '2025-06-05', 1107, 6),
  (1108, '2026-02-11', 1108, 2),
  (1109, '2026-10-15', 1109, 1),
  (1110, '2026-04-10', 1110, 5),
  (1111, '2026-10-23', 1111, 1),
  (1112, '2026-03-20', 1112, 5),
  (1113, '2025-07-05', 1113, 7),
  (1114, '2026-09-15', 1114, 1),
  (1115, '2026-01-11', 1115, 3),
  (1116, '2025-12-25', 1116, 1),
  (1117, '2025-07-10', 1117, 1),
  (1118, '2025-11-18', 1118, 3),
  (1119, '2025-09-20', 1119, 1),
  (1120, '2026-09-24', 1120, 1);
SET IDENTITY_INSERT dbo.cliente OFF;
GO

-- credencial (120 filas)
INSERT INTO dbo.credencial (fecha_registro, fecha_vencimiento, estado, cliente_id, empleado_id) VALUES
  ('2025-03-29', '2026-03-29', N'VENCIDA', 1001, 1),
  ('2026-08-26', '2027-08-26', N'ACTIVA', 1002, 24),
  ('2025-11-19', '2026-11-19', N'VENCIDA', 1003, 3),
  ('2025-03-01', '2026-03-01', N'VENCIDA', 1004, 10),
  ('2025-10-25', '2026-10-25', N'VENCIDA', 1005, 14),
  ('2025-10-08', '2026-10-08', N'VENCIDA', 1006, 18),
  ('2025-04-09', '2026-04-09', N'VENCIDA', 1007, 18),
  ('2025-07-13', '2026-07-13', N'VENCIDA', 1008, 21),
  ('2026-07-29', '2027-07-29', N'ACTIVA', 1009, 4),
  ('2025-08-13', '2026-08-13', N'VENCIDA', 1010, 29),
  ('2026-01-11', '2027-01-11', N'ACTIVA', 1011, 30),
  ('2025-05-13', '2026-05-13', N'VENCIDA', 1012, 19),
  ('2025-05-30', '2026-05-30', N'VENCIDA', 1013, 20),
  ('2025-04-26', '2026-04-26', N'SUSPENDIDA', 1014, 21),
  ('2025-07-23', '2026-07-23', N'VENCIDA', 1015, 20),
  ('2026-11-05', '2027-11-05', N'ACTIVA', 1016, 20),
  ('2026-01-18', '2027-01-18', N'ACTIVA', 1017, 22),
  ('2026-03-19', '2027-03-19', N'ACTIVA', 1018, 22),
  ('2026-02-07', '2027-02-07', N'ACTIVA', 1019, 15),
  ('2025-11-11', '2026-11-11', N'VENCIDA', 1020, 19),
  ('2026-10-18', '2027-10-18', N'ACTIVA', 1021, 30),
  ('2025-08-21', '2026-08-21', N'VENCIDA', 1022, 17),
  ('2025-08-22', '2026-08-22', N'VENCIDA', 1023, 22),
  ('2025-06-14', '2026-06-14', N'VENCIDA', 1024, 30),
  ('2025-05-15', '2026-05-15', N'VENCIDA', 1025, 4),
  ('2026-01-02', '2027-01-02', N'ACTIVA', 1026, 21),
  ('2026-01-14', '2027-01-14', N'ACTIVA', 1027, 30),
  ('2025-05-31', '2026-05-31', N'VENCIDA', 1028, 12),
  ('2025-08-31', '2026-08-31', N'VENCIDA', 1029, 26),
  ('2026-10-08', '2027-10-08', N'ACTIVA', 1030, 1),
  ('2026-01-12', '2027-01-12', N'ACTIVA', 1031, 1),
  ('2025-03-06', '2026-03-06', N'VENCIDA', 1032, 6),
  ('2025-04-01', '2026-04-01', N'VENCIDA', 1033, 15),
  ('2026-09-30', '2027-09-30', N'ACTIVA', 1034, 18),
  ('2025-07-10', '2026-07-10', N'VENCIDA', 1035, 30),
  ('2026-05-16', '2027-05-16', N'ACTIVA', 1036, 11),
  ('2026-08-29', '2027-08-29', N'SUSPENDIDA', 1037, 8),
  ('2026-10-28', '2027-10-28', N'ACTIVA', 1038, 2),
  ('2025-12-15', '2026-12-15', N'ACTIVA', 1039, 22),
  ('2026-10-30', '2027-10-30', N'ACTIVA', 1040, 21),
  ('2025-08-16', '2026-08-16', N'VENCIDA', 1041, 2),
  ('2025-05-06', '2026-05-06', N'SUSPENDIDA', 1042, 16),
  ('2026-01-06', '2027-01-06', N'ACTIVA', 1043, 15),
  ('2026-09-28', '2027-09-28', N'ACTIVA', 1044, 10),
  ('2026-06-08', '2027-06-08', N'ACTIVA', 1045, 1),
  ('2025-12-12', '2026-12-12', N'ACTIVA', 1046, 21),
  ('2026-08-29', '2027-08-29', N'ACTIVA', 1047, 17),
  ('2026-11-02', '2027-11-02', N'ACTIVA', 1048, 14),
  ('2025-09-24', '2026-09-24', N'VENCIDA', 1049, 20),
  ('2026-01-29', '2027-01-29', N'ACTIVA', 1050, 11),
  ('2026-10-31', '2027-10-31', N'ACTIVA', 1051, 25),
  ('2026-08-11', '2027-08-11', N'ACTIVA', 1052, 11),
  ('2025-12-01', '2026-12-01', N'ACTIVA', 1053, 27),
  ('2026-05-24', '2027-05-24', N'ACTIVA', 1054, 4),
  ('2026-02-19', '2027-02-19', N'ACTIVA', 1055, 17),
  ('2026-09-25', '2027-09-25', N'ACTIVA', 1056, 12),
  ('2026-09-12', '2027-09-12', N'ACTIVA', 1057, 5),
  ('2026-05-29', '2027-05-29', N'ACTIVA', 1058, 26),
  ('2025-08-06', '2026-08-06', N'VENCIDA', 1059, 26),
  ('2025-05-24', '2026-05-24', N'VENCIDA', 1060, 12),
  ('2026-10-25', '2027-10-25', N'ACTIVA', 1061, 11),
  ('2026-02-15', '2027-02-15', N'ACTIVA', 1062, 25),
  ('2026-05-21', '2027-05-21', N'ACTIVA', 1063, 8),
  ('2026-04-29', '2027-04-29', N'ACTIVA', 1064, 20),
  ('2025-04-22', '2026-04-22', N'VENCIDA', 1065, 5),
  ('2026-07-23', '2027-07-23', N'ACTIVA', 1066, 28),
  ('2026-09-13', '2027-09-13', N'ACTIVA', 1067, 10),
  ('2025-07-22', '2026-07-22', N'VENCIDA', 1068, 9),
  ('2026-02-17', '2027-02-17', N'ACTIVA', 1069, 25),
  ('2025-04-16', '2026-04-16', N'VENCIDA', 1070, 8),
  ('2025-06-01', '2026-06-01', N'SUSPENDIDA', 1071, 6),
  ('2025-07-14', '2026-07-14', N'VENCIDA', 1072, 3),
  ('2026-05-27', '2027-05-27', N'ACTIVA', 1073, 15),
  ('2026-08-15', '2027-08-15', N'ACTIVA', 1074, 25),
  ('2026-07-11', '2027-07-11', N'ACTIVA', 1075, 13),
  ('2026-04-25', '2027-04-25', N'ACTIVA', 1076, 10),
  ('2026-08-10', '2027-08-10', N'ACTIVA', 1077, 7),
  ('2025-04-23', '2026-04-23', N'VENCIDA', 1078, 6),
  ('2025-06-11', '2026-06-11', N'VENCIDA', 1079, 20),
  ('2026-08-20', '2027-08-20', N'ACTIVA', 1080, 6),
  ('2025-05-29', '2026-05-29', N'VENCIDA', 1081, 15),
  ('2026-08-11', '2027-08-11', N'ACTIVA', 1082, 8),
  ('2026-08-06', '2027-08-06', N'ACTIVA', 1083, 6),
  ('2026-11-08', '2027-11-08', N'ACTIVA', 1084, 2),
  ('2025-11-28', '2026-11-28', N'VENCIDA', 1085, 8),
  ('2025-09-17', '2026-09-17', N'VENCIDA', 1086, 27),
  ('2026-04-05', '2027-04-05', N'ACTIVA', 1087, 21),
  ('2026-04-13', '2027-04-13', N'ACTIVA', 1088, 22),
  ('2025-03-06', '2026-03-06', N'VENCIDA', 1089, 3),
  ('2025-12-18', '2026-12-18', N'ACTIVA', 1090, 26),
  ('2026-06-29', '2027-06-29', N'ACTIVA', 1091, 15),
  ('2026-10-02', '2027-10-02', N'ACTIVA', 1092, 19),
  ('2026-03-05', '2027-03-05', N'ACTIVA', 1093, 1),
  ('2026-03-10', '2027-03-10', N'ACTIVA', 1094, 1),
  ('2026-01-14', '2027-01-14', N'ACTIVA', 1095, 20),
  ('2025-05-25', '2026-05-25', N'VENCIDA', 1096, 12),
  ('2026-09-19', '2027-09-19', N'ACTIVA', 1097, 16),
  ('2025-05-11', '2026-05-11', N'VENCIDA', 1098, 24),
  ('2025-12-14', '2026-12-14', N'ACTIVA', 1099, 19),
  ('2025-12-20', '2026-12-20', N'ACTIVA', 1100, 8),
  ('2026-01-12', '2027-01-12', N'ACTIVA', 1101, 12),
  ('2025-07-20', '2026-07-20', N'VENCIDA', 1102, 8),
  ('2025-06-01', '2026-06-01', N'VENCIDA', 1103, 30),
  ('2025-09-04', '2026-09-04', N'VENCIDA', 1104, 12),
  ('2025-05-29', '2026-05-29', N'VENCIDA', 1105, 29),
  ('2026-08-13', '2027-08-13', N'ACTIVA', 1106, 2),
  ('2025-06-05', '2026-06-05', N'VENCIDA', 1107, 2),
  ('2026-02-11', '2027-02-11', N'ACTIVA', 1108, 28),
  ('2026-10-15', '2027-10-15', N'ACTIVA', 1109, 22),
  ('2026-04-10', '2027-04-10', N'ACTIVA', 1110, 1),
  ('2026-10-23', '2027-10-23', N'ACTIVA', 1111, 14),
  ('2026-03-20', '2027-03-20', N'ACTIVA', 1112, 20),
  ('2025-07-05', '2026-07-05', N'VENCIDA', 1113, 1),
  ('2026-09-15', '2027-09-15', N'ACTIVA', 1114, 29),
  ('2026-01-11', '2027-01-11', N'ACTIVA', 1115, 8),
  ('2025-12-25', '2026-12-25', N'ACTIVA', 1116, 13),
  ('2025-07-10', '2026-07-10', N'VENCIDA', 1117, 22),
  ('2025-11-18', '2026-11-18', N'VENCIDA', 1118, 11),
  ('2025-09-20', '2026-09-20', N'VENCIDA', 1119, 5),
  ('2026-09-24', '2027-09-24', N'ACTIVA', 1120, 27);
GO

-- ejemplar (114 filas)
SET IDENTITY_INSERT dbo.ejemplar ON;
INSERT INTO dbo.ejemplar (id, codigo_barras, fecha_adquisicion, precio_adquisicion, libro_id, cubiculo_id, estado_ejemplar_id) VALUES
  (1001, N'7500000001001', '2024-06-14', 259.25, 2, 30, 5),
  (1002, N'7500000001002', '2024-06-19', 263.50, 2, 30, 1),
  (1003, N'7500000001003', '2024-08-14', 297.50, 2, 11, 2),
  (1004, N'7500000001004', '2024-07-27', 327.25, 2, 11, 2),
  (1005, N'7500000001005', '2024-12-22', 284.75, 2, 7, 1),
  (1006, N'7500000001006', '2024-06-22', 280.50, 2, 5, 2),
  (1007, N'7500000001007', '2024-12-29', 210.80, 3, 30, 2),
  (1008, N'7500000001008', '2025-02-09', 192.20, 3, 18, 2),
  (1009, N'7500000001009', '2024-11-06', 204.60, 3, 17, 1),
  (1010, N'7500000001010', '2024-07-05', 204.60, 3, 22, 2),
  (1011, N'7500000001011', '2025-02-24', 241.80, 3, 21, 1),
  (1012, N'7500000001012', '2025-01-07', 217.00, 3, 23, 5),
  (1013, N'7500000001013', '2024-12-06', 207.90, 4, 27, 1),
  (1014, N'7500000001014', '2024-07-09', 178.20, 4, 19, 2),
  (1015, N'7500000001015', '2024-12-21', 172.80, 4, 2, 2),
  (1016, N'7500000001016', '2024-08-09', 164.70, 4, 10, 2),
  (1017, N'7500000001017', '2024-07-01', 162.00, 4, 29, 1),
  (1018, N'7500000001018', '2025-02-13', 186.30, 4, 26, 1),
  (1019, N'7500000001019', '2024-07-26', 330.15, 5, 9, 2),
  (1020, N'7500000001020', '2025-03-05', 330.15, 5, 24, 1),
  (1021, N'7500000001021', '2025-01-07', 311.55, 5, 30, 2),
  (1022, N'7500000001022', '2024-09-13', 339.45, 5, 27, 1),
  (1023, N'7500000001023', '2024-12-11', 283.65, 5, 19, 1),
  (1024, N'7500000001024', '2025-01-04', 330.15, 5, 5, 2),
  (1025, N'7500000001025', '2024-11-30', 358.80, 8, 18, 2),
  (1026, N'7500000001026', '2024-07-22', 340.40, 8, 17, 1),
  (1027, N'7500000001027', '2025-02-03', 317.40, 8, 20, 2),
  (1028, N'7500000001028', '2024-10-30', 312.80, 8, 6, 2),
  (1029, N'7500000001029', '2025-01-14', 312.80, 8, 21, 1),
  (1030, N'7500000001030', '2024-12-17', 303.60, 8, 26, 2),
  (1031, N'7500000001031', '2024-11-04', 217.35, 9, 30, 2),
  (1032, N'7500000001032', '2024-12-21', 234.60, 9, 29, 2),
  (1033, N'7500000001033', '2024-07-31', 217.35, 9, 4, 2),
  (1034, N'7500000001034', '2025-03-05', 258.75, 9, 16, 2),
  (1035, N'7500000001035', '2024-12-23', 244.95, 9, 13, 1),
  (1036, N'7500000001036', '2025-01-06', 244.95, 9, 13, 2),
  (1037, N'7500000001037', '2024-11-23', 265.65, 13, 27, 2),
  (1038, N'7500000001038', '2025-01-31', 255.30, 13, 26, 1),
  (1039, N'7500000001039', '2024-06-26', 241.50, 13, 21, 2),
  (1040, N'7500000001040', '2025-03-15', 241.50, 13, 19, 4),
  (1041, N'7500000001041', '2024-06-07', 269.10, 13, 18, 2),
  (1042, N'7500000001042', '2024-09-14', 265.65, 13, 12, 2),
  (1043, N'7500000001043', '2024-10-09', 305.50, 14, 26, 1),
  (1044, N'7500000001044', '2024-12-22', 296.10, 14, 14, 1),
  (1045, N'7500000001045', '2024-07-19', 286.70, 14, 3, 1),
  (1046, N'7500000001046', '2024-09-23', 291.40, 14, 11, 1),
  (1047, N'7500000001047', '2024-11-28', 343.10, 14, 3, 2),
  (1048, N'7500000001048', '2024-12-05', 329.00, 14, 18, 2),
  (1049, N'7500000001049', '2025-02-24', 197.60, 16, 7, 4),
  (1050, N'7500000001050', '2024-08-13', 169.00, 16, 29, 2),
  (1051, N'7500000001051', '2025-03-11', 176.80, 16, 28, 1),
  (1052, N'7500000001052', '2025-02-25', 197.60, 16, 25, 1),
  (1053, N'7500000001053', '2025-03-17', 179.40, 16, 10, 1),
  (1054, N'7500000001054', '2024-08-01', 161.20, 16, 29, 2),
  (1055, N'7500000001055', '2025-03-16', 340.20, 17, 29, 2),
  (1056, N'7500000001056', '2024-12-28', 432.00, 17, 23, 2),
  (1057, N'7500000001057', '2024-07-19', 334.80, 17, 10, 4),
  (1058, N'7500000001058', '2024-07-07', 421.20, 17, 6, 2),
  (1059, N'7500000001059', '2024-12-14', 356.40, 17, 7, 2),
  (1060, N'7500000001060', '2025-01-12', 356.40, 17, 15, 1),
  (1061, N'7500000001061', '2024-11-21', 416.50, 18, 1, 2),
  (1062, N'7500000001062', '2024-10-11', 452.20, 18, 24, 1),
  (1063, N'7500000001063', '2024-08-15', 416.50, 18, 24, 2),
  (1064, N'7500000001064', '2025-03-17', 392.70, 18, 19, 1),
  (1065, N'7500000001065', '2024-12-23', 440.30, 18, 5, 2),
  (1066, N'7500000001066', '2024-09-27', 392.70, 18, 24, 2),
  (1067, N'7500000001067', '2024-10-25', 258.75, 19, 30, 2),
  (1068, N'7500000001068', '2024-08-07', 207.00, 19, 11, 2),
  (1069, N'7500000001069', '2024-06-24', 241.50, 19, 27, 2),
  (1070, N'7500000001070', '2024-08-24', 207.00, 19, 23, 2),
  (1071, N'7500000001071', '2024-08-14', 217.35, 19, 24, 2),
  (1072, N'7500000001072', '2025-02-26', 255.30, 19, 7, 1),
  (1073, N'7500000001073', '2024-06-19', 161.20, 22, 18, 2),
  (1074, N'7500000001074', '2024-12-29', 182.00, 22, 11, 2),
  (1075, N'7500000001075', '2024-06-03', 192.40, 22, 2, 1),
  (1076, N'7500000001076', '2024-09-29', 187.20, 22, 21, 1),
  (1077, N'7500000001077', '2024-07-03', 189.80, 22, 25, 1),
  (1078, N'7500000001078', '2025-01-27', 195.00, 22, 29, 1),
  (1079, N'7500000001079', '2025-02-07', 346.50, 23, 7, 1),
  (1080, N'7500000001080', '2024-12-16', 429.00, 23, 2, 1),
  (1081, N'7500000001081', '2024-08-02', 440.00, 23, 23, 2),
  (1082, N'7500000001082', '2025-01-22', 418.00, 23, 14, 2),
  (1083, N'7500000001083', '2025-03-19', 379.50, 23, 4, 1),
  (1084, N'7500000001084', '2024-08-21', 440.00, 23, 20, 1),
  (1085, N'7500000001085', '2025-01-07', 147.00, 24, 22, 2),
  (1086, N'7500000001086', '2024-11-28', 147.00, 24, 8, 1),
  (1087, N'7500000001087', '2024-10-30', 166.60, 24, 19, 2),
  (1088, N'7500000001088', '2025-01-30', 154.35, 24, 28, 2),
  (1089, N'7500000001089', '2024-12-16', 188.65, 24, 19, 2),
  (1090, N'7500000001090', '2025-02-27', 186.20, 24, 8, 1),
  (1091, N'7500000001091', '2024-12-18', 244.55, 26, 4, 1),
  (1092, N'7500000001092', '2024-10-02', 229.95, 26, 30, 2),
  (1093, N'7500000001093', '2025-03-20', 270.10, 26, 10, 1),
  (1094, N'7500000001094', '2024-11-17', 273.75, 26, 13, 1),
  (1095, N'7500000001095', '2025-01-03', 226.30, 26, 29, 1),
  (1096, N'7500000001096', '2024-07-15', 262.80, 26, 9, 1),
  (1097, N'7500000001097', '2024-09-01', 336.00, 28, 30, 4),
  (1098, N'7500000001098', '2025-03-06', 302.40, 28, 7, 1),
  (1099, N'7500000001099', '2024-10-31', 321.60, 28, 22, 1),
  (1100, N'7500000001100', '2024-06-15', 384.00, 28, 22, 1),
  (1101, N'7500000001101', '2025-03-16', 369.60, 28, 6, 1),
  (1102, N'7500000001102', '2024-09-17', 379.20, 28, 21, 1),
  (1103, N'7500000001103', '2024-11-17', 480.00, 29, 18, 2),
  (1104, N'7500000001104', '2024-06-24', 366.00, 29, 20, 2),
  (1105, N'7500000001105', '2025-01-23', 432.00, 29, 22, 1),
  (1106, N'7500000001106', '2025-02-06', 378.00, 29, 2, 2),
  (1107, N'7500000001107', '2025-01-16', 438.00, 29, 13, 1),
  (1108, N'7500000001108', '2025-03-08', 408.00, 29, 21, 2),
  (1109, N'7500000001109', '2024-12-15', 303.60, 30, 9, 1),
  (1110, N'7500000001110', '2025-02-04', 303.60, 30, 15, 2),
  (1111, N'7500000001111', '2024-10-12', 268.40, 30, 11, 2),
  (1112, N'7500000001112', '2025-02-10', 281.60, 30, 4, 2),
  (1113, N'7500000001113', '2024-08-06', 338.80, 30, 12, 1),
  (1114, N'7500000001114', '2024-11-04', 316.80, 30, 15, 1);
SET IDENTITY_INSERT dbo.ejemplar OFF;
GO

-- prestamo (283 filas)
SET IDENTITY_INSERT dbo.prestamo ON;
INSERT INTO dbo.prestamo (id, fecha_prestamo, fecha_vencimiento, observacion, cliente_id, empleado_id, estado_prestamo_id, numero_renovaciones) VALUES
  (1001, '2025-04-25', '2025-05-10', NULL, 1065, 22, 2, 0),
  (1002, '2025-04-26', '2025-05-26', N'Préstamo por 15 días.', 1014, 29, 2, 1),
  (1003, '2025-05-03', '2025-05-18', N'Préstamo por 15 días.', 1065, 29, 2, 0),
  (1004, '2025-05-04', '2025-05-19', N'Préstamo por 15 días.', 1001, 26, 2, 0),
  (1005, '2025-05-09', '2025-06-08', N'Préstamo por 15 días.', 1042, 1, 2, 1),
  (1006, '2025-05-20', '2025-06-04', N'Préstamo por 15 días.', 1042, 30, 2, 0),
  (1007, '2025-05-25', '2025-06-09', NULL, 1014, 16, 2, 0),
  (1008, '2025-06-06', '2025-06-21', N'Préstamo por 15 días.', 1071, 4, 2, 0),
  (1009, '2025-06-10', '2025-06-25', N'Préstamo por 15 días.', 1070, 18, 2, 0),
  (1010, '2025-06-15', '2025-06-30', N'Préstamo por 15 días.', 1096, 10, 2, 0),
  (1011, '2025-06-15', '2025-06-30', N'Préstamo por 15 días.', 1007, 3, 2, 0),
  (1012, '2025-06-16', '2025-07-01', N'Préstamo por 15 días.', 1025, 23, 2, 0),
  (1013, '2025-06-30', '2025-07-15', N'Préstamo por 15 días.', 1004, 3, 2, 0),
  (1014, '2025-07-02', '2025-08-01', N'Préstamo por 15 días.', 1013, 19, 2, 1),
  (1015, '2025-07-05', '2025-07-20', N'Préstamo por 15 días.', 1060, 9, 2, 0),
  (1016, '2025-07-08', '2025-07-23', NULL, 1079, 10, 2, 0),
  (1017, '2025-07-08', '2025-07-23', N'Préstamo por 15 días.', 1070, 2, 2, 0),
  (1018, '2025-07-10', '2025-07-25', NULL, 1013, 2, 2, 0),
  (1019, '2025-07-13', '2025-07-28', N'Préstamo por 15 días.', 1078, 23, 2, 0),
  (1020, '2025-07-21', '2025-08-05', N'Préstamo por 15 días.', 1070, 3, 2, 0),
  (1021, '2025-07-21', '2025-08-05', N'Préstamo por 15 días.', 1013, 21, 2, 0),
  (1022, '2025-08-03', '2025-08-18', N'Préstamo por 15 días.', 1033, 26, 2, 0),
  (1023, '2025-08-13', '2025-08-28', N'Préstamo por 15 días.', 1028, 13, 2, 0),
  (1024, '2025-08-14', '2025-08-29', N'Préstamo por 15 días.', 1004, 20, 2, 0),
  (1025, '2025-08-18', '2025-09-17', N'Préstamo por 15 días.', 1013, 1, 2, 1),
  (1026, '2025-08-27', '2025-09-11', N'Préstamo por 15 días.', 1096, 14, 2, 0),
  (1027, '2025-08-28', '2025-09-12', N'Préstamo por 15 días.', 1113, 8, 2, 0),
  (1028, '2025-09-04', '2025-09-19', N'Préstamo por 15 días.', 1079, 25, 2, 0),
  (1029, '2025-09-14', '2025-09-29', N'Préstamo por 15 días.', 1089, 2, 2, 0),
  (1030, '2025-09-24', '2025-10-09', N'Préstamo por 15 días.', 1096, 30, 2, 0),
  (1031, '2025-10-07', '2025-10-22', NULL, 1025, 24, 2, 0),
  (1032, '2025-10-12', '2025-10-27', N'Préstamo por 15 días.', 1024, 3, 2, 0),
  (1033, '2025-10-20', '2025-11-04', N'Préstamo por 15 días.', 1041, 11, 2, 0),
  (1034, '2025-10-21', '2025-11-05', N'Préstamo por 15 días.', 1010, 23, 2, 0),
  (1035, '2025-10-25', '2025-11-09', N'Préstamo por 15 días.', 1041, 13, 2, 0),
  (1036, '2025-10-28', '2025-11-27', N'Préstamo por 15 días.', 1035, 11, 2, 1),
  (1037, '2025-11-06', '2025-11-21', NULL, 1072, 30, 2, 0),
  (1038, '2025-11-11', '2025-12-11', NULL, 1007, 25, 2, 1),
  (1039, '2025-11-14', '2025-11-29', N'Préstamo por 15 días.', 1022, 12, 2, 0),
  (1040, '2025-11-16', '2025-12-01', N'Préstamo por 15 días.', 1035, 25, 2, 0),
  (1041, '2025-11-16', '2025-12-01', N'Préstamo por 15 días.', 1072, 15, 2, 0),
  (1042, '2025-11-28', '2025-12-13', NULL, 1004, 20, 2, 0),
  (1043, '2025-11-28', '2025-12-13', NULL, 1003, 6, 2, 0),
  (1044, '2025-11-29', '2025-12-14', N'Préstamo por 15 días.', 1104, 8, 2, 0),
  (1045, '2025-12-01', '2025-12-16', N'Préstamo por 15 días.', 1113, 28, 2, 0),
  (1046, '2025-12-02', '2025-12-17', N'Préstamo por 15 días.', 1029, 6, 2, 0),
  (1047, '2025-12-03', '2025-12-18', N'Préstamo por 15 días.', 1065, 4, 2, 0),
  (1048, '2025-12-05', '2025-12-20', N'Préstamo por 15 días.', 1033, 22, 2, 0),
  (1049, '2025-12-08', '2026-01-07', N'Préstamo por 15 días.', 1053, 16, 2, 1),
  (1050, '2025-12-10', '2025-12-25', N'Préstamo por 15 días.', 1098, 9, 2, 0),
  (1051, '2025-12-11', '2025-12-26', NULL, 1096, 26, 2, 0),
  (1052, '2025-12-21', '2026-01-05', N'Préstamo por 15 días.', 1117, 12, 2, 0),
  (1053, '2025-12-25', '2026-01-09', N'Préstamo por 15 días.', 1007, 20, 2, 0),
  (1054, '2025-12-26', '2026-01-10', N'Préstamo por 15 días.', 1023, 11, 2, 0),
  (1055, '2025-12-26', '2026-01-10', N'Préstamo por 15 días.', 1039, 15, 2, 0),
  (1056, '2025-12-31', '2026-01-15', N'Préstamo por 15 días.', 1060, 2, 2, 0),
  (1057, '2026-01-04', '2026-01-19', N'Préstamo por 15 días.', 1059, 11, 2, 0),
  (1058, '2026-01-06', '2026-01-21', N'Préstamo por 15 días.', 1096, 30, 2, 0),
  (1059, '2026-01-16', '2026-01-31', N'Préstamo por 15 días.', 1102, 9, 2, 0),
  (1060, '2026-01-21', '2026-02-05', NULL, 1104, 19, 2, 0),
  (1061, '2026-01-26', '2026-02-10', N'Préstamo por 15 días.', 1023, 26, 2, 0),
  (1062, '2026-02-05', '2026-02-20', N'Préstamo por 15 días.', 1104, 9, 2, 0),
  (1063, '2026-02-07', '2026-02-22', NULL, 1050, 3, 2, 0),
  (1064, '2026-02-09', '2026-02-24', N'Préstamo por 15 días.', 1103, 21, 2, 0),
  (1065, '2026-02-09', '2026-02-24', NULL, 1118, 14, 2, 0),
  (1066, '2026-02-15', '2026-03-02', N'Préstamo por 15 días.', 1107, 7, 2, 0),
  (1067, '2026-02-15', '2026-03-02', N'Préstamo por 15 días.', 1043, 8, 2, 0),
  (1068, '2026-02-21', '2026-03-08', N'Préstamo por 15 días.', 1003, 6, 2, 0),
  (1069, '2026-02-21', '2026-03-08', N'Préstamo por 15 días.', 1085, 9, 2, 0),
  (1070, '2026-02-24', '2026-03-11', NULL, 1116, 16, 2, 0),
  (1071, '2026-02-27', '2026-03-14', N'Préstamo por 15 días.', 1041, 2, 2, 0),
  (1072, '2026-03-02', '2026-03-17', N'Préstamo por 15 días.', 1022, 24, 2, 0),
  (1073, '2026-03-02', '2026-03-17', N'Préstamo por 15 días.', 1026, 21, 2, 0),
  (1074, '2026-03-03', '2026-03-18', N'Préstamo por 15 días.', 1117, 2, 2, 0),
  (1075, '2026-03-06', '2026-04-05', N'Préstamo por 15 días.', 1086, 11, 2, 1),
  (1076, '2026-03-11', '2026-03-26', N'Préstamo por 15 días.', 1033, 2, 2, 0),
  (1077, '2026-03-11', '2026-03-26', NULL, 1006, 25, 2, 0),
  (1078, '2026-03-13', '2026-04-12', NULL, 1100, 6, 2, 1),
  (1079, '2026-03-14', '2026-03-29', N'Préstamo por 15 días.', 1086, 24, 2, 0),
  (1080, '2026-03-15', '2026-03-30', N'Préstamo por 15 días.', 1005, 26, 2, 0),
  (1081, '2026-03-16', '2026-03-31', N'Préstamo por 15 días.', 1100, 10, 2, 0),
  (1082, '2026-03-20', '2026-04-04', N'Préstamo por 15 días.', 1031, 23, 2, 0),
  (1083, '2026-03-21', '2026-04-05', N'Préstamo por 15 días.', 1029, 6, 2, 0),
  (1084, '2026-03-22', '2026-04-06', NULL, 1104, 20, 2, 0),
  (1085, '2026-03-25', '2026-04-09', N'Préstamo por 15 días.', 1055, 12, 2, 0),
  (1086, '2026-03-28', '2026-04-12', N'Préstamo por 15 días.', 1078, 26, 2, 0),
  (1087, '2026-03-31', '2026-04-30', N'Préstamo por 15 días.', 1050, 12, 2, 1),
  (1088, '2026-04-06', '2026-04-21', N'Préstamo por 15 días.', 1013, 14, 2, 0),
  (1089, '2026-04-08', '2026-04-23', N'Préstamo por 15 días.', 1050, 4, 2, 0),
  (1090, '2026-04-13', '2026-04-28', N'Préstamo por 15 días.', 1011, 7, 2, 0),
  (1091, '2026-04-14', '2026-04-29', N'Préstamo por 15 días.', 1049, 24, 2, 0),
  (1092, '2026-04-15', '2026-04-30', N'Préstamo por 15 días.', 1059, 28, 2, 0),
  (1093, '2026-04-18', '2026-05-03', NULL, 1105, 1, 2, 0),
  (1094, '2026-04-19', '2026-05-04', N'Préstamo por 15 días.', 1023, 22, 2, 0),
  (1095, '2026-04-20', '2026-05-05', N'Préstamo por 15 días.', 1116, 13, 2, 0),
  (1096, '2026-04-21', '2026-05-06', N'Préstamo por 15 días.', 1043, 5, 2, 0),
  (1097, '2026-05-01', '2026-05-16', N'Préstamo por 15 días.', 1046, 15, 2, 0),
  (1098, '2026-05-03', '2026-05-18', N'Préstamo por 15 días.', 1015, 25, 2, 0),
  (1099, '2026-05-03', '2026-05-18', N'Préstamo por 15 días.', 1086, 19, 2, 0),
  (1100, '2026-05-04', '2026-05-19', N'Préstamo por 15 días.', 1055, 10, 2, 0),
  (1101, '2026-05-04', '2026-05-19', N'Préstamo por 15 días.', 1116, 22, 2, 0),
  (1102, '2026-05-05', '2026-05-20', N'Préstamo por 15 días.', 1008, 10, 2, 0),
  (1103, '2026-05-05', '2026-05-20', N'Préstamo por 15 días.', 1088, 15, 2, 0),
  (1104, '2026-05-06', '2026-05-21', NULL, 1076, 8, 2, 0),
  (1105, '2026-05-09', '2026-05-24', NULL, 1008, 3, 2, 0),
  (1106, '2026-05-10', '2026-05-25', NULL, 1099, 6, 2, 0),
  (1107, '2026-05-16', '2026-05-31', N'Préstamo por 15 días.', 1093, 5, 2, 0),
  (1108, '2026-05-17', '2026-06-01', N'Préstamo por 15 días.', 1022, 8, 2, 0),
  (1109, '2026-05-17', '2026-06-01', NULL, 1102, 27, 2, 0),
  (1110, '2026-05-20', '2026-06-19', N'Préstamo por 15 días.', 1116, 14, 2, 1),
  (1111, '2026-05-20', '2026-06-04', N'Préstamo por 15 días.', 1036, 22, 2, 0),
  (1112, '2026-05-21', '2026-06-05', NULL, 1055, 2, 2, 0),
  (1113, '2026-05-22', '2026-06-06', N'Préstamo por 15 días.', 1107, 27, 2, 0),
  (1114, '2026-05-22', '2026-06-06', N'Préstamo por 15 días.', 1013, 29, 2, 0),
  (1115, '2026-05-23', '2026-06-07', N'Préstamo por 15 días.', 1064, 21, 2, 0),
  (1116, '2026-05-27', '2026-06-11', N'Préstamo por 15 días.', 1059, 23, 2, 0),
  (1117, '2026-05-28', '2026-06-12', N'Préstamo por 15 días.', 1073, 6, 2, 0),
  (1118, '2026-05-31', '2026-06-15', N'Préstamo por 15 días.', 1028, 26, 2, 0),
  (1119, '2026-06-02', '2026-06-17', N'Préstamo por 15 días.', 1027, 3, 2, 0),
  (1120, '2026-06-04', '2026-06-19', N'Préstamo por 15 días.', 1059, 16, 2, 0),
  (1121, '2026-06-06', '2026-06-21', N'Préstamo por 15 días.', 1003, 30, 2, 0),
  (1122, '2026-06-06', '2026-06-21', N'Préstamo por 15 días.', 1050, 27, 2, 0),
  (1123, '2026-06-06', '2026-06-21', N'Préstamo por 15 días.', 1073, 1, 2, 0),
  (1124, '2026-06-09', '2026-06-24', NULL, 1064, 9, 2, 0),
  (1125, '2026-06-09', '2026-06-24', NULL, 1094, 8, 2, 0),
  (1126, '2026-06-12', '2026-06-27', N'Préstamo por 15 días.', 1054, 26, 2, 0),
  (1127, '2026-06-12', '2026-06-27', NULL, 1119, 14, 2, 0),
  (1128, '2026-06-12', '2026-07-12', N'Préstamo por 15 días.', 1063, 18, 2, 1),
  (1129, '2026-06-13', '2026-06-28', N'Préstamo por 15 días.', 1112, 22, 2, 0),
  (1130, '2026-06-13', '2026-06-28', N'Préstamo por 15 días.', 1039, 29, 2, 0),
  (1131, '2026-06-16', '2026-07-01', N'Préstamo por 15 días.', 1059, 21, 2, 0),
  (1132, '2026-06-23', '2026-07-08', N'Préstamo por 15 días.', 1045, 4, 2, 0),
  (1133, '2026-06-24', '2026-07-24', N'Préstamo por 15 días.', 1062, 25, 2, 1),
  (1134, '2026-07-03', '2026-07-18', NULL, 1062, 20, 2, 0),
  (1135, '2026-07-04', '2026-07-19', N'Préstamo por 15 días.', 1011, 27, 2, 0),
  (1136, '2026-07-08', '2026-07-23', N'Préstamo por 15 días.', 1093, 5, 2, 0),
  (1137, '2026-07-14', '2026-07-29', N'Préstamo por 15 días.', 1011, 30, 2, 0),
  (1138, '2026-07-17', '2026-08-01', N'Préstamo por 15 días.', 1086, 4, 2, 0),
  (1139, '2026-07-25', '2026-08-09', N'Préstamo por 15 días.', 1026, 21, 2, 0),
  (1140, '2026-07-26', '2026-08-10', N'Préstamo por 15 días.', 1062, 30, 2, 0),
  (1141, '2026-07-27', '2026-08-11', N'Préstamo por 15 días.', 1093, 20, 2, 0),
  (1142, '2026-07-29', '2026-08-13', N'Préstamo por 15 días.', 1009, 11, 2, 0),
  (1143, '2026-07-30', '2026-08-14', N'Préstamo por 15 días.', 1062, 12, 2, 0),
  (1144, '2026-07-31', '2026-08-15', N'Préstamo por 15 días.', 1009, 8, 2, 0),
  (1145, '2026-08-01', '2026-08-16', N'Préstamo por 15 días.', 1045, 6, 2, 0),
  (1146, '2026-08-02', '2026-08-17', N'Préstamo por 15 días.', 1031, 28, 2, 0),
  (1147, '2026-08-03', '2026-08-18', N'Préstamo por 15 días.', 1066, 12, 2, 0),
  (1148, '2026-08-06', '2026-08-21', NULL, 1083, 29, 2, 0),
  (1149, '2026-08-06', '2026-08-21', N'Préstamo por 15 días.', 1083, 24, 2, 0),
  (1150, '2026-08-08', '2026-08-23', NULL, 1045, 4, 2, 0),
  (1151, '2026-08-10', '2026-08-25', N'Préstamo por 15 días.', 1075, 8, 2, 0),
  (1152, '2026-08-11', '2026-08-26', NULL, 1066, 14, 2, 0),
  (1153, '2026-08-11', '2026-08-26', N'Préstamo por 15 días.', 1083, 30, 2, 0),
  (1154, '2026-08-11', '2026-08-26', N'Préstamo por 15 días.', 1082, 21, 2, 0),
  (1155, '2026-08-11', '2026-08-26', NULL, 1076, 13, 2, 0),
  (1156, '2026-08-13', '2026-08-28', N'Préstamo por 15 días.', 1077, 24, 2, 0),
  (1157, '2026-08-16', '2026-09-15', N'Préstamo por 15 días.', 1075, 6, 2, 1),
  (1158, '2026-08-16', '2026-08-31', N'Préstamo por 15 días.', 1019, 12, 2, 0),
  (1159, '2026-08-17', '2026-09-01', N'Préstamo por 15 días.', 1088, 5, 2, 0),
  (1160, '2026-08-18', '2026-09-02', N'Préstamo por 15 días.', 1022, 25, 2, 0),
  (1161, '2026-08-18', '2026-09-02', N'Préstamo por 15 días.', 1077, 15, 2, 0),
  (1162, '2026-08-21', '2026-09-05', NULL, 1031, 29, 2, 0),
  (1163, '2026-08-23', '2026-09-07', NULL, 1018, 25, 2, 0),
  (1164, '2026-08-27', '2026-09-11', NULL, 1088, 10, 2, 0),
  (1165, '2026-08-29', '2026-09-13', N'Préstamo por 15 días.', 1011, 16, 2, 0),
  (1166, '2026-08-29', '2026-09-13', N'Préstamo por 15 días.', 1091, 13, 2, 0),
  (1167, '2026-08-31', '2026-09-15', N'Préstamo por 15 días.', 1047, 7, 2, 0),
  (1168, '2026-09-01', '2026-09-16', N'Préstamo por 15 días.', 1075, 15, 2, 0),
  (1169, '2026-09-01', '2026-09-16', N'Préstamo por 15 días.', 1095, 14, 2, 0),
  (1170, '2026-09-03', '2026-09-18', N'Préstamo por 15 días.', 1074, 17, 2, 0),
  (1171, '2026-09-14', '2026-09-29', NULL, 1046, 20, 2, 0),
  (1172, '2026-09-14', '2026-10-14', N'Préstamo por 15 días.', 1063, 7, 2, 1),
  (1173, '2026-09-15', '2026-10-15', NULL, 1046, 15, 2, 1),
  (1174, '2026-09-18', '2026-10-03', NULL, 1082, 7, 2, 0),
  (1175, '2026-09-18', '2026-10-03', N'Préstamo por 15 días.', 1049, 22, 2, 0),
  (1176, '2026-09-19', '2026-10-04', N'Préstamo por 15 días.', 1074, 12, 2, 0),
  (1177, '2026-09-19', '2026-10-19', N'Préstamo por 15 días.', 1063, 1, 2, 1),
  (1178, '2026-09-21', '2026-10-06', N'Préstamo por 15 días.', 1091, 9, 2, 0),
  (1179, '2026-09-23', '2026-10-08', N'Préstamo por 15 días.', 1009, 5, 2, 0),
  (1180, '2026-09-24', '2026-10-09', N'Préstamo por 15 días.', 1120, 10, 2, 0),
  (1181, '2026-09-24', '2026-10-09', N'Préstamo por 15 días.', 1077, 3, 2, 0),
  (1182, '2026-09-24', '2026-10-09', N'Préstamo por 15 días.', 1076, 28, 2, 0),
  (1183, '2026-09-25', '2026-10-10', NULL, 1114, 12, 2, 0),
  (1184, '2026-09-26', '2026-10-11', NULL, 1037, 15, 2, 0),
  (1185, '2026-09-26', '2026-10-11', N'Préstamo por 15 días.', 1120, 7, 2, 0),
  (1186, '2026-09-27', '2026-10-12', N'Préstamo por 15 días.', 1067, 25, 2, 0),
  (1187, '2026-09-28', '2026-10-13', N'Préstamo por 15 días.', 1009, 13, 2, 0),
  (1188, '2026-09-30', '2026-10-15', N'Préstamo por 15 días.', 1057, 10, 2, 0),
  (1189, '2026-09-30', '2026-10-30', NULL, 1082, 20, 2, 1),
  (1190, '2026-10-02', '2026-10-17', N'Préstamo por 15 días.', 1044, 4, 2, 0),
  (1191, '2026-10-02', '2026-10-17', N'Préstamo por 15 días.', 1056, 16, 2, 0),
  (1192, '2026-10-03', '2026-10-18', N'Préstamo por 15 días.', 1118, 23, 2, 0),
  (1193, '2026-10-03', '2026-11-02', N'Préstamo por 15 días.', 1052, 13, 2, 1),
  (1194, '2026-10-04', '2026-10-19', NULL, 1091, 17, 2, 0),
  (1195, '2026-10-05', '2026-10-20', N'Préstamo por 15 días.', 1073, 12, 2, 0),
  (1196, '2026-10-06', '2026-10-21', N'Préstamo por 15 días.', 1106, 23, 2, 0),
  (1197, '2026-10-07', '2026-10-22', NULL, 1018, 4, 2, 0),
  (1198, '2026-10-08', '2026-10-23', N'Préstamo por 15 días.', 1030, 12, 2, 0),
  (1199, '2026-10-08', '2026-10-23', N'Préstamo por 15 días.', 1055, 21, 2, 0),
  (1200, '2026-10-09', '2026-10-24', N'Préstamo por 15 días.', 1091, 24, 2, 0),
  (1201, '2026-10-10', '2026-11-09', N'Préstamo por 15 días.', 1044, 14, 2, 1),
  (1202, '2026-10-15', '2026-10-30', N'Préstamo por 15 días.', 1075, 4, 2, 0),
  (1203, '2026-10-16', '2026-10-31', NULL, 1109, 23, 2, 0),
  (1204, '2026-10-18', '2026-11-02', N'Préstamo por 15 días.', 1077, 10, 2, 0),
  (1205, '2026-10-18', '2026-11-02', N'Préstamo por 15 días.', 1090, 3, 3, 0),
  (1206, '2026-10-19', '2026-11-03', N'Préstamo por 15 días.', 1052, 26, 2, 0),
  (1207, '2026-10-19', '2026-11-03', N'Préstamo por 15 días.', 1106, 17, 2, 0),
  (1208, '2026-10-19', '2026-11-03', N'Préstamo por 15 días.', 1074, 22, 8, 0),
  (1209, '2026-10-19', '2026-11-03', NULL, 1076, 18, 8, 0),
  (1210, '2026-10-20', '2026-11-04', N'Préstamo por 15 días.', 1066, 11, 2, 0),
  (1211, '2026-10-20', '2026-11-04', N'Préstamo por 15 días.', 1069, 15, 2, 0),
  (1212, '2026-10-20', '2026-11-04', NULL, 1077, 3, 2, 0),
  (1213, '2026-10-21', '2026-11-05', N'Préstamo por 15 días.', 1109, 29, 2, 0),
  (1214, '2026-10-22', '2026-11-06', NULL, 1047, 27, 2, 0),
  (1215, '2026-10-23', '2026-11-07', N'Préstamo por 15 días.', 1111, 4, 2, 0),
  (1216, '2026-10-24', '2026-11-08', NULL, 1044, 30, 2, 0),
  (1217, '2026-10-25', '2026-11-09', N'Préstamo por 15 días.', 1112, 16, 2, 0),
  (1218, '2026-10-25', '2026-11-09', NULL, 1109, 1, 2, 0),
  (1219, '2026-10-26', '2026-11-10', N'Préstamo por 15 días.', 1074, 15, 2, 0),
  (1220, '2026-10-27', '2026-11-11', NULL, 1092, 13, 2, 0),
  (1221, '2026-10-27', '2026-11-11', N'Préstamo por 15 días.', 1111, 22, 2, 0),
  (1222, '2026-10-28', '2026-11-12', NULL, 1011, 2, 2, 0),
  (1223, '2026-10-29', '2026-11-28', N'Préstamo por 15 días.', 1038, 17, 2, 1),
  (1224, '2026-10-30', '2026-11-14', N'Préstamo por 15 días.', 1093, 14, 2, 0),
  (1225, '2026-10-30', '2026-11-14', N'Préstamo por 15 días.', 1061, 27, 2, 0),
  (1226, '2026-10-30', '2026-11-14', N'Préstamo por 15 días.', 1066, 24, 2, 0),
  (1227, '2026-10-30', '2026-11-14', NULL, 1038, 7, 2, 0),
  (1228, '2026-11-01', '2026-11-16', N'Préstamo por 15 días.', 1109, 16, 2, 0),
  (1229, '2026-11-02', '2026-11-17', NULL, 1066, 23, 8, 0),
  (1230, '2026-11-03', '2026-11-18', N'Préstamo por 15 días.', 1017, 17, 2, 0),
  (1231, '2026-11-03', '2026-11-18', N'Préstamo por 15 días.', 1011, 2, 2, 0),
  (1232, '2026-11-04', '2026-11-19', N'Préstamo por 15 días.', 1043, 16, 2, 0),
  (1233, '2026-11-04', '2026-12-04', N'Préstamo por 15 días.', 1111, 4, 2, 1),
  (1234, '2026-11-05', '2026-11-20', N'Préstamo por 15 días.', 1091, 25, 2, 0),
  (1235, '2026-11-05', '2026-11-20', NULL, 1021, 8, 3, 0),
  (1236, '2026-11-06', '2026-11-21', N'Préstamo por 15 días.', 1092, 5, 2, 0),
  (1237, '2026-11-06', '2026-11-21', N'Préstamo por 15 días.', 1077, 20, 2, 0),
  (1238, '2026-11-06', '2026-11-21', NULL, 1064, 17, 2, 0),
  (1239, '2026-11-06', '2026-11-21', N'Préstamo por 15 días.', 1057, 25, 3, 0),
  (1240, '2026-11-07', '2026-11-22', N'Préstamo por 15 días.', 1092, 22, 2, 0),
  (1241, '2026-11-08', '2026-11-23', N'Préstamo por 15 días.', 1038, 20, 2, 0),
  (1242, '2026-11-08', '2026-11-23', N'Préstamo por 15 días.', 1112, 6, 3, 0),
  (1243, '2026-11-09', '2026-11-24', NULL, 1064, 8, 3, 0),
  (1244, '2026-11-11', '2026-11-26', N'Préstamo por 15 días.', 1048, 27, 2, 0),
  (1245, '2026-11-11', '2026-11-26', N'Préstamo por 15 días.', 1051, 19, 2, 0),
  (1246, '2026-11-11', '2026-11-26', NULL, 1009, 23, 2, 0),
  (1247, '2026-11-11', '2026-11-26', N'Préstamo por 15 días.', 1084, 27, 2, 0),
  (1248, '2026-11-12', '2026-11-27', NULL, 1038, 8, 2, 0),
  (1249, '2026-11-12', '2026-11-27', NULL, 1016, 1, 2, 0),
  (1250, '2026-11-12', '2026-11-27', N'Préstamo por 15 días.', 1048, 13, 2, 0),
  (1251, '2026-11-15', '2026-11-30', N'Préstamo por 15 días.', 1048, 10, 2, 0),
  (1252, '2026-11-15', '2026-11-30', N'Préstamo por 15 días.', 1016, 6, 2, 0),
  (1253, '2026-11-15', '2026-11-30', NULL, 1021, 6, 2, 0),
  (1254, '2026-11-18', '2026-12-18', N'Préstamo por 15 días.', 1053, 14, 4, 1),
  (1255, '2026-11-19', '2026-12-04', N'Préstamo por 15 días.', 1058, 29, 1, 0),
  (1256, '2026-11-20', '2026-12-05', N'Préstamo por 15 días.', 1114, 28, 1, 0),
  (1257, '2026-11-20', '2026-12-05', NULL, 1100, 18, 1, 0),
  (1258, '2026-11-20', '2026-12-05', NULL, 1054, 11, 1, 0),
  (1259, '2026-11-20', '2026-12-05', N'Préstamo por 15 días.', 1084, 11, 1, 0),
  (1260, '2026-11-20', '2026-12-20', N'Préstamo por 15 días.', 1067, 10, 4, 1),
  (1261, '2026-11-21', '2026-12-06', N'Préstamo por 15 días.', 1047, 9, 1, 0),
  (1262, '2026-11-21', '2026-12-21', N'Préstamo por 15 días.', 1106, 24, 4, 1),
  (1263, '2026-11-21', '2026-12-21', N'Préstamo por 15 días.', 1099, 3, 4, 1),
  (1264, '2026-11-22', '2026-12-07', N'Préstamo por 15 días.', 1062, 28, 1, 0),
  (1265, '2026-11-22', '2026-12-07', N'Préstamo por 15 días.', 1109, 19, 1, 0),
  (1266, '2026-11-22', '2026-12-07', N'Préstamo por 15 días.', 1120, 25, 1, 0),
  (1267, '2026-11-23', '2026-12-08', N'Préstamo por 15 días.', 1036, 14, 1, 0),
  (1268, '2026-11-23', '2026-12-23', N'Préstamo por 15 días.', 1097, 8, 4, 1),
  (1269, '2026-11-23', '2026-12-08', N'Préstamo por 15 días.', 1091, 12, 1, 0),
  (1270, '2026-11-23', '2026-12-08', N'Préstamo por 15 días.', 1056, 1, 1, 0),
  (1271, '2026-11-23', '2026-12-23', N'Préstamo por 15 días.', 1073, 17, 4, 1),
  (1272, '2026-11-25', '2026-12-25', N'Préstamo por 15 días.', 1044, 5, 4, 1),
  (1273, '2026-11-26', '2026-12-11', N'Préstamo por 15 días.', 1108, 14, 1, 0),
  (1274, '2026-11-26', '2026-12-26', N'Préstamo por 15 días.', 1018, 20, 4, 1),
  (1275, '2026-11-27', '2026-12-12', N'Préstamo por 15 días.', 1115, 25, 1, 0),
  (1276, '2026-11-27', '2026-12-12', NULL, 1038, 8, 1, 0),
  (1277, '2026-11-28', '2026-12-28', N'Préstamo por 15 días.', 1092, 23, 4, 1),
  (1278, '2026-11-28', '2026-12-13', NULL, 1046, 24, 1, 0),
  (1279, '2026-11-28', '2026-12-13', N'Préstamo por 15 días.', 1116, 7, 1, 0),
  (1280, '2026-11-30', '2026-12-15', NULL, 1011, 19, 1, 0),
  (1281, '2026-11-30', '2026-12-15', N'Préstamo por 15 días.', 1034, 27, 1, 0),
  (1282, '2026-11-30', '2026-12-15', N'Préstamo por 15 días.', 1051, 28, 1, 0),
  (1283, '2026-11-30', '2026-12-15', N'Préstamo por 15 días.', 1080, 23, 1, 0);
SET IDENTITY_INSERT dbo.prestamo OFF;
GO

-- detalleprestamo (383 filas)
SET IDENTITY_INSERT dbo.detalleprestamo ON;
INSERT INTO dbo.detalleprestamo (id, prestamo_id, ejemplar_id) VALUES
  (1001, 1001, 1095),
  (1002, 1001, 1021),
  (1003, 1002, 1052),
  (1004, 1003, 1035),
  (1005, 1004, 1052),
  (1006, 1005, 1062),
  (1007, 1006, 1026),
  (1008, 1007, 1067),
  (1009, 1007, 1082),
  (1010, 1008, 1071),
  (1011, 1009, 1002),
  (1012, 1009, 1041),
  (1013, 1010, 1063),
  (1014, 1011, 1072),
  (1015, 1011, 1039),
  (1016, 1012, 1036),
  (1017, 1013, 1059),
  (1018, 1014, 1046),
  (1019, 1015, 1016),
  (1020, 1016, 1017),
  (1021, 1017, 1045),
  (1022, 1018, 1028),
  (1023, 1019, 1047),
  (1024, 1020, 1041),
  (1025, 1021, 1068),
  (1026, 1022, 1043),
  (1027, 1023, 1080),
  (1028, 1024, 1106),
  (1029, 1025, 1085),
  (1030, 1026, 1010),
  (1031, 1027, 1050),
  (1032, 1028, 1086),
  (1033, 1028, 1015),
  (1034, 1029, 1005),
  (1035, 1030, 1002),
  (1036, 1031, 1104),
  (1037, 1032, 1015),
  (1038, 1033, 1077),
  (1039, 1034, 1032),
  (1040, 1035, 1050),
  (1041, 1035, 1095),
  (1042, 1036, 1025),
  (1043, 1037, 1103),
  (1044, 1038, 1042),
  (1045, 1039, 1044),
  (1046, 1040, 1010),
  (1047, 1041, 1104),
  (1048, 1042, 1055),
  (1049, 1042, 1089),
  (1050, 1043, 1086),
  (1051, 1044, 1109),
  (1052, 1045, 1091),
  (1053, 1045, 1067),
  (1054, 1046, 1013),
  (1055, 1047, 1017),
  (1056, 1047, 1087),
  (1057, 1048, 1096),
  (1058, 1049, 1047),
  (1059, 1050, 1080),
  (1060, 1051, 1032),
  (1061, 1051, 1016),
  (1062, 1051, 1098),
  (1063, 1052, 1111),
  (1064, 1052, 1050),
  (1065, 1052, 1071),
  (1066, 1053, 1084),
  (1067, 1054, 1082),
  (1068, 1055, 1113),
  (1069, 1056, 1042),
  (1070, 1057, 1098),
  (1071, 1057, 1025),
  (1072, 1058, 1100),
  (1073, 1058, 1019),
  (1074, 1059, 1079),
  (1075, 1059, 1067),
  (1076, 1059, 1103),
  (1077, 1060, 1090),
  (1078, 1061, 1095),
  (1079, 1062, 1026),
  (1080, 1062, 1008),
  (1081, 1062, 1022),
  (1082, 1063, 1054),
  (1083, 1064, 1088),
  (1084, 1064, 1037),
  (1085, 1065, 1068),
  (1086, 1066, 1107),
  (1087, 1067, 1101),
  (1088, 1068, 1114),
  (1089, 1068, 1045),
  (1090, 1068, 1061),
  (1091, 1069, 1100),
  (1092, 1070, 1065),
  (1093, 1071, 1082),
  (1094, 1071, 1109),
  (1095, 1071, 1003),
  (1096, 1072, 1081),
  (1097, 1072, 1006),
  (1098, 1073, 1105),
  (1099, 1073, 1085),
  (1100, 1074, 1017),
  (1101, 1075, 1112),
  (1102, 1076, 1102),
  (1103, 1077, 1086),
  (1104, 1078, 1111),
  (1105, 1079, 1078),
  (1106, 1080, 1050),
  (1107, 1080, 1073),
  (1108, 1081, 1070),
  (1109, 1081, 1025),
  (1110, 1081, 1109),
  (1111, 1082, 1021),
  (1112, 1083, 1095),
  (1113, 1083, 1008),
  (1114, 1084, 1018),
  (1115, 1084, 1106),
  (1116, 1085, 1019),
  (1117, 1086, 1003),
  (1118, 1087, 1075),
  (1119, 1088, 1093),
  (1120, 1088, 1072),
  (1121, 1089, 1084),
  (1122, 1089, 1042),
  (1123, 1090, 1067),
  (1124, 1091, 1019),
  (1125, 1092, 1038),
  (1126, 1093, 1052),
  (1127, 1094, 1106),
  (1128, 1094, 1067),
  (1129, 1094, 1099),
  (1130, 1095, 1079),
  (1131, 1095, 1092),
  (1132, 1096, 1083),
  (1133, 1097, 1076),
  (1134, 1098, 1051),
  (1135, 1098, 1092),
  (1136, 1098, 1027),
  (1137, 1099, 1019),
  (1138, 1100, 1064),
  (1139, 1101, 1084),
  (1140, 1101, 1004),
  (1141, 1102, 1050),
  (1142, 1103, 1058),
  (1143, 1104, 1081),
  (1144, 1104, 1062),
  (1145, 1104, 1055),
  (1146, 1105, 1078),
  (1147, 1106, 1007),
  (1148, 1107, 1113),
  (1149, 1108, 1017),
  (1150, 1108, 1033),
  (1151, 1108, 1023),
  (1152, 1109, 1037),
  (1153, 1110, 1026),
  (1154, 1111, 1111),
  (1155, 1112, 1046),
  (1156, 1113, 1079),
  (1157, 1114, 1048),
  (1158, 1115, 1078),
  (1159, 1116, 1036),
  (1160, 1117, 1086),
  (1161, 1118, 1048),
  (1162, 1119, 1024),
  (1163, 1120, 1082),
  (1164, 1121, 1083),
  (1165, 1122, 1045),
  (1166, 1123, 1021),
  (1167, 1124, 1041),
  (1168, 1125, 1038),
  (1169, 1126, 1020),
  (1170, 1127, 1003),
  (1171, 1127, 1086),
  (1172, 1127, 1083),
  (1173, 1128, 1025),
  (1174, 1129, 1099),
  (1175, 1130, 1010),
  (1176, 1131, 1088),
  (1177, 1131, 1112),
  (1178, 1132, 1034),
  (1179, 1133, 1064),
  (1180, 1134, 1059),
  (1181, 1135, 1005),
  (1182, 1136, 1025),
  (1183, 1137, 1048),
  (1184, 1138, 1011),
  (1185, 1139, 1074),
  (1186, 1139, 1031),
  (1187, 1140, 1025),
  (1188, 1141, 1002),
  (1189, 1142, 1098),
  (1190, 1143, 1062),
  (1191, 1144, 1112),
  (1192, 1145, 1038),
  (1193, 1145, 1106),
  (1194, 1146, 1036),
  (1195, 1147, 1056),
  (1196, 1147, 1095),
  (1197, 1148, 1028),
  (1198, 1149, 1068),
  (1199, 1150, 1101),
  (1200, 1150, 1084),
  (1201, 1151, 1031),
  (1202, 1152, 1100),
  (1203, 1153, 1073),
  (1204, 1154, 1099),
  (1205, 1154, 1112),
  (1206, 1155, 1109),
  (1207, 1155, 1004),
  (1208, 1156, 1042),
  (1209, 1157, 1041),
  (1210, 1158, 1096),
  (1211, 1158, 1016),
  (1212, 1158, 1074),
  (1213, 1159, 1104),
  (1214, 1160, 1094),
  (1215, 1161, 1060),
  (1216, 1162, 1082),
  (1217, 1162, 1022),
  (1218, 1163, 1086),
  (1219, 1164, 1039),
  (1220, 1165, 1025),
  (1221, 1166, 1005),
  (1222, 1166, 1095),
  (1223, 1167, 1066),
  (1224, 1168, 1002),
  (1225, 1169, 1111),
  (1226, 1169, 1046),
  (1227, 1170, 1055),
  (1228, 1170, 1026),
  (1229, 1171, 1018),
  (1230, 1172, 1013),
  (1231, 1172, 1052),
  (1232, 1173, 1043),
  (1233, 1174, 1005),
  (1234, 1175, 1023),
  (1235, 1176, 1101),
  (1236, 1176, 1076),
  (1237, 1177, 1064),
  (1238, 1178, 1087),
  (1239, 1179, 1050),
  (1240, 1179, 1031),
  (1241, 1179, 1085),
  (1242, 1180, 1042),
  (1243, 1181, 1015),
  (1244, 1182, 1003),
  (1245, 1183, 1025),
  (1246, 1184, 1099),
  (1247, 1185, 1100),
  (1248, 1186, 1058),
  (1249, 1187, 1098),
  (1250, 1188, 1086),
  (1251, 1189, 1079),
  (1252, 1190, 1024),
  (1253, 1191, 1059),
  (1254, 1191, 1062),
  (1255, 1192, 1018),
  (1256, 1192, 1096),
  (1257, 1192, 1090),
  (1258, 1193, 1011),
  (1259, 1193, 1063),
  (1260, 1194, 1088),
  (1261, 1194, 1069),
  (1262, 1195, 1015),
  (1263, 1196, 1081),
  (1264, 1197, 1084),
  (1265, 1198, 1033),
  (1266, 1199, 1017),
  (1267, 1200, 1038),
  (1268, 1200, 1091),
  (1269, 1201, 1043),
  (1270, 1202, 1078),
  (1271, 1203, 1024),
  (1272, 1204, 1080),
  (1273, 1205, 1104),
  (1274, 1205, 1081),
  (1275, 1205, 1015),
  (1276, 1206, 1030),
  (1277, 1207, 1051),
  (1278, 1208, 1021),
  (1279, 1208, 1111),
  (1280, 1209, 1112),
  (1281, 1210, 1076),
  (1282, 1211, 1025),
  (1283, 1212, 1002),
  (1284, 1213, 1093),
  (1285, 1214, 1086),
  (1286, 1215, 1004),
  (1287, 1216, 1101),
  (1288, 1217, 1039),
  (1289, 1218, 1062),
  (1290, 1219, 1054),
  (1291, 1219, 1075),
  (1292, 1220, 1036),
  (1293, 1221, 1046),
  (1294, 1222, 1061),
  (1295, 1223, 1096),
  (1296, 1224, 1106),
  (1297, 1224, 1090),
  (1298, 1224, 1019),
  (1299, 1225, 1014),
  (1300, 1226, 1020),
  (1301, 1226, 1102),
  (1302, 1227, 1045),
  (1303, 1228, 1009),
  (1304, 1229, 1004),
  (1305, 1230, 1113),
  (1306, 1230, 1056),
  (1307, 1230, 1007),
  (1308, 1231, 1038),
  (1309, 1232, 1065),
  (1310, 1233, 1098),
  (1311, 1234, 1079),
  (1312, 1235, 1110),
  (1313, 1236, 1078),
  (1314, 1237, 1091),
  (1315, 1238, 1018),
  (1316, 1239, 1050),
  (1317, 1239, 1066),
  (1318, 1240, 1035),
  (1319, 1241, 1059),
  (1320, 1242, 1028),
  (1321, 1243, 1037),
  (1322, 1243, 1067),
  (1323, 1244, 1033),
  (1324, 1244, 1088),
  (1325, 1245, 1109),
  (1326, 1246, 1022),
  (1327, 1246, 1105),
  (1328, 1247, 1043),
  (1329, 1248, 1061),
  (1330, 1249, 1080),
  (1331, 1250, 1092),
  (1332, 1250, 1010),
  (1333, 1251, 1064),
  (1334, 1252, 1100),
  (1335, 1252, 1041),
  (1336, 1253, 1090),
  (1337, 1253, 1062),
  (1338, 1253, 1011),
  (1339, 1254, 1032),
  (1340, 1255, 1056),
  (1341, 1256, 1085),
  (1342, 1257, 1047),
  (1343, 1257, 1054),
  (1344, 1258, 1108),
  (1345, 1259, 1082),
  (1346, 1260, 1025),
  (1347, 1260, 1055),
  (1348, 1261, 1106),
  (1349, 1261, 1092),
  (1350, 1262, 1048),
  (1351, 1263, 1061),
  (1352, 1263, 1007),
  (1353, 1264, 1069),
  (1354, 1265, 1041),
  (1355, 1265, 1063),
  (1356, 1266, 1039),
  (1357, 1266, 1068),
  (1358, 1267, 1065),
  (1359, 1268, 1074),
  (1360, 1269, 1031),
  (1361, 1270, 1003),
  (1362, 1271, 1019),
  (1363, 1272, 1058),
  (1364, 1273, 1088),
  (1365, 1273, 1033),
  (1366, 1274, 1087),
  (1367, 1275, 1089),
  (1368, 1275, 1016),
  (1369, 1275, 1059),
  (1370, 1276, 1024),
  (1371, 1277, 1010),
  (1372, 1277, 1030),
  (1373, 1278, 1036),
  (1374, 1279, 1042),
  (1375, 1279, 1014),
  (1376, 1280, 1027),
  (1377, 1281, 1073),
  (1378, 1282, 1103),
  (1379, 1282, 1006),
  (1380, 1282, 1070),
  (1381, 1283, 1034),
  (1382, 1283, 1008),
  (1383, 1283, 1071);
SET IDENTITY_INSERT dbo.detalleprestamo OFF;
GO

-- historialprestamo (559 filas)
INSERT INTO dbo.historialprestamo (prestamo_id, empleado_id, fecha_cambio, estado_anterior, estado_nuevo, observacion) VALUES
  (1001, 22, '2025-04-25 13:08:44', NULL, N'Activo', N'Préstamo registrado'),
  (1001, 9, '2025-04-29 10:04:32', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1002, 29, '2025-04-26 13:28:04', NULL, N'Activo', N'Préstamo registrado'),
  (1002, NULL, '2025-05-03 18:16:28', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1002, 10, '2025-05-03 18:18:52', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1003, 29, '2025-05-03 15:48:08', NULL, N'Activo', N'Préstamo registrado'),
  (1003, 26, '2025-05-26 19:55:06', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1004, 26, '2025-05-04 08:53:24', NULL, N'Activo', N'Préstamo registrado'),
  (1004, 1, '2025-05-05 18:31:17', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1005, 1, '2025-05-09 18:06:54', NULL, N'Activo', N'Préstamo registrado'),
  (1005, NULL, '2025-05-15 09:00:22', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1005, 7, '2025-06-01 10:41:48', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1006, 30, '2025-05-20 16:55:29', NULL, N'Activo', N'Préstamo registrado'),
  (1006, 24, '2025-06-01 19:07:29', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1007, 16, '2025-05-25 19:18:41', NULL, N'Activo', N'Préstamo registrado'),
  (1007, 25, '2025-06-16 11:38:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1008, 4, '2025-06-06 18:45:35', NULL, N'Activo', N'Préstamo registrado'),
  (1008, 9, '2025-07-02 14:49:47', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1009, 18, '2025-06-10 13:15:07', NULL, N'Activo', N'Préstamo registrado'),
  (1009, 5, '2025-06-21 17:39:36', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1010, 10, '2025-06-15 15:47:07', NULL, N'Activo', N'Préstamo registrado'),
  (1010, 21, '2025-06-20 10:49:27', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1011, 3, '2025-06-15 09:15:25', NULL, N'Activo', N'Préstamo registrado'),
  (1011, 16, '2025-06-18 12:35:28', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1012, 23, '2025-06-16 16:12:56', NULL, N'Activo', N'Préstamo registrado'),
  (1012, 5, '2025-07-03 12:39:20', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1013, 3, '2025-06-30 15:02:47', NULL, N'Activo', N'Préstamo registrado'),
  (1013, 3, '2025-07-01 19:18:37', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1014, 19, '2025-07-02 19:14:47', NULL, N'Activo', N'Préstamo registrado'),
  (1014, NULL, '2025-07-05 17:21:30', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1014, 17, '2025-07-12 15:52:13', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1015, 9, '2025-07-05 15:35:36', NULL, N'Activo', N'Préstamo registrado'),
  (1015, 15, '2025-07-18 14:47:50', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1016, 10, '2025-07-08 11:14:46', NULL, N'Activo', N'Préstamo registrado'),
  (1016, 25, '2025-07-19 18:55:54', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1017, 2, '2025-07-08 10:17:52', NULL, N'Activo', N'Préstamo registrado'),
  (1017, 25, '2025-07-19 12:47:24', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1018, 2, '2025-07-10 08:10:11', NULL, N'Activo', N'Préstamo registrado'),
  (1018, 29, '2025-07-21 11:43:19', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1019, 23, '2025-07-13 13:23:22', NULL, N'Activo', N'Préstamo registrado'),
  (1019, 1, '2025-07-27 12:09:28', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1020, 3, '2025-07-21 17:50:59', NULL, N'Activo', N'Préstamo registrado'),
  (1020, 7, '2025-08-05 15:23:31', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1021, 21, '2025-07-21 15:12:07', NULL, N'Activo', N'Préstamo registrado'),
  (1021, 4, '2025-08-04 13:22:41', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1022, 26, '2025-08-03 11:09:39', NULL, N'Activo', N'Préstamo registrado'),
  (1022, 5, '2025-08-14 16:59:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1023, 13, '2025-08-13 18:47:33', NULL, N'Activo', N'Préstamo registrado'),
  (1023, 5, '2025-08-16 14:46:07', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1024, 20, '2025-08-14 18:12:56', NULL, N'Activo', N'Préstamo registrado'),
  (1024, 6, '2025-08-28 18:37:06', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1025, 1, '2025-08-18 15:04:36', NULL, N'Activo', N'Préstamo registrado'),
  (1025, NULL, '2025-08-23 12:18:49', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1025, 30, '2025-09-17 15:36:08', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1026, 14, '2025-08-27 08:09:18', NULL, N'Activo', N'Préstamo registrado'),
  (1026, 6, '2025-09-12 18:37:50', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1027, 8, '2025-08-28 11:31:01', NULL, N'Activo', N'Préstamo registrado'),
  (1027, 19, '2025-08-31 14:38:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1028, 25, '2025-09-04 08:41:52', NULL, N'Activo', N'Préstamo registrado'),
  (1028, 29, '2025-09-08 11:41:04', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1029, 2, '2025-09-14 19:03:23', NULL, N'Activo', N'Préstamo registrado'),
  (1029, 16, '2025-10-06 09:37:10', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1030, 30, '2025-09-24 10:22:04', NULL, N'Activo', N'Préstamo registrado'),
  (1030, 23, '2025-10-03 18:20:00', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1031, 24, '2025-10-07 10:48:32', NULL, N'Activo', N'Préstamo registrado'),
  (1031, 29, '2025-10-27 16:15:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1032, 3, '2025-10-12 18:52:15', NULL, N'Activo', N'Préstamo registrado'),
  (1032, 13, '2025-10-26 18:04:03', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1033, 11, '2025-10-20 16:36:39', NULL, N'Activo', N'Préstamo registrado'),
  (1033, 8, '2025-10-23 19:08:39', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1034, 23, '2025-10-21 18:46:07', NULL, N'Activo', N'Préstamo registrado'),
  (1034, 21, '2025-11-01 15:26:13', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1035, 13, '2025-10-25 10:24:24', NULL, N'Activo', N'Préstamo registrado'),
  (1035, 6, '2025-11-08 18:07:14', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1036, 11, '2025-10-28 15:07:27', NULL, N'Activo', N'Préstamo registrado'),
  (1036, NULL, '2025-11-04 11:25:47', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1036, 12, '2025-11-04 10:52:32', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1037, 30, '2025-11-06 13:05:32', NULL, N'Activo', N'Préstamo registrado'),
  (1037, 21, '2025-11-16 15:16:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1038, 25, '2025-11-11 11:25:35', NULL, N'Activo', N'Préstamo registrado'),
  (1038, NULL, '2025-11-20 12:29:56', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1038, 9, '2025-11-24 08:08:50', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1039, 12, '2025-11-14 09:51:59', NULL, N'Activo', N'Préstamo registrado'),
  (1039, 30, '2025-11-18 18:55:10', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1040, 25, '2025-11-16 16:23:22', NULL, N'Activo', N'Préstamo registrado'),
  (1040, 20, '2025-11-26 17:02:40', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1041, 15, '2025-11-16 17:43:44', NULL, N'Activo', N'Préstamo registrado'),
  (1041, 20, '2025-12-04 09:29:57', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1042, 20, '2025-11-28 10:43:21', NULL, N'Activo', N'Préstamo registrado'),
  (1042, 10, '2025-12-05 19:30:52', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1043, 6, '2025-11-28 15:28:41', NULL, N'Activo', N'Préstamo registrado'),
  (1043, 23, '2025-12-10 14:49:56', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1044, 8, '2025-11-29 18:09:32', NULL, N'Activo', N'Préstamo registrado'),
  (1044, 5, '2025-12-06 09:24:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1045, 28, '2025-12-01 13:24:05', NULL, N'Activo', N'Préstamo registrado'),
  (1045, 20, '2025-12-28 08:00:01', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1046, 6, '2025-12-02 19:50:33', NULL, N'Activo', N'Préstamo registrado'),
  (1046, 22, '2025-12-23 19:41:09', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1047, 4, '2025-12-03 13:35:20', NULL, N'Activo', N'Préstamo registrado'),
  (1047, 28, '2025-12-12 17:32:54', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1048, 22, '2025-12-05 11:48:10', NULL, N'Activo', N'Préstamo registrado'),
  (1048, 8, '2025-12-10 09:21:48', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1049, 16, '2025-12-08 18:46:48', NULL, N'Activo', N'Préstamo registrado'),
  (1049, NULL, '2025-12-14 16:27:31', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1049, 12, '2025-12-16 12:09:24', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1050, 9, '2025-12-10 09:04:03', NULL, N'Activo', N'Préstamo registrado'),
  (1050, 27, '2025-12-29 10:59:40', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1051, 26, '2025-12-11 16:13:32', NULL, N'Activo', N'Préstamo registrado'),
  (1051, 17, '2025-12-21 08:53:20', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1052, 12, '2025-12-21 08:22:53', NULL, N'Activo', N'Préstamo registrado'),
  (1052, 1, '2025-12-30 14:17:59', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1053, 20, '2025-12-25 15:54:10', NULL, N'Activo', N'Préstamo registrado'),
  (1053, 22, '2026-01-04 09:36:03', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1054, 11, '2025-12-26 18:57:27', NULL, N'Activo', N'Préstamo registrado'),
  (1054, 2, '2026-01-06 18:24:47', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1055, 15, '2025-12-26 18:24:07', NULL, N'Activo', N'Préstamo registrado'),
  (1055, 10, '2025-12-30 17:16:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1056, 2, '2025-12-31 13:36:10', NULL, N'Activo', N'Préstamo registrado'),
  (1056, 19, '2026-01-05 19:02:27', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1057, 11, '2026-01-04 16:16:52', NULL, N'Activo', N'Préstamo registrado'),
  (1057, 19, '2026-01-17 13:20:39', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1058, 30, '2026-01-06 10:21:49', NULL, N'Activo', N'Préstamo registrado'),
  (1058, 20, '2026-01-12 17:20:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1059, 9, '2026-01-16 10:02:02', NULL, N'Activo', N'Préstamo registrado'),
  (1059, 19, '2026-01-17 13:47:49', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1060, 19, '2026-01-21 19:42:18', NULL, N'Activo', N'Préstamo registrado'),
  (1060, 10, '2026-01-22 08:01:52', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1061, 26, '2026-01-26 17:47:39', NULL, N'Activo', N'Préstamo registrado'),
  (1061, 6, '2026-02-01 12:09:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1062, 9, '2026-02-05 18:27:26', NULL, N'Activo', N'Préstamo registrado'),
  (1062, 12, '2026-02-16 10:28:36', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1063, 3, '2026-02-07 19:43:21', NULL, N'Activo', N'Préstamo registrado'),
  (1063, 16, '2026-02-17 17:00:12', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1064, 21, '2026-02-09 18:55:33', NULL, N'Activo', N'Préstamo registrado'),
  (1064, 10, '2026-02-20 10:31:28', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1065, 14, '2026-02-09 19:11:55', NULL, N'Activo', N'Préstamo registrado'),
  (1065, 14, '2026-02-10 16:19:54', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1066, 7, '2026-02-15 19:15:25', NULL, N'Activo', N'Préstamo registrado'),
  (1066, 20, '2026-02-19 15:56:49', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1067, 8, '2026-02-15 10:47:00', NULL, N'Activo', N'Préstamo registrado'),
  (1067, 21, '2026-02-19 17:57:59', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1068, 6, '2026-02-21 09:39:51', NULL, N'Activo', N'Préstamo registrado'),
  (1068, 13, '2026-02-28 14:22:42', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1069, 9, '2026-02-21 13:58:40', NULL, N'Activo', N'Préstamo registrado'),
  (1069, 21, '2026-03-07 11:32:41', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1070, 16, '2026-02-24 09:46:15', NULL, N'Activo', N'Préstamo registrado'),
  (1070, 27, '2026-03-12 15:45:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1071, 2, '2026-02-27 10:43:08', NULL, N'Activo', N'Préstamo registrado'),
  (1071, 6, '2026-03-08 11:27:27', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1072, 24, '2026-03-02 17:41:13', NULL, N'Activo', N'Préstamo registrado'),
  (1072, 29, '2026-03-13 09:00:53', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1073, 21, '2026-03-02 17:26:34', NULL, N'Activo', N'Préstamo registrado'),
  (1073, 17, '2026-03-15 18:39:36', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1074, 2, '2026-03-03 17:59:56', NULL, N'Activo', N'Préstamo registrado'),
  (1074, 15, '2026-03-10 14:49:18', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1075, 11, '2026-03-06 11:17:40', NULL, N'Activo', N'Préstamo registrado'),
  (1075, NULL, '2026-03-17 19:14:52', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1075, 14, '2026-03-17 18:51:15', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1076, 2, '2026-03-11 13:38:38', NULL, N'Activo', N'Préstamo registrado'),
  (1076, 5, '2026-03-13 11:05:13', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1077, 25, '2026-03-11 09:39:17', NULL, N'Activo', N'Préstamo registrado'),
  (1077, 23, '2026-03-30 18:39:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1078, 6, '2026-03-13 11:54:50', NULL, N'Activo', N'Préstamo registrado'),
  (1078, NULL, '2026-03-19 12:45:47', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1078, 2, '2026-03-19 11:32:37', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1079, 24, '2026-03-14 11:09:26', NULL, N'Activo', N'Préstamo registrado'),
  (1079, 17, '2026-03-25 13:02:58', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1080, 26, '2026-03-15 16:13:39', NULL, N'Activo', N'Préstamo registrado'),
  (1080, 2, '2026-03-26 11:08:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1081, 10, '2026-03-16 12:10:20', NULL, N'Activo', N'Préstamo registrado'),
  (1081, 21, '2026-03-19 15:02:37', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1082, 23, '2026-03-20 15:31:41', NULL, N'Activo', N'Préstamo registrado'),
  (1082, 19, '2026-03-29 10:57:53', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1083, 6, '2026-03-21 17:09:11', NULL, N'Activo', N'Préstamo registrado'),
  (1083, 26, '2026-03-31 17:47:36', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1084, 20, '2026-03-22 15:27:05', NULL, N'Activo', N'Préstamo registrado'),
  (1084, 6, '2026-04-03 15:50:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1085, 12, '2026-03-25 14:14:44', NULL, N'Activo', N'Préstamo registrado'),
  (1085, 3, '2026-04-08 09:02:37', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1086, 26, '2026-03-28 12:49:36', NULL, N'Activo', N'Préstamo registrado'),
  (1086, 9, '2026-04-11 14:26:07', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1087, 12, '2026-03-31 12:32:10', NULL, N'Activo', N'Préstamo registrado'),
  (1087, NULL, '2026-04-05 08:31:49', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1087, 12, '2026-04-05 12:16:54', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1088, 14, '2026-04-06 19:30:02', NULL, N'Activo', N'Préstamo registrado'),
  (1088, 20, '2026-04-09 12:26:33', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1089, 4, '2026-04-08 08:12:12', NULL, N'Activo', N'Préstamo registrado'),
  (1089, 25, '2026-04-12 09:51:59', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1090, 7, '2026-04-13 17:46:39', NULL, N'Activo', N'Préstamo registrado'),
  (1090, 4, '2026-04-16 15:05:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1091, 24, '2026-04-14 11:51:57', NULL, N'Activo', N'Préstamo registrado'),
  (1091, 4, '2026-04-28 18:14:39', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1092, 28, '2026-04-15 13:26:16', NULL, N'Activo', N'Préstamo registrado'),
  (1092, 30, '2026-04-19 17:28:08', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1093, 1, '2026-04-18 09:25:34', NULL, N'Activo', N'Préstamo registrado'),
  (1093, 26, '2026-05-13 15:02:57', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1094, 22, '2026-04-19 14:49:21', NULL, N'Activo', N'Préstamo registrado'),
  (1094, 23, '2026-05-13 11:32:13', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1095, 13, '2026-04-20 08:11:18', NULL, N'Activo', N'Préstamo registrado'),
  (1095, 27, '2026-04-29 16:24:58', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1096, 5, '2026-04-21 11:48:22', NULL, N'Activo', N'Préstamo registrado'),
  (1096, 11, '2026-05-19 11:28:33', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1097, 15, '2026-05-01 12:01:46', NULL, N'Activo', N'Préstamo registrado'),
  (1097, 5, '2026-05-10 13:42:38', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1098, 25, '2026-05-03 15:25:27', NULL, N'Activo', N'Préstamo registrado'),
  (1098, 24, '2026-05-09 18:51:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1099, 19, '2026-05-03 08:14:23', NULL, N'Activo', N'Préstamo registrado'),
  (1099, 8, '2026-05-10 12:58:09', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1100, 10, '2026-05-04 15:48:11', NULL, N'Activo', N'Préstamo registrado'),
  (1100, 6, '2026-05-12 18:33:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1101, 22, '2026-05-04 14:33:28', NULL, N'Activo', N'Préstamo registrado'),
  (1101, 20, '2026-05-16 12:29:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1102, 10, '2026-05-05 13:03:12', NULL, N'Activo', N'Préstamo registrado'),
  (1102, 2, '2026-05-19 19:55:32', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1103, 15, '2026-05-05 11:50:07', NULL, N'Activo', N'Préstamo registrado'),
  (1103, 3, '2026-05-26 10:49:47', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1104, 8, '2026-05-06 10:57:48', NULL, N'Activo', N'Préstamo registrado'),
  (1104, 22, '2026-05-27 16:36:49', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1105, 3, '2026-05-09 09:50:11', NULL, N'Activo', N'Préstamo registrado'),
  (1105, 16, '2026-05-11 19:51:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1106, 6, '2026-05-10 08:56:05', NULL, N'Activo', N'Préstamo registrado'),
  (1106, 13, '2026-06-06 14:46:19', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1107, 5, '2026-05-16 19:02:59', NULL, N'Activo', N'Préstamo registrado'),
  (1107, 26, '2026-05-17 18:07:28', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1108, 8, '2026-05-17 14:00:32', NULL, N'Activo', N'Préstamo registrado'),
  (1108, 6, '2026-05-24 15:56:08', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1109, 27, '2026-05-17 17:39:28', NULL, N'Activo', N'Préstamo registrado'),
  (1109, 6, '2026-05-29 19:03:28', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1110, 14, '2026-05-20 14:35:09', NULL, N'Activo', N'Préstamo registrado'),
  (1110, NULL, '2026-05-30 13:51:27', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1110, 9, '2026-06-16 12:18:41', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1111, 22, '2026-05-20 11:39:29', NULL, N'Activo', N'Préstamo registrado'),
  (1111, 29, '2026-06-03 08:16:13', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1112, 2, '2026-05-21 13:12:02', NULL, N'Activo', N'Préstamo registrado'),
  (1112, 30, '2026-05-27 19:51:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1113, 27, '2026-05-22 16:16:33', NULL, N'Activo', N'Préstamo registrado'),
  (1113, 24, '2026-06-17 14:45:47', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1114, 29, '2026-05-22 12:44:04', NULL, N'Activo', N'Préstamo registrado'),
  (1114, 29, '2026-05-23 08:49:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1115, 21, '2026-05-23 11:21:37', NULL, N'Activo', N'Préstamo registrado'),
  (1115, 21, '2026-06-05 17:31:48', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1116, 23, '2026-05-27 13:51:39', NULL, N'Activo', N'Préstamo registrado'),
  (1116, 28, '2026-06-23 13:32:01', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1117, 6, '2026-05-28 17:01:13', NULL, N'Activo', N'Préstamo registrado'),
  (1117, 23, '2026-06-07 10:21:10', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1118, 26, '2026-05-31 19:18:43', NULL, N'Activo', N'Préstamo registrado'),
  (1118, 8, '2026-06-12 18:10:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1119, 3, '2026-06-02 09:31:33', NULL, N'Activo', N'Préstamo registrado'),
  (1119, 6, '2026-06-18 14:29:27', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1120, 16, '2026-06-04 13:47:24', NULL, N'Activo', N'Préstamo registrado'),
  (1120, 15, '2026-06-17 16:37:05', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1121, 30, '2026-06-06 09:23:55', NULL, N'Activo', N'Préstamo registrado'),
  (1121, 25, '2026-06-10 12:26:08', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1122, 27, '2026-06-06 17:49:29', NULL, N'Activo', N'Préstamo registrado'),
  (1122, 12, '2026-06-22 12:22:14', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1123, 1, '2026-06-06 16:51:28', NULL, N'Activo', N'Préstamo registrado'),
  (1123, 14, '2026-06-15 10:31:33', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1124, 9, '2026-06-09 19:26:34', NULL, N'Activo', N'Préstamo registrado'),
  (1124, 16, '2026-06-23 08:39:03', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1125, 8, '2026-06-09 14:04:11', NULL, N'Activo', N'Préstamo registrado'),
  (1125, 16, '2026-06-18 08:08:27', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1126, 26, '2026-06-12 10:35:46', NULL, N'Activo', N'Préstamo registrado'),
  (1126, 10, '2026-06-26 11:43:42', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1127, 14, '2026-06-12 08:32:07', NULL, N'Activo', N'Préstamo registrado'),
  (1127, 29, '2026-06-20 09:01:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1128, 18, '2026-06-12 12:35:40', NULL, N'Activo', N'Préstamo registrado'),
  (1128, NULL, '2026-06-24 11:07:29', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1128, 15, '2026-06-30 10:43:31', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1129, 22, '2026-06-13 15:37:37', NULL, N'Activo', N'Préstamo registrado'),
  (1129, 25, '2026-06-27 12:36:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1130, 29, '2026-06-13 14:38:20', NULL, N'Activo', N'Préstamo registrado'),
  (1130, 5, '2026-06-14 19:03:17', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1131, 21, '2026-06-16 11:57:37', NULL, N'Activo', N'Préstamo registrado'),
  (1131, 7, '2026-06-23 10:00:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1132, 4, '2026-06-23 12:26:14', NULL, N'Activo', N'Préstamo registrado'),
  (1132, 9, '2026-07-07 12:56:07', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1133, 25, '2026-06-24 12:38:56', NULL, N'Activo', N'Préstamo registrado'),
  (1133, NULL, '2026-07-04 14:21:04', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1133, 24, '2026-07-21 09:54:49', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1134, 20, '2026-07-03 12:53:15', NULL, N'Activo', N'Préstamo registrado'),
  (1134, 17, '2026-07-09 09:59:14', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1135, 27, '2026-07-04 13:57:32', NULL, N'Activo', N'Préstamo registrado'),
  (1135, 16, '2026-07-15 10:58:37', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1136, 5, '2026-07-08 10:33:29', NULL, N'Activo', N'Préstamo registrado'),
  (1136, 2, '2026-07-16 09:51:39', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1137, 30, '2026-07-14 09:23:44', NULL, N'Activo', N'Préstamo registrado'),
  (1137, 8, '2026-08-07 10:52:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1138, 4, '2026-07-17 14:35:45', NULL, N'Activo', N'Préstamo registrado'),
  (1138, 4, '2026-07-30 14:32:48', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1139, 21, '2026-07-25 19:40:23', NULL, N'Activo', N'Préstamo registrado'),
  (1139, 14, '2026-07-26 15:08:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1140, 30, '2026-07-26 18:13:08', NULL, N'Activo', N'Préstamo registrado'),
  (1140, 22, '2026-08-17 16:33:38', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1141, 20, '2026-07-27 08:06:26', NULL, N'Activo', N'Préstamo registrado'),
  (1141, 8, '2026-08-06 15:20:16', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1142, 11, '2026-07-29 17:33:56', NULL, N'Activo', N'Préstamo registrado'),
  (1142, 8, '2026-08-23 18:20:46', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1143, 12, '2026-07-30 16:00:02', NULL, N'Activo', N'Préstamo registrado'),
  (1143, 29, '2026-08-01 09:23:38', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1144, 8, '2026-07-31 13:44:37', NULL, N'Activo', N'Préstamo registrado'),
  (1144, 29, '2026-08-07 19:51:41', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1145, 6, '2026-08-01 17:23:36', NULL, N'Activo', N'Préstamo registrado'),
  (1145, 28, '2026-08-23 19:45:44', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1146, 28, '2026-08-02 16:55:16', NULL, N'Activo', N'Préstamo registrado'),
  (1146, 22, '2026-08-25 14:25:05', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1147, 12, '2026-08-03 19:06:10', NULL, N'Activo', N'Préstamo registrado'),
  (1147, 4, '2026-08-17 15:26:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1148, 29, '2026-08-06 13:12:04', NULL, N'Activo', N'Préstamo registrado'),
  (1148, 27, '2026-08-14 08:24:57', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1149, 24, '2026-08-06 15:55:36', NULL, N'Activo', N'Préstamo registrado'),
  (1149, 3, '2026-08-23 12:30:23', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1150, 4, '2026-08-08 19:17:44', NULL, N'Activo', N'Préstamo registrado'),
  (1150, 27, '2026-08-21 12:38:17', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1151, 8, '2026-08-10 14:20:46', NULL, N'Activo', N'Préstamo registrado'),
  (1151, 18, '2026-08-19 09:50:21', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1152, 14, '2026-08-11 08:39:47', NULL, N'Activo', N'Préstamo registrado'),
  (1152, 25, '2026-08-14 18:56:13', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1153, 30, '2026-08-11 11:28:29', NULL, N'Activo', N'Préstamo registrado'),
  (1153, 3, '2026-08-13 14:20:16', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1154, 21, '2026-08-11 16:46:52', NULL, N'Activo', N'Préstamo registrado'),
  (1154, 18, '2026-08-17 09:19:00', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1155, 13, '2026-08-11 17:15:21', NULL, N'Activo', N'Préstamo registrado'),
  (1155, 19, '2026-08-21 15:50:25', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1156, 24, '2026-08-13 17:57:26', NULL, N'Activo', N'Préstamo registrado'),
  (1156, 4, '2026-09-02 16:40:48', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1157, 6, '2026-08-16 08:03:08', NULL, N'Activo', N'Préstamo registrado'),
  (1157, NULL, '2026-08-22 09:02:00', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1157, 22, '2026-09-10 12:45:57', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1158, 12, '2026-08-16 19:53:45', NULL, N'Activo', N'Préstamo registrado'),
  (1158, 13, '2026-09-08 12:13:29', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1159, 5, '2026-08-17 12:47:39', NULL, N'Activo', N'Préstamo registrado'),
  (1159, 27, '2026-09-15 18:13:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1160, 25, '2026-08-18 17:06:37', NULL, N'Activo', N'Préstamo registrado'),
  (1160, 20, '2026-09-05 13:45:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1161, 15, '2026-08-18 14:06:29', NULL, N'Activo', N'Préstamo registrado'),
  (1161, 29, '2026-08-25 19:49:49', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1162, 29, '2026-08-21 17:07:06', NULL, N'Activo', N'Préstamo registrado'),
  (1162, 11, '2026-09-02 19:00:19', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1163, 25, '2026-08-23 18:03:33', NULL, N'Activo', N'Préstamo registrado'),
  (1163, 18, '2026-09-01 08:03:58', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1164, 10, '2026-08-27 15:43:13', NULL, N'Activo', N'Préstamo registrado'),
  (1164, 12, '2026-09-24 12:54:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1165, 16, '2026-08-29 10:16:32', NULL, N'Activo', N'Préstamo registrado'),
  (1165, 8, '2026-09-20 08:10:03', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1166, 13, '2026-08-29 14:07:19', NULL, N'Activo', N'Préstamo registrado'),
  (1166, 2, '2026-09-02 12:50:00', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1167, 7, '2026-08-31 08:09:07', NULL, N'Activo', N'Préstamo registrado'),
  (1167, 5, '2026-09-21 18:38:27', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1168, 15, '2026-09-01 11:09:10', NULL, N'Activo', N'Préstamo registrado'),
  (1168, 13, '2026-09-05 15:43:00', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1169, 14, '2026-09-01 12:34:17', NULL, N'Activo', N'Préstamo registrado'),
  (1169, 5, '2026-09-29 13:38:17', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1170, 17, '2026-09-03 16:31:21', NULL, N'Activo', N'Préstamo registrado'),
  (1170, 8, '2026-09-15 09:01:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1171, 20, '2026-09-14 15:32:36', NULL, N'Activo', N'Préstamo registrado'),
  (1171, 8, '2026-09-27 14:00:20', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1172, 7, '2026-09-14 15:57:39', NULL, N'Activo', N'Préstamo registrado'),
  (1172, NULL, '2026-09-23 16:59:04', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1172, 5, '2026-10-25 11:56:18', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1173, 15, '2026-09-15 14:01:14', NULL, N'Activo', N'Préstamo registrado'),
  (1173, NULL, '2026-09-18 09:55:01', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1173, 21, '2026-09-20 18:53:03', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1174, 7, '2026-09-18 11:18:57', NULL, N'Activo', N'Préstamo registrado'),
  (1174, 1, '2026-10-13 13:50:09', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1175, 22, '2026-09-18 14:18:30', NULL, N'Activo', N'Préstamo registrado'),
  (1175, 14, '2026-10-02 17:13:46', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1176, 12, '2026-09-19 15:25:27', NULL, N'Activo', N'Préstamo registrado'),
  (1176, 11, '2026-09-21 11:47:25', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1177, 1, '2026-09-19 16:04:24', NULL, N'Activo', N'Préstamo registrado'),
  (1177, NULL, '2026-10-01 08:26:52', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1177, 18, '2026-10-07 17:42:37', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1178, 9, '2026-09-21 08:55:56', NULL, N'Activo', N'Préstamo registrado'),
  (1178, 7, '2026-10-05 13:18:02', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1179, 5, '2026-09-23 14:23:43', NULL, N'Activo', N'Préstamo registrado'),
  (1179, 14, '2026-10-07 17:03:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1180, 10, '2026-09-24 09:16:47', NULL, N'Activo', N'Préstamo registrado'),
  (1180, 13, '2026-10-17 17:06:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1181, 3, '2026-09-24 11:36:59', NULL, N'Activo', N'Préstamo registrado'),
  (1181, 6, '2026-09-30 11:23:05', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1182, 28, '2026-09-24 11:05:58', NULL, N'Activo', N'Préstamo registrado'),
  (1182, 11, '2026-10-02 08:28:23', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1183, 12, '2026-09-25 17:46:36', NULL, N'Activo', N'Préstamo registrado'),
  (1183, 24, '2026-10-04 15:32:02', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1184, 15, '2026-09-26 19:52:20', NULL, N'Activo', N'Préstamo registrado'),
  (1184, 7, '2026-10-01 09:00:22', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1185, 7, '2026-09-26 18:44:17', NULL, N'Activo', N'Préstamo registrado'),
  (1185, 19, '2026-10-10 15:36:41', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1186, 25, '2026-09-27 14:50:10', NULL, N'Activo', N'Préstamo registrado'),
  (1186, 2, '2026-10-04 10:03:04', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1187, 13, '2026-09-28 19:11:10', NULL, N'Activo', N'Préstamo registrado'),
  (1187, 25, '2026-10-06 10:25:03', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1188, 10, '2026-09-30 19:24:31', NULL, N'Activo', N'Préstamo registrado'),
  (1188, 2, '2026-10-20 08:56:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1189, 20, '2026-09-30 15:39:14', NULL, N'Activo', N'Préstamo registrado'),
  (1189, NULL, '2026-10-08 11:11:45', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1189, 4, '2026-10-26 14:03:12', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1190, 4, '2026-10-02 16:19:37', NULL, N'Activo', N'Préstamo registrado'),
  (1190, 30, '2026-10-05 09:18:57', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1191, 16, '2026-10-02 08:44:56', NULL, N'Activo', N'Préstamo registrado'),
  (1191, 18, '2026-10-16 13:37:48', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1192, 23, '2026-10-03 15:02:44', NULL, N'Activo', N'Préstamo registrado'),
  (1192, 13, '2026-10-10 08:53:08', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1193, 13, '2026-10-03 16:21:51', NULL, N'Activo', N'Préstamo registrado'),
  (1193, NULL, '2026-10-06 12:20:32', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1193, 26, '2026-10-23 16:31:57', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1194, 17, '2026-10-04 17:35:08', NULL, N'Activo', N'Préstamo registrado'),
  (1194, 30, '2026-10-11 10:57:18', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1195, 12, '2026-10-05 10:33:23', NULL, N'Activo', N'Préstamo registrado'),
  (1195, 21, '2026-10-11 11:09:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1196, 23, '2026-10-06 10:03:23', NULL, N'Activo', N'Préstamo registrado'),
  (1196, 7, '2026-10-16 18:23:31', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1197, 4, '2026-10-07 14:07:12', NULL, N'Activo', N'Préstamo registrado'),
  (1197, 9, '2026-10-15 15:22:55', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1198, 12, '2026-10-08 08:33:22', NULL, N'Activo', N'Préstamo registrado'),
  (1198, 24, '2026-11-06 12:34:48', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1199, 21, '2026-10-08 17:19:20', NULL, N'Activo', N'Préstamo registrado'),
  (1199, 7, '2026-10-23 10:53:06', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1200, 24, '2026-10-09 14:00:58', NULL, N'Activo', N'Préstamo registrado'),
  (1200, 20, '2026-10-16 14:57:35', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1201, 14, '2026-10-10 17:33:56', NULL, N'Activo', N'Préstamo registrado'),
  (1201, NULL, '2026-10-13 19:30:29', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1201, 23, '2026-11-08 16:40:35', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1202, 4, '2026-10-15 16:13:04', NULL, N'Activo', N'Préstamo registrado'),
  (1202, 9, '2026-10-30 16:11:18', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1203, 23, '2026-10-16 19:49:49', NULL, N'Activo', N'Préstamo registrado'),
  (1203, 14, '2026-11-08 08:20:53', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1204, 10, '2026-10-18 15:25:32', NULL, N'Activo', N'Préstamo registrado'),
  (1204, 18, '2026-10-19 17:14:31', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1205, 3, '2026-10-18 17:32:24', NULL, N'Activo', N'Préstamo registrado'),
  (1206, 26, '2026-10-19 16:33:09', NULL, N'Activo', N'Préstamo registrado'),
  (1206, 24, '2026-10-24 19:20:41', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1207, 17, '2026-10-19 19:16:43', NULL, N'Activo', N'Préstamo registrado'),
  (1207, 11, '2026-11-14 10:27:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1208, 22, '2026-10-19 12:19:24', NULL, N'Activo', N'Préstamo registrado'),
  (1209, 18, '2026-10-19 11:28:48', NULL, N'Activo', N'Préstamo registrado'),
  (1210, 11, '2026-10-20 15:48:18', NULL, N'Activo', N'Préstamo registrado'),
  (1210, 23, '2026-11-16 12:36:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1211, 15, '2026-10-20 10:13:29', NULL, N'Activo', N'Préstamo registrado'),
  (1211, 3, '2026-10-25 11:42:03', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1212, 3, '2026-10-20 11:46:15', NULL, N'Activo', N'Préstamo registrado'),
  (1212, 21, '2026-11-03 11:46:34', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1213, 29, '2026-10-21 08:08:04', NULL, N'Activo', N'Préstamo registrado'),
  (1213, 17, '2026-10-31 13:27:30', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1214, 27, '2026-10-22 16:46:34', NULL, N'Activo', N'Préstamo registrado'),
  (1214, 2, '2026-11-01 09:12:45', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1215, 4, '2026-10-23 16:10:05', NULL, N'Activo', N'Préstamo registrado'),
  (1215, 6, '2026-10-27 12:16:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1216, 30, '2026-10-24 11:04:07', NULL, N'Activo', N'Préstamo registrado'),
  (1216, 25, '2026-11-12 10:31:49', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1217, 16, '2026-10-25 14:47:15', NULL, N'Activo', N'Préstamo registrado'),
  (1217, 29, '2026-11-18 11:53:00', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1218, 1, '2026-10-25 13:01:23', NULL, N'Activo', N'Préstamo registrado'),
  (1218, 4, '2026-11-06 13:00:21', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1219, 15, '2026-10-26 19:51:58', NULL, N'Activo', N'Préstamo registrado'),
  (1219, 25, '2026-11-01 15:54:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1220, 13, '2026-10-27 16:42:33', NULL, N'Activo', N'Préstamo registrado'),
  (1220, 20, '2026-11-11 08:14:04', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1221, 22, '2026-10-27 11:24:08', NULL, N'Activo', N'Préstamo registrado'),
  (1221, 16, '2026-11-25 13:24:59', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1222, 2, '2026-10-28 09:29:50', NULL, N'Activo', N'Préstamo registrado'),
  (1222, 29, '2026-10-31 12:37:40', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1223, 17, '2026-10-29 17:41:21', NULL, N'Activo', N'Préstamo registrado'),
  (1223, NULL, '2026-11-02 15:15:39', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1223, 15, '2026-11-17 18:40:29', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1224, 14, '2026-10-30 12:38:06', NULL, N'Activo', N'Préstamo registrado'),
  (1224, 14, '2026-11-14 19:00:13', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1225, 27, '2026-10-30 12:56:19', NULL, N'Activo', N'Préstamo registrado'),
  (1225, 20, '2026-11-07 16:47:56', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1226, 24, '2026-10-30 10:02:25', NULL, N'Activo', N'Préstamo registrado'),
  (1226, 5, '2026-11-27 15:46:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1227, 7, '2026-10-30 13:43:20', NULL, N'Activo', N'Préstamo registrado'),
  (1227, 23, '2026-11-10 15:48:36', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1228, 16, '2026-11-01 09:27:09', NULL, N'Activo', N'Préstamo registrado'),
  (1228, 21, '2026-11-26 12:33:54', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1229, 23, '2026-11-02 11:18:29', NULL, N'Activo', N'Préstamo registrado'),
  (1230, 17, '2026-11-03 08:03:32', NULL, N'Activo', N'Préstamo registrado'),
  (1230, 29, '2026-11-15 18:41:58', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1231, 2, '2026-11-03 13:32:30', NULL, N'Activo', N'Préstamo registrado'),
  (1231, 25, '2026-11-12 13:59:11', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1232, 16, '2026-11-04 14:49:19', NULL, N'Activo', N'Préstamo registrado'),
  (1232, 26, '2026-11-21 13:22:32', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1233, 4, '2026-11-04 11:17:21', NULL, N'Activo', N'Préstamo registrado'),
  (1233, NULL, '2026-11-08 13:11:09', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1233, 26, '2026-11-08 13:33:46', N'Renovado', N'Devuelto', N'Devolución registrada'),
  (1234, 25, '2026-11-05 10:18:32', NULL, N'Activo', N'Préstamo registrado'),
  (1234, 27, '2026-11-13 13:57:44', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1235, 8, '2026-11-05 16:38:43', NULL, N'Activo', N'Préstamo registrado'),
  (1236, 5, '2026-11-06 17:57:26', NULL, N'Activo', N'Préstamo registrado'),
  (1236, 25, '2026-11-17 13:15:23', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1237, 20, '2026-11-06 16:26:36', NULL, N'Activo', N'Préstamo registrado'),
  (1237, 29, '2026-11-20 18:47:34', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1238, 17, '2026-11-06 14:15:23', NULL, N'Activo', N'Préstamo registrado'),
  (1238, 21, '2026-11-18 19:33:24', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1239, 25, '2026-11-06 12:24:56', NULL, N'Activo', N'Préstamo registrado'),
  (1240, 22, '2026-11-07 12:40:44', NULL, N'Activo', N'Préstamo registrado'),
  (1240, 10, '2026-11-22 17:10:14', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1241, 20, '2026-11-08 11:56:34', NULL, N'Activo', N'Préstamo registrado'),
  (1241, 17, '2026-11-14 15:53:51', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1242, 6, '2026-11-08 19:36:54', NULL, N'Activo', N'Préstamo registrado'),
  (1243, 8, '2026-11-09 13:15:27', NULL, N'Activo', N'Préstamo registrado');
INSERT INTO dbo.historialprestamo (prestamo_id, empleado_id, fecha_cambio, estado_anterior, estado_nuevo, observacion) VALUES
  (1244, 27, '2026-11-11 11:16:20', NULL, N'Activo', N'Préstamo registrado'),
  (1244, 17, '2026-11-12 10:00:12', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1245, 19, '2026-11-11 18:00:01', NULL, N'Activo', N'Préstamo registrado'),
  (1245, 10, '2026-11-26 08:49:26', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1246, 23, '2026-11-11 17:44:07', NULL, N'Activo', N'Préstamo registrado'),
  (1246, 23, '2026-11-30 11:33:41', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1247, 27, '2026-11-11 08:40:11', NULL, N'Activo', N'Préstamo registrado'),
  (1247, 17, '2026-11-12 14:43:12', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1248, 8, '2026-11-12 11:08:26', NULL, N'Activo', N'Préstamo registrado'),
  (1248, 5, '2026-11-14 08:37:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1249, 1, '2026-11-12 16:26:18', NULL, N'Activo', N'Préstamo registrado'),
  (1249, 15, '2026-11-30 19:09:43', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1250, 13, '2026-11-12 16:15:13', NULL, N'Activo', N'Préstamo registrado'),
  (1250, 28, '2026-11-18 18:36:05', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1251, 10, '2026-11-15 11:34:44', NULL, N'Activo', N'Préstamo registrado'),
  (1251, 1, '2026-11-30 09:58:15', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1252, 6, '2026-11-15 17:57:36', NULL, N'Activo', N'Préstamo registrado'),
  (1252, 30, '2026-11-19 14:03:51', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1253, 6, '2026-11-15 08:39:47', NULL, N'Activo', N'Préstamo registrado'),
  (1253, 25, '2026-11-30 19:58:12', N'Activo', N'Devuelto', N'Devolución registrada'),
  (1254, 14, '2026-11-18 16:25:02', NULL, N'Activo', N'Préstamo registrado'),
  (1254, NULL, '2026-11-25 18:41:01', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1255, 29, '2026-11-19 14:03:56', NULL, N'Activo', N'Préstamo registrado'),
  (1256, 28, '2026-11-20 11:45:40', NULL, N'Activo', N'Préstamo registrado'),
  (1257, 18, '2026-11-20 16:54:48', NULL, N'Activo', N'Préstamo registrado'),
  (1258, 11, '2026-11-20 11:51:06', NULL, N'Activo', N'Préstamo registrado'),
  (1259, 11, '2026-11-20 09:42:25', NULL, N'Activo', N'Préstamo registrado'),
  (1260, 10, '2026-11-20 13:32:18', NULL, N'Activo', N'Préstamo registrado'),
  (1260, NULL, '2026-11-26 14:07:32', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1261, 9, '2026-11-21 13:12:21', NULL, N'Activo', N'Préstamo registrado'),
  (1262, 24, '2026-11-21 18:11:15', NULL, N'Activo', N'Préstamo registrado'),
  (1262, NULL, '2026-11-24 13:59:40', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1263, 3, '2026-11-21 18:57:29', NULL, N'Activo', N'Préstamo registrado'),
  (1263, NULL, '2026-11-27 13:42:37', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1264, 28, '2026-11-22 09:32:43', NULL, N'Activo', N'Préstamo registrado'),
  (1265, 19, '2026-11-22 13:28:51', NULL, N'Activo', N'Préstamo registrado'),
  (1266, 25, '2026-11-22 18:22:48', NULL, N'Activo', N'Préstamo registrado'),
  (1267, 14, '2026-11-23 18:24:15', NULL, N'Activo', N'Préstamo registrado'),
  (1268, 8, '2026-11-23 11:17:12', NULL, N'Activo', N'Préstamo registrado'),
  (1268, NULL, '2026-11-30 08:07:03', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1269, 12, '2026-11-23 11:12:24', NULL, N'Activo', N'Préstamo registrado'),
  (1270, 1, '2026-11-23 18:29:05', NULL, N'Activo', N'Préstamo registrado'),
  (1271, 17, '2026-11-23 19:40:51', NULL, N'Activo', N'Préstamo registrado'),
  (1271, NULL, '2026-11-29 10:16:08', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1272, 5, '2026-11-25 08:23:25', NULL, N'Activo', N'Préstamo registrado'),
  (1272, NULL, '2026-11-30 13:52:33', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1273, 14, '2026-11-26 09:27:32', NULL, N'Activo', N'Préstamo registrado'),
  (1274, 20, '2026-11-26 08:19:58', NULL, N'Activo', N'Préstamo registrado'),
  (1274, NULL, '2026-11-30 09:55:19', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1275, 25, '2026-11-27 10:28:29', NULL, N'Activo', N'Préstamo registrado'),
  (1276, 8, '2026-11-27 12:44:58', NULL, N'Activo', N'Préstamo registrado'),
  (1277, 23, '2026-11-28 16:38:37', NULL, N'Activo', N'Préstamo registrado'),
  (1277, NULL, '2026-11-30 12:51:44', N'Activo', N'Renovado', N'Préstamo renovado'),
  (1278, 24, '2026-11-28 15:25:07', NULL, N'Activo', N'Préstamo registrado'),
  (1279, 7, '2026-11-28 19:16:15', NULL, N'Activo', N'Préstamo registrado'),
  (1280, 19, '2026-11-30 18:41:59', NULL, N'Activo', N'Préstamo registrado'),
  (1281, 27, '2026-11-30 09:58:48', NULL, N'Activo', N'Préstamo registrado'),
  (1282, 28, '2026-11-30 13:30:28', NULL, N'Activo', N'Préstamo registrado'),
  (1283, 23, '2026-11-30 15:05:42', NULL, N'Activo', N'Préstamo registrado');
GO

-- devolucion (245 filas)
SET IDENTITY_INSERT dbo.devolucion ON;
INSERT INTO dbo.devolucion (id, fecha_devolucion, observacion, empleado_id) VALUES
  (1001, '2025-04-29 10:04:32', NULL, 9),
  (1002, '2025-05-03 18:18:52', NULL, 10),
  (1003, '2025-05-26 19:55:06', NULL, 26),
  (1004, '2025-05-05 18:31:17', NULL, 1),
  (1005, '2025-06-01 10:41:48', NULL, 7),
  (1006, '2025-06-01 19:07:29', NULL, 24),
  (1007, '2025-06-16 11:38:26', NULL, 25),
  (1008, '2025-07-02 14:49:47', NULL, 9),
  (1009, '2025-06-21 17:39:36', NULL, 5),
  (1010, '2025-06-20 10:49:27', NULL, 21),
  (1011, '2025-06-18 12:35:28', NULL, 16),
  (1012, '2025-07-03 12:39:20', NULL, 5),
  (1013, '2025-07-01 19:18:37', NULL, 3),
  (1014, '2025-07-12 15:52:13', NULL, 17),
  (1015, '2025-07-18 14:47:50', NULL, 15),
  (1016, '2025-07-19 18:55:54', NULL, 25),
  (1017, '2025-07-19 12:47:24', NULL, 25),
  (1018, '2025-07-21 11:43:19', NULL, 29),
  (1019, '2025-07-27 12:09:28', NULL, 1),
  (1020, '2025-08-05 15:23:31', NULL, 7),
  (1021, '2025-08-04 13:22:41', NULL, 4),
  (1022, '2025-08-14 16:59:15', NULL, 5),
  (1023, '2025-08-16 14:46:07', NULL, 5),
  (1024, '2025-08-28 18:37:06', NULL, 6),
  (1025, '2025-09-17 15:36:08', NULL, 30),
  (1026, '2025-09-12 18:37:50', NULL, 6),
  (1027, '2025-08-31 14:38:45', NULL, 19),
  (1028, '2025-09-08 11:41:04', NULL, 29),
  (1029, '2025-10-06 09:37:10', NULL, 16),
  (1030, '2025-10-03 18:20:00', NULL, 23),
  (1031, '2025-10-27 16:15:11', NULL, 29),
  (1032, '2025-10-26 18:04:03', NULL, 13),
  (1033, '2025-10-23 19:08:39', NULL, 8),
  (1034, '2025-11-01 15:26:13', NULL, 21),
  (1035, '2025-11-08 18:07:14', NULL, 6),
  (1036, '2025-11-04 10:52:32', NULL, 12),
  (1037, '2025-11-16 15:16:15', NULL, 21),
  (1038, '2025-11-24 08:08:50', NULL, 9),
  (1039, '2025-11-18 18:55:10', NULL, 30),
  (1040, '2025-11-26 17:02:40', NULL, 20),
  (1041, '2025-12-04 09:29:57', NULL, 20),
  (1042, '2025-12-05 19:30:52', NULL, 10),
  (1043, '2025-12-10 14:49:56', NULL, 23),
  (1044, '2025-12-06 09:24:11', NULL, 5),
  (1045, '2025-12-28 08:00:01', NULL, 20),
  (1046, '2025-12-23 19:41:09', NULL, 22),
  (1047, '2025-12-12 17:32:54', NULL, 28),
  (1048, '2025-12-10 09:21:48', NULL, 8),
  (1049, '2025-12-16 12:09:24', NULL, 12),
  (1050, '2025-12-29 10:59:40', NULL, 27),
  (1051, '2025-12-21 08:53:20', NULL, 17),
  (1052, '2025-12-30 14:17:59', NULL, 1),
  (1053, '2026-01-04 09:36:03', NULL, 22),
  (1054, '2026-01-06 18:24:47', NULL, 2),
  (1055, '2025-12-30 17:16:30', NULL, 10),
  (1056, '2026-01-05 19:02:27', NULL, 19),
  (1057, '2026-01-17 13:20:39', NULL, 19),
  (1058, '2026-01-12 17:20:43', NULL, 20),
  (1059, '2026-01-17 13:47:49', NULL, 19),
  (1060, '2026-01-22 08:01:52', NULL, 10),
  (1061, '2026-02-01 12:09:11', NULL, 6),
  (1062, '2026-02-16 10:28:36', NULL, 12),
  (1063, '2026-02-17 17:00:12', NULL, 16),
  (1064, '2026-02-20 10:31:28', NULL, 10),
  (1065, '2026-02-10 16:19:54', NULL, 14),
  (1066, '2026-02-19 15:56:49', NULL, 20),
  (1067, '2026-02-19 17:57:59', NULL, 21),
  (1068, '2026-02-28 14:22:42', NULL, 13),
  (1069, '2026-03-07 11:32:41', NULL, 21),
  (1070, '2026-03-12 15:45:45', NULL, 27),
  (1071, '2026-03-08 11:27:27', NULL, 6),
  (1072, '2026-03-13 09:00:53', NULL, 29),
  (1073, '2026-03-15 18:39:36', NULL, 17),
  (1074, '2026-03-10 14:49:18', NULL, 15),
  (1075, '2026-03-17 18:51:15', NULL, 14),
  (1076, '2026-03-13 11:05:13', NULL, 5),
  (1077, '2026-03-30 18:39:11', NULL, 23),
  (1078, '2026-03-19 11:32:37', NULL, 2),
  (1079, '2026-03-25 13:02:58', NULL, 17),
  (1080, '2026-03-26 11:08:30', NULL, 2),
  (1081, '2026-03-19 15:02:37', NULL, 21),
  (1082, '2026-03-29 10:57:53', NULL, 19),
  (1083, '2026-03-31 17:47:36', NULL, 26),
  (1084, '2026-04-03 15:50:45', NULL, 6),
  (1085, '2026-04-08 09:02:37', NULL, 3),
  (1086, '2026-04-11 14:26:07', NULL, 9),
  (1087, '2026-04-05 12:16:54', NULL, 12),
  (1088, '2026-04-09 12:26:33', NULL, 20),
  (1089, '2026-04-12 09:51:59', NULL, 25),
  (1090, '2026-04-16 15:05:11', NULL, 4),
  (1091, '2026-04-28 18:14:39', NULL, 4),
  (1092, '2026-04-19 17:28:08', NULL, 30),
  (1093, '2026-05-13 15:02:57', NULL, 26),
  (1094, '2026-05-13 11:32:13', NULL, 23),
  (1095, '2026-04-29 16:24:58', NULL, 27),
  (1096, '2026-05-19 11:28:33', NULL, 11),
  (1097, '2026-05-10 13:42:38', NULL, 5),
  (1098, '2026-05-09 18:51:30', NULL, 24),
  (1099, '2026-05-10 12:58:09', NULL, 8),
  (1100, '2026-05-12 18:33:26', NULL, 6),
  (1101, '2026-05-16 12:29:15', NULL, 20),
  (1102, '2026-05-19 19:55:32', NULL, 2),
  (1103, '2026-05-26 10:49:47', NULL, 3),
  (1104, '2026-05-27 16:36:49', NULL, 22),
  (1105, '2026-05-11 19:51:45', NULL, 16),
  (1106, '2026-06-06 14:46:19', NULL, 13),
  (1107, '2026-05-17 18:07:28', NULL, 26),
  (1108, '2026-05-24 15:56:08', NULL, 6),
  (1109, '2026-05-29 19:03:28', NULL, 6),
  (1110, '2026-06-16 12:18:41', NULL, 9),
  (1111, '2026-06-03 08:16:13', NULL, 29),
  (1112, '2026-05-27 19:51:15', NULL, 30),
  (1113, '2026-06-17 14:45:47', NULL, 24),
  (1114, '2026-05-23 08:49:15', NULL, 29),
  (1115, '2026-06-05 17:31:48', NULL, 21),
  (1116, '2026-06-23 13:32:01', NULL, 28),
  (1117, '2026-06-07 10:21:10', NULL, 23),
  (1118, '2026-06-12 18:10:45', NULL, 8),
  (1119, '2026-06-18 14:29:27', NULL, 6),
  (1120, '2026-06-17 16:37:05', NULL, 15),
  (1121, '2026-06-10 12:26:08', NULL, 25),
  (1122, '2026-06-22 12:22:14', NULL, 12),
  (1123, '2026-06-15 10:31:33', NULL, 14),
  (1124, '2026-06-23 08:39:03', NULL, 16),
  (1125, '2026-06-18 08:08:27', NULL, 16),
  (1126, '2026-06-26 11:43:42', NULL, 10),
  (1127, '2026-06-20 09:01:43', NULL, 29),
  (1128, '2026-06-30 10:43:31', NULL, 15),
  (1129, '2026-06-27 12:36:43', NULL, 25),
  (1130, '2026-06-14 19:03:17', NULL, 5),
  (1131, '2026-06-23 10:00:15', NULL, 7),
  (1132, '2026-07-07 12:56:07', NULL, 9),
  (1133, '2026-07-21 09:54:49', NULL, 24),
  (1134, '2026-07-09 09:59:14', NULL, 17),
  (1135, '2026-07-15 10:58:37', NULL, 16),
  (1136, '2026-07-16 09:51:39', NULL, 2),
  (1137, '2026-08-07 10:52:43', NULL, 8),
  (1138, '2026-07-30 14:32:48', NULL, 4),
  (1139, '2026-07-26 15:08:15', NULL, 14),
  (1140, '2026-08-17 16:33:38', NULL, 22),
  (1141, '2026-08-06 15:20:16', NULL, 8),
  (1142, '2026-08-23 18:20:46', NULL, 8),
  (1143, '2026-08-01 09:23:38', NULL, 29),
  (1144, '2026-08-07 19:51:41', NULL, 29),
  (1145, '2026-08-23 19:45:44', NULL, 28),
  (1146, '2026-08-25 14:25:05', NULL, 22),
  (1147, '2026-08-17 15:26:15', NULL, 4),
  (1148, '2026-08-14 08:24:57', NULL, 27),
  (1149, '2026-08-23 12:30:23', NULL, 3),
  (1150, '2026-08-21 12:38:17', NULL, 27),
  (1151, '2026-08-19 09:50:21', NULL, 18),
  (1152, '2026-08-14 18:56:13', NULL, 25),
  (1153, '2026-08-13 14:20:16', NULL, 3),
  (1154, '2026-08-17 09:19:00', NULL, 18),
  (1155, '2026-08-21 15:50:25', NULL, 19),
  (1156, '2026-09-02 16:40:48', NULL, 4),
  (1157, '2026-09-10 12:45:57', NULL, 22),
  (1158, '2026-09-08 12:13:29', NULL, 13),
  (1159, '2026-09-15 18:13:26', NULL, 27),
  (1160, '2026-09-05 13:45:15', NULL, 20),
  (1161, '2026-08-25 19:49:49', NULL, 29),
  (1162, '2026-09-02 19:00:19', NULL, 11),
  (1163, '2026-09-01 08:03:58', NULL, 18),
  (1164, '2026-09-24 12:54:26', NULL, 12),
  (1165, '2026-09-20 08:10:03', NULL, 8),
  (1166, '2026-09-02 12:50:00', NULL, 2),
  (1167, '2026-09-21 18:38:27', NULL, 5),
  (1168, '2026-09-05 15:43:00', NULL, 13),
  (1169, '2026-09-29 13:38:17', NULL, 5),
  (1170, '2026-09-15 09:01:26', NULL, 8),
  (1171, '2026-09-27 14:00:20', NULL, 8),
  (1172, '2026-10-25 11:56:18', NULL, 5),
  (1173, '2026-09-20 18:53:03', NULL, 21),
  (1174, '2026-10-13 13:50:09', NULL, 1),
  (1175, '2026-10-02 17:13:46', NULL, 14),
  (1176, '2026-09-21 11:47:25', NULL, 11),
  (1177, '2026-10-07 17:42:37', NULL, 18),
  (1178, '2026-10-05 13:18:02', NULL, 7),
  (1179, '2026-10-07 17:03:30', NULL, 14),
  (1180, '2026-10-17 17:06:45', NULL, 13),
  (1181, '2026-09-30 11:23:05', NULL, 6),
  (1182, '2026-10-02 08:28:23', NULL, 11),
  (1183, '2026-10-04 15:32:02', NULL, 24),
  (1184, '2026-10-01 09:00:22', NULL, 7),
  (1185, '2026-10-10 15:36:41', NULL, 19),
  (1186, '2026-10-04 10:03:04', NULL, 2),
  (1187, '2026-10-06 10:25:03', NULL, 25),
  (1188, '2026-10-20 08:56:30', NULL, 2),
  (1189, '2026-10-26 14:03:12', NULL, 4),
  (1190, '2026-10-05 09:18:57', NULL, 30),
  (1191, '2026-10-16 13:37:48', NULL, 18),
  (1192, '2026-10-10 08:53:08', NULL, 13),
  (1193, '2026-10-23 16:31:57', NULL, 26),
  (1194, '2026-10-11 10:57:18', NULL, 30),
  (1195, '2026-10-11 11:09:30', NULL, 21),
  (1196, '2026-10-16 18:23:31', NULL, 7),
  (1197, '2026-10-15 15:22:55', NULL, 9),
  (1198, '2026-11-06 12:34:48', NULL, 24),
  (1199, '2026-10-23 10:53:06', NULL, 7),
  (1200, '2026-10-16 14:57:35', NULL, 20),
  (1201, '2026-11-08 16:40:35', NULL, 23),
  (1202, '2026-10-30 16:11:18', NULL, 9),
  (1203, '2026-11-08 08:20:53', NULL, 14),
  (1204, '2026-10-19 17:14:31', NULL, 18),
  (1205, '2026-10-24 19:20:41', NULL, 24),
  (1206, '2026-11-14 10:27:26', NULL, 11),
  (1207, '2026-11-16 12:36:15', NULL, 23),
  (1208, '2026-10-25 11:42:03', NULL, 3),
  (1209, '2026-11-03 11:46:34', NULL, 21),
  (1210, '2026-10-31 13:27:30', NULL, 17),
  (1211, '2026-11-01 09:12:45', NULL, 2),
  (1212, '2026-10-27 12:16:11', NULL, 6),
  (1213, '2026-11-12 10:31:49', NULL, 25),
  (1214, '2026-11-18 11:53:00', NULL, 29),
  (1215, '2026-11-06 13:00:21', NULL, 4),
  (1216, '2026-11-01 15:54:43', NULL, 25),
  (1217, '2026-11-11 08:14:04', NULL, 20),
  (1218, '2026-11-25 13:24:59', NULL, 16),
  (1219, '2026-10-31 12:37:40', NULL, 29),
  (1220, '2026-11-17 18:40:29', NULL, 15),
  (1221, '2026-11-14 19:00:13', NULL, 14),
  (1222, '2026-11-07 16:47:56', NULL, 20),
  (1223, '2026-11-27 15:46:43', NULL, 5),
  (1224, '2026-11-10 15:48:36', NULL, 23),
  (1225, '2026-11-26 12:33:54', NULL, 21),
  (1226, '2026-11-15 18:41:58', NULL, 29),
  (1227, '2026-11-12 13:59:11', NULL, 25),
  (1228, '2026-11-21 13:22:32', NULL, 26),
  (1229, '2026-11-08 13:33:46', NULL, 26),
  (1230, '2026-11-13 13:57:44', NULL, 27),
  (1231, '2026-11-17 13:15:23', NULL, 25),
  (1232, '2026-11-20 18:47:34', NULL, 29),
  (1233, '2026-11-18 19:33:24', NULL, 21),
  (1234, '2026-11-22 17:10:14', NULL, 10),
  (1235, '2026-11-14 15:53:51', NULL, 17),
  (1236, '2026-11-12 10:00:12', NULL, 17),
  (1237, '2026-11-26 08:49:26', NULL, 10),
  (1238, '2026-11-30 11:33:41', NULL, 23),
  (1239, '2026-11-12 14:43:12', NULL, 17),
  (1240, '2026-11-14 08:37:43', NULL, 5),
  (1241, '2026-11-30 19:09:43', NULL, 15),
  (1242, '2026-11-18 18:36:05', NULL, 28),
  (1243, '2026-11-30 09:58:15', NULL, 1),
  (1244, '2026-11-19 14:03:51', NULL, 30),
  (1245, '2026-11-30 19:58:12', NULL, 25);
SET IDENTITY_INSERT dbo.devolucion OFF;
GO

-- detalledevolucion (325 filas)
INSERT INTO dbo.detalledevolucion (devolucion_id, detalle_prestamo_id, condicion_entrega, observacion) VALUES
  (1001, 1001, N'Buen estado', NULL),
  (1001, 1002, N'Buen estado', NULL),
  (1002, 1003, N'Buen estado', NULL),
  (1003, 1004, N'Buen estado', NULL),
  (1004, 1005, N'Con anotaciones', NULL),
  (1005, 1006, N'Buen estado', NULL),
  (1006, 1007, N'Buen estado', NULL),
  (1007, 1008, N'Páginas dobladas', NULL),
  (1007, 1009, N'Con desgaste normal', NULL),
  (1008, 1010, N'Buen estado', NULL),
  (1009, 1011, N'Buen estado', NULL),
  (1009, 1012, N'Buen estado', NULL),
  (1010, 1013, N'Con desgaste normal', NULL),
  (1011, 1014, N'Páginas dobladas', NULL),
  (1011, 1015, N'Buen estado', NULL),
  (1012, 1016, N'Buen estado', NULL),
  (1013, 1017, N'Buen estado', NULL),
  (1014, 1018, N'Buen estado', NULL),
  (1015, 1019, N'Con manchas', NULL),
  (1016, 1020, N'Buen estado', NULL),
  (1017, 1021, N'Con desgaste normal', NULL),
  (1018, 1022, N'Con anotaciones', NULL),
  (1019, 1023, N'Buen estado', NULL),
  (1020, 1024, N'Con desgaste normal', NULL),
  (1021, 1025, N'Buen estado', NULL),
  (1022, 1026, N'Buen estado', NULL),
  (1023, 1027, N'Con desgaste normal', NULL),
  (1024, 1028, N'Buen estado', NULL),
  (1025, 1029, N'Páginas dobladas', NULL),
  (1026, 1030, N'Buen estado', NULL),
  (1027, 1031, N'Con desgaste normal', NULL),
  (1028, 1032, N'Buen estado', NULL),
  (1028, 1033, N'Buen estado', NULL),
  (1029, 1034, N'Buen estado', NULL),
  (1030, 1035, N'Con desgaste normal', NULL),
  (1031, 1036, N'Buen estado', NULL),
  (1032, 1037, N'Buen estado', NULL),
  (1033, 1038, N'Buen estado', NULL),
  (1034, 1039, N'Buen estado', NULL),
  (1035, 1040, N'Buen estado', NULL),
  (1035, 1041, N'Páginas dobladas', NULL),
  (1036, 1042, N'Con desgaste normal', NULL),
  (1037, 1043, N'Con anotaciones', NULL),
  (1038, 1044, N'Con anotaciones', NULL),
  (1039, 1045, N'Buen estado', NULL),
  (1040, 1046, N'Buen estado', NULL),
  (1041, 1047, N'Con anotaciones', NULL),
  (1042, 1048, N'Buen estado', NULL),
  (1042, 1049, N'Buen estado', NULL),
  (1043, 1050, N'Buen estado', NULL),
  (1044, 1051, N'Buen estado', NULL),
  (1045, 1052, N'Buen estado', NULL),
  (1045, 1053, N'Buen estado', NULL),
  (1046, 1054, N'Con desgaste normal', NULL),
  (1047, 1055, N'Buen estado', NULL),
  (1047, 1056, N'Buen estado', NULL),
  (1048, 1057, N'Buen estado', NULL),
  (1049, 1058, N'Con desgaste normal', NULL),
  (1050, 1059, N'Páginas dobladas', NULL),
  (1051, 1060, N'Con desgaste normal', NULL),
  (1051, 1061, N'Buen estado', NULL),
  (1051, 1062, N'Buen estado', NULL),
  (1052, 1063, N'Con desgaste normal', NULL),
  (1052, 1064, N'Páginas dobladas', NULL),
  (1052, 1065, N'Buen estado', NULL),
  (1053, 1066, N'Buen estado', NULL),
  (1054, 1067, N'Buen estado', NULL),
  (1055, 1068, N'Con desgaste normal', NULL),
  (1056, 1069, N'Con desgaste normal', NULL),
  (1057, 1070, N'Con desgaste normal', NULL),
  (1057, 1071, N'Buen estado', NULL),
  (1058, 1072, N'Buen estado', NULL),
  (1058, 1073, N'Con anotaciones', NULL),
  (1059, 1074, N'Buen estado', NULL),
  (1059, 1075, N'Con anotaciones', NULL),
  (1059, 1076, N'Con desgaste normal', NULL),
  (1060, 1077, N'Con desgaste normal', NULL),
  (1061, 1078, N'Buen estado', NULL),
  (1062, 1079, N'Con desgaste normal', NULL),
  (1062, 1080, N'Buen estado', NULL),
  (1062, 1081, N'Con anotaciones', NULL),
  (1063, 1082, N'Con desgaste normal', NULL),
  (1064, 1083, N'Buen estado', NULL),
  (1064, 1084, N'Con desgaste normal', NULL),
  (1065, 1085, N'Buen estado', NULL),
  (1066, 1086, N'Páginas dobladas', NULL),
  (1067, 1087, N'Buen estado', NULL),
  (1068, 1088, N'Con desgaste normal', NULL),
  (1068, 1089, N'Buen estado', NULL),
  (1068, 1090, N'Buen estado', NULL),
  (1069, 1091, N'Con desgaste normal', NULL),
  (1070, 1092, N'Buen estado', NULL),
  (1071, 1093, N'Buen estado', NULL),
  (1071, 1094, N'Buen estado', NULL),
  (1071, 1095, N'Buen estado', NULL),
  (1072, 1096, N'Buen estado', NULL),
  (1072, 1097, N'Con desgaste normal', NULL),
  (1073, 1098, N'Buen estado', NULL),
  (1073, 1099, N'Con anotaciones', NULL),
  (1074, 1100, N'Páginas dobladas', NULL),
  (1075, 1101, N'Con desgaste normal', NULL),
  (1076, 1102, N'Con desgaste normal', NULL),
  (1077, 1103, N'Con desgaste normal', NULL),
  (1078, 1104, N'Páginas dobladas', NULL),
  (1079, 1105, N'Buen estado', NULL),
  (1080, 1106, N'Buen estado', NULL),
  (1080, 1107, N'Buen estado', NULL),
  (1081, 1108, N'Con desgaste normal', NULL),
  (1081, 1109, N'Buen estado', NULL),
  (1081, 1110, N'Con desgaste normal', NULL),
  (1082, 1111, N'Buen estado', NULL),
  (1083, 1112, N'Buen estado', NULL),
  (1083, 1113, N'Buen estado', NULL),
  (1084, 1114, N'Con desgaste normal', NULL),
  (1084, 1115, N'Buen estado', NULL),
  (1085, 1116, N'Páginas dobladas', NULL),
  (1086, 1117, N'Con manchas', NULL),
  (1087, 1118, N'Buen estado', NULL),
  (1088, 1119, N'Buen estado', NULL),
  (1088, 1120, N'Buen estado', NULL),
  (1089, 1121, N'Con desgaste normal', NULL),
  (1089, 1122, N'Con desgaste normal', NULL),
  (1090, 1123, N'Buen estado', NULL),
  (1091, 1124, N'Con desgaste normal', NULL),
  (1092, 1125, N'Buen estado', NULL),
  (1093, 1126, N'Buen estado', NULL),
  (1094, 1127, N'Buen estado', NULL),
  (1094, 1128, N'Buen estado', NULL),
  (1094, 1129, N'Con desgaste normal', NULL),
  (1095, 1130, N'Buen estado', NULL),
  (1095, 1131, N'Con desgaste normal', NULL),
  (1096, 1132, N'Páginas dobladas', NULL),
  (1097, 1133, N'Buen estado', NULL),
  (1098, 1134, N'Buen estado', NULL),
  (1098, 1135, N'Buen estado', NULL),
  (1098, 1136, N'Buen estado', NULL),
  (1099, 1137, N'Buen estado', NULL),
  (1100, 1138, N'Buen estado', NULL),
  (1101, 1139, N'Buen estado', NULL),
  (1101, 1140, N'Con desgaste normal', NULL),
  (1102, 1141, N'Buen estado', NULL),
  (1103, 1142, N'Con desgaste normal', NULL),
  (1104, 1143, N'Buen estado', NULL),
  (1104, 1144, N'Con desgaste normal', NULL),
  (1104, 1145, N'Buen estado', NULL),
  (1105, 1146, N'Con desgaste normal', NULL),
  (1106, 1147, N'Buen estado', NULL),
  (1107, 1148, N'Buen estado', NULL),
  (1108, 1149, N'Buen estado', NULL),
  (1108, 1150, N'Con desgaste normal', NULL),
  (1108, 1151, N'Buen estado', NULL),
  (1109, 1152, N'Con desgaste normal', NULL),
  (1110, 1153, N'Buen estado', NULL),
  (1111, 1154, N'Buen estado', NULL),
  (1112, 1155, N'Con desgaste normal', NULL),
  (1113, 1156, N'Buen estado', NULL),
  (1114, 1157, N'Buen estado', NULL),
  (1115, 1158, N'Buen estado', NULL),
  (1116, 1159, N'Buen estado', NULL),
  (1117, 1160, N'Buen estado', NULL),
  (1118, 1161, N'Buen estado', NULL),
  (1119, 1162, N'Buen estado', NULL),
  (1120, 1163, N'Buen estado', NULL),
  (1121, 1164, N'Buen estado', NULL),
  (1122, 1165, N'Con desgaste normal', NULL),
  (1123, 1166, N'Buen estado', NULL),
  (1124, 1167, N'Con desgaste normal', NULL),
  (1125, 1168, N'Buen estado', NULL),
  (1126, 1169, N'Buen estado', NULL),
  (1127, 1170, N'Páginas dobladas', NULL),
  (1127, 1171, N'Buen estado', NULL),
  (1127, 1172, N'Buen estado', NULL),
  (1128, 1173, N'Con desgaste normal', NULL),
  (1129, 1174, N'Buen estado', NULL),
  (1130, 1175, N'Buen estado', NULL),
  (1131, 1176, N'Buen estado', NULL),
  (1131, 1177, N'Buen estado', NULL),
  (1132, 1178, N'Con desgaste normal', NULL),
  (1133, 1179, N'Con anotaciones', NULL),
  (1134, 1180, N'Buen estado', NULL),
  (1135, 1181, N'Buen estado', NULL),
  (1136, 1182, N'Buen estado', NULL),
  (1137, 1183, N'Con desgaste normal', NULL),
  (1138, 1184, N'Buen estado', NULL),
  (1139, 1185, N'Buen estado', NULL),
  (1139, 1186, N'Buen estado', NULL),
  (1140, 1187, N'Páginas dobladas', NULL),
  (1141, 1188, N'Con desgaste normal', NULL),
  (1142, 1189, N'Con desgaste normal', NULL),
  (1143, 1190, N'Buen estado', NULL),
  (1144, 1191, N'Páginas dobladas', NULL),
  (1145, 1192, N'Buen estado', NULL),
  (1145, 1193, N'Buen estado', NULL),
  (1146, 1194, N'Buen estado', NULL),
  (1147, 1195, N'Buen estado', NULL),
  (1147, 1196, N'Con desgaste normal', NULL),
  (1148, 1197, N'Buen estado', NULL),
  (1149, 1198, N'Páginas dobladas', NULL),
  (1150, 1199, N'Buen estado', NULL),
  (1150, 1200, N'Con manchas', NULL),
  (1151, 1201, N'Buen estado', NULL),
  (1152, 1202, N'Buen estado', NULL),
  (1153, 1203, N'Con desgaste normal', NULL),
  (1154, 1204, N'Con anotaciones', NULL),
  (1154, 1205, N'Con manchas', NULL),
  (1155, 1206, N'Con desgaste normal', NULL),
  (1155, 1207, N'Con anotaciones', NULL),
  (1156, 1208, N'Buen estado', NULL),
  (1157, 1209, N'Buen estado', NULL),
  (1158, 1210, N'Buen estado', NULL),
  (1158, 1211, N'Con manchas', NULL),
  (1158, 1212, N'Con desgaste normal', NULL),
  (1159, 1213, N'Con desgaste normal', NULL),
  (1160, 1214, N'Buen estado', NULL),
  (1161, 1215, N'Con desgaste normal', NULL),
  (1162, 1216, N'Buen estado', NULL),
  (1162, 1217, N'Con manchas', NULL),
  (1163, 1218, N'Con manchas', NULL),
  (1164, 1219, N'Buen estado', NULL),
  (1165, 1220, N'Buen estado', NULL),
  (1166, 1221, N'Buen estado', NULL),
  (1166, 1222, N'Buen estado', NULL),
  (1167, 1223, N'Buen estado', NULL),
  (1168, 1224, N'Buen estado', NULL),
  (1169, 1225, N'Con desgaste normal', NULL),
  (1169, 1226, N'Buen estado', NULL),
  (1170, 1227, N'Buen estado', NULL),
  (1170, 1228, N'Buen estado', NULL),
  (1171, 1229, N'Buen estado', NULL),
  (1172, 1230, N'Buen estado', NULL),
  (1172, 1231, N'Buen estado', NULL),
  (1173, 1232, N'Buen estado', NULL),
  (1174, 1233, N'Buen estado', NULL),
  (1175, 1234, N'Con anotaciones', NULL),
  (1176, 1235, N'Buen estado', NULL),
  (1176, 1236, N'Páginas dobladas', NULL),
  (1177, 1237, N'Buen estado', NULL),
  (1178, 1238, N'Con manchas', NULL),
  (1179, 1239, N'Con desgaste normal', NULL),
  (1179, 1240, N'Con desgaste normal', NULL),
  (1179, 1241, N'Buen estado', NULL),
  (1180, 1242, N'Con desgaste normal', NULL),
  (1181, 1243, N'Buen estado', NULL),
  (1182, 1244, N'Buen estado', NULL),
  (1183, 1245, N'Páginas dobladas', NULL),
  (1184, 1246, N'Buen estado', NULL),
  (1185, 1247, N'Páginas dobladas', NULL),
  (1186, 1248, N'Con desgaste normal', NULL),
  (1187, 1249, N'Con desgaste normal', NULL),
  (1188, 1250, N'Páginas dobladas', NULL),
  (1189, 1251, N'Con desgaste normal', NULL),
  (1190, 1252, N'Buen estado', NULL),
  (1191, 1253, N'Buen estado', NULL),
  (1191, 1254, N'Páginas dobladas', NULL),
  (1192, 1255, N'Buen estado', NULL),
  (1192, 1256, N'Con desgaste normal', NULL),
  (1192, 1257, N'Buen estado', NULL),
  (1193, 1258, N'Con desgaste normal', NULL),
  (1193, 1259, N'Con manchas', NULL),
  (1194, 1260, N'Buen estado', NULL),
  (1194, 1261, N'Páginas dobladas', NULL),
  (1195, 1262, N'Con manchas', NULL),
  (1196, 1263, N'Con desgaste normal', NULL),
  (1197, 1264, N'Buen estado', NULL),
  (1198, 1265, N'Buen estado', NULL),
  (1199, 1266, N'Buen estado', NULL),
  (1200, 1267, N'Buen estado', NULL),
  (1200, 1268, N'Buen estado', NULL),
  (1201, 1269, N'Buen estado', NULL),
  (1202, 1270, N'Buen estado', NULL),
  (1203, 1271, N'Buen estado', NULL),
  (1204, 1272, N'Con desgaste normal', NULL),
  (1205, 1276, N'Buen estado', NULL),
  (1206, 1277, N'Buen estado', NULL),
  (1207, 1281, N'Buen estado', NULL),
  (1208, 1282, N'Páginas dobladas', NULL),
  (1209, 1283, N'Buen estado', NULL),
  (1210, 1284, N'Con desgaste normal', NULL),
  (1211, 1285, N'Con desgaste normal', NULL),
  (1212, 1286, N'Buen estado', NULL),
  (1213, 1287, N'Buen estado', NULL),
  (1214, 1288, N'Buen estado', NULL),
  (1215, 1289, N'Buen estado', NULL),
  (1216, 1290, N'Buen estado', NULL),
  (1216, 1291, N'Con desgaste normal', NULL),
  (1217, 1292, N'Buen estado', NULL),
  (1218, 1293, N'Páginas dobladas', NULL),
  (1219, 1294, N'Buen estado', NULL),
  (1220, 1295, N'Con desgaste normal', NULL),
  (1221, 1296, N'Buen estado', NULL),
  (1221, 1297, N'Buen estado', NULL),
  (1221, 1298, N'Buen estado', NULL),
  (1222, 1299, N'Buen estado', NULL),
  (1223, 1300, N'Con desgaste normal', NULL),
  (1223, 1301, N'Buen estado', NULL),
  (1224, 1302, N'Con desgaste normal', NULL),
  (1225, 1303, N'Con anotaciones', NULL),
  (1226, 1305, N'Páginas dobladas', NULL),
  (1226, 1306, N'Buen estado', NULL),
  (1226, 1307, N'Páginas dobladas', NULL),
  (1227, 1308, N'Con desgaste normal', NULL),
  (1228, 1309, N'Buen estado', NULL),
  (1229, 1310, N'Buen estado', NULL),
  (1230, 1311, N'Buen estado', NULL),
  (1231, 1313, N'Buen estado', NULL),
  (1232, 1314, N'Buen estado', NULL),
  (1233, 1315, N'Con desgaste normal', NULL),
  (1234, 1318, N'Buen estado', NULL),
  (1235, 1319, N'Buen estado', NULL),
  (1236, 1323, N'Con desgaste normal', NULL),
  (1236, 1324, N'Con desgaste normal', NULL),
  (1237, 1325, N'Buen estado', NULL),
  (1238, 1326, N'Con desgaste normal', NULL),
  (1238, 1327, N'Buen estado', NULL),
  (1239, 1328, N'Buen estado', NULL),
  (1240, 1329, N'Buen estado', NULL),
  (1241, 1330, N'Buen estado', NULL),
  (1242, 1331, N'Buen estado', NULL),
  (1242, 1332, N'Buen estado', NULL),
  (1243, 1333, N'Con desgaste normal', NULL),
  (1244, 1334, N'Con desgaste normal', NULL),
  (1244, 1335, N'Con desgaste normal', NULL),
  (1245, 1336, N'Buen estado', NULL),
  (1245, 1337, N'Con desgaste normal', NULL),
  (1245, 1338, N'Buen estado', NULL);
GO

-- multa (66 filas)
SET IDENTITY_INSERT dbo.multa ON;
INSERT INTO dbo.multa (id, fecha_generacion, monto, motivo, estado, detalle_prestamo_id) VALUES
  (1001, '2025-05-26', 40.00, N'Retraso en la devolución', N'PAGADA', 1004),
  (1002, '2025-06-16', 35.00, N'Retraso en la devolución', N'PAGADA', 1008),
  (1003, '2025-06-16', 35.00, N'Retraso en la devolución', N'PENDIENTE', 1009),
  (1004, '2025-07-02', 55.00, N'Retraso en la devolución', N'PAGADA', 1010),
  (1005, '2025-07-03', 10.00, N'Retraso en la devolución', N'PAGADA', 1016),
  (1006, '2025-09-12', 5.00, N'Retraso en la devolución', N'PAGADA', 1030),
  (1007, '2025-10-06', 35.00, N'Retraso en la devolución', N'PAGADA', 1034),
  (1008, '2025-10-27', 25.00, N'Retraso en la devolución', N'PENDIENTE', 1036),
  (1009, '2025-12-04', 15.00, N'Retraso en la devolución', N'PAGADA', 1047),
  (1010, '2025-12-28', 60.00, N'Retraso en la devolución', N'PENDIENTE', 1052),
  (1011, '2025-12-28', 60.00, N'Retraso en la devolución', N'PENDIENTE', 1053),
  (1012, '2025-12-23', 30.00, N'Retraso en la devolución', N'PAGADA', 1054),
  (1013, '2025-12-29', 20.00, N'Retraso en la devolución', N'PAGADA', 1059),
  (1014, '2026-03-12', 5.00, N'Retraso en la devolución', N'PAGADA', 1092),
  (1015, '2026-03-30', 20.00, N'Retraso en la devolución', N'PENDIENTE', 1103),
  (1016, '2026-05-13', 50.00, N'Retraso en la devolución', N'PAGADA', 1126),
  (1017, '2026-05-13', 45.00, N'Retraso en la devolución', N'PENDIENTE', 1127),
  (1018, '2026-05-13', 45.00, N'Retraso en la devolución', N'PAGADA', 1128),
  (1019, '2026-05-13', 45.00, N'Retraso en la devolución', N'PAGADA', 1129),
  (1020, '2026-05-19', 65.00, N'Retraso en la devolución', N'PAGADA', 1132),
  (1021, '2026-05-26', 30.00, N'Retraso en la devolución', N'PAGADA', 1142),
  (1022, '2026-05-27', 30.00, N'Retraso en la devolución', N'PAGADA', 1143),
  (1023, '2026-05-27', 30.00, N'Retraso en la devolución', N'PAGADA', 1144),
  (1024, '2026-05-27', 30.00, N'Retraso en la devolución', N'PAGADA', 1145),
  (1025, '2026-06-06', 60.00, N'Retraso en la devolución', N'PAGADA', 1147),
  (1026, '2026-06-17', 55.00, N'Retraso en la devolución', N'PAGADA', 1156),
  (1027, '2026-06-23', 60.00, N'Retraso en la devolución', N'PAGADA', 1159),
  (1028, '2026-06-18', 5.00, N'Retraso en la devolución', N'PENDIENTE', 1162),
  (1029, '2026-06-22', 5.00, N'Retraso en la devolución', N'PENDIENTE', 1165),
  (1030, '2026-08-07', 45.00, N'Retraso en la devolución', N'PAGADA', 1183),
  (1031, '2026-08-17', 35.00, N'Retraso en la devolución', N'PAGADA', 1187),
  (1032, '2026-08-23', 50.00, N'Retraso en la devolución', N'PAGADA', 1189),
  (1033, '2026-08-23', 35.00, N'Retraso en la devolución', N'PENDIENTE', 1192),
  (1034, '2026-08-23', 35.00, N'Retraso en la devolución', N'PAGADA', 1193),
  (1035, '2026-08-25', 40.00, N'Retraso en la devolución', N'PAGADA', 1194),
  (1036, '2026-08-23', 10.00, N'Retraso en la devolución', N'PENDIENTE', 1198),
  (1037, '2026-09-02', 25.00, N'Retraso en la devolución', N'PAGADA', 1208),
  (1038, '2026-09-08', 40.00, N'Retraso en la devolución', N'PENDIENTE', 1210),
  (1039, '2026-09-08', 40.00, N'Retraso en la devolución', N'PAGADA', 1211),
  (1040, '2026-09-08', 40.00, N'Retraso en la devolución', N'PAGADA', 1212),
  (1041, '2026-09-15', 70.00, N'Retraso en la devolución', N'PENDIENTE', 1213),
  (1042, '2026-09-05', 15.00, N'Retraso en la devolución', N'PAGADA', 1214),
  (1043, '2026-09-24', 65.00, N'Retraso en la devolución', N'PAGADA', 1219),
  (1044, '2026-09-20', 35.00, N'Retraso en la devolución', N'PAGADA', 1220),
  (1045, '2026-09-21', 30.00, N'Retraso en la devolución', N'PAGADA', 1223),
  (1046, '2026-09-29', 65.00, N'Retraso en la devolución', N'PAGADA', 1225),
  (1047, '2026-09-29', 65.00, N'Retraso en la devolución', N'PAGADA', 1226),
  (1048, '2026-10-25', 55.00, N'Retraso en la devolución', N'PENDIENTE', 1230),
  (1049, '2026-10-25', 55.00, N'Retraso en la devolución', N'PENDIENTE', 1231),
  (1050, '2026-10-13', 50.00, N'Retraso en la devolución', N'PAGADA', 1233),
  (1051, '2026-10-17', 40.00, N'Retraso en la devolución', N'PAGADA', 1242),
  (1052, '2026-10-20', 25.00, N'Retraso en la devolución', N'PAGADA', 1250),
  (1053, '2026-11-06', 70.00, N'Retraso en la devolución', N'PENDIENTE', 1265),
  (1054, '2026-11-08', 40.00, N'Retraso en la devolución', N'PAGADA', 1271),
  (1055, '2026-11-14', 55.00, N'Retraso en la devolución', N'PAGADA', 1277),
  (1056, '2026-11-16', 60.00, N'Retraso en la devolución', N'PAGADA', 1281),
  (1057, '2026-11-12', 20.00, N'Retraso en la devolución', N'PAGADA', 1287),
  (1058, '2026-11-18', 45.00, N'Retraso en la devolución', N'PAGADA', 1288),
  (1059, '2026-11-25', 70.00, N'Retraso en la devolución', N'PENDIENTE', 1293),
  (1060, '2026-11-27', 65.00, N'Retraso en la devolución', N'PENDIENTE', 1300),
  (1061, '2026-11-27', 65.00, N'Retraso en la devolución', N'PENDIENTE', 1301),
  (1062, '2026-11-26', 50.00, N'Retraso en la devolución', N'PENDIENTE', 1303),
  (1063, '2026-11-21', 10.00, N'Retraso en la devolución', N'PAGADA', 1309),
  (1064, '2026-11-30', 20.00, N'Retraso en la devolución', N'PAGADA', 1326),
  (1065, '2026-11-30', 20.00, N'Retraso en la devolución', N'PAGADA', 1327),
  (1066, '2026-11-30', 15.00, N'Retraso en la devolución', N'PENDIENTE', 1330);
SET IDENTITY_INSERT dbo.multa OFF;
GO

-- pagomulta (46 filas)
INSERT INTO dbo.pagomulta (fecha_pago, monto, multa_id, forma_pago_id) VALUES
  ('2025-05-27 18:04:33', 40.00, 1001, 3),
  ('2025-06-29 18:28:58', 35.00, 1002, 1),
  ('2025-07-02 14:58:35', 55.00, 1004, 7),
  ('2025-07-15 10:11:18', 10.00, 1005, 13),
  ('2025-09-12 19:01:07', 5.00, 1006, 7),
  ('2025-10-10 19:35:23', 35.00, 1007, 1),
  ('2025-12-16 19:56:06', 15.00, 1009, 3),
  ('2025-12-30 15:31:37', 30.00, 1012, 4),
  ('2026-01-11 10:04:52', 20.00, 1013, 1),
  ('2026-03-22 09:27:40', 5.00, 1014, 3),
  ('2026-05-20 15:39:26', 50.00, 1016, 1),
  ('2026-05-20 19:25:48', 45.00, 1018, 7),
  ('2026-05-19 12:43:04', 45.00, 1019, 4),
  ('2026-05-27 12:16:21', 65.00, 1020, 1),
  ('2026-06-06 19:08:09', 30.00, 1021, 4),
  ('2026-06-03 08:06:58', 30.00, 1022, 1),
  ('2026-05-27 11:23:07', 30.00, 1023, 1),
  ('2026-05-27 12:45:31', 30.00, 1024, 3),
  ('2026-06-17 09:20:06', 60.00, 1025, 3),
  ('2026-06-18 16:31:12', 55.00, 1026, 1),
  ('2026-07-01 11:44:54', 60.00, 1027, 13),
  ('2026-08-08 13:24:21', 45.00, 1030, 4),
  ('2026-08-31 18:14:15', 35.00, 1031, 4),
  ('2026-09-05 12:18:18', 50.00, 1032, 4),
  ('2026-08-29 09:04:21', 35.00, 1034, 3),
  ('2026-09-07 13:18:44', 40.00, 1035, 7),
  ('2026-09-02 15:49:05', 25.00, 1037, 7),
  ('2026-09-22 08:39:23', 40.00, 1039, 1),
  ('2026-09-17 10:00:54', 40.00, 1040, 3),
  ('2026-09-09 15:22:19', 15.00, 1042, 4),
  ('2026-09-28 15:46:57', 65.00, 1043, 4),
  ('2026-10-01 09:27:18', 35.00, 1044, 3),
  ('2026-09-22 09:05:10', 30.00, 1045, 3),
  ('2026-10-05 13:56:50', 65.00, 1046, 13),
  ('2026-09-30 14:23:15', 65.00, 1047, 3),
  ('2026-10-16 08:29:38', 50.00, 1050, 4),
  ('2026-10-22 13:55:47', 40.00, 1051, 4),
  ('2026-11-01 09:46:53', 25.00, 1052, 4),
  ('2026-11-16 13:14:38', 40.00, 1054, 1),
  ('2026-11-19 10:30:05', 55.00, 1055, 4),
  ('2026-11-18 16:20:26', 60.00, 1056, 13),
  ('2026-11-22 08:17:35', 20.00, 1057, 4),
  ('2026-11-19 08:07:35', 45.00, 1058, 13),
  ('2026-11-30 14:51:37', 10.00, 1063, 1),
  ('2026-11-30 18:06:19', 20.00, 1064, 4),
  ('2026-11-30 10:12:33', 20.00, 1065, 13);
GO

-- reserva (89 filas)
INSERT INTO dbo.reserva (cliente_id, libro_id, fecha_reserva, fecha_vencimiento, estado, fecha_atencion, tipo, ejemplar_id, prestamo_id) VALUES
  (1065, 9, '2025-05-02 15:00:06', '2025-05-05 15:00:06', N'ATENDIDA', '2025-05-03 13:24:00', N'R', 1035, 1003),
  (1042, 11, '2025-05-24 13:31:24', '2025-05-27 13:31:24', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1078, 25, '2025-06-28 16:30:22', '2025-07-01 16:30:22', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1013, 14, '2025-06-30 08:51:15', '2025-07-03 08:51:15', N'ATENDIDA', '2025-07-02 18:38:38', N'R', 1046, 1014),
  (1060, 4, '2025-07-04 10:02:45', '2025-07-07 10:02:45', N'ATENDIDA', '2025-07-05 13:35:28', N'R', 1016, 1015),
  (1025, 25, '2025-07-12 13:00:39', '2025-07-15 13:00:39', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1113, 27, '2025-07-21 18:28:13', '2025-07-24 18:28:13', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1028, 23, '2025-08-11 16:24:28', '2025-08-14 16:24:28', N'ATENDIDA', '2025-08-13 19:29:06', N'R', 1080, 1023),
  (1098, 11, '2025-09-21 15:00:47', '2025-09-24 15:00:47', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1012, 11, '2025-10-09 13:29:08', '2025-10-12 13:29:08', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1024, 4, '2025-10-11 13:31:38', '2025-10-14 13:31:38', N'ATENDIDA', '2025-10-12 14:22:09', N'R', 1015, 1032),
  (1078, 10, '2025-10-24 16:58:43', '2025-10-27 16:58:43', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1072, 29, '2025-11-04 12:27:21', '2025-11-07 12:27:21', N'ATENDIDA', '2025-11-06 08:05:09', N'R', 1103, 1037),
  (1007, 13, '2025-11-09 17:53:06', '2025-11-12 17:53:06', N'ATENDIDA', '2025-11-11 12:51:36', N'R', 1042, 1038),
  (1035, 3, '2025-11-14 19:54:08', '2025-11-17 19:54:08', N'ATENDIDA', '2025-11-16 10:13:16', N'R', 1010, 1040),
  (1072, 29, '2025-11-15 08:39:58', '2025-11-18 08:39:58', N'ATENDIDA', '2025-11-16 09:43:43', N'R', 1104, 1041),
  (1104, 30, '2025-11-27 19:28:56', '2025-11-30 19:28:56', N'ATENDIDA', '2025-11-29 13:27:33', N'R', 1109, 1044),
  (1029, 4, '2025-11-30 14:41:42', '2025-12-03 14:41:42', N'ATENDIDA', '2025-12-02 16:18:34', N'R', 1013, 1046),
  (1060, 13, '2025-12-29 18:01:34', '2026-01-01 18:01:34', N'ATENDIDA', '2025-12-31 13:44:49', N'R', 1042, 1056),
  (1104, 24, '2026-01-19 18:21:43', '2026-01-22 18:21:43', N'ATENDIDA', '2026-01-21 08:19:15', N'R', 1090, 1060),
  (1107, 29, '2026-02-14 13:08:22', '2026-02-17 13:08:22', N'ATENDIDA', '2026-02-15 19:23:26', N'R', 1107, 1066),
  (1116, 18, '2026-02-23 18:00:52', '2026-02-26 18:00:52', N'ATENDIDA', '2026-02-24 19:59:59', N'R', 1065, 1070),
  (1053, 11, '2026-03-05 08:34:38', '2026-03-08 08:34:38', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1085, 25, '2026-03-06 14:16:09', '2026-03-09 14:16:09', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1100, 30, '2026-03-12 13:11:49', '2026-03-15 13:11:49', N'ATENDIDA', '2026-03-13 18:45:57', N'R', 1111, 1078),
  (1119, 6, '2026-03-20 18:49:51', '2026-03-23 18:49:51', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1055, 5, '2026-03-23 14:13:15', '2026-03-26 14:13:15', N'ATENDIDA', '2026-03-25 18:06:33', N'R', 1019, 1085),
  (1050, 22, '2026-03-29 13:54:03', '2026-04-01 13:54:03', N'ATENDIDA', '2026-03-31 13:23:07', N'R', 1075, 1087),
  (1059, 13, '2026-04-14 17:28:34', '2026-04-17 17:28:34', N'ATENDIDA', '2026-04-15 09:08:30', N'R', 1038, 1092),
  (1105, 16, '2026-04-16 18:01:55', '2026-04-19 18:01:55', N'ATENDIDA', '2026-04-18 19:33:28', N'R', 1052, 1093),
  (1008, 16, '2026-05-03 16:42:52', '2026-05-06 16:42:52', N'ATENDIDA', '2026-05-05 15:43:40', N'R', 1050, 1102),
  (1069, 7, '2026-05-03 19:25:42', '2026-05-06 19:25:42', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1062, 11, '2026-05-09 10:13:08', '2026-05-12 10:13:08', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1099, 3, '2026-05-09 12:41:30', '2026-05-12 12:41:30', N'ATENDIDA', '2026-05-10 08:35:30', N'R', 1007, 1106),
  (1116, 8, '2026-05-18 19:55:02', '2026-05-21 19:55:02', N'ATENDIDA', '2026-05-20 16:43:55', N'R', 1026, 1110),
  (1107, 23, '2026-05-21 11:28:48', '2026-05-24 11:28:48', N'ATENDIDA', '2026-05-22 17:31:08', N'R', 1079, 1113),
  (1073, 24, '2026-05-27 15:23:45', '2026-05-30 15:23:45', N'ATENDIDA', '2026-05-28 11:34:41', N'R', 1086, 1117),
  (1003, 23, '2026-06-04 13:53:29', '2026-06-07 13:53:29', N'ATENDIDA', '2026-06-06 10:27:52', N'R', 1083, 1121),
  (1050, 14, '2026-06-05 14:31:56', '2026-06-08 14:31:56', N'ATENDIDA', '2026-06-06 18:18:08', N'R', 1045, 1122),
  (1112, 28, '2026-06-12 14:45:37', '2026-06-15 14:45:37', N'ATENDIDA', '2026-06-13 11:40:55', N'R', 1099, 1129),
  (1062, 18, '2026-06-23 18:11:09', '2026-06-26 18:11:09', N'ATENDIDA', '2026-06-24 08:26:33', N'R', 1064, 1133),
  (1093, 8, '2026-07-06 10:50:31', '2026-07-09 10:50:31', N'ATENDIDA', '2026-07-08 18:26:07', N'R', 1025, 1136),
  (1112, 10, '2026-07-19 12:34:17', '2026-07-22 12:34:17', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1050, 25, '2026-07-21 12:27:40', '2026-07-24 12:27:40', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1093, 2, '2026-07-26 18:02:47', '2026-07-29 18:02:47', N'ATENDIDA', '2026-07-27 17:21:10', N'R', 1002, 1141),
  (1009, 30, '2026-07-29 09:24:31', '2026-08-01 09:24:31', N'ATENDIDA', '2026-07-31 19:33:47', N'R', 1112, 1144),
  (1009, 28, '2026-07-29 16:23:29', '2026-08-01 16:23:29', N'ATENDIDA', '2026-07-29 16:23:29', N'R', 1098, 1142),
  (1083, 8, '2026-08-06 16:58:39', '2026-08-09 16:58:39', N'ATENDIDA', '2026-08-06 16:58:39', N'R', 1028, 1148),
  (1022, 26, '2026-08-16 09:30:18', '2026-08-19 09:30:18', N'ATENDIDA', '2026-08-18 14:40:02', N'R', 1094, 1160),
  (1011, 8, '2026-08-27 18:34:52', '2026-08-30 18:34:52', N'ATENDIDA', '2026-08-29 08:03:15', N'R', 1025, 1165),
  (1087, 6, '2026-09-04 08:24:50', '2026-09-07 08:24:50', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1009, 10, '2026-09-11 17:04:59', '2026-09-14 17:04:59', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1011, 25, '2026-09-17 15:39:42', '2026-09-20 15:39:42', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1120, 13, '2026-09-24 09:40:51', '2026-09-27 09:40:51', N'ATENDIDA', '2026-09-24 09:40:51', N'R', 1042, 1180),
  (1044, 5, '2026-10-01 17:19:46', '2026-10-04 17:19:46', N'ATENDIDA', '2026-10-02 18:06:17', N'R', 1024, 1190),
  (1106, 23, '2026-10-05 16:07:43', '2026-10-08 16:07:43', N'ATENDIDA', '2026-10-06 12:22:00', N'R', 1081, 1196),
  (1030, 9, '2026-10-08 14:09:33', '2026-10-11 14:09:33', N'ATENDIDA', '2026-10-08 19:34:46', N'R', 1033, 1198),
  (1109, 5, '2026-10-15 10:19:06', '2026-10-18 10:19:06', N'ATENDIDA', '2026-10-16 15:49:28', N'R', 1024, 1203),
  (1052, 8, '2026-10-17 14:40:29', '2026-10-20 14:40:29', N'ATENDIDA', '2026-10-19 15:10:26', N'R', 1030, 1206),
  (1066, 22, '2026-10-19 17:58:04', '2026-10-22 17:58:04', N'ATENDIDA', '2026-10-20 13:27:05', N'R', 1076, 1210),
  (1044, 28, '2026-10-23 11:32:04', '2026-10-26 11:32:04', N'ATENDIDA', '2026-10-24 15:16:04', N'R', 1101, 1216),
  (1021, 10, '2026-10-28 11:25:25', '2026-10-31 11:25:25', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1082, 15, '2026-10-29 12:01:53', '2026-11-01 12:01:53', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1051, 25, '2026-11-01 12:35:00', '2026-11-04 12:35:00', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1034, 20, '2026-11-02 16:12:55', '2026-11-05 16:12:55', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1038, 7, '2026-11-06 08:06:05', '2026-11-09 08:06:05', N'CANCELADA', NULL, N'R', NULL, NULL),
  (1040, 11, '2026-11-06 14:38:55', '2026-11-09 14:38:55', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1044, 11, '2026-11-18 19:40:41', '2026-11-21 19:40:41', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1111, 7, '2026-11-21 15:27:27', '2026-11-24 15:27:27', N'VENCIDA', NULL, N'R', NULL, NULL),
  (1034, 6, '2026-11-29 09:08:26', '2026-12-02 09:08:26', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1064, 6, '2026-11-29 09:29:01', '2026-12-02 09:29:01', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1055, 6, '2026-11-29 10:17:55', '2026-12-02 10:17:55', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1067, 15, '2026-11-29 13:12:35', '2026-12-02 13:12:35', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1044, 20, '2026-11-29 13:13:38', '2026-12-02 13:13:38', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1038, 11, '2026-11-29 15:04:48', '2026-12-02 15:04:48', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1052, 10, '2026-11-29 17:29:57', '2026-12-02 17:29:57', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1082, 27, '2026-11-29 18:17:25', '2026-12-02 18:17:25', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1036, 15, '2026-11-29 18:53:35', '2026-12-02 18:53:35', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1061, 15, '2026-11-29 19:20:20', '2026-12-02 19:20:20', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1091, 15, '2026-11-29 19:27:33', '2026-12-02 19:27:33', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1053, 12, '2026-11-30 08:21:45', '2026-12-03 08:21:45', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1011, 11, '2026-11-30 10:32:13', '2026-12-03 10:32:13', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1052, 15, '2026-11-30 10:41:09', '2026-12-03 10:41:09', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1045, 21, '2026-11-30 11:15:02', '2026-12-03 11:15:02', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1038, 10, '2026-11-30 11:37:26', '2026-12-03 11:37:26', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1019, 12, '2026-11-30 12:22:01', '2026-12-03 12:22:01', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1066, 6, '2026-11-30 12:42:55', '2026-12-03 12:42:55', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1026, 15, '2026-11-30 13:36:24', '2026-12-03 13:36:24', N'PENDIENTE', NULL, N'R', NULL, NULL),
  (1108, 25, '2026-11-30 13:36:46', '2026-12-03 13:36:46', N'PENDIENTE', NULL, N'R', NULL, NULL);
GO

-- factura (170 filas)
SET IDENTITY_INSERT dbo.factura ON;
INSERT INTO dbo.factura (id, fecha, cliente_id, empleado_id, canal) VALUES
  (1001, '2025-04-04 17:00:43', NULL, 6, N'T'),
  (1002, '2025-04-05 12:17:02', NULL, 14, N'T'),
  (1003, '2025-04-07 13:41:57', NULL, 19, N'T'),
  (1004, '2025-04-10 13:49:26', NULL, 24, N'T'),
  (1005, '2025-04-10 16:52:50', 1001, 23, N'T'),
  (1006, '2025-04-13 09:20:18', 1001, 4, N'L'),
  (1007, '2025-04-15 14:18:17', 1089, 16, N'T'),
  (1008, '2025-04-18 15:38:32', 1032, 30, N'T'),
  (1009, '2025-04-22 19:46:51', 1007, 13, N'L'),
  (1010, '2025-04-25 18:39:11', 1001, 8, N'T'),
  (1011, '2025-04-28 15:43:26', NULL, 28, N'T'),
  (1012, '2025-04-30 15:26:26', 1033, 5, N'T'),
  (1013, '2025-04-30 19:24:57', NULL, 8, N'T'),
  (1014, '2025-05-03 17:56:46', 1032, 25, N'T'),
  (1015, '2025-05-06 15:42:23', 1001, 4, N'T'),
  (1016, '2025-05-07 17:03:08', NULL, 17, N'T'),
  (1017, '2025-05-09 11:54:26', 1070, 10, N'L'),
  (1018, '2025-05-11 18:54:31', 1007, 26, N'T'),
  (1019, '2025-05-12 10:06:48', 1014, 30, N'T'),
  (1020, '2025-05-15 15:19:01', NULL, 4, N'T'),
  (1021, '2025-05-20 10:01:18', 1098, 14, N'T'),
  (1022, '2025-05-20 11:41:11', NULL, 28, N'T'),
  (1023, '2025-05-27 14:16:06', NULL, 27, N'T'),
  (1024, '2025-06-05 13:06:25', 1071, 21, N'T'),
  (1025, '2025-06-10 12:36:23', NULL, 14, N'T'),
  (1026, '2025-06-24 09:58:28', 1105, 25, N'T'),
  (1027, '2025-06-27 15:59:30', 1001, 25, N'T'),
  (1028, '2025-07-03 12:02:28', NULL, 4, N'T'),
  (1029, '2025-07-05 09:39:09', 1107, 12, N'T'),
  (1030, '2025-07-06 09:15:34', 1033, 16, N'T'),
  (1031, '2025-07-10 09:08:32', 1107, 29, N'T'),
  (1032, '2025-07-12 09:56:21', 1105, 5, N'T'),
  (1033, '2025-07-20 17:06:57', 1107, 15, N'T'),
  (1034, '2025-07-21 10:55:57', 1105, 6, N'L'),
  (1035, '2025-07-25 12:01:40', NULL, 30, N'T'),
  (1036, '2025-08-05 08:54:22', 1096, 20, N'T'),
  (1037, '2025-08-15 08:08:08', NULL, 26, N'T'),
  (1038, '2025-08-19 14:27:40', NULL, 4, N'T'),
  (1039, '2025-08-21 11:37:17', 1032, 7, N'T'),
  (1040, '2025-09-04 15:39:03', 1070, 3, N'T'),
  (1041, '2025-09-04 18:05:23', NULL, 26, N'T'),
  (1042, '2025-09-07 15:16:59', 1032, 21, N'L'),
  (1043, '2025-09-17 19:51:25', NULL, 22, N'T'),
  (1044, '2025-09-18 11:21:41', NULL, 20, N'T'),
  (1045, '2025-09-23 19:39:51', 1035, 23, N'L'),
  (1046, '2025-09-26 12:05:31', 1104, 23, N'T'),
  (1047, '2025-10-03 15:04:54', 1103, 15, N'L'),
  (1048, '2025-10-05 08:25:38', 1098, 18, N'T'),
  (1049, '2025-10-11 15:09:46', NULL, 11, N'T'),
  (1050, '2025-10-20 14:10:58', 1059, 11, N'T'),
  (1051, '2025-10-28 13:09:56', 1079, 14, N'L'),
  (1052, '2025-10-29 17:30:51', 1010, 8, N'T'),
  (1053, '2025-11-09 11:02:54', 1005, 4, N'L'),
  (1054, '2025-11-11 15:43:39', NULL, 23, N'T'),
  (1055, '2025-11-15 10:57:43', 1012, 17, N'T'),
  (1056, '2025-11-18 18:17:42', 1065, 17, N'T'),
  (1057, '2025-11-25 11:18:36', NULL, 7, N'T'),
  (1058, '2025-11-27 15:56:07', 1098, 3, N'T'),
  (1059, '2025-11-29 15:27:35', 1004, 18, N'L'),
  (1060, '2025-12-11 10:41:07', NULL, 8, N'T'),
  (1061, '2025-12-11 14:49:12', 1118, 7, N'L'),
  (1062, '2025-12-13 13:32:48', 1089, 26, N'T'),
  (1063, '2025-12-21 15:07:39', NULL, 27, N'T'),
  (1064, '2025-12-22 17:29:38', 1071, 13, N'T'),
  (1065, '2025-12-25 16:38:19', 1022, 4, N'T'),
  (1066, '2026-01-01 17:38:45', NULL, 10, N'T'),
  (1067, '2026-01-03 18:43:34', NULL, 27, N'T'),
  (1068, '2026-01-04 15:09:52', NULL, 3, N'T'),
  (1069, '2026-01-10 08:22:31', 1025, 3, N'T'),
  (1070, '2026-01-10 12:48:36', 1071, 27, N'T'),
  (1071, '2026-01-17 11:37:08', 1081, 8, N'T'),
  (1072, '2026-01-17 15:52:01', 1105, 8, N'L'),
  (1073, '2026-01-19 10:23:02', NULL, 10, N'T'),
  (1074, '2026-01-21 19:33:54', 1086, 17, N'T'),
  (1075, '2026-01-23 15:05:44', 1015, 20, N'T'),
  (1076, '2026-01-25 14:11:14', NULL, 20, N'T'),
  (1077, '2026-01-29 11:56:18', 1039, 5, N'T'),
  (1078, '2026-01-30 17:20:30', NULL, 11, N'T'),
  (1079, '2026-01-31 10:28:00', 1100, 27, N'T'),
  (1080, '2026-02-01 16:15:52', 1007, 11, N'L'),
  (1081, '2026-02-04 11:11:55', NULL, 17, N'T'),
  (1082, '2026-02-06 13:07:39', 1071, 10, N'T'),
  (1083, '2026-02-10 10:48:06', 1013, 4, N'T'),
  (1084, '2026-02-11 17:04:54', 1010, 7, N'T'),
  (1085, '2026-02-11 17:21:07', 1005, 10, N'T'),
  (1086, '2026-02-12 10:21:03', 1101, 12, N'L'),
  (1087, '2026-02-18 10:54:33', NULL, 12, N'T'),
  (1088, '2026-02-20 12:14:31', NULL, 2, N'T'),
  (1089, '2026-02-23 12:06:09', 1013, 5, N'L'),
  (1090, '2026-03-03 12:14:09', NULL, 24, N'T'),
  (1091, '2026-03-11 15:45:04', NULL, 1, N'T'),
  (1092, '2026-03-12 11:29:43', NULL, 3, N'T'),
  (1093, '2026-03-15 10:51:36', NULL, 28, N'T'),
  (1094, '2026-03-19 14:43:05', 1049, 5, N'T'),
  (1095, '2026-03-19 18:42:02', 1027, 3, N'T'),
  (1096, '2026-03-25 13:36:18', NULL, 17, N'T'),
  (1097, '2026-03-26 08:30:19', 1065, 12, N'T'),
  (1098, '2026-03-28 17:33:16', 1090, 11, N'T'),
  (1099, '2026-03-31 14:07:25', 1050, 9, N'T'),
  (1100, '2026-04-05 12:48:52', 1101, 6, N'T'),
  (1101, '2026-04-06 09:06:51', 1004, 27, N'T'),
  (1102, '2026-04-08 14:28:54', NULL, 13, N'T'),
  (1103, '2026-04-09 12:04:42', NULL, 24, N'T'),
  (1104, '2026-04-09 18:27:03', 1028, 19, N'T'),
  (1105, '2026-04-11 17:18:45', 1104, 29, N'T'),
  (1106, '2026-04-15 12:19:23', 1088, 2, N'T'),
  (1107, '2026-04-19 15:02:31', 1026, 13, N'T'),
  (1108, '2026-05-07 16:59:07', 1102, 24, N'L'),
  (1109, '2026-05-19 09:55:44', 1115, 10, N'T'),
  (1110, '2026-05-24 11:54:38', NULL, 19, N'T'),
  (1111, '2026-05-26 08:00:22', NULL, 1, N'T'),
  (1112, '2026-06-03 13:31:51', 1096, 24, N'T'),
  (1113, '2026-06-24 18:34:50', 1041, 5, N'L'),
  (1114, '2026-06-26 13:39:43', 1085, 8, N'L'),
  (1115, '2026-06-26 17:57:44', 1005, 13, N'T'),
  (1116, '2026-06-28 13:02:57', NULL, 10, N'T'),
  (1117, '2026-07-02 17:52:16', NULL, 22, N'T'),
  (1118, '2026-07-06 13:14:11', 1107, 21, N'T'),
  (1119, '2026-07-11 09:11:16', 1069, 3, N'T'),
  (1120, '2026-07-13 15:34:56', 1022, 13, N'T'),
  (1121, '2026-07-17 11:37:37', NULL, 2, N'T'),
  (1122, '2026-07-27 10:29:46', 1019, 2, N'T'),
  (1123, '2026-07-29 11:30:50', NULL, 22, N'T'),
  (1124, '2026-08-06 12:57:21', 1103, 23, N'T'),
  (1125, '2026-08-08 12:51:06', NULL, 6, N'T'),
  (1126, '2026-08-10 09:21:59', 1001, 9, N'T'),
  (1127, '2026-08-12 13:34:30', 1015, 25, N'T'),
  (1128, '2026-08-17 17:19:21', NULL, 11, N'T'),
  (1129, '2026-08-21 15:53:09', 1076, 7, N'L'),
  (1130, '2026-08-22 11:01:44', 1010, 5, N'T'),
  (1131, '2026-08-22 17:16:14', 1087, 16, N'T'),
  (1132, '2026-08-22 19:59:48', 1094, 21, N'T'),
  (1133, '2026-08-23 11:57:50', NULL, 19, N'T'),
  (1134, '2026-08-24 12:57:38', 1020, 26, N'T'),
  (1135, '2026-08-26 16:31:59', 1071, 17, N'T'),
  (1136, '2026-08-28 09:08:17', 1085, 27, N'T'),
  (1137, '2026-08-29 16:06:30', NULL, 25, N'T'),
  (1138, '2026-08-30 08:13:44', 1094, 22, N'L'),
  (1139, '2026-08-31 15:58:30', 1096, 1, N'T'),
  (1140, '2026-09-03 14:52:04', 1100, 29, N'T'),
  (1141, '2026-09-03 19:21:13', 1065, 27, N'T'),
  (1142, '2026-09-06 11:02:48', 1069, 15, N'L'),
  (1143, '2026-09-09 10:14:31', 1117, 26, N'T'),
  (1144, '2026-09-13 19:42:06', 1066, 25, N'T'),
  (1145, '2026-09-18 12:33:16', 1053, 12, N'T'),
  (1146, '2026-09-23 17:37:54', 1012, 18, N'T'),
  (1147, '2026-09-24 11:47:50', 1107, 26, N'T'),
  (1148, '2026-09-25 10:58:30', 1059, 10, N'T'),
  (1149, '2026-09-28 10:58:23', 1022, 6, N'T'),
  (1150, '2026-09-30 17:22:52', 1062, 22, N'L'),
  (1151, '2026-10-06 10:10:35', 1090, 20, N'T'),
  (1152, '2026-10-07 10:41:05', 1001, 9, N'T'),
  (1153, '2026-10-08 13:21:32', 1059, 18, N'T'),
  (1154, '2026-10-10 14:51:23', NULL, 5, N'T'),
  (1155, '2026-10-12 10:24:23', 1050, 23, N'L'),
  (1156, '2026-10-15 10:09:10', 1033, 9, N'L'),
  (1157, '2026-10-16 17:06:04', 1069, 20, N'T'),
  (1158, '2026-10-18 10:08:21', 1104, 25, N'T'),
  (1159, '2026-10-29 10:31:10', NULL, 11, N'T'),
  (1160, '2026-10-29 15:36:50', 1030, 1, N'L'),
  (1161, '2026-10-31 12:43:41', 1119, 15, N'T'),
  (1162, '2026-11-02 19:38:17', 1113, 22, N'T'),
  (1163, '2026-11-03 15:23:49', NULL, 24, N'T'),
  (1164, '2026-11-04 15:17:32', NULL, 28, N'T'),
  (1165, '2026-11-07 11:50:29', 1100, 23, N'T'),
  (1166, '2026-11-13 12:18:45', 1085, 13, N'L'),
  (1167, '2026-11-13 18:27:54', 1012, 21, N'L'),
  (1168, '2026-11-15 19:50:56', 1027, 25, N'T'),
  (1169, '2026-11-21 12:15:30', NULL, 19, N'T'),
  (1170, '2026-11-30 18:06:39', NULL, 23, N'T');
SET IDENTITY_INSERT dbo.factura OFF;
GO

-- detallefactura (339 filas)
INSERT INTO dbo.detallefactura (factura_id, libro_id, cantidad, precio_unitario, descuento, descuento_id, impuesto_id, monto_impuesto) VALUES
  (1001, 26, 1, 365.00, 0.00, NULL, 1, 54.75),
  (1001, 27, 2, 560.00, 0.00, NULL, 1, 168.00),
  (1002, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1003, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1003, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1004, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1004, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1005, 12, 2, 380.00, 0.00, NULL, 1, 114.00),
  (1006, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1007, 2, 1, 425.00, 50.00, 7, 1, 56.25),
  (1007, 26, 1, 365.00, 18.25, 2, 1, 52.01),
  (1008, 1, 3, 570.00, 0.00, NULL, 1, 256.50),
  (1009, 1, 1, 570.00, 0.00, NULL, 1, 85.50),
  (1010, 3, 1, 310.00, 77.50, 5, 1, 34.88),
  (1011, 7, 1, 250.00, 0.00, NULL, 3, 0.00),
  (1011, 11, 2, 245.00, 0.00, NULL, 1, 73.50),
  (1012, 29, 1, 600.00, 0.00, NULL, 1, 90.00),
  (1013, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1013, 29, 1, 600.00, 50.00, 7, 3, 0.00),
  (1014, 15, 2, 345.00, 100.00, 7, 1, 88.50),
  (1015, 19, 2, 345.00, 0.00, NULL, 1, 103.50),
  (1016, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1016, 12, 3, 380.00, 0.00, NULL, 1, 171.00),
  (1017, 23, 1, 550.00, 0.00, NULL, 1, 82.50),
  (1017, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1017, 25, 1, 345.00, 27.60, 15, 1, 47.61),
  (1018, 12, 2, 380.00, 0.00, NULL, 1, 114.00),
  (1018, 15, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1019, 20, 3, 325.00, 146.25, 9, 1, 124.31),
  (1019, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1020, 12, 2, 380.00, 190.00, 5, 1, 85.50),
  (1020, 1, 1, 570.00, 85.50, 9, 3, 0.00),
  (1020, 28, 1, 480.00, 0.00, NULL, 1, 72.00),
  (1021, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1021, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1021, 20, 1, 325.00, 0.00, NULL, 1, 48.75),
  (1022, 24, 1, 245.00, 50.00, 7, 3, 0.00),
  (1022, 18, 2, 595.00, 0.00, NULL, 1, 178.50),
  (1022, 1, 1, 570.00, 0.00, NULL, 1, 85.50),
  (1022, 21, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1023, 3, 1, 310.00, 0.00, NULL, 1, 46.50),
  (1023, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1024, 15, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1024, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1024, 12, 2, 380.00, 0.00, NULL, 1, 114.00),
  (1025, 27, 2, 560.00, 0.00, NULL, 1, 168.00),
  (1026, 5, 1, 465.00, 37.20, 15, 1, 64.17),
  (1026, 28, 3, 480.00, 360.00, 5, 1, 162.00),
  (1027, 13, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1027, 8, 1, 460.00, 0.00, NULL, 1, 69.00),
  (1027, 3, 1, 310.00, 0.00, NULL, 1, 46.50),
  (1027, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1028, 18, 1, 595.00, 0.00, NULL, 3, 0.00),
  (1029, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1030, 18, 1, 595.00, 0.00, NULL, 3, 0.00),
  (1030, 27, 2, 560.00, 0.00, NULL, 3, 0.00),
  (1031, 23, 2, 550.00, 0.00, NULL, 1, 165.00),
  (1031, 11, 1, 245.00, 50.00, 7, 1, 29.25),
  (1032, 13, 3, 345.00, 0.00, NULL, 1, 155.25),
  (1032, 22, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1033, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1033, 26, 3, 365.00, 0.00, NULL, 1, 164.25),
  (1033, 11, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1033, 2, 2, 425.00, 0.00, NULL, 1, 127.50),
  (1034, 5, 3, 465.00, 0.00, NULL, 1, 209.25),
  (1035, 26, 1, 365.00, 0.00, NULL, 1, 54.75),
  (1035, 7, 1, 250.00, 0.00, NULL, 1, 37.50),
  (1036, 12, 1, 380.00, 50.00, 7, 1, 49.50),
  (1036, 25, 1, 345.00, 25.00, 8, 1, 48.00),
  (1037, 10, 2, 390.00, 0.00, NULL, 1, 117.00),
  (1038, 1, 1, 570.00, 28.50, 2, 1, 81.23),
  (1039, 21, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1039, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1039, 2, 1, 425.00, 0.00, NULL, 1, 63.75),
  (1040, 27, 1, 560.00, 0.00, NULL, 3, 0.00),
  (1041, 30, 1, 440.00, 0.00, NULL, 1, 66.00),
  (1041, 8, 1, 460.00, 0.00, NULL, 1, 69.00),
  (1042, 22, 1, 260.00, 0.00, NULL, 3, 0.00),
  (1042, 15, 2, 345.00, 0.00, NULL, 1, 103.50),
  (1042, 24, 2, 245.00, 0.00, NULL, 1, 73.50),
  (1042, 28, 1, 480.00, 0.00, NULL, 1, 72.00),
  (1043, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1044, 17, 2, 540.00, 100.00, 7, 1, 147.00),
  (1044, 2, 1, 425.00, 0.00, NULL, 1, 63.75),
  (1045, 25, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1045, 23, 1, 550.00, 0.00, NULL, 1, 82.50),
  (1046, 30, 1, 440.00, 0.00, NULL, 1, 66.00),
  (1047, 4, 3, 270.00, 0.00, NULL, 1, 121.50),
  (1047, 1, 1, 570.00, 50.00, 7, 1, 78.00),
  (1047, 25, 1, 345.00, 50.00, 7, 1, 44.25),
  (1048, 3, 1, 310.00, 0.00, NULL, 3, 0.00),
  (1048, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1048, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1048, 30, 1, 440.00, 0.00, NULL, 3, 0.00),
  (1049, 2, 1, 425.00, 0.00, NULL, 1, 63.75),
  (1050, 16, 1, 260.00, 0.00, NULL, 3, 0.00),
  (1050, 7, 1, 250.00, 0.00, NULL, 1, 37.50),
  (1051, 2, 1, 425.00, 0.00, NULL, 1, 63.75),
  (1051, 12, 2, 380.00, 0.00, NULL, 1, 114.00),
  (1051, 3, 2, 310.00, 0.00, NULL, 1, 93.00),
  (1052, 1, 1, 570.00, 0.00, NULL, 1, 85.50),
  (1052, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1053, 13, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1053, 27, 2, 560.00, 0.00, NULL, 1, 168.00),
  (1054, 4, 1, 270.00, 40.50, 9, 1, 34.43),
  (1054, 9, 1, 345.00, 27.60, 15, 1, 47.61),
  (1055, 21, 3, 390.00, 0.00, NULL, 1, 175.50),
  (1055, 23, 1, 550.00, 44.00, 15, 1, 75.90),
  (1056, 20, 1, 325.00, 0.00, NULL, 3, 0.00),
  (1056, 7, 1, 250.00, 12.50, 2, 1, 35.63),
  (1057, 28, 1, 480.00, 0.00, NULL, 1, 72.00),
  (1058, 29, 1, 600.00, 90.00, 9, 1, 76.50),
  (1058, 22, 2, 260.00, 0.00, NULL, 1, 78.00),
  (1058, 8, 1, 460.00, 0.00, NULL, 1, 69.00),
  (1059, 8, 1, 460.00, 0.00, NULL, 1, 69.00),
  (1059, 21, 2, 390.00, 0.00, NULL, 1, 117.00),
  (1059, 26, 1, 365.00, 0.00, NULL, 1, 54.75),
  (1059, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1060, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1061, 5, 1, 465.00, 0.00, NULL, 1, 69.75),
  (1061, 7, 1, 250.00, 0.00, NULL, 1, 37.50),
  (1062, 13, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1063, 17, 1, 540.00, 108.00, 13, 1, 64.80),
  (1064, 1, 1, 570.00, 0.00, NULL, 1, 85.50),
  (1064, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1065, 4, 2, 270.00, 100.00, 7, 1, 66.00),
  (1066, 30, 3, 440.00, 150.00, 7, 1, 175.50),
  (1066, 26, 1, 365.00, 29.20, 15, 1, 50.37),
  (1066, 8, 1, 460.00, 115.00, 5, 1, 51.75),
  (1067, 19, 3, 345.00, 0.00, NULL, 1, 155.25),
  (1067, 10, 2, 390.00, 0.00, NULL, 1, 117.00),
  (1067, 22, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1068, 30, 1, 440.00, 0.00, NULL, 1, 66.00),
  (1069, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1069, 25, 2, 345.00, 0.00, NULL, 3, 0.00),
  (1070, 29, 1, 600.00, 0.00, NULL, 1, 90.00),
  (1070, 21, 3, 390.00, 58.50, 2, 1, 166.73),
  (1070, 17, 1, 540.00, 0.00, NULL, 1, 81.00),
  (1071, 21, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1071, 3, 1, 310.00, 50.00, 7, 3, 0.00),
  (1071, 13, 1, 345.00, 25.00, 8, 1, 48.00),
  (1071, 9, 1, 345.00, 51.75, 9, 1, 43.99),
  (1072, 28, 1, 480.00, 0.00, NULL, 1, 72.00),
  (1073, 19, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1073, 6, 1, 555.00, 0.00, NULL, 1, 83.25),
  (1074, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1075, 28, 2, 480.00, 0.00, NULL, 1, 144.00),
  (1075, 26, 2, 365.00, 0.00, NULL, 1, 109.50),
  (1076, 7, 3, 250.00, 37.50, 2, 1, 106.88),
  (1077, 8, 1, 460.00, 23.00, 2, 1, 65.55),
  (1077, 6, 2, 555.00, 50.00, 8, 1, 159.00),
  (1077, 24, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1078, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1078, 2, 2, 425.00, 0.00, NULL, 1, 127.50),
  (1079, 2, 1, 425.00, 0.00, NULL, 1, 63.75),
  (1079, 19, 1, 345.00, 51.75, 9, 1, 43.99),
  (1079, 23, 1, 550.00, 0.00, NULL, 1, 82.50),
  (1080, 21, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1080, 6, 1, 555.00, 50.00, 7, 1, 75.75),
  (1081, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1082, 3, 1, 310.00, 0.00, NULL, 3, 0.00),
  (1083, 17, 1, 540.00, 0.00, NULL, 1, 81.00),
  (1083, 3, 1, 310.00, 0.00, NULL, 1, 46.50),
  (1084, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1084, 17, 1, 540.00, 0.00, NULL, 1, 81.00),
  (1085, 20, 1, 325.00, 0.00, NULL, 1, 48.75),
  (1085, 10, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1085, 28, 1, 480.00, 0.00, NULL, 1, 72.00),
  (1086, 26, 2, 365.00, 100.00, 7, 1, 94.50),
  (1086, 9, 2, 345.00, 138.00, 13, 1, 82.80),
  (1086, 11, 3, 245.00, 0.00, NULL, 1, 110.25),
  (1086, 17, 1, 540.00, 0.00, NULL, 1, 81.00),
  (1087, 1, 1, 570.00, 28.50, 2, 1, 81.23),
  (1088, 21, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1088, 23, 1, 550.00, 110.00, 13, 3, 0.00),
  (1089, 11, 1, 245.00, 25.00, 8, 1, 33.00),
  (1089, 1, 2, 570.00, 0.00, NULL, 1, 171.00),
  (1089, 7, 2, 250.00, 0.00, NULL, 1, 75.00),
  (1090, 21, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1090, 22, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1090, 6, 1, 555.00, 0.00, NULL, 1, 83.25),
  (1090, 3, 1, 310.00, 15.50, 2, 1, 44.18),
  (1091, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1091, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1092, 12, 1, 380.00, 0.00, NULL, 1, 57.00),
  (1092, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1093, 1, 3, 570.00, 0.00, NULL, 1, 256.50),
  (1094, 24, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1094, 1, 2, 570.00, 0.00, NULL, 1, 171.00),
  (1094, 16, 2, 260.00, 100.00, 7, 1, 63.00),
  (1094, 2, 1, 425.00, 0.00, NULL, 1, 63.75),
  (1095, 17, 2, 540.00, 0.00, NULL, 1, 162.00),
  (1095, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1096, 1, 1, 570.00, 0.00, NULL, 3, 0.00),
  (1096, 6, 1, 555.00, 0.00, NULL, 1, 83.25),
  (1096, 24, 1, 245.00, 0.00, NULL, 3, 0.00),
  (1097, 25, 1, 345.00, 27.60, 15, 1, 47.61),
  (1097, 14, 1, 470.00, 70.50, 9, 1, 59.93),
  (1098, 28, 1, 480.00, 0.00, NULL, 1, 72.00),
  (1099, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1099, 1, 2, 570.00, 0.00, NULL, 1, 171.00),
  (1099, 12, 1, 380.00, 0.00, NULL, 1, 57.00),
  (1100, 8, 1, 460.00, 50.00, 7, 1, 61.50),
  (1101, 5, 1, 465.00, 0.00, NULL, 1, 69.75),
  (1101, 15, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1102, 5, 3, 465.00, 69.75, 2, 1, 198.79),
  (1103, 22, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1103, 2, 2, 425.00, 0.00, NULL, 1, 127.50),
  (1104, 24, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1104, 7, 1, 250.00, 50.00, 13, 3, 0.00),
  (1104, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1105, 26, 3, 365.00, 0.00, NULL, 1, 164.25),
  (1106, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1107, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1108, 11, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1108, 7, 2, 250.00, 0.00, NULL, 1, 75.00),
  (1109, 19, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1110, 8, 1, 460.00, 115.00, 5, 1, 51.75),
  (1110, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1110, 24, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1111, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1112, 29, 1, 600.00, 0.00, NULL, 1, 90.00),
  (1112, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1113, 29, 1, 600.00, 50.00, 7, 1, 82.50),
  (1113, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1113, 22, 3, 260.00, 0.00, NULL, 1, 117.00),
  (1114, 11, 2, 245.00, 0.00, NULL, 1, 73.50),
  (1114, 4, 2, 270.00, 27.00, 2, 1, 76.95),
  (1115, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1115, 6, 2, 555.00, 0.00, NULL, 1, 166.50),
  (1116, 20, 2, 325.00, 32.50, 2, 1, 92.63),
  (1116, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1117, 3, 1, 310.00, 0.00, NULL, 1, 46.50),
  (1117, 17, 1, 540.00, 0.00, NULL, 1, 81.00),
  (1118, 5, 1, 465.00, 0.00, NULL, 1, 69.75),
  (1119, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1119, 22, 3, 260.00, 0.00, NULL, 1, 117.00),
  (1120, 9, 1, 345.00, 0.00, NULL, 3, 0.00),
  (1120, 23, 1, 550.00, 0.00, NULL, 1, 82.50),
  (1121, 5, 1, 465.00, 0.00, NULL, 1, 69.75),
  (1121, 27, 1, 560.00, 112.00, 13, 1, 67.20),
  (1122, 2, 1, 425.00, 85.00, 13, 1, 51.00),
  (1122, 3, 1, 310.00, 0.00, NULL, 1, 46.50),
  (1123, 10, 1, 390.00, 0.00, NULL, 3, 0.00),
  (1123, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1123, 28, 1, 480.00, 120.00, 5, 1, 54.00),
  (1124, 23, 3, 550.00, 0.00, NULL, 1, 247.50),
  (1124, 27, 3, 560.00, 150.00, 7, 1, 229.50),
  (1124, 18, 3, 595.00, 0.00, NULL, 1, 267.75),
  (1124, 16, 2, 260.00, 26.00, 2, 1, 74.10),
  (1125, 10, 2, 390.00, 0.00, NULL, 1, 117.00),
  (1126, 9, 1, 345.00, 69.00, 13, 1, 41.40),
  (1126, 26, 1, 365.00, 0.00, NULL, 1, 54.75),
  (1127, 3, 1, 310.00, 50.00, 7, 1, 39.00),
  (1127, 6, 1, 555.00, 0.00, NULL, 1, 83.25),
  (1128, 22, 2, 260.00, 0.00, NULL, 1, 78.00),
  (1129, 5, 3, 465.00, 150.00, 7, 3, 0.00),
  (1129, 11, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1129, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1130, 29, 1, 600.00, 0.00, NULL, 1, 90.00),
  (1130, 13, 1, 345.00, 17.25, 2, 1, 49.16),
  (1131, 23, 2, 550.00, 0.00, NULL, 1, 165.00),
  (1131, 1, 2, 570.00, 0.00, NULL, 1, 171.00),
  (1132, 1, 3, 570.00, 0.00, NULL, 1, 256.50),
  (1132, 15, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1132, 6, 1, 555.00, 0.00, NULL, 1, 83.25),
  (1132, 4, 3, 270.00, 0.00, NULL, 1, 121.50),
  (1133, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1133, 7, 1, 250.00, 0.00, NULL, 1, 37.50),
  (1133, 12, 1, 380.00, 0.00, NULL, 1, 57.00),
  (1133, 25, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1134, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1135, 27, 1, 560.00, 0.00, NULL, 3, 0.00),
  (1136, 25, 3, 345.00, 0.00, NULL, 1, 155.25),
  (1137, 8, 2, 460.00, 0.00, NULL, 1, 138.00),
  (1137, 12, 1, 380.00, 0.00, NULL, 1, 57.00),
  (1138, 24, 3, 245.00, 110.25, 9, 1, 93.71),
  (1138, 12, 1, 380.00, 95.00, 5, 1, 42.75),
  (1139, 14, 1, 470.00, 0.00, NULL, 1, 70.50),
  (1139, 7, 1, 250.00, 62.50, 5, 1, 28.13),
  (1140, 30, 1, 440.00, 0.00, NULL, 1, 66.00),
  (1140, 24, 1, 245.00, 49.00, 13, 3, 0.00),
  (1141, 3, 3, 310.00, 139.50, 9, 1, 118.58),
  (1141, 5, 1, 465.00, 0.00, NULL, 1, 69.75),
  (1141, 11, 2, 245.00, 0.00, NULL, 1, 73.50),
  (1141, 25, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1142, 17, 1, 540.00, 0.00, NULL, 3, 0.00),
  (1142, 22, 1, 260.00, 65.00, 5, 1, 29.25),
  (1142, 26, 1, 365.00, 0.00, NULL, 1, 54.75),
  (1143, 28, 2, 480.00, 192.00, 13, 1, 115.20),
  (1144, 15, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1145, 8, 1, 460.00, 0.00, NULL, 1, 69.00),
  (1145, 11, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1145, 6, 1, 555.00, 0.00, NULL, 1, 83.25),
  (1145, 29, 1, 600.00, 48.00, 15, 1, 82.80),
  (1146, 1, 1, 570.00, 0.00, NULL, 1, 85.50),
  (1147, 8, 1, 460.00, 50.00, 7, 1, 61.50),
  (1148, 26, 1, 365.00, 29.20, 15, 1, 50.37),
  (1149, 10, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1149, 26, 1, 365.00, 0.00, NULL, 1, 54.75),
  (1149, 22, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1150, 17, 3, 540.00, 0.00, NULL, 1, 243.00),
  (1151, 8, 2, 460.00, 0.00, NULL, 1, 138.00),
  (1152, 14, 2, 470.00, 0.00, NULL, 1, 141.00),
  (1153, 22, 1, 260.00, 0.00, NULL, 3, 0.00),
  (1154, 21, 1, 390.00, 0.00, NULL, 3, 0.00),
  (1155, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1155, 8, 2, 460.00, 0.00, NULL, 1, 138.00),
  (1155, 4, 1, 270.00, 0.00, NULL, 1, 40.50),
  (1156, 5, 2, 465.00, 0.00, NULL, 1, 139.50),
  (1156, 20, 2, 325.00, 0.00, NULL, 1, 97.50),
  (1157, 28, 1, 480.00, 25.00, 8, 1, 68.25),
  (1157, 19, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1158, 14, 2, 470.00, 0.00, NULL, 1, 141.00),
  (1158, 25, 2, 345.00, 0.00, NULL, 1, 103.50),
  (1158, 21, 2, 390.00, 50.00, 8, 1, 109.50),
  (1158, 19, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1159, 19, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1160, 27, 1, 560.00, 0.00, NULL, 1, 84.00),
  (1161, 3, 1, 310.00, 0.00, NULL, 3, 0.00),
  (1161, 30, 1, 440.00, 0.00, NULL, 1, 66.00),
  (1162, 16, 2, 260.00, 0.00, NULL, 1, 78.00),
  (1163, 3, 1, 310.00, 0.00, NULL, 1, 46.50),
  (1163, 18, 1, 595.00, 0.00, NULL, 1, 89.25),
  (1163, 8, 1, 460.00, 0.00, NULL, 1, 69.00),
  (1163, 22, 3, 260.00, 0.00, NULL, 1, 117.00),
  (1164, 10, 1, 390.00, 0.00, NULL, 1, 58.50),
  (1165, 16, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1165, 23, 1, 550.00, 137.50, 5, 1, 61.88),
  (1166, 28, 2, 480.00, 0.00, NULL, 1, 144.00),
  (1166, 16, 3, 260.00, 0.00, NULL, 1, 117.00),
  (1167, 24, 1, 245.00, 0.00, NULL, 1, 36.75),
  (1167, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1168, 17, 1, 540.00, 0.00, NULL, 1, 81.00),
  (1169, 9, 1, 345.00, 0.00, NULL, 1, 51.75),
  (1170, 23, 2, 550.00, 0.00, NULL, 1, 165.00),
  (1170, 8, 1, 460.00, 0.00, NULL, 3, 0.00),
  (1170, 22, 1, 260.00, 0.00, NULL, 1, 39.00),
  (1170, 25, 3, 345.00, 0.00, NULL, 1, 155.25);
GO

-- facturaformapago (177 filas)
INSERT INTO dbo.facturaformapago (factura_id, forma_pago_id, monto, referencia) VALUES
  (1001, 1, 853.88, NULL),
  (1001, 3, 853.87, N'REF-SLW8QJWM'),
  (1002, 1, 299.00, NULL),
  (1003, 13, 707.25, N'REF-7CW2385J'),
  (1004, 1, 1466.25, NULL),
  (1005, 7, 874.00, N'REF-QQRLM1UP'),
  (1006, 7, 310.50, N'REF-A0E75URY'),
  (1007, 3, 830.01, N'REF-KI9GGDNG'),
  (1008, 2, 1966.50, N'REF-F8ZW0WVO'),
  (1009, 2, 655.50, N'REF-FNLDNLUF'),
  (1010, 1, 267.38, NULL),
  (1011, 2, 813.50, N'REF-GKX2UIFB'),
  (1012, 1, 690.00, NULL),
  (1013, 1, 1090.50, NULL),
  (1014, 1, 678.50, NULL),
  (1015, 2, 793.50, N'REF-ZX89BQD6'),
  (1016, 1, 1955.00, NULL),
  (1017, 8, 1681.76, N'REF-HABHQWGE'),
  (1018, 1, 1270.75, NULL),
  (1019, 2, 1493.56, N'REF-Z7DS3LCV'),
  (1020, 2, 1692.00, N'REF-DA7BUEW7'),
  (1021, 7, 1983.75, N'REF-HQOGN3O8'),
  (1022, 2, 2667.50, N'REF-KWBI21WT'),
  (1023, 2, 1000.50, N'REF-0MCZFOR7'),
  (1024, 1, 957.38, NULL),
  (1024, 3, 957.37, N'REF-4C83IORX'),
  (1025, 1, 1288.00, NULL),
  (1026, 1, 866.99, NULL),
  (1026, 2, 866.98, N'REF-TNH3UJ6L'),
  (1027, 13, 2351.75, N'REF-QBP6LFJW'),
  (1028, 3, 595.00, N'REF-9QSZZWDH'),
  (1029, 1, 540.50, NULL),
  (1030, 7, 1715.00, N'REF-QHKB9QVS'),
  (1031, 1, 1489.25, NULL),
  (1032, 2, 1489.25, N'REF-WZ7MS9GA'),
  (1033, 2, 3202.75, N'REF-MGSAT0V8'),
  (1034, 8, 1604.25, N'REF-TO2Z4VI7'),
  (1035, 2, 707.25, N'REF-7V9MJJXB'),
  (1036, 3, 747.50, N'REF-R3IXK228'),
  (1037, 1, 897.00, NULL),
  (1038, 7, 622.73, N'REF-YIYBPBOQ'),
  (1039, 2, 1247.75, N'REF-GYR7FLQ1'),
  (1040, 1, 560.00, NULL),
  (1041, 3, 1035.00, N'REF-LASRMEYX'),
  (1042, 8, 2169.00, N'REF-BBL0PAHD'),
  (1043, 3, 684.25, N'REF-MZDHTTF1'),
  (1044, 1, 1615.75, NULL),
  (1045, 8, 1029.25, N'REF-L2QRPLSI'),
  (1046, 2, 506.00, N'REF-9I9NDBM5'),
  (1047, 8, 1868.75, N'REF-UFVOCAU0'),
  (1048, 13, 1359.50, N'REF-YOOS6CW1'),
  (1049, 2, 488.75, N'REF-T2Z7Y4YH'),
  (1050, 1, 547.50, NULL),
  (1051, 2, 2075.75, N'REF-MYV0JTBA'),
  (1052, 2, 1196.00, N'REF-VQ7FBQIV'),
  (1053, 8, 1684.75, N'REF-5BJR7QU0'),
  (1054, 1, 628.94, NULL),
  (1055, 1, 1927.40, NULL),
  (1056, 3, 598.13, N'REF-573ZGZSC'),
  (1057, 1, 552.00, NULL),
  (1058, 1, 1713.50, NULL),
  (1059, 8, 2530.00, N'REF-KOEC2QOE'),
  (1060, 7, 396.75, N'REF-OYXBJYT7'),
  (1061, 2, 822.25, N'REF-BEAG9NXE'),
  (1062, 2, 396.75, N'REF-Q19U3UV1'),
  (1063, 2, 496.80, N'REF-BKAGVYRY'),
  (1064, 4, 1725.00, N'REF-VQSXFI1E'),
  (1065, 7, 506.00, N'REF-F4XKC493'),
  (1066, 13, 2128.42, N'REF-KBT554XP'),
  (1067, 1, 2386.25, NULL),
  (1068, 7, 506.00, N'REF-OCS6WE3G'),
  (1069, 13, 1230.50, N'REF-3774MZ18'),
  (1070, 2, 2589.23, N'REF-1BO0LI8T'),
  (1071, 3, 1413.74, N'REF-YYW596PT'),
  (1072, 8, 552.00, N'REF-TDU1VFMA'),
  (1073, 1, 1035.00, NULL),
  (1074, 4, 684.25, N'REF-UUH4P2QG'),
  (1075, 3, 1943.50, N'REF-DB5HFC8G'),
  (1076, 7, 819.38, N'REF-STHXR20H'),
  (1077, 2, 2003.30, N'REF-M3P6S700'),
  (1078, 1, 1276.50, NULL),
  (1079, 3, 1458.49, N'REF-WT7MF51N'),
  (1080, 2, 1029.25, N'REF-NQHGY7B4'),
  (1081, 1, 644.00, NULL),
  (1082, 1, 310.00, NULL),
  (1083, 1, 977.50, NULL),
  (1084, 1, 1265.00, NULL),
  (1085, 1, 1374.25, NULL),
  (1086, 7, 2825.55, N'REF-PBC3I6W1'),
  (1087, 2, 622.73, N'REF-FHU9VRN2'),
  (1088, 3, 888.50, N'REF-O32K1RM5'),
  (1089, 7, 2139.00, N'REF-7J83Q3WG'),
  (1090, 3, 1724.43, N'REF-ZMBNJTI4'),
  (1091, 1, 1368.50, NULL),
  (1092, 1, 977.50, NULL),
  (1093, 1, 1966.50, NULL),
  (1094, 7, 2564.50, N'REF-T5K4ZH5A'),
  (1095, 2, 1541.00, N'REF-HCN6A5M4'),
  (1096, 1, 1453.25, NULL),
  (1097, 3, 824.44, N'REF-VMZZ3NFD'),
  (1098, 2, 552.00, N'REF-OZ7X41J6'),
  (1099, 3, 2392.00, N'REF-QV5KKBZT'),
  (1100, 2, 471.50, N'REF-6SGUYI23'),
  (1101, 1, 931.50, NULL),
  (1102, 3, 1524.04, N'REF-GE0EFHWZ'),
  (1103, 7, 1276.50, N'REF-WSKJWH0C'),
  (1104, 4, 1125.75, N'REF-S3TT6D1A'),
  (1105, 1, 1259.25, NULL),
  (1106, 2, 540.50, N'REF-EYS87EVY'),
  (1107, 1, 644.00, NULL),
  (1108, 7, 856.75, N'REF-K4VAKETH'),
  (1109, 7, 396.75, N'REF-8VIT1TNO'),
  (1110, 1, 1362.75, NULL),
  (1111, 1, 1069.50, NULL),
  (1112, 13, 1086.75, N'REF-FOEMA9CC'),
  (1113, 7, 1828.50, N'REF-2G76BXJI'),
  (1114, 8, 1153.45, N'REF-9YD0MQJ7'),
  (1115, 1, 1960.75, NULL),
  (1116, 1, 1354.13, NULL),
  (1117, 2, 977.50, N'REF-WBTQWGVG'),
  (1118, 2, 534.75, N'REF-DFE5ITPT'),
  (1119, 1, 1207.50, NULL),
  (1120, 1, 977.50, NULL),
  (1121, 1, 1049.95, NULL),
  (1122, 2, 747.50, N'REF-I7RRKVJW'),
  (1123, 1, 1114.50, NULL),
  (1124, 3, 6277.85, N'REF-AY2B7OGU'),
  (1125, 2, 897.00, N'REF-RR3SX1LD'),
  (1126, 2, 737.15, N'REF-ZB8HE5TQ'),
  (1127, 3, 937.25, N'REF-XLMGET14'),
  (1128, 1, 598.00, NULL),
  (1129, 8, 2067.25, N'REF-7WKGQODS'),
  (1130, 1, 1066.91, NULL),
  (1131, 13, 2576.00, N'REF-R8YSXEPD'),
  (1132, 1, 3933.00, NULL),
  (1133, 1, 1805.50, NULL),
  (1134, 2, 396.75, N'REF-1ZPP3E1M'),
  (1135, 2, 560.00, N'REF-UA911T21'),
  (1136, 1, 1190.25, NULL),
  (1137, 1, 1495.00, NULL),
  (1138, 8, 1046.21, N'REF-SNUIVK0M'),
  (1139, 2, 756.13, N'REF-Y57MQBFG'),
  (1140, 13, 702.00, N'REF-QR5H0ODT'),
  (1141, 7, 2404.08, N'REF-R6AEX4YY'),
  (1142, 8, 1184.00, N'REF-F3QAK42W'),
  (1143, 3, 883.20, N'REF-3AP6OZCB'),
  (1144, 2, 396.75, N'REF-P04SCDOR'),
  (1145, 13, 2083.80, N'REF-VFRD7XKC'),
  (1146, 2, 655.50, N'REF-FV6NWT5H'),
  (1147, 2, 471.50, N'REF-4XR97P74'),
  (1148, 1, 386.17, NULL),
  (1149, 13, 1167.25, N'REF-8IIDW93G'),
  (1150, 8, 1863.00, N'REF-3MMHSI76'),
  (1151, 1, 529.00, NULL),
  (1151, 3, 529.00, N'REF-ETK4XKDQ'),
  (1152, 13, 1081.00, N'REF-G0XC8KLE'),
  (1153, 13, 260.00, N'REF-MSOZ4MCO'),
  (1154, 1, 390.00, NULL),
  (1155, 8, 2012.50, N'REF-JJQRNOMH'),
  (1156, 8, 1817.00, N'REF-FZQUQ7CL'),
  (1157, 2, 920.00, N'REF-5067M701'),
  (1158, 4, 3110.75, N'REF-UZBT4OYA'),
  (1159, 7, 396.75, N'REF-V6S9WIF7'),
  (1160, 2, 644.00, N'REF-GGK703PY'),
  (1161, 1, 408.00, NULL),
  (1161, 3, 408.00, N'REF-OLBCRYDC'),
  (1162, 7, 598.00, N'REF-7VHK9B88'),
  (1163, 1, 1233.38, NULL),
  (1163, 3, 1233.37, N'REF-TFUKS9A4'),
  (1164, 1, 448.50, NULL),
  (1165, 3, 773.38, N'REF-UQFYLS3D'),
  (1166, 8, 2001.00, N'REF-GN4TAOPE'),
  (1167, 2, 678.50, N'REF-PGURQ27F'),
  (1168, 1, 310.50, NULL),
  (1168, 2, 310.50, N'REF-H5VHZ7P0'),
  (1169, 1, 396.75, NULL),
  (1170, 2, 3214.25, N'REF-DK4P6271');
GO

