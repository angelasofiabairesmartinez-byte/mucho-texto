// Pantalla 21 · Usuarios y bitácora (Bloque 4)
// ============================================================
// MOCK: las rutas reales todavía no existen (Bloque 2, issue #9).
// Las cuentas, empleados, personas, roles, cargos y la bitácora salen de
// base-de-datos/DML (001 a 006, 048 y 052). Se agregan 2 empleados SIN
// cuenta (solo en estos datos de prueba) para poder probar "Crear cuenta".
// Las reglas son las de usuarios-bitacora.ts en packages/shared, y cada
// cambio deja su fila en la bitácora, como hará la API con
// dbo.sp_registrar_auditoria. Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ROL_CLIENTE,
  type AccionBitacora,
  type CambiarEstadoCuenta,
  type CambiarRol,
  type ContrasenaRestablecida,
  type CrearCuenta,
  type Cuenta,
  type CuentaCreada,
  type Empleado,
  type FiltrosBitacora,
  type FiltrosCuentas,
  type FiltrosEmpleados,
  type FilaBitacora,
  type OpcionesUsuarios,
  type PaginaBitacora,
  type RegistrarEmpleado,
} from '@muchotexto/shared';
import { useSesion } from '../auth/sesion';
import { ErrorApi } from './cliente';
import { simular } from './simular';
// import { pedir } from './cliente';

type Genero = 'M' | 'F' | null;

// ---------- Catálogos (DML/001_cargo.sql y DML/004_rol.sql) ----------
const opciones: OpcionesUsuarios = {
  roles: (
    [
      ['Administrador', 'Acceso total al sistema y a su configuración.'],
      ['Gerente', 'Acceso a reportes y aprobaciones de su sucursal.'],
      ['Bibliotecario', 'Gestiona préstamos, devoluciones y multas.'],
      ['Cajero', 'Registra facturas y cobros.'],
      ['Vendedor', 'Consulta catálogo y registra ventas.'],
      ['Inventario', 'Administra existencias y movimientos.'],
      ['Compras', 'Registra compras y proveedores.'],
      ['Contabilidad', 'Consulta facturación, pagos e impuestos.'],
      ['Auditor', 'Acceso de solo lectura a la bitácora de auditoría.'],
      ['Soporte técnico', 'Acceso técnico para mantenimiento del sistema.'],
      ['Atención al cliente', 'Gestiona clientes, reservas y reseñas.'],
      ['Consulta', 'Acceso de solo lectura al catálogo.'],
      ['Supervisor', 'Supervisa la operación diaria del personal.'],
      ['Invitado', 'Acceso limitado y temporal.'],
      ['Operador de préstamos', 'Registra préstamos y devoluciones únicamente.'],
      ['Cliente', 'Acceso a la app: catálogo, préstamos, reservas, compras y biblioteca digital.'],
    ] as const
  ).map(([nombre, descripcion], i) => ({ id: i + 1, nombre, descripcion })),
  cargos: [
    'Director general', 'Gerente de sucursal', 'Bibliotecario', 'Auxiliar de biblioteca', 'Cajero',
    'Vendedor de mostrador', 'Encargado de inventario', 'Analista de compras', 'Contador', 'Asistente administrativo',
    'Coordinador de préstamos', 'Encargado de atención al cliente', 'Técnico de sistemas', 'Supervisor de almacén', 'Archivista',
  ].map((nombre, i) => ({ id: i + 1, nombre })),
};
const ROL_ADMIN = 1;
const ID_ROL_CLIENTE = opciones.roles.find((r) => r.nombre === ROL_CLIENTE)!.id;

