// Pantalla 14 · Préstamos y devoluciones (Bloque 4)
// ============================================================
// MOCK: las rutas reales todavía no existen (Bloque 2, issue #9).
// Estos datos de prueba imitan a dbo.sp_registrar_prestamo,
// dbo.sp_registrar_devolucion y dbo.fn_puede_prestar: mismas reglas
// y mismos mensajes de error, para que la pantalla se comporte igual
// cuando se conecte. Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ClienteMostrador,
  DevolucionRegistrada,
  EjemplarMostrador,
  PrestamoRegistrado,
  RegistrarDevolucion,
  RegistrarPrestamo,
} from '@muchotexto/shared';
import type { Carnet } from '../ui/EscanerCodigo';
import { ErrorApi } from './cliente';
import { simular } from './simular';
// import { pedir } from './cliente';

const DIAS_PRESTAMO = 15; // regla acordada el 25 nov
const MULTA_POR_DIA = 5; // L 5.00 por día de atraso, por ejemplar

const hoy = () => new Date().toISOString().slice(0, 10);
const sumarDias = (iso: string, dias: number) => {
  const f = new Date(`${iso}T12:00:00`);
  f.setDate(f.getDate() + dias);
  return f.toISOString().slice(0, 10);
};
const diasEntre = (desde: string, hasta: string) =>
  Math.round((new Date(`${hasta}T12:00:00`).getTime() - new Date(`${desde}T12:00:00`).getTime()) / 86_400_000);

// ---------- Datos de prueba (cambian mientras usas la pantalla) ----------
export type ClientePrueba = Omit<ClienteMostrador, 'puede_prestar' | 'motivo_bloqueo'>;
type EjemplarPrueba = Omit<EjemplarMostrador, 'prestamo'> & {
  prestamo: (NonNullable<EjemplarMostrador['prestamo']> & { cliente_id: number }) | null;
};

// También los usa la pantalla 16 (api/clientes.ts): un cliente nuevo ya puede prestar aquí.
export const clientes = new Map<number, ClientePrueba>([
  // 1: puede prestar
  [1, { cliente_id: 1, nombre: 'José Alberto Martínez', tipo_cliente: 'Estudiante', credencial: { credencial_id: 101, estado: 'ACTIVA', fecha_vencimiento: '2027-05-10' }, prestamos_activos: 1, limite_prestamos: 3, multas_pendientes: 0 }],
  // 2: bloqueado por multas
  [2, { cliente_id: 2, nombre: 'María López', tipo_cliente: 'Docente', credencial: { credencial_id: 102, estado: 'ACTIVA', fecha_vencimiento: '2027-02-01' }, prestamos_activos: 0, limite_prestamos: 5, multas_pendientes: 45 }],
  // 3: bloqueado por credencial vencida
  [3, { cliente_id: 3, nombre: 'Carlos Hernández', tipo_cliente: 'Estudiante', credencial: { credencial_id: 103, estado: 'VENCIDA', fecha_vencimiento: '2026-11-14' }, prestamos_activos: 0, limite_prestamos: 3, multas_pendientes: 0 }],
  // 4: bloqueado por límite (RF-14.5)
  [4, { cliente_id: 4, nombre: 'Ana Isabel Rodríguez', tipo_cliente: 'Adulto mayor', credencial: { credencial_id: 104, estado: 'ACTIVA', fecha_vencimiento: '2027-08-20' }, prestamos_activos: 3, limite_prestamos: 3, multas_pendientes: 0 }],
]);

