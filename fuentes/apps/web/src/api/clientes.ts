// Pantalla 16 · Clientes y credenciales (Bloque 4)
// ============================================================
// MOCK: las rutas reales todavía no existen (Bloque 2, issue #9).
// Imitan a dbo.sp_registrar_cliente, dbo.sp_renovar_credencial y
// dbo.fn_historial_cliente: mismas reglas y mismos mensajes de error.
// Comparte los clientes con la pantalla 14 (api/prestamos.ts): un
// cliente registrado aquí ya se puede atender en Préstamos.
// Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CambiarCredencial,
  ClienteDetalle,
  ClienteFila,
  ClienteRegistrado,
  CredencialActualizada,
  DatosCliente,
  EstadoCredencial,
  FiltrosClientes,
  MovimientoCliente,
  RegistrarCliente,
  TipoCliente,
} from '@muchotexto/shared';
import type { Carnet } from '../ui/EscanerCodigo';
import { ErrorApi } from './cliente';
import { clientes as mostrador } from './prestamos';
import { simular } from './simular';
// import { pedir } from './cliente';

const hoy = () => new Date().toISOString().slice(0, 10);
const enDias = (dias: number) => {
  const f = new Date(`${hoy()}T12:00:00`);
  f.setDate(f.getDate() + dias);
  return f.toISOString().slice(0, 10);
};
const enUnAnio = () => {
  const f = new Date(`${hoy()}T12:00:00`);
  f.setFullYear(f.getFullYear() + 1);
  return f.toISOString().slice(0, 10);
};

// ---------- Datos de prueba (cambian mientras usas la pantalla) ----------
// Mismos tipos que base-de-datos/DML/009_tipocliente.sql (algunos)
const tipos: TipoCliente[] = [
  { tipo_cliente_id: 1, nombre: 'Estudiante', limite_prestamos: 3 },
  { tipo_cliente_id: 2, nombre: 'Docente', limite_prestamos: 5 },
  { tipo_cliente_id: 3, nombre: 'Investigador', limite_prestamos: 5 },
  { tipo_cliente_id: 4, nombre: 'Adulto mayor', limite_prestamos: 3 },
  { tipo_cliente_id: 6, nombre: 'Joven', limite_prestamos: 3 },
  { tipo_cliente_id: 11, nombre: 'Cliente frecuente', limite_prestamos: 5 },
];

// Datos personales. Credencial, préstamos y multas viven en "mostrador" (pantalla 14).
type Persona = Omit<DatosCliente, 'tipo_cliente_id'> & { fecha_registro: string; nombre_usuario: string };
const personas = new Map<number, Persona>([
  [1, { nombre: 'José', segundo_nombre: 'Alberto', apellido: 'Martínez', correo: 'jose.martinez@correo.hn', genero: 'M', fecha_nacimiento: '2004-03-12', telefono: '9876-5432', tipo_telefono: 'P', fecha_registro: '2025-05-10', nombre_usuario: 'jmartinez' }],
  [2, { nombre: 'María', apellido: 'López', correo: 'maria.lopez@correo.hn', genero: 'F', telefono: '2772-1100', tipo_telefono: 'L', fecha_registro: '2025-02-01', nombre_usuario: 'mlopez' }],
  [3, { nombre: 'Carlos', apellido: 'Hernández', segundo_apellido: 'Díaz', correo: 'carlos.hdz@correo.hn', genero: 'M', telefono: '3311-2233', tipo_telefono: 'P', fecha_registro: '2024-11-14', nombre_usuario: 'chernandez' }],
  [4, { nombre: 'Ana', segundo_nombre: 'Isabel', apellido: 'Rodríguez', correo: 'ana.rodriguez@correo.hn', genero: 'F', fecha_nacimiento: '1958-08-20', telefono: '2772-4455', tipo_telefono: 'F', fecha_registro: '2025-08-20', nombre_usuario: 'arodriguez' }],
]);
// Cliente 5: credencial suspendida (para probar REACTIVAR) y sin movimientos (se puede eliminar)
personas.set(5, { nombre: 'Luis', apellido: 'Castro', correo: 'luis.castro@correo.hn', telefono: '9988-7766', tipo_telefono: 'P', fecha_registro: '2026-01-15', nombre_usuario: 'lcastro' });
mostrador.set(5, { cliente_id: 5, nombre: 'Luis Castro', tipo_cliente: 'Joven', credencial: { credencial_id: 105, estado: 'SUSPENDIDA', fecha_vencimiento: '2027-01-15' }, prestamos_activos: 0, limite_prestamos: 3, multas_pendientes: 0 });

