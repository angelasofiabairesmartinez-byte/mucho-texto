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
