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