// ---------- Personas (DML/002_persona.sql y 048_persona_app.sql) ----------
// [id, nombre, segundo_nombre, apellido, segundo_apellido, correo, genero, fecha_nacimiento]
const filasPersona: [number, string, string | null, string, string | null, string, Genero, string][] = [
  [1, 'José', 'Alberto', 'Martínez', 'Banegas', 'jose.martinez01@example.com', 'M', '1988-11-02'],
  [2, 'María', null, 'López', 'Cálix', 'maria.lopez02@example.com', 'F', '1991-07-01'],
  [3, 'Carlos', null, 'Hernández', 'Ordóñez', 'carlos.hernandez03@example.com', 'M', '1993-03-27'],
  [4, 'Ana', 'Isabel', 'Rodríguez', 'Mendoza', 'ana.rodriguez04@example.com', 'F', '1995-10-26'],
  [5, 'Luis', 'Eduardo', 'Flores', null, 'luis.flores05@example.com', 'M', '1975-10-15'],
  [6, 'Karla', 'Isabel', 'Reyes', 'Lagos', 'karla.reyes06@example.com', 'F', '2001-08-11'],
  [7, 'Miguel', null, 'Mejía', 'Maradiaga', 'miguel.mejia07@example.com', 'M', '2000-01-29'],
  [8, 'Sandra', 'Isabel', 'Zelaya', 'Euceda', 'sandra.zelaya08@example.com', 'F', '2002-03-06'],
  [9, 'Jorge', null, 'Cruz', 'Cerrato', 'jorge.cruz09@example.com', 'M', '1989-04-06'],
  [10, 'Gloria', 'Beatriz', 'Pineda', null, 'gloria.pineda10@example.com', 'F', '1976-05-22'],
  [11, 'Marvin', 'Ramón', 'Banegas', 'Sarmiento', 'marvin.banegas11@example.com', 'M', '1980-04-08'],
  [12, 'Daniela', 'Isabel', 'Cálix', 'Villanueva', 'daniela.calix12@example.com', 'F', '1998-02-10'],
  [13, 'Kevin', null, 'Ordóñez', 'Figueroa', 'kevin.ordonez13@example.com', 'M', '1990-06-29'],
  [14, 'Lesly', null, 'Mendoza', 'Varela', 'lesly.mendoza14@example.com', 'F', '1991-01-21'],
  [15, 'Óscar', null, 'Aguilar', null, 'oscar.aguilar15@example.com', 'M', '1994-06-23'],
  [16, 'Marcela', 'Elena', 'Lagos', 'Midence', 'marcela.lagos16@example.com', 'F', '1995-02-10'],
  [17, 'Edwin', 'Ramón', 'Maradiaga', 'Rivera', 'edwin.maradiaga17@example.com', 'M', '2000-01-17'],
  [18, 'Patricia', 'Elena', 'Euceda', 'Paz', 'patricia.euceda18@example.com', 'F', '1994-08-03'],
  [19, 'Wilmer', null, 'Cerrato', 'Alvarado', 'wilmer.cerrato19@example.com', 'M', '1992-07-07'],
  [20, 'Gabriela', null, 'Amaya', null, 'gabriela.amaya20@example.com', 'F', '1991-06-26'],
  [21, 'Daniel', 'Ramón', 'Sarmiento', 'Martínez', 'daniel.sarmiento21@example.com', 'M', '1989-06-05'],
  [22, 'Rosa', 'Lucía', 'Villanueva', 'López', 'rosa.villanueva22@example.com', 'F', '1983-03-17'],
  [23, 'Roberto', 'Alberto', 'Figueroa', 'Hernández', 'roberto.figueroa23@example.com', 'M', '1970-06-01'],
  [24, 'Mayra', 'Isabel', 'Varela', 'Rodríguez', 'mayra.varela24@example.com', 'F', '1976-09-21'],
  [25, 'Fernando', null, 'Castellanos', null, 'fernando.castellanos25@example.com', 'M', '1996-10-16'],
  [26, 'Claudia', 'Beatriz', 'Midence', 'Reyes', 'claudia.midence26@example.com', 'F', '1993-06-16'],
  [27, 'Allan', 'Ramón', 'Rivera', 'Mejía', 'allan.rivera27@example.com', 'M', '1986-02-23'],
  [28, 'Wendy', 'Lucía', 'Paz', 'Zelaya', 'wendy.paz28@example.com', 'F', '1981-09-01'],
  [29, 'Henry', null, 'Alvarado', 'Cruz', 'henry.alvarado29@example.com', 'M', '1991-10-13'],
  [30, 'Fabiola', 'Beatriz', 'Sierra', null, 'fabiola.sierra30@example.com', 'F', '1992-12-07'],
  [31, 'Andrea', 'Sofía', 'Castro', 'Molina', 'andrea.castro31@example.com', 'F', '2004-05-14'],
  [32, 'Diego', null, 'Ramos', 'Suazo', 'diego.ramos32@example.com', 'M', '2003-09-02'],
  [33, 'Valeria', 'Nicole', 'Bonilla', null, 'valeria.bonilla33@example.com', 'F', '2005-01-23'],
  [34, 'Josué', 'David', 'Matute', 'Cano', 'josue.matute34@example.com', 'M', '1999-11-30'],
  [35, 'Camila', null, 'Turcios', 'Ávila', 'camila.turcios35@example.com', 'F', '2006-07-08'],
  [36, 'Ricardo', 'José', 'Espinoza', 'Galeas', 'ricardo.espinoza36@example.com', 'M', '1987-03-19'],
  [37, 'Nicole', 'María', 'Fiallos', 'Ponce', 'nicole.fiallos37@example.com', 'F', '2002-12-01'],
  [38, 'Elías', null, 'Barahona', 'Soto', 'elias.barahona38@example.com', 'M', '1958-04-27'],
  [39, 'Paola', 'Andrea', 'Reyes', 'Díaz', 'paola.reyes39@example.com', 'F', '1995-08-15'],
  [40, 'Samuel', 'Isaac', 'Zúniga', null, 'samuel.zuniga40@example.com', 'M', '2001-02-11'],
  // Solo en los datos de prueba: empleados nuevos que todavía no tienen cuenta
  [901, 'Lucía', 'Fernanda', 'Mejía', 'Osorto', 'lucia.mejia901@example.com', 'F', '1999-04-12'],
  [902, 'Bryan', null, 'Hernández', 'Zavala', 'bryan.hernandez902@example.com', 'M', '2001-10-03'],
];