const historial = new Map<number, MovimientoCliente[]>([
  [1, [
    { tipo_movimiento: 'PRÉSTAMO', fecha_movimiento: enDias(-23), numero_documento: 501, libro_id: 6, titulo: 'El pequeño explorador', cantidad: 1, monto_total: null, fecha_limite_devolucion: enDias(-8), fecha_devolucion: null, situacion: 'RETRASADO' },
    { tipo_movimiento: 'COMPRA', fecha_movimiento: '2026-10-02', numero_documento: 1204, libro_id: 3, titulo: 'Programación en C# desde cero', cantidad: 1, monto_total: 575, fecha_limite_devolucion: null, fecha_devolucion: null, situacion: 'COMPRADO' },
    { tipo_movimiento: 'PRÉSTAMO', fecha_movimiento: '2026-09-01', numero_documento: 410, libro_id: 2, titulo: 'Fundamentos de física moderna', cantidad: 1, monto_total: null, fecha_limite_devolucion: '2026-09-16', fecha_devolucion: '2026-09-14', situacion: 'DEVUELTO' },
  ]],
  [2, [
    { tipo_movimiento: 'PRÉSTAMO', fecha_movimiento: '2026-10-05', numero_documento: 455, libro_id: 4, titulo: 'Historia de Honduras: de la colonia a hoy', cantidad: 1, monto_total: null, fecha_limite_devolucion: '2026-10-20', fecha_devolucion: '2026-10-29', situacion: 'DEVUELTO' },
  ]],
  [4, [
    { tipo_movimiento: 'PRÉSTAMO', fecha_movimiento: enDias(-10), numero_documento: 502, libro_id: 7, titulo: 'Misión en la montaña', cantidad: 1, monto_total: null, fecha_limite_devolucion: enDias(5), fecha_devolucion: null, situacion: 'VIGENTE' },
  ]],
]);

let siguienteCliente = 20;
let siguienteCredencial = 120;

const nombreCompleto = (p: Pick<Persona, 'nombre' | 'segundo_nombre' | 'apellido' | 'segundo_apellido'>) =>
  [p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido].filter(Boolean).join(' ');

// Una credencial ACTIVA con fecha pasada se muestra como VENCIDA (igual que vw_clientes_credenciales_inactivas)
const estadoReal = (c: { estado: string; fecha_vencimiento: string }): EstadoCredencial =>
  c.estado === 'ACTIVA' && c.fecha_vencimiento < hoy() ? 'VENCIDA' : (c.estado as EstadoCredencial);

function fila(id: number): ClienteFila {
  const p = personas.get(id)!;
  const m = mostrador.get(id)!;
  return {
    cliente_id: id,
    nombre_completo: nombreCompleto(p),
    correo: p.correo,
    telefono: p.telefono,
    tipo_cliente: m.tipo_cliente,
    credencial: m.credencial && { ...m.credencial, estado: estadoReal(m.credencial) },
    prestamos_activos: m.prestamos_activos,
    multas_pendientes: m.multas_pendientes,
  };
}

function detalle(id: number): ClienteDetalle {
  const { fecha_registro, nombre_usuario, ...datos } = personas.get(id)!;
  const m = mostrador.get(id)!;
  const tipo = tipos.find((t) => t.nombre === m.tipo_cliente);
  return { ...fila(id), ...datos, tipo_cliente_id: tipo?.tipo_cliente_id ?? 0, fecha_registro, nombre_usuario, limite_prestamos: m.limite_prestamos };
}