const ejemplares = new Map<number, EjemplarPrueba>();
const agregarEjemplar = (e: EjemplarPrueba) => ejemplares.set(e.ejemplar_id, e);
[
  [1, 'La sombra del río'],
  [2, 'Fundamentos de física moderna'],
  [3, 'Programación en C# desde cero'],
  [4, 'Historia de Honduras: de la colonia a hoy'],
  [5, 'Memorias de un maestro rural'],
].forEach(([id, titulo]) =>
  agregarEjemplar({ ejemplar_id: id as number, codigo_barras: `75000000000${String(id).padStart(2, '0')}`, libro_id: id as number, titulo: titulo as string, estado: 'Disponible', prestamo: null }),
);
// 6: prestado a José y vencido (genera multa al devolverlo)
agregarEjemplar({ ejemplar_id: 6, codigo_barras: '7500000000006', libro_id: 6, titulo: 'El pequeño explorador', estado: 'Prestado', prestamo: { prestamo_id: 501, cliente_id: 1, cliente: 'José Alberto Martínez', fecha_vencimiento: sumarDias(hoy(), -8) } });
// 7: prestado a Ana, a tiempo; su libro tiene una reserva en espera (RF-14.8)
agregarEjemplar({ ejemplar_id: 7, codigo_barras: '7500000000007', libro_id: 7, titulo: 'Misión en la montaña', estado: 'Prestado', prestamo: { prestamo_id: 502, cliente_id: 4, cliente: 'Ana Isabel Rodríguez', fecha_vencimiento: sumarDias(hoy(), 5) } });
// 8: apartado para otra persona
agregarEjemplar({ ejemplar_id: 8, codigo_barras: '7500000000008', libro_id: 8, titulo: 'Versos del amanecer', estado: 'Reservado', prestamo: null });

const librosConReserva = new Set<number>([7]);
let siguientePrestamo = 600;
let siguienteDevolucion = 300;

// Misma lógica que dbo.fn_puede_prestar, con el motivo para mostrarlo
// (devuelve también el código de error que lanzaría el SP)
function bloqueo(c: ClientePrueba): [codigo: string, motivo: string] | null {
  if (!c.credencial || c.credencial.estado !== 'ACTIVA' || c.credencial.fecha_vencimiento < hoy()) {
    return ['50002', 'La credencial no está activa o está vencida.'];
  }
  if (c.multas_pendientes > 0) return ['50003', 'El cliente tiene multas pendientes.'];
  if (c.prestamos_activos >= c.limite_prestamos) return ['50004', 'El cliente alcanzó su límite de préstamos.'];
  return null;
}

function evaluar(c: ClientePrueba): ClienteMostrador {
  const b = bloqueo(c);
  return { ...c, puede_prestar: b === null, motivo_bloqueo: b?.[1] ?? null };
}

const buscarEjemplarPrueba = (codigo: string) => {
  const limpio = codigo.trim();
  return [...ejemplares.values()].find((e) => e.codigo_barras === limpio || String(e.ejemplar_id) === limpio);
};

// ---------- Hooks que usa la pantalla ----------

// RF-14.1, RF-14.2, RF-14.5 · Busca al cliente por su número o por el QR de su carnet
// (que trae el id de la credencial). Para conectarlo:
//   queryFn: () => pedir<ClienteMostrador>(
//     carnet!.tipo === 'credencial' ? `/credenciales/${carnet!.id}/cliente` : `/clientes/${carnet!.id}/mostrador`)
export function useClienteMostrador(carnet: Carnet | null) {
  return useQuery({
    queryKey: ['mostrador', 'cliente', carnet?.tipo, carnet?.id],
    enabled: carnet !== null,
    // Si no existe, no tiene sentido volver a intentar
    retry: (intentos, error) => !(error instanceof ErrorApi && error.codigo === 'NO_ENCONTRADO') && intentos < 1,
    queryFn: async () => {
      const { tipo, id } = carnet!;
      const c =
        tipo === 'credencial'
          ? [...clientes.values()].find((x) => x.credencial?.credencial_id === id)
          : clientes.get(id);
      if (!c) {
        throw new ErrorApi(
          'NO_ENCONTRADO',
          tipo === 'credencial' ? `No existe un carnet con el número ${id}.` : `No existe un cliente con el número ${id}.`,
        );
      }
      return simular(evaluar(c));
    },
  });
}

