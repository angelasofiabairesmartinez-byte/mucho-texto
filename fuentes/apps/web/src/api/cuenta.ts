// Hooks de "mi cuenta" para las pantallas 04, 05, 06, 08, 09 y 10.
// ============================================================
// MOCK: estas rutas todavía no existen (Bloque 2). Los contratos están
// en packages/shared/src/cuenta.ts. Para conectar cada una, cambiar el
// cuerpo de la función por la llamada indicada en su comentario.
// Los datos de prueba se reinician al recargar la página.
// ============================================================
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

const MULTA_POR_DIA = 5;
const PLAZO_DIAS = 15;

const hoy = () => new Date().toISOString().slice(0, 10);
const sumarDias = (dias: number, desde = hoy()) => {
  const d = new Date(`${desde}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
};
const diasHasta = (iso: string) => Math.round((Date.parse(`${iso}T12:00:00`) - Date.parse(`${hoy()}T12:00:00`)) / 86_400_000);
const redondear = (n: number) => Math.round(n * 100) / 100;

// ------------------------------------------------------------
// Datos de prueba (títulos y ids reales de la base)
// ------------------------------------------------------------
const datos = {
  perfil: {
    cliente_id: 1,
    nombre_completo: 'Andrea Sofía Castro Molina',
    tipo_cliente: 'Estudiante',
    fecha_registro: '2026-01-15',
    correo: 'andrea.castro@correo.hn',
    telefonos: [{ telefono_id: 1, numero: '+504 9876-5432', tipo: 'P' }],
    credencial: { credencial_id: 31, estado: 'ACTIVA', fecha_vencimiento: '2027-01-15' },
  } as Omit<PerfilCliente, 'resumen' | 'contadores'>,
  limites: { tipo_cliente: 'Estudiante', limite_prestamos: 3, limite_renovaciones: 1 },
  prestamos: [
    { prestamo_id: 41, libro_id: 5, titulo: 'Memorias de un maestro rural', autores: 'Rosa Villanueva', fecha_prestamo: sumarDias(-14), fecha_vencimiento: sumarDias(1), renovaciones_usadas: 0, reservado_por_otro: false },
    { prestamo_id: 38, libro_id: 2, titulo: 'Fundamentos de física moderna', autores: 'María López', fecha_prestamo: sumarDias(-20), fecha_vencimiento: sumarDias(-2), renovaciones_usadas: 1, reservado_por_otro: false },
  ],
  historialPrestamos: [
    { prestamo_id: 22, libro_id: 7, titulo: 'Misión en la montaña', fecha_prestamo: '2026-10-01', fecha_devolucion: '2026-10-14', condicion: 'Buen estado', multa: null },
    { prestamo_id: 17, libro_id: 4, titulo: 'Historia de Honduras: de la colonia a hoy', fecha_prestamo: '2026-09-02', fecha_devolucion: '2026-09-20', condicion: 'Buen estado', multa: 15 },
    { prestamo_id: 9, libro_id: 12, titulo: 'Pedagogía para el siglo XXI', fecha_prestamo: '2026-08-05', fecha_devolucion: '2026-08-18', condicion: 'Con desgaste normal', multa: null },
  ] as MisPrestamos['historial'],
  reservas: [
    { reserva_id: 12, libro_id: 12, titulo: 'Pedagogía para el siglo XXI', autores: 'Carlos Hernández', tipo: 'R', fecha_reserva: sumarDias(-6), disponible: true, posicion_fila: null, total_en_fila: null, sucursal: 'Sucursal Comayagua', fecha_limite_retiro: sumarDias(2) },
    { reserva_id: 15, libro_id: 4, titulo: 'Historia de Honduras: de la colonia a hoy', autores: 'José Martínez', tipo: 'R', fecha_reserva: sumarDias(-3), disponible: false, posicion_fila: 2, total_en_fila: 4, sucursal: null, fecha_limite_retiro: null },
  ] as MisReservas['activas'],
  reservasAnteriores: [
    { reserva_id: 8, libro_id: 7, titulo: 'Misión en la montaña', fecha_reserva: '2026-10-02', estado: 'ATENDIDA' },
    { reserva_id: 5, libro_id: 3, titulo: 'Programación en C# desde cero', fecha_reserva: '2026-09-11', estado: 'VENCIDA' },
    { reserva_id: 3, libro_id: 11, titulo: 'Guía de nutrición familiar', fecha_reserva: '2026-08-20', estado: 'CANCELADA' },
  ] as MisReservas['anteriores'],
  recursos: [
    { recurso_id: 1, libro_id: 1, titulo: 'La sombra del río', autores: 'José Alberto Martínez', tipo: 'T', posicion_actual: 158, total: 336, fecha_ultima_lectura: sumarDias(-1) },
    { recurso_id: 23, libro_id: 1, titulo: 'La sombra del río', autores: 'José Alberto Martínez', tipo: 'A', posicion_actual: 12_672, total: 21_120, fecha_ultima_lectura: sumarDias(-3) },
    { recurso_id: 5, libro_id: 5, titulo: 'Memorias de un maestro rural', autores: 'Rosa Villanueva', tipo: 'T', posicion_actual: 31, total: 403, fecha_ultima_lectura: sumarDias(-5) },
    { recurso_id: 7, libro_id: 7, titulo: 'Misión en la montaña', autores: 'Daniel Sarmiento', tipo: 'T', posicion_actual: 179, total: 179, fecha_ultima_lectura: '2026-10-30' },
  ] as (Omit<MiBiblioteca['recursos'][number], 'porcentaje'>)[],
  disponibles: [
    { libro_id: 12, titulo: 'Pedagogía para el siglo XXI', autores: 'Carlos Hernández', tiene_texto: true, tiene_audio: false },
    { libro_id: 3, titulo: 'Programación en C# desde cero', autores: 'Carlos Hernández', tiene_texto: true, tiene_audio: true },
    { libro_id: 8, titulo: 'Versos del amanecer', autores: 'Roberto Figueroa', tiene_texto: true, tiene_audio: false },
    { libro_id: 4, titulo: 'Historia de Honduras: de la colonia a hoy', autores: 'José Martínez', tiene_texto: true, tiene_audio: true },
  ],
  notas: new Map<number, NotaLectura[]>([
    [1, [
      { nota_id: 1, tipo: 'S', posicion: 156, texto_seleccionado: 'Nadie en la casa hablaba de lo ocurrido aquel verano.', nota: null, color: '#FDE68A', fecha_creacion: '2026-11-20' },
      { nota_id: 2, tipo: 'N', posicion: 152, texto_seleccionado: 'el muelle viejo', nota: 'Repasar para el club de lectura.', color: null, fecha_creacion: '2026-11-19' },
    ]],
  ]),
  siguienteNota: 3,
  compras: 4,
  facturaSiguiente: 1201,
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
// Para conectar: pedir<OpcionesCompra>(`/mi-cuenta/compra/opciones?libros=${libros.join(',')}`)
function opcionesDePrueba(libros: number[]): OpcionesCompra {
  const existencias = (unidades: (id: number) => number) => libros.map((id) => ({ libro_id: id, unidades: unidades(id) }));
  return {
    descuentos: [
      { descuento_id: 1, nombre: 'Descuento estudiante', tipo_descuento: 'PORCENTAJE', valor: 10, libros_aplica: null },
      { descuento_id: 3, nombre: 'Promoción de temporada (Ficción)', tipo_descuento: 'PORCENTAJE', valor: 15, libros_aplica: libros.filter((id) => [1, 7, 8].includes(id)) },
    ].filter((d) => d.libros_aplica === null || d.libros_aplica.length > 0) as OpcionesCompra['descuentos'],
    impuesto: { impuesto_id: 1, nombre: 'ISV 15%', porcentaje: 15 },
    formas_pago: [
      { forma_pago_id: 2, nombre: 'Tarjeta de crédito' },
      { forma_pago_id: 3, nombre: 'Tarjeta de débito' },
      { forma_pago_id: 7, nombre: 'Billetera móvil' },
    ],
    sucursales: [
      { sucursal_id: 4, nombre: 'Sucursal Comayagua', direccion: 'Barrio El Centro, frente al parque central', horas_para_retiro: 24, existencias: existencias((id) => 2 + (id % 4)) },
      { sucursal_id: 1, nombre: 'Sucursal Siguatepeque', direccion: 'Barrio El Centro, frente al parque central', horas_para_retiro: 48, existencias: existencias((id) => 1 + (id % 3)) },
      { sucursal_id: 2, nombre: 'Sucursal Tegucigalpa', direccion: 'Barrio El Centro, frente al parque central', horas_para_retiro: 48, existencias: existencias((id) => id % 2) },
    ],
  };
}

export function useOpcionesCompra(libros: number[]) {
  const clave = [...libros].sort((a, b) => a - b);
  return useQuery({
    queryKey: ['mi-cuenta', 'compra', 'opciones', clave],
    queryFn: () => simular(opcionesDePrueba(clave)),
    enabled: clave.length > 0,
  });
}

// Totales del carrito (RF-04.3): el descuento se aplica a los libros que cubre,
// el ISV se calcula sobre el monto con descuento. Dos decimales.
export function calcularTotales(
  items: { libro_id: number; precio: number; cantidad: number }[],
  descuento: OpcionesCompra['descuentos'][number] | null,
  porcentajeImpuesto: number,
) {
  const subtotal = redondear(items.reduce((s, i) => s + i.precio * i.cantidad, 0));
  const base = descuento
    ? items.filter((i) => descuento.libros_aplica === null || descuento.libros_aplica.includes(i.libro_id)).reduce((s, i) => s + i.precio * i.cantidad, 0)
    : 0;
  const rebaja = !descuento ? 0 : descuento.tipo_descuento === 'PORCENTAJE' ? (base * descuento.valor) / 100 : Math.min(descuento.valor, base);
  const descuentoTotal = redondear(rebaja);
  const impuesto = redondear(((subtotal - descuentoTotal) * porcentajeImpuesto) / 100);
  return { subtotal, descuento: descuentoTotal, impuesto, total: redondear(subtotal - descuentoTotal + impuesto) };
}

// Para conectar: pedir<CompraRegistrada>('/mi-cuenta/compras', { method: 'POST', body: JSON.stringify(compra) })
export function useComprar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (compra: CompraEnLinea & { totales: ReturnType<typeof calcularTotales> }): Promise<CompraRegistrada> => {
      await simular(null, 800);
      // Simula un pago rechazado (RF-04.7) con la billetera cuando el total pasa de L 5,000.
      if (compra.formaPagoId === 7 && compra.totales.total > 5000)
        throw new ErrorApi('PAGO_RECHAZADO', 'La billetera móvil rechazó el pago: el monto supera tu límite diario.');
      datos.compras += 1;
      return {
        factura_id: datos.facturaSiguiente++,
        subtotal: compra.totales.subtotal,
        descuento_total: compra.totales.descuento,
        impuesto_total: compra.totales.impuesto,
        total: compra.totales.total,
      };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 05 · Mis préstamos
// ------------------------------------------------------------
function misPrestamosDePrueba(): MisPrestamos {
  const { limite_renovaciones } = datos.limites;
  return {
    ...datos.limites,
    prestamos_en_uso: datos.prestamos.length,
    activos: datos.prestamos.map(({ reservado_por_otro, ...p }) => {
      const dias = diasHasta(p.fecha_vencimiento);
      const motivo =
        dias < 0 ? 'Está vencido: devuélvelo en la biblioteca.'
        : p.renovaciones_usadas >= limite_renovaciones ? 'Ya usaste tus renovaciones para este préstamo.'
        : reservado_por_otro ? 'Otro cliente reservó este libro.'
        : null;
      return { ...p, dias_restantes: dias, puede_renovar: motivo === null, motivo_no_renovar: motivo, multa_estimada: dias < 0 ? -dias * MULTA_POR_DIA : 0 };
    }),
    historial: datos.historialPrestamos,
  };
}

// Para conectar: pedir<MisPrestamos>('/mi-cuenta/prestamos')
export function useMisPrestamos() {
  return useQuery({ queryKey: ['mi-cuenta', 'prestamos'], queryFn: () => simular(misPrestamosDePrueba()) });
}

// Para conectar: pedir<PrestamoRenovado>(`/mi-cuenta/prestamos/${id}/renovar`, { method: 'POST' })
export function useRenovarPrestamo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (prestamoId: number): Promise<PrestamoRenovado> => {
      await simular(null, 500);
      const p = datos.prestamos.find((x) => x.prestamo_id === prestamoId);
      if (!p) throw new ErrorApi('NO_ENCONTRADO', 'El préstamo no existe.');
      if (diasHasta(p.fecha_vencimiento) < 0) throw new ErrorApi('ERROR_SQL', 'El préstamo está vencido y no se puede renovar.');
      if (p.renovaciones_usadas >= datos.limites.limite_renovaciones) throw new ErrorApi('ERROR_SQL', 'El préstamo alcanzó su límite de renovaciones.');
      p.fecha_vencimiento = sumarDias(PLAZO_DIAS, p.fecha_vencimiento);
      p.renovaciones_usadas += 1;
      return { prestamo_id: p.prestamo_id, fecha_vencimiento: p.fecha_vencimiento, numero_renovaciones: p.renovaciones_usadas };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 06 · Mis reservas
// ------------------------------------------------------------
// Para conectar: pedir<MisReservas>('/mi-cuenta/reservas')
export function useMisReservas() {
  return useQuery({
    queryKey: ['mi-cuenta', 'reservas'],
    queryFn: () => simular<MisReservas>({ activas: datos.reservas, anteriores: datos.reservasAnteriores }),
  });
}

// Para conectar: pedir<ReservaCancelada>(`/mi-cuenta/reservas/${id}/cancelar`, { method: 'POST' })
export function useCancelarReserva() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reservaId: number): Promise<ReservaCancelada> => {
      await simular(null, 500);
      const r = datos.reservas.find((x) => x.reserva_id === reservaId);
      if (!r) throw new ErrorApi('ERROR_SQL', 'La reserva ya fue atendida, cancelada o venció y no se puede cancelar.');
      datos.reservas = datos.reservas.filter((x) => x.reserva_id !== reservaId);
      datos.reservasAnteriores = [{ reserva_id: r.reserva_id, libro_id: r.libro_id, titulo: r.titulo, fecha_reserva: r.fecha_reserva, estado: 'CANCELADA' }, ...datos.reservasAnteriores];
      return { reserva_id: reservaId, estado: 'CANCELADA' };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 08 · Perfil y credencial QR
// ------------------------------------------------------------
function perfilDePrueba(): PerfilCliente {
  const notas = [...datos.notas.values()].flat();
  const multas = misPrestamosDePrueba().activos.reduce((s, p) => s + p.multa_estimada, 0);
  return {
    ...datos.perfil,
    resumen: {
      prestamos_activos: datos.prestamos.length,
      libros_leidos: datos.recursos.filter((r) => r.posicion_actual >= r.total).length,
      multas_pendientes: multas,
    },
    contadores: {
      reservas: datos.reservas.length,
      lista_deseos: 4,
      compras: datos.compras,
      notas: notas.filter((n) => n.tipo !== 'M').length,
      multas: multas > 0 ? 1 : 0,
    },
  };
}

// Para conectar: pedir<PerfilCliente>('/mi-cuenta/perfil')
export function usePerfil() {
  return useQuery({ queryKey: ['mi-cuenta', 'perfil'], queryFn: () => simular(perfilDePrueba()) });
}

// Para conectar: pedir<PerfilCliente>('/mi-cuenta/perfil', { method: 'PATCH', body: JSON.stringify(cambios) })
export function useEditarPerfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (cambios: EditarPerfil) => {
      await simular(null, 500);
      datos.perfil.correo = cambios.correo;
      datos.perfil.telefonos = cambios.telefonos.map((t, i) => ({ telefono_id: i + 1, ...t }));
      return perfilDePrueba();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'perfil'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 09 · Mi biblioteca digital
// ------------------------------------------------------------
function miBibliotecaDePrueba(): MiBiblioteca {
  const notas = [...datos.notas.entries()];
  return {
    recursos: datos.recursos.map((r) => ({ ...r, porcentaje: porcentaje(r.posicion_actual, r.total) })),
    disponibles: datos.disponibles,
    notas: {
      subrayados: notas.flatMap(([, n]) => n).filter((n) => n.tipo === 'S').length,
      notas: notas.flatMap(([, n]) => n).filter((n) => n.tipo === 'N').length,
      libros: notas.filter(([, n]) => n.some((x) => x.tipo !== 'M')).length,
    },
  };
}

// Para conectar: pedir<MiBiblioteca>('/mi-cuenta/mis-libros')
export function useMiBiblioteca() {
  return useQuery({ queryKey: ['mi-cuenta', 'mis-libros'], queryFn: () => simular(miBibliotecaDePrueba()) });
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

// Para conectar: pedir<ProgresoGuardado>(`/mi-cuenta/biblioteca-digital/${recursoId}/progreso`,
//   { method: 'PATCH', body: JSON.stringify({ posicion }) })
export function useGuardarProgreso(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (posicion: number): Promise<ProgresoGuardado> => {
      const r = datos.recursos.find((x) => x.recurso_id === recursoId);
      if (!r) throw new ErrorApi('ERROR_SQL', 'El recurso digital no existe o fue retirado.');
      r.posicion_actual = posicion;
      r.fecha_ultima_lectura = hoy();
      const capitulo = capitulosDePrueba(r.total).filter((c) => c.posicion_inicio <= posicion).at(-1) ?? null;
      return simular({
        progreso_id: recursoId,
        posicion_actual: posicion,
        porcentaje: porcentaje(posicion, r.total),
        capitulo_numero: capitulo?.numero ?? null,
        capitulo_titulo: capitulo?.titulo ?? null,
      }, 100);
    },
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