function buscarTipo(id: number) {
  const t = tipos.find((x) => x.tipo_cliente_id === id);
  if (!t) throw new ErrorApi('50002', 'El tipo de cliente no existe.');
  return t;
}

function correoRepetido(correo: string, salvo?: number) {
  const c = correo.trim().toLowerCase();
  return [...personas.entries()].some(([id, p]) => id !== salvo && p.correo.toLowerCase() === c);
}

function existe(id: number) {
  if (!personas.has(id) || !mostrador.has(id)) throw new ErrorApi('NO_ENCONTRADO', `No existe un cliente con el número ${id}.`);
}

// ---------- Hooks que usa la pantalla ----------
const refrescar = (qc: ReturnType<typeof useQueryClient>) => {
  qc.invalidateQueries({ queryKey: ['clientes'] });
  qc.invalidateQueries({ queryKey: ['mostrador'] }); // pantalla 14
};

// Para conectarlo: queryFn: () => pedir<TipoCliente[]>('/tipos-cliente')
export function useTiposCliente() {
  return useQuery({ queryKey: ['clientes', 'tipos'], staleTime: Infinity, queryFn: () => simular(tipos, 100) });
}

// RF-16.2 · Para conectarlo:
//   queryFn: () => pedir<ClienteFila[]>(`/clientes?${new URLSearchParams({ texto: f.texto, ... })}`)
export function useClientes(f: FiltrosClientes) {
  return useQuery({
    queryKey: ['clientes', 'lista', f],
    placeholderData: (anterior) => anterior, // no parpadea al escribir
    queryFn: () => {
      const texto = f.texto.trim().toLowerCase();
      const lista = [...personas.keys()]
        .map(fila)
        .filter((c) => !texto || [String(c.cliente_id), c.nombre_completo, c.correo ?? '', c.telefono ?? ''].some((v) => v.toLowerCase().includes(texto)))
        .filter((c) => !f.tipo_cliente_id || c.tipo_cliente === tipos.find((t) => t.tipo_cliente_id === f.tipo_cliente_id)?.nombre)
        .filter((c) => !f.credencial || (f.credencial === 'SIN' ? !c.credencial : c.credencial?.estado === f.credencial))
        .sort((a, b) => a.nombre_completo.localeCompare(b.nombre_completo));
      return simular(lista, 200);
    },
  });
}

// RF-16.3, RF-16.5 · Para conectarlo: queryFn: () => pedir<ClienteDetalle>(`/clientes/${id}`)
export function useClienteDetalle(id: number | null) {
  return useQuery({
    queryKey: ['clientes', 'detalle', id],
    enabled: id !== null,
    retry: false,
    queryFn: () => {
      existe(id!);
      return simular(detalle(id!));
    },
  });
}

// Abrir un cliente con el QR de su carnet o su número (RF-16.2). Para conectarlo:
//   mutationFn: (c) => pedir<{ cliente_id: number }>(
//     c.tipo === 'credencial' ? `/credenciales/${c.id}/cliente` : `/clientes/${c.id}`).then((r) => r.cliente_id)
export function useBuscarPorCarnet() {
  return useMutation({
    mutationFn: async ({ tipo, id }: Carnet): Promise<number> => {
      const c = tipo === 'credencial' ? [...mostrador.values()].find((x) => x.credencial?.credencial_id === id) : mostrador.get(id);
      if (!c) throw new ErrorApi('NO_ENCONTRADO', tipo === 'credencial' ? `No existe un carnet con el número ${id}.` : `No existe un cliente con el número ${id}.`);
      return simular(c.cliente_id, 100);
    },
  });
}

// RF-16.6 · Para conectarlo: queryFn: () => pedir<MovimientoCliente[]>(`/clientes/${id}/historial`)
export function useHistorialCliente(id: number) {
  return useQuery({
    queryKey: ['clientes', 'historial', id],
    queryFn: () => simular((historial.get(id) ?? []).toSorted((a, b) => b.fecha_movimiento.localeCompare(a.fecha_movimiento))),
  });
}