type Persona = { id: number; nombre_completo: string; correo: string | null };
const personas = new Map<number, Persona>(
  filasPersona.map(([id, n, n2, a, a2, correo]) => [id, { id, nombre_completo: [n, n2, a, a2].filter(Boolean).join(' '), correo }]),
);

// ---------- Empleados (DML/003_empleado.sql) ----------
// [empleado_id, codigo, fecha_contratacion, persona_id, cargo_id]
const filasEmpleado: [number, string, string, number, number][] = [
  [1, 'EMP-001', '2026-08-07', 1, 14], [2, 'EMP-002', '2023-07-30', 2, 13], [3, 'EMP-003', '2022-11-14', 3, 9], [4, 'EMP-004', '2025-06-12', 4, 15], [5, 'EMP-005', '2018-05-18', 5, 14],
  [6, 'EMP-006', '2021-04-03', 6, 6], [7, 'EMP-007', '2023-02-18', 7, 15], [8, 'EMP-008', '2019-02-07', 8, 8], [9, 'EMP-009', '2025-09-24', 9, 12], [10, 'EMP-010', '2023-10-12', 10, 5],
  [11, 'EMP-011', '2023-01-30', 11, 15], [12, 'EMP-012', '2020-01-20', 12, 7], [13, 'EMP-013', '2026-03-01', 13, 8], [14, 'EMP-014', '2018-09-21', 14, 11], [15, 'EMP-015', '2020-12-27', 15, 15],
  [16, 'EMP-016', '2023-08-04', 16, 6], [17, 'EMP-017', '2019-01-31', 17, 4], [18, 'EMP-018', '2026-05-20', 18, 14], [19, 'EMP-019', '2022-08-12', 19, 3], [20, 'EMP-020', '2023-01-15', 20, 15],
  [21, 'EMP-021', '2018-02-27', 21, 2], [22, 'EMP-022', '2018-01-01', 22, 8], [23, 'EMP-023', '2024-07-06', 23, 9], [24, 'EMP-024', '2018-12-07', 24, 10], [25, 'EMP-025', '2020-03-25', 25, 4],
  [26, 'EMP-026', '2019-05-10', 26, 10], [27, 'EMP-027', '2018-07-02', 27, 13], [28, 'EMP-028', '2024-02-17', 28, 5], [29, 'EMP-029', '2025-07-01', 29, 13], [30, 'EMP-030', '2025-02-15', 30, 6],
  // Solo en los datos de prueba (sin cuenta)
  [31, 'EMP-031', '2026-11-16', 901, 4], [32, 'EMP-032', '2026-12-01', 902, 6],
];
type EmpleadoPrueba = { empleado_id: number; codigo_empleado: string; fecha_contratacion: string; persona_id: number; cargo_id: number };
const empleados = new Map<number, EmpleadoPrueba>(
  filasEmpleado.map(([empleado_id, codigo_empleado, fecha_contratacion, persona_id, cargo_id]) => [
    empleado_id,
    { empleado_id, codigo_empleado, fecha_contratacion, persona_id, cargo_id },
  ]),
);

