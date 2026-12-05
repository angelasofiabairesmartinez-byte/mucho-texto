// Hooks de "mi cuenta" para las pantallas 04, 05, 06, 08, 09 y 10.
// Rutas reales (contratos en packages/shared/src/cuenta.ts).
// MOCK: solo el lector (10) usa todavía texto de prueba.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CompraEnLinea,
  CompraRegistrada,
  CrearNota,
  EditarPerfil,
  Lectura,
  LibroResumen,
  MiBiblioteca,
  MisPrestamos,
  MisReservas,
  NotaLectura,
  OpcionesCompra,
  PaginaTexto,
  PerfilCliente,
  PrestamoRenovado,
  ReservaCancelada,
} from '@muchotexto/shared';
import { ErrorApi, pedir } from './cliente';
import { simular } from './simular';

// Respuesta de PATCH .../progreso (dbo.sp_guardar_progreso_lectura).
// Cuando Bloque 2 una su PR, usar ProgresoLectura de @muchotexto/shared.
export type ProgresoGuardado = {
  progreso_id: number;
  posicion_actual: number;
  porcentaje: number;
  capitulo_numero: number | null;
  capitulo_titulo: string | null;
};

const hoy = () => new Date().toISOString().slice(0, 10);
const sumarDias = (dias: number, desde = hoy()) => {
  const d = new Date(`${desde}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
};
const redondear = (n: number) => Math.round(n * 100) / 100;

// ------------------------------------------------------------
// MOCK del lector (10): progreso de ejemplo y notas en memoria
// ------------------------------------------------------------
const datos = {
  recursos: [
    { recurso_id: 1, libro_id: 1, titulo: 'La sombra del río', autores: 'José Alberto Martínez', tipo: 'T', posicion_actual: 158, total: 336, fecha_ultima_lectura: sumarDias(-1) },
  ] as (Omit<MiBiblioteca['recursos'][number], 'porcentaje'>)[],
  notas: new Map<number, NotaLectura[]>(),
  siguienteNota: 1,
};

// Recursos digitales de la base (recursodigital): libro_id → [recurso_id, total].
export const recursosDePrueba: { texto: Record<number, [number, number]>; audio: Record<number, [number, number]> } = {
  texto: {
    1: [1, 336], 2: [2, 166], 3: [3, 324], 4: [4, 419], 5: [5, 403], 6: [6, 375], 7: [7, 179], 8: [8, 337],
    11: [9, 379], 12: [10, 427], 13: [11, 371], 14: [12, 323], 15: [13, 388], 16: [14, 252], 18: [15, 335],
    20: [16, 408], 21: [17, 365], 22: [18, 382], 23: [19, 385], 27: [20, 132], 29: [21, 414], 30: [22, 234],
  },
  audio: {
    1: [23, 21120], 2: [24, 13500], 4: [25, 42960], 5: [26, 17100], 6: [27, 34200], 7: [28, 19800], 8: [29, 24840],
    11: [30, 16800], 13: [31, 38580], 14: [32, 38700], 16: [33, 40560], 20: [34, 41100], 21: [35, 27300],
    29: [36, 42240], 30: [37, 39060],
  },
};

const porcentaje = (pos: number, total: number) => (total > 0 ? redondear(Math.min(100, (pos * 100) / total)) : 0);

// ------------------------------------------------------------
// Pantalla 04 · Carrito y pago
// ------------------------------------------------------------
export function useOpcionesCompra(libros: number[]) {
  const clave = [...libros].sort((a, b) => a - b);
  return useQuery({
    queryKey: ['mi-cuenta', 'compra', 'opciones', clave],
    queryFn: () => pedir<OpcionesCompra>(`/mi-cuenta/compra/opciones?libros=${clave.join(',')}`),
    enabled: clave.length > 0,
  });
}

// Totales del carrito (RF-04.3), con las mismas reglas de dbo.sp_registrar_venta:
// el descuento es por unidad (PORCENTAJE o MONTO_FIJO, sin pasar del precio) en los
// libros que cubre, y el ISV se calcula por línea sobre el monto con descuento.
export function calcularTotales(
  items: { libro_id: number; precio: number; cantidad: number }[],
  descuento: OpcionesCompra['descuentos'][number] | null,
  porcentajeImpuesto: number,
) {
  let subtotal = 0;
  let rebaja = 0;
  let impuesto = 0;
  for (const i of items) {
    const base = redondear(i.precio * i.cantidad);
    const aplica = descuento && (descuento.libros_aplica === null || descuento.libros_aplica.includes(i.libro_id));
    const porUnidad = !aplica ? 0 : descuento.tipo_descuento === 'PORCENTAJE' ? redondear((i.precio * descuento.valor) / 100) : descuento.valor;
    const linea = redondear(Math.min(porUnidad, i.precio) * i.cantidad);
    subtotal += base;
    rebaja += linea;
    impuesto += redondear(((base - linea) * porcentajeImpuesto) / 100);
  }
  subtotal = redondear(subtotal);
  rebaja = redondear(rebaja);
  impuesto = redondear(impuesto);
  return { subtotal, descuento: rebaja, impuesto, total: redondear(subtotal - rebaja + impuesto) };
}

// RF-04.6 Comprar en línea (dbo.sp_registrar_venta, canal L)
export function useComprar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ totales: _totales, ...compra }: CompraEnLinea & { totales: ReturnType<typeof calcularTotales> }) =>
      pedir<CompraRegistrada>('/mi-cuenta/compras', { method: 'POST', body: JSON.stringify(compra) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 05 · Mis préstamos
// ------------------------------------------------------------
// RF-05.1 a RF-05.5
export function useMisPrestamos() {
  return useQuery({ queryKey: ['mi-cuenta', 'prestamos'], queryFn: () => pedir<MisPrestamos>('/mi-cuenta/prestamos') });
}

// RF-05.3 Renovar (dbo.sp_renovar_prestamo)
export function useRenovarPrestamo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prestamoId: number) => pedir<PrestamoRenovado>(`/mi-cuenta/prestamos/${prestamoId}/renovar`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 06 · Mis reservas
// ------------------------------------------------------------
// RF-06.1 a RF-06.5
export function useMisReservas() {
  return useQuery({ queryKey: ['mi-cuenta', 'reservas'], queryFn: () => pedir<MisReservas>('/mi-cuenta/reservas') });
}

// RF-06.4 Cancelar (dbo.sp_cancelar_reserva)
export function useCancelarReserva() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reservaId: number) => pedir<ReservaCancelada>(`/mi-cuenta/reservas/${reservaId}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 08 · Perfil y credencial QR
// ------------------------------------------------------------
// RF-08.1 a RF-08.4
export function usePerfil() {
  return useQuery({ queryKey: ['mi-cuenta', 'perfil'], queryFn: () => pedir<PerfilCliente>('/mi-cuenta/perfil') });
}

// RF-08.5 Editar correo y teléfonos (queda en historialcliente)
export function useEditarPerfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cambios: EditarPerfil) => pedir<PerfilCliente>('/mi-cuenta/perfil', { method: 'PATCH', body: JSON.stringify(cambios) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'perfil'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 09 · Mi biblioteca digital
// ------------------------------------------------------------
// Conectada: GET /api/mi-cuenta/mis-libros (datos reales).
export function useMiBiblioteca() {
  return useQuery({ queryKey: ['mi-cuenta', 'mis-libros'], queryFn: () => pedir<MiBiblioteca>('/mi-cuenta/mis-libros') });
}

// ------------------------------------------------------------
// Pantalla 10 · Lector
// ------------------------------------------------------------
function capitulosDePrueba(total: number) {
  const nombres = ['La casa del río', 'El muelle', 'El almacén', 'Lo que guardaba el agua', 'La crecida', 'El regreso'];
  const tramo = Math.ceil(total / nombres.length);
  return nombres.map((titulo, i) => ({ numero: i + 1, titulo, posicion_inicio: i * tramo + 1 }));
}

// Para conectar: pedir<Lectura>(`/mi-cuenta/biblioteca-digital/${recursoId}/lectura`)
export function useLectura(recursoId: number) {
  return useQuery({
    queryKey: ['mi-cuenta', 'lectura', recursoId],
    queryFn: async () => {
      // Página y título reales si el cliente ya lo había abierto (progresolectura).
      const real = (await pedir<MiBiblioteca>('/mi-cuenta/mis-libros').catch(() => null))?.recursos.find((x) => x.recurso_id === recursoId && x.tipo === 'T');
      if (real) {
        const previo = datos.recursos.find((x) => x.recurso_id === recursoId);
        if (previo) Object.assign(previo, real);
        else datos.recursos.unshift(real);
      }
      let r = datos.recursos.find((x) => x.recurso_id === recursoId && x.tipo === 'T');
      const enBase = Object.entries(recursosDePrueba.texto).find(([, [id]]) => id === recursoId);
      // RF-10.8 Restricción: solo recursos de texto de libros con permite_digital = 1.
      if (!r && !enBase) throw new ErrorApi('NO_DISPONIBLE', 'Este libro no está disponible para leer en la app.');
      if (!r && enBase) {
        // Primera vez que lo abre: entra a "Mis libros" en la página 1 (título real de /api/libros).
        const libroId = Number(enBase[0]);
        const libro = (await pedir<LibroResumen[]>('/libros?porPagina=50').catch(() => [])).find((l) => l.libro_id === libroId);
        r = { recurso_id: recursoId, libro_id: libroId, titulo: libro?.titulo ?? `Libro ${libroId}`, autores: libro?.autores ?? null, tipo: 'T', posicion_actual: 1, total: enBase[1][1], fecha_ultima_lectura: hoy() };
        datos.recursos.unshift(r);
      }
      if (!r) throw new ErrorApi('NO_DISPONIBLE', 'Este libro no está disponible para leer en la app.');
      return simular<Lectura>({
        recurso_id: r.recurso_id,
        libro_id: r.libro_id,
        titulo: r.titulo,
        autores: r.autores,
        total_paginas: r.total,
        posicion_actual: Math.max(1, r.posicion_actual),
        capitulos: capitulosDePrueba(r.total),
        notas: datos.notas.get(r.recurso_id) ?? [],
      });
    },
    enabled: recursoId > 0,
    retry: (intentos, error) => !(error instanceof ErrorApi) && intentos < 2,
  });
}

// Texto de relleno para el lector mientras no existan los archivos del libro.
const frases = [
  'Aquella mañana el agua bajaba más oscura que de costumbre.',
  'Elena dejó la cubeta en el muelle y se quedó mirando la orilla opuesta.',
  'Nadie en la casa hablaba de lo ocurrido aquel verano.',
  'El viejo almacén de la familia seguía cerrado desde el invierno.',
  'Su abuelo decía que el río guardaba lo que la gente prefería olvidar.',
  'El candado cedió con un sonido seco y el olor a madera húmeda la envolvió.',
  'Afuera, los pescadores empezaban a recoger las redes.',
  'Encontró una caja de cartas atadas con un listón descolorido.',
  'La letra era pequeña y apretada, como si quien escribía tuviera prisa.',
  'Pensó en su madre y en las tardes en que jugaban junto a la orilla.',
  'El viento movió las hojas del almendro y trajo el olor de la lluvia.',
  'Supo entonces que la historia no terminaba en aquel muelle.',
];

function textoDePagina(recursoId: number, numero: number): string {
  const parrafos: string[] = [];
  for (let p = 0; p < 3; p++) {
    const oraciones: string[] = [];
    for (let o = 0; o < 4; o++) oraciones.push(frases[(numero * 7 + recursoId * 3 + p * 5 + o * 11) % frases.length]!);
    parrafos.push(oraciones.join(' '));
  }
  return parrafos.join('\n\n');
}

// Para conectar: pedir<PaginaTexto[]>(`/mi-cuenta/biblioteca-digital/${recursoId}/paginas?desde=${desde}&hasta=${hasta}`)
export function usePaginas(recursoId: number, desde: number, hasta: number) {
  return useQuery({
    queryKey: ['mi-cuenta', 'paginas', recursoId, desde, hasta],
    queryFn: () => {
      const paginas: PaginaTexto[] = [];
      for (let n = desde; n <= hasta; n++) paginas.push({ numero: n, texto: textoDePagina(recursoId, n) });
      return simular(paginas, 150);
    },
    enabled: recursoId > 0 && desde > 0 && hasta >= desde,
    staleTime: Infinity,
  });
}

// Conectada: PATCH /api/mi-cuenta/biblioteca-digital/:recursoId/progreso (dbo.sp_guardar_progreso_lectura).
export function useGuardarProgreso(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (posicion: number) =>
      pedir<ProgresoGuardado>(`/mi-cuenta/biblioteca-digital/${recursoId}/progreso`, {
        method: 'PATCH',
        body: JSON.stringify({ posicion }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'mis-libros'] }),
  });
}

// Para conectar: pedir<NotaLectura>(`/mi-cuenta/biblioteca-digital/${recursoId}/notas`, { method: 'POST', body: JSON.stringify(nota) })
export function useCrearNota(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (n: CrearNota): Promise<NotaLectura> => {
      const nueva: NotaLectura = {
        nota_id: datos.siguienteNota++,
        tipo: n.tipo,
        posicion: n.posicion,
        texto_seleccionado: n.textoSeleccionado,
        nota: n.nota,
        color: n.color,
        fecha_creacion: hoy(),
      };
      datos.notas.set(recursoId, [nueva, ...(datos.notas.get(recursoId) ?? [])]);
      return simular(nueva, 150);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// Para conectar: pedir<null>(`/mi-cuenta/biblioteca-digital/${recursoId}/notas/${notaId}`, { method: 'DELETE' })
export function useBorrarNota(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (notaId: number) => {
      datos.notas.set(recursoId, (datos.notas.get(recursoId) ?? []).filter((n) => n.nota_id !== notaId));
      return simular(null, 100);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}