// RF-16.1 · Para conectarlo:
//   mutationFn: (datos) => pedir<ClienteRegistrado>('/clientes', { method: 'POST', body: JSON.stringify(datos) })
export function useRegistrarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ contrasena, tipo_cliente_id, nombre_usuario, ...datos }: RegistrarCliente): Promise<ClienteRegistrado> => {
      void contrasena; // la API calcula el hash; aquí no se guarda
      if (correoRepetido(datos.correo)) throw new ErrorApi('50001', 'El correo ya está registrado.');
      const tipo = buscarTipo(tipo_cliente_id);
      if ([...personas.values()].some((p) => p.nombre_usuario.toLowerCase() === nombre_usuario.toLowerCase())) {
        throw new ErrorApi('50004', 'El nombre de usuario ya existe.');
      }
      const cliente_id = siguienteCliente++;
      const credencial = { credencial_id: siguienteCredencial++, estado: 'ACTIVA', fecha_vencimiento: enUnAnio() };
      personas.set(cliente_id, { ...datos, fecha_registro: hoy(), nombre_usuario });
      mostrador.set(cliente_id, { cliente_id, nombre: nombreCompleto(datos), tipo_cliente: tipo.nombre, credencial, prestamos_activos: 0, limite_prestamos: tipo.limite_prestamos, multas_pendientes: 0 });
      return simular({ cliente_id, persona_id: cliente_id, credencial_id: credencial.credencial_id, usuario_id: cliente_id, fecha_vencimiento: credencial.fecha_vencimiento });
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-16.3 · Para conectarlo:
//   mutationFn: (datos) => pedir<ClienteDetalle>(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export function useEditarCliente(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ tipo_cliente_id, ...datos }: DatosCliente): Promise<ClienteDetalle> => {
      existe(id);
      if (correoRepetido(datos.correo, id)) throw new ErrorApi('50001', 'El correo ya está registrado.');
      const tipo = buscarTipo(tipo_cliente_id);
      const p = personas.get(id)!;
      personas.set(id, { ...p, ...datos });
      const m = mostrador.get(id)!;
      Object.assign(m, { nombre: nombreCompleto(datos), tipo_cliente: tipo.nombre, limite_prestamos: tipo.limite_prestamos });
      return simular(detalle(id));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-16.4 · Para conectarlo: mutationFn: (id) => pedir<null>(`/clientes/${id}`, { method: 'DELETE' })
export function useEliminarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<null> => {
      existe(id);
      const m = mostrador.get(id)!;
      if (m.prestamos_activos > 0) throw new ErrorApi('CON_PRESTAMOS', 'No se puede eliminar: el cliente tiene préstamos sin devolver.');
      if (m.multas_pendientes > 0) throw new ErrorApi('CON_MULTAS', 'No se puede eliminar: el cliente tiene multas pendientes.');
      personas.delete(id);
      mostrador.delete(id);
      return simular(null);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-16.5 · Para conectarlo:
//   mutationFn: (datos) => pedir<CredencialActualizada>(`/clientes/${id}/credencial`, { method: 'POST', body: JSON.stringify(datos) })
export function useCambiarCredencial(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ accion }: CambiarCredencial): Promise<CredencialActualizada> => {
      existe(id);
      const c = mostrador.get(id)!.credencial;
      if (!c) throw new ErrorApi('50001', 'El cliente no tiene credencial.');
      const estado = estadoReal(c);
      // Mismas reglas que sp_renovar_credencial
      if (accion === 'RENOVAR' && (estado === 'ACTIVA' || estado === 'VENCIDA')) Object.assign(c, { estado: 'ACTIVA', fecha_vencimiento: enUnAnio() });
      else if (accion === 'SUSPENDER' && estado === 'ACTIVA') c.estado = 'SUSPENDIDA';
      else if (accion === 'REACTIVAR' && estado === 'SUSPENDIDA') c.estado = 'ACTIVA';
      else throw new ErrorApi('50003', 'La acción no se puede aplicar al estado actual de la credencial.');
      return simular({ credencial_id: c.credencial_id, estado: estadoReal(c), fecha_vencimiento: c.fecha_vencimiento });
    },
    onSuccess: () => refrescar(qc),
  });
}