// ---------- Cuentas (DML/005_usuario.sql y 052_usuario_app.sql) ----------
// [usuario_id, nombre_usuario, persona_id, rol_id, fecha_creacion] (todas activas)
const filasUsuario: [number, string, number, number, string][] = [
  [1, 'jmartinez', 1, 10, '2026-08-07 09:00:00'], [2, 'mlopez', 2, 12, '2023-07-30 09:00:00'], [3, 'chernandez', 3, 8, '2022-11-14 09:00:00'],
  [4, 'arodriguez', 4, 12, '2025-06-12 09:00:00'], [5, 'lflores', 5, 3, '2018-05-18 09:00:00'], [6, 'kreyes', 6, 10, '2021-04-03 09:00:00'],
  [7, 'mmejia', 7, 3, '2023-02-18 09:00:00'], [8, 'szelaya', 8, 2, '2019-02-07 09:00:00'], [9, 'jcruz', 9, 6, '2025-09-24 09:00:00'],
  [10, 'gpineda', 10, 1, '2023-10-12 09:00:00'], [11, 'mbanegas', 11, 5, '2023-01-30 09:00:00'], [12, 'dcalix', 12, 8, '2020-01-20 09:00:00'],
  [13, 'kordonez', 13, 10, '2026-03-01 09:00:00'], [14, 'lmendoza', 14, 8, '2018-09-21 09:00:00'], [15, 'oaguilar', 15, 9, '2020-12-27 09:00:00'],
  [16, 'mlagos', 16, 3, '2023-08-04 09:00:00'], [17, 'emaradiaga', 17, 1, '2019-01-31 09:00:00'], [18, 'peuceda', 18, 8, '2026-05-20 09:00:00'],
  [19, 'wcerrato', 19, 11, '2022-08-12 09:00:00'], [20, 'gamaya', 20, 15, '2023-01-15 09:00:00'], [21, 'dsarmiento', 21, 3, '2018-02-27 09:00:00'],
  [22, 'rvillanueva', 22, 14, '2018-01-01 09:00:00'], [23, 'rfigueroa', 23, 3, '2024-07-06 09:00:00'], [24, 'mvarela', 24, 14, '2018-12-07 09:00:00'],
  [25, 'fcastellanos', 25, 9, '2020-03-25 09:00:00'], [26, 'cmidence', 26, 9, '2019-05-10 09:00:00'], [27, 'arivera', 27, 4, '2018-07-02 09:00:00'],
  [28, 'wpaz', 28, 8, '2024-02-17 09:00:00'], [29, 'halvarado', 29, 14, '2025-07-01 09:00:00'], [30, 'fsierra', 30, 1, '2025-02-15 09:00:00'],
  [31, 'acastro', 31, 16, '2026-08-03 10:00:00'], [32, 'dramos', 32, 16, '2026-08-15 10:00:00'], [33, 'vbonilla', 33, 16, '2026-09-01 10:00:00'],
  [34, 'jmatute', 34, 16, '2026-09-10 10:00:00'], [35, 'cturcios', 35, 16, '2026-09-22 10:00:00'], [36, 'respinoza', 36, 16, '2026-10-02 10:00:00'],
  [37, 'nfiallos', 37, 16, '2026-10-14 10:00:00'], [38, 'ebarahona', 38, 16, '2026-10-20 10:00:00'], [39, 'preyes', 39, 16, '2026-11-02 10:00:00'],
  [40, 'szuniga', 40, 16, '2026-11-09 10:00:00'],
];
type UsuarioPrueba = { usuario_id: number; nombre_usuario: string; persona_id: number; rol_id: number; fecha_creacion: string; estado: 0 | 1 };
const usuarios = new Map<number, UsuarioPrueba>(
  filasUsuario.map(([usuario_id, nombre_usuario, persona_id, rol_id, fecha_creacion]) => [
    usuario_id,
    { usuario_id, nombre_usuario, persona_id, rol_id, fecha_creacion, estado: 1 },
  ]),
);

// ---------- Bitácora (DML/006_auditoria.sql) ----------
// [auditoria_id, usuario_id, fecha_hora, accion, tabla_afectada, registro_id]
const filasAuditoria: [number, number | null, string, AccionBitacora, string, string | null][] = [
  [1, 18, '2026-10-25 16:13:07', 'DELETE', 'factura', '12'], [2, 25, '2026-10-22 11:36:18', 'LOGOUT', 'ejemplar', '18'],
  [3, 18, '2026-03-13 09:50:16', 'LOGOUT', 'ejemplar', '22'], [4, 4, '2026-02-04 13:46:51', 'INSERT', 'reserva', '6'],
  [5, 11, '2026-05-26 17:53:04', 'UPDATE', 'prestamo', '17'], [6, 9, '2026-05-16 09:00:26', 'DELETE', 'multa', '6'],
  [7, 2, '2026-02-23 11:01:19', 'DELETE', 'reserva', '1'], [8, 18, '2026-10-27 13:20:49', 'INSERT', 'prestamo', '22'],
  [9, 13, '2026-06-15 17:13:38', 'LOGIN', 'libro', '30'], [10, 29, '2026-03-07 18:23:55', 'LOGIN', 'reserva', '22'],
  [11, 10, '2026-07-06 08:47:45', 'LOGOUT', 'ejemplar', '13'], [12, 23, '2026-06-23 12:46:49', 'LOGIN', 'libro', '10'],
  [13, 14, '2026-06-17 17:57:01', 'INSERT', 'ejemplar', '25'], [14, 18, '2026-02-02 09:10:39', 'LOGOUT', 'multa', '7'],
  [15, 5, '2026-09-29 13:38:41', 'INSERT', 'prestamo', '2'], [16, 19, '2026-03-10 13:26:24', 'DELETE', 'libro', '14'],
  [17, 14, '2026-04-27 10:11:34', 'LOGIN', 'cliente', '25'], [18, 9, '2026-03-21 11:01:01', 'INSERT', 'reserva', '29'],
  [19, 9, '2026-06-15 10:40:37', 'DELETE', 'empleado', '14'], [20, 2, '2026-09-25 12:21:40', 'INSERT', 'factura', '18'],
  [21, 22, '2026-01-10 18:15:30', 'LOGOUT', 'multa', '2'], [22, 17, '2026-03-23 14:45:23', 'INSERT', 'cliente', '22'],
  [23, 28, '2026-04-17 13:22:29', 'UPDATE', 'ejemplar', '11'], [24, 26, '2026-10-29 12:12:10', 'LOGIN', 'empleado', '29'],
  [25, 29, '2026-01-07 13:52:53', 'LOGIN', 'factura', '16'], [26, 2, '2026-04-03 09:19:23', 'LOGOUT', 'reserva', '26'],
  [27, 23, '2026-02-25 08:34:13', 'LOGOUT', 'ejemplar', '5'], [28, 2, '2026-07-25 14:34:33', 'LOGOUT', 'ejemplar', '19'],
  [29, 5, '2026-07-23 13:35:16', 'UPDATE', 'prestamo', '3'], [30, 19, '2026-04-12 10:57:18', 'DELETE', 'libro', '24'],
];
type AuditoriaPrueba = Omit<FilaBitacora, 'nombre_usuario'>;
const auditoria: AuditoriaPrueba[] = filasAuditoria.map(([auditoria_id, usuario_id, fecha_hora, accion, tabla_afectada, registro_id]) => ({
  auditoria_id,
  usuario_id,
  fecha_hora,
  accion,
  tabla_afectada,
  registro_id,
  detalle: `${accion} sobre ${tabla_afectada} (id ${registro_id}) realizado desde el sistema.`,
}));