// RF-14.3 · Para conectarlo:
//   mutationFn: (codigo) => pedir<EjemplarMostrador>(`/ejemplares/${encodeURIComponent(codigo)}`)
export function useBuscarEjemplar() {
  return useMutation({
    mutationFn: async (codigo: string): Promise<EjemplarMostrador> => {
      const e = buscarEjemplarPrueba(codigo);
      if (!e) throw new ErrorApi('NO_ENCONTRADO', `No existe un ejemplar con el código ${codigo}.`);
      const { prestamo, ...resto } = e;
      return simular({ ...resto, prestamo: prestamo && { prestamo_id: prestamo.prestamo_id, cliente: prestamo.cliente, fecha_vencimiento: prestamo.fecha_vencimiento } }, 150);
    },
  });
}

// RF-14.4 · Para conectarlo:
//   mutationFn: (datos) => pedir<PrestamoRegistrado>('/prestamos', { method: 'POST', body: JSON.stringify(datos) })
export function useRegistrarPrestamo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: RegistrarPrestamo): Promise<PrestamoRegistrado> => {
      const c = clientes.get(datos.clienteId);
      if (!c) throw new ErrorApi('50001', 'El cliente no existe.');
      const b = bloqueo(c);
      if (b) throw new ErrorApi(...b);
      const lista = datos.ejemplares.map((id) => ejemplares.get(id));
      if (lista.some((e) => !e || e.estado !== 'Disponible')) throw new ErrorApi('50005', 'Uno de los ejemplares no está disponible.');

      const prestamo_id = siguientePrestamo++;
      const fecha_vencimiento = sumarDias(hoy(), DIAS_PRESTAMO);
      lista.forEach((e) => {
        e!.estado = 'Prestado';
        e!.prestamo = { prestamo_id, cliente_id: c.cliente_id, cliente: c.nombre, fecha_vencimiento };
      });
      c.prestamos_activos += 1; // el límite cuenta préstamos, no ejemplares
      return simular({ prestamo_id, fecha_vencimiento });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mostrador'] }),
  });
}

// RF-14.6, RF-14.7, RF-14.8 · Para conectarlo:
//   mutationFn: (datos) => pedir<DevolucionRegistrada>('/devoluciones', { method: 'POST', body: JSON.stringify(datos) })
export function useRegistrarDevolucion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: RegistrarDevolucion): Promise<DevolucionRegistrada> => {
      const items = datos.ejemplares.map((d) => ({ d, e: ejemplares.get(d.ejemplar_id) }));
      if (items.some(({ e }) => !e?.prestamo)) {
        throw new ErrorApi('50003', 'Uno de los ejemplares no tiene un préstamo pendiente de devolución.');
      }

      let multa_total = 0;
      const reservados: number[] = [];
      const prestamosTocados = new Map<number, number>(); // prestamo_id -> cliente_id
      for (const { d, e } of items) {
        const p = e!.prestamo!;
        const atraso = diasEntre(p.fecha_vencimiento, hoy());
        const multa = atraso > 0 ? atraso * MULTA_POR_DIA : 0;
        multa_total += multa;
        const cliente = clientes.get(p.cliente_id);
        if (cliente && multa > 0) cliente.multas_pendientes += multa;
        prestamosTocados.set(p.prestamo_id, p.cliente_id);

        e!.prestamo = null;
        if (d.condicion_entrega === 'Dañado') e!.estado = 'Dañado';
        else if (librosConReserva.has(e!.libro_id)) {
          e!.estado = 'Reservado';
          librosConReserva.delete(e!.libro_id);
          reservados.push(e!.ejemplar_id);
        } else e!.estado = 'Disponible';
      }
      // Si al préstamo ya no le quedan ejemplares, deja de contar para el límite
      for (const [prestamo_id, cliente_id] of prestamosTocados) {
        const quedan = [...ejemplares.values()].some((e) => e.prestamo?.prestamo_id === prestamo_id);
        const cliente = clientes.get(cliente_id);
        if (!quedan && cliente) cliente.prestamos_activos = Math.max(0, cliente.prestamos_activos - 1);
      }
      return simular({ devolucion_id: siguienteDevolucion++, multa_total, reservados });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mostrador'] }),
  });
}