// ---------- Ayudas ----------
const dos = (n: number) => String(n).padStart(2, '0');
function ahora() {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
}
const hoy = () => ahora().slice(0, 10);

// Igual que dbo.sp_registrar_auditoria: deja una fila en la bitácora
function auditar(usuario_id: number | null, accion: AccionBitacora, tabla_afectada: string, registro_id: number | null, detalle: string) {
  auditoria.push({
    auditoria_id: Math.max(0, ...auditoria.map((a) => a.auditoria_id)) + 1,
    usuario_id,
    fecha_hora: ahora(),
    accion,
    tabla_afectada,
    registro_id: registro_id === null ? null : String(registro_id),
    detalle,
  });
}
// La usan otras pantallas de prueba (la 22) para que sus cambios salgan en esta bitácora
export const auditarCambio = auditar;

const rol = (id: number) => opciones.roles.find((r) => r.id === id);
const cargo = (id: number) => opciones.cargos.find((c) => c.id === id)?.nombre ?? '—';
const empleadoDePersona = (persona_id: number) => [...empleados.values()].find((e) => e.persona_id === persona_id) ?? null;
const cuentaDePersona = (persona_id: number) => [...usuarios.values()].find((u) => u.persona_id === persona_id) ?? null;

function usuario(id: number) {
  const u = usuarios.get(id);
  if (!u) throw new ErrorApi('NO_ENCONTRADO', 'La cuenta no existe.');
  return u;
}

function ultimoAcceso(usuario_id: number) {
  return auditoria.filter((a) => a.usuario_id === usuario_id && a.accion === 'LOGIN').reduce<string | null>((max, a) => (!max || a.fecha_hora > max ? a.fecha_hora : max), null);
}

function aCuenta(u: UsuarioPrueba): Cuenta {
  const p = personas.get(u.persona_id)!;
  const e = empleadoDePersona(u.persona_id);
  return {
    usuario_id: u.usuario_id,
    nombre_usuario: u.nombre_usuario,
    nombre_completo: p.nombre_completo,
    correo: p.correo,
    tipo: e ? 'EMPLEADO' : 'CLIENTE',
    rol_id: u.rol_id,
    rol: rol(u.rol_id)?.nombre ?? '—',
    estado: u.estado,
    fecha_creacion: u.fecha_creacion,
    ultimo_acceso: ultimoAcceso(u.usuario_id),
    empleado_id: e?.empleado_id ?? null,
    codigo_empleado: e?.codigo_empleado ?? null,
    cargo: e ? cargo(e.cargo_id) : null,
  };
}

function aEmpleado(e: EmpleadoPrueba): Empleado {
  const p = personas.get(e.persona_id)!;
  const u = cuentaDePersona(e.persona_id);
  return {
    empleado_id: e.empleado_id,
    codigo_empleado: e.codigo_empleado,
    nombre_completo: p.nombre_completo,
    correo: p.correo,
    cargo_id: e.cargo_id,
    cargo: cargo(e.cargo_id),
    fecha_contratacion: e.fecha_contratacion,
    usuario_id: u?.usuario_id ?? null,
    nombre_usuario: u?.nombre_usuario ?? null,
    rol: u ? (rol(u.rol_id)?.nombre ?? null) : null,
    estado_cuenta: u?.estado ?? null,
  };
}

// Si se quita el rol o se desactiva al último Administrador activo, nadie podría administrar
function quedaAdministrador(sin: number) {
  return [...usuarios.values()].some((u) => u.usuario_id !== sin && u.rol_id === ROL_ADMIN && u.estado === 1);
}

// Contraseña temporal legible (sin 0/O ni 1/l para no confundirse al dictarla)
function contrasenaTemporal() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const valores = crypto.getRandomValues(new Uint32Array(10));
  return Array.from(valores, (v) => letras[v % letras.length]).join('').replace(/^(.{5})/, '$1-');
}

// Sugerencia de nombre de usuario como los de la BD: inicial + primer apellido (gpineda)
export function sugerirUsuario(empleadoId: number) {
  const e = empleados.get(empleadoId);
  if (!e) return '';
  const [, n, , a] = filasPersona.find((p) => p[0] === e.persona_id)!;
  const base = (n[0] + a)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const usados = new Set([...usuarios.values()].map((u) => u.nombre_usuario));
  let nombre = base;
  for (let i = 2; usados.has(nombre); i++) nombre = `${base}${i}`;
  return nombre;
}

// ---------- Hooks que usa la pantalla ----------
const refrescar = (qc: ReturnType<typeof useQueryClient>) => qc.invalidateQueries({ queryKey: ['usuarios'] });

// Quién hace el cambio (para la bitácora). Sin sesión: gpineda (Administrador de prueba).
function useQuienSoy() {
  return useSesion().usuarioId ?? 10;
}

// Para conectarlo: queryFn: () => pedir<OpcionesUsuarios>('/usuarios/opciones')
export function useOpcionesUsuarios() {
  return useQuery({ queryKey: ['usuarios', 'opciones'], staleTime: Infinity, queryFn: () => simular(opciones, 100) });
}

// RF-21.1 · Para conectarlo: queryFn: () => pedir<Cuenta[]>(`/usuarios?${new URLSearchParams(...)}`)
export function useCuentas(f: FiltrosCuentas) {
  return useQuery({
    queryKey: ['usuarios', 'cuentas', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const t = f.texto.trim().toLowerCase();
      const lista = [...usuarios.values()]
        .map(aCuenta)
        .filter((c) => !t || [c.nombre_usuario, c.nombre_completo, c.correo ?? '', c.codigo_empleado ?? ''].some((v) => v.toLowerCase().includes(t)))
        .filter((c) => f.rol_id === null || c.rol_id === f.rol_id)
        .filter((c) => f.estado === null || c.estado === f.estado)
        .filter((c) => f.tipo === null || c.tipo === f.tipo)
        .sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nombre_usuario.localeCompare(b.nombre_usuario));
      return simular(lista, 200);
    },
  });
}

// RF-21.1 · Para conectarlo: queryFn: () => pedir<Cuenta>(`/usuarios/${id}`)
export function useCuenta(id: number | null) {
  return useQuery({
    queryKey: ['usuarios', 'cuenta', id],
    enabled: id !== null,
    retry: false,
    queryFn: () => simular(aCuenta(usuario(id!)), 120),
  });
}

// RF-21.2 · Para conectarlo:
//   mutationFn: (datos) => pedir<CuentaCreada>('/usuarios', { method: 'POST', body: JSON.stringify(datos) })
// La API crea dbo.usuario y su auth_user + auth_account con el hash de la contraseña temporal.
export function useCrearCuenta() {
  const qc = useQueryClient();
  const yo = useQuienSoy();
  return useMutation({
    mutationFn: async (d: CrearCuenta): Promise<CuentaCreada> => {
      const e = empleados.get(d.empleado_id);
      if (!e) throw new ErrorApi('NO_ENCONTRADO', 'El empleado no existe.');
      if (cuentaDePersona(e.persona_id)) throw new ErrorApi('YA_TIENE_CUENTA', 'Ese empleado ya tiene una cuenta.');
      if ([...usuarios.values()].some((u) => u.nombre_usuario === d.nombre_usuario)) throw new ErrorApi('USUARIO_REPETIDO', `El usuario "${d.nombre_usuario}" ya existe.`);
      if (!rol(d.rol_id) || d.rol_id === ID_ROL_CLIENTE) throw new ErrorApi('ROL_NO_VALIDO', 'Elige un rol de empleado.');
      const usuario_id = Math.max(0, ...usuarios.keys()) + 1;
      usuarios.set(usuario_id, { usuario_id, nombre_usuario: d.nombre_usuario, persona_id: e.persona_id, rol_id: d.rol_id, fecha_creacion: ahora(), estado: 1 });
      auditar(yo, 'INSERT', 'usuario', usuario_id, `Cuenta "${d.nombre_usuario}" creada para ${e.codigo_empleado} con el rol ${rol(d.rol_id)!.nombre}.`);
      return simular({ cuenta: aCuenta(usuario(usuario_id)), contrasena_temporal: contrasenaTemporal() });
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.3 · Para conectarlo:
//   mutationFn: (datos) => pedir<Cuenta>(`/usuarios/${id}/rol`, { method: 'PATCH', body: JSON.stringify(datos) })
export function useCambiarRol(id: number) {
  const qc = useQueryClient();
  const yo = useQuienSoy();
  return useMutation({
    mutationFn: async ({ rol_id }: CambiarRol): Promise<Cuenta> => {
      const u = usuario(id);
      const nuevo = rol(rol_id);
      if (!nuevo) throw new ErrorApi('ROL_NO_VALIDO', 'El rol no existe.');
      if (u.usuario_id === yo) throw new ErrorApi('PROPIA_CUENTA', 'No puedes cambiar tu propio rol.');
      const esCliente = !empleadoDePersona(u.persona_id);
      if (esCliente || rol_id === ID_ROL_CLIENTE) throw new ErrorApi('ROL_NO_VALIDO', 'Las cuentas de clientes siempre tienen el rol Cliente, y las de empleados nunca.');
      if (u.rol_id === ROL_ADMIN && rol_id !== ROL_ADMIN && !quedaAdministrador(u.usuario_id))
        throw new ErrorApi('ULTIMO_ADMIN', 'Es el último Administrador activo: primero da ese rol a otra cuenta.');
      if (u.rol_id === rol_id) return simular(aCuenta(u));
      const antes = rol(u.rol_id)?.nombre;
      u.rol_id = rol_id;
      auditar(yo, 'UPDATE', 'usuario', u.usuario_id, `Rol de "${u.nombre_usuario}" cambiado de ${antes} a ${nuevo.nombre}.`);
      return simular(aCuenta(u));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.4 · Para conectarlo:
//   mutationFn: (datos) => pedir<Cuenta>(`/usuarios/${id}/estado`, { method: 'PATCH', body: JSON.stringify(datos) })
export function useCambiarEstadoCuenta(id: number) {
  const qc = useQueryClient();
  const yo = useQuienSoy();
  return useMutation({
    mutationFn: async ({ estado }: CambiarEstadoCuenta): Promise<Cuenta> => {
      const u = usuario(id);
      if (estado === 0 && u.usuario_id === yo) throw new ErrorApi('PROPIA_CUENTA', 'No puedes desactivar tu propia cuenta.');
      if (estado === 0 && u.rol_id === ROL_ADMIN && !quedaAdministrador(u.usuario_id))
        throw new ErrorApi('ULTIMO_ADMIN', 'Es el último Administrador activo: no se puede desactivar.');
      if (u.estado === estado) return simular(aCuenta(u));
      u.estado = estado;
      auditar(yo, 'UPDATE', 'usuario', u.usuario_id, `Cuenta "${u.nombre_usuario}" ${estado ? 'activada' : 'desactivada (se cerraron sus sesiones)'}.`);
      return simular(aCuenta(u));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.5 · Para conectarlo:
//   mutationFn: () => pedir<ContrasenaRestablecida>(`/usuarios/${id}/restablecer-contrasena`, { method: 'POST' })
// La API guarda el hash nuevo en auth_account.password (y usuario.contrasena_hash) y cierra sus sesiones.
export function useRestablecerContrasena(id: number) {
  const qc = useQueryClient();
  const yo = useQuienSoy();
  return useMutation({
    mutationFn: async (): Promise<ContrasenaRestablecida> => {
      const u = usuario(id);
      if (u.estado === 0) throw new ErrorApi('CUENTA_INACTIVA', 'Activa la cuenta antes de restablecer su contraseña.');
      auditar(yo, 'UPDATE', 'usuario', u.usuario_id, `Contraseña de "${u.nombre_usuario}" restablecida (temporal).`);
      return simular({ usuario_id: u.usuario_id, contrasena_temporal: contrasenaTemporal() });
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.6 · Para conectarlo: queryFn: () => pedir<Empleado[]>(`/empleados?${new URLSearchParams(...)}`)
export function useEmpleados(f: FiltrosEmpleados) {
  return useQuery({
    queryKey: ['usuarios', 'empleados', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const t = f.texto.trim().toLowerCase();
      const lista = [...empleados.values()]
        .map(aEmpleado)
        .filter((e) => !t || [e.codigo_empleado, e.nombre_completo, e.correo ?? '', e.nombre_usuario ?? ''].some((v) => v.toLowerCase().includes(t)))
        .filter((e) => f.cargo_id === null || e.cargo_id === f.cargo_id)
        .sort((a, b) => a.codigo_empleado.localeCompare(b.codigo_empleado));
      return simular(lista, 200);
    },
  });
}

// RF-21.2 · Empleados que todavía no tienen cuenta (para el formulario de nueva cuenta).
// Para conectarlo: queryFn: () => pedir<Empleado[]>('/empleados?sin_cuenta=1')
export function useEmpleadosSinCuenta() {
  return useQuery({
    queryKey: ['usuarios', 'empleados', 'sin-cuenta'],
    queryFn: () => simular([...empleados.values()].map(aEmpleado).filter((e) => e.usuario_id === null), 120),
  });
}

// RF-21.6 · Para conectarlo:
//   mutationFn: (datos) => pedir<Empleado>('/empleados', { method: 'POST', body: JSON.stringify(datos) })
// PROPUESTA a Bloque 1: todavía no hay SP para registrar empleados (persona + empleado en una transacción).
export function useRegistrarEmpleado() {
  const qc = useQueryClient();
  const yo = useQuienSoy();
  return useMutation({
    mutationFn: async (d: RegistrarEmpleado): Promise<Empleado> => {
      const correo = d.correo.toLowerCase();
      if ([...personas.values()].some((p) => p.correo?.toLowerCase() === correo)) throw new ErrorApi('CORREO_REPETIDO', 'Ya hay una persona registrada con ese correo.');
      if (d.fecha_contratacion > hoy()) throw new ErrorApi('FECHA_NO_VALIDA', 'La fecha de contratación no puede ser futura.');
      if (!opciones.cargos.some((c) => c.id === d.cargo_id)) throw new ErrorApi('CARGO_NO_VALIDO', 'El cargo no existe.');
      const persona_id = Math.max(0, ...personas.keys()) + 1;
      filasPersona.push([persona_id, d.nombre, d.segundo_nombre || null, d.apellido, d.segundo_apellido || null, correo, d.genero ?? null, d.fecha_nacimiento ?? '']);
      personas.set(persona_id, { id: persona_id, nombre_completo: [d.nombre, d.segundo_nombre, d.apellido, d.segundo_apellido].filter(Boolean).join(' '), correo });
      const empleado_id = Math.max(0, ...empleados.keys()) + 1;
      const codigo_empleado = `EMP-${String(empleado_id).padStart(3, '0')}`;
      empleados.set(empleado_id, { empleado_id, codigo_empleado, fecha_contratacion: d.fecha_contratacion, persona_id, cargo_id: d.cargo_id });
      auditar(yo, 'INSERT', 'empleado', empleado_id, `Empleado ${codigo_empleado} registrado como ${cargo(d.cargo_id)}.`);
      return simular(aEmpleado(empleados.get(empleado_id)!));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.7 · Para conectarlo: queryFn: () => pedir<PaginaBitacora>(`/auditoria?${new URLSearchParams(...)}`)
// La API ordena por fecha_hora DESC y pagina con OFFSET ... FETCH NEXT.
export const POR_PAGINA_BITACORA = 15;
export function useBitacora(f: FiltrosBitacora) {
  return useQuery({
    queryKey: ['usuarios', 'bitacora', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const t = f.usuario.trim().toLowerCase();
      const conUsuario = auditoria.map((a) => ({ ...a, nombre_usuario: a.usuario_id ? (usuarios.get(a.usuario_id)?.nombre_usuario ?? null) : null }));
      const filtradas = conUsuario
        .filter((a) => !t || (a.nombre_usuario ?? 'sistema').includes(t))
        .filter((a) => !f.accion || a.accion === f.accion)
        .filter((a) => !f.tabla || a.tabla_afectada === f.tabla)
        .filter((a) => !f.desde || a.fecha_hora.slice(0, 10) >= f.desde)
        .filter((a) => !f.hasta || a.fecha_hora.slice(0, 10) <= f.hasta)
        .sort((a, b) => b.fecha_hora.localeCompare(a.fecha_hora) || b.auditoria_id - a.auditoria_id);
      const inicio = (f.pagina - 1) * POR_PAGINA_BITACORA;
      const pagina: PaginaBitacora = {
        filas: filtradas.slice(inicio, inicio + POR_PAGINA_BITACORA),
        total: filtradas.length,
        pagina: f.pagina,
        por_pagina: POR_PAGINA_BITACORA,
        tablas: [...new Set(auditoria.map((a) => a.tabla_afectada))].sort(),
      };
      return simular(pagina, 200);
    },
  });
}
