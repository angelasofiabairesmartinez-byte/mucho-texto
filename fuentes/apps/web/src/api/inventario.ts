// Pantalla 17 · Catálogo e inventario (Bloque 4)
// ============================================================
// MOCK: las rutas reales todavía no existen (Bloque 2, issue #9).
// Los movimientos imitan a dbo.sp_registrar_movimiento_inventario:
// mismas reglas y mismos mensajes de error (50005, 50006, 50008).
// Los libros, precios y existencias de Comayagua son los mismos que
// usa la pantalla 15 (Caja). Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  STOCK_MINIMO,
  type CambiarEstadoEjemplar,
  type CambiarEstadoIncidencia,
  type DatosLibro,
  type Ejemplar,
  type FiltrosInventario,
  type Incidencia,
  type LibroDetalle,
  type LibroInventario,
  type MovimientoInventario,
  type MovimientoRegistrado,
  type NuevoEjemplar,
  type OpcionesInventario,
  type RegistrarMovimiento,
  type ReportarIncidencia,
} from '@muchotexto/shared';
import { ErrorApi } from './cliente';
import { simular } from './simular';
// import { pedir } from './cliente';

// ---------- Catálogos (salen de base-de-datos/DML) ----------
const lista = (nombres: string[], ids?: number[]) => nombres.map((nombre, i) => ({ id: ids?.[i] ?? i + 1, nombre }));

const opciones: OpcionesInventario = {
  sucursal: { id: 4, nombre: 'Sucursal Comayagua' },
  sucursales: lista(['Sucursal Siguatepeque', 'Sucursal Tegucigalpa', 'Sucursal San Pedro Sula', 'Sucursal Comayagua', 'Sucursal La Ceiba']),
  categorias: lista(['Ficción', 'Ciencia', 'Tecnología', 'Historia', 'Biografía', 'Infantil', 'Juvenil', 'Poesía', 'Arte', 'Cocina', 'Salud', 'Educación']),
  editoriales: lista(['Editorial Horizonte', 'Ediciones del Valle', 'Editorial Cumbre', 'Ediciones Mesoamérica', 'Editorial Faro', 'Ediciones Río Blanco']),
  idiomas: lista(['Español', 'Inglés', 'Francés', 'Portugués']),
  formatos: lista(['Tapa dura', 'Tapa blanda', 'Edición de bolsillo']),
  estados_ejemplar: lista(['Disponible', 'Prestado', 'Reservado', 'En reparación', 'Dañado', 'Perdido', 'En catalogación', 'En tránsito', 'Descartado', 'En exhibición']),
};
const SUCURSAL = opciones.sucursal.id;
const EMPLEADO = 'Jorge Cruz'; // empleado de prueba con rol Inventario (documentacion/usuarios-prueba.md)
const DESCARTADO = 9;

const nombreDe = (catalogo: { id: number; nombre: string }[], id: number) => catalogo.find((c) => c.id === id)?.nombre ?? '—';
const ahora = () => new Date().toISOString().slice(0, 19);
const haceDias = (dias: number, hora = '10:00:00') => {
  const f = new Date();
  f.setDate(f.getDate() - dias);
  return `${f.toISOString().slice(0, 10)}T${hora}`;
};

// ---------- Datos de prueba (cambian mientras usas la pantalla) ----------
type Stock = { disponible: number; danada: number; reservada: number; actualizado: string };
type LibroPrueba = DatosLibro & { libro_id: number; stock: Map<number, Stock> };

const st = (disponible: number, danada = 0, reservada = 0, dias = 5): Stock => ({ disponible, danada, reservada, actualizado: haceDias(dias) });

// [id, título, autores, categoría, ISBN, editorial, idioma, formato, precio, año, stock por sucursal]
const filas: [number, string, string, number, string, number, number, number, number | null, number, [number, Stock][]][] = [
  [1, 'La sombra del río', 'Mariela Andino', 1, '978-4-9518-3801-1', 3, 1, 2, 570, 2021, [[4, st(12, 1, 0, 2)], [1, st(25, 2)], [2, st(8)]]],
  [2, 'Fundamentos de física moderna', 'Ricardo Funes', 2, '978-9-2419-6898-0', 3, 1, 1, 425, 2011, [[4, st(1, 0, 1, 2)], [2, st(31, 0, 4)]]],
  [3, 'Programación en C# desde cero', 'Luis Zelaya, Karla Mejía', 3, '978-0-2883-7555-7', 6, 1, 2, 310, 2018, [[4, st(8)], [3, st(18, 1, 1)]]],
  [4, 'Historia de Honduras: de la colonia a hoy', 'Óscar Rivera', 4, '978-5-4072-0754-2', 4, 1, 1, 270, 2020, [[4, st(15, 1, 3)], [1, st(6)], [5, st(4)]]],
  [5, 'Memorias de un maestro rural', 'Esteban Cáceres', 5, '978-4-8643-9061-3', 1, 1, 2, 465, 2015, [[4, st(4)], [5, st(2, 3, 2)]]],
  [6, 'El pequeño explorador', 'Daniela Pineda', 6, '978-1-8895-7555-1', 2, 1, 3, 555, 2022, [[4, st(6, 0, 0, 9)], [2, st(40, 2)]]],
  [7, 'Misión en la montaña', 'Fernando Ortez', 7, '978-8-6193-0733-8', 5, 1, 2, 250, 2019, [[4, st(9, 0, 1)], [3, st(22, 3, 4)]]],
  [8, 'Versos del amanecer', 'Gabriela Turcios', 8, '978-7-2855-6898-2', 2, 1, 3, 460, 2017, [[4, st(3)], [1, st(26, 0, 3)]]],
  [9, 'Historia del arte centroamericano', 'Paula Reyes', 9, '978-9-0044-2248-3', 4, 1, 1, 345, 2016, [[4, st(0, 1, 0, 12)], [2, st(5)]]],
  [10, 'Cocina tradicional hondureña', 'Rosa Amaya', 10, '978-2-0226-9780-2', 6, 1, 2, 390, 2023, [[4, st(7)]]],
  [11, 'Guía de nutrición familiar', 'Marco Lagos', 11, '978-6-2528-0700-0', 1, 1, 2, null, 2024, [[4, st(5)]]],
  [12, 'Pedagogía para el siglo XXI', 'Silvia Matute', 12, '978-2-8316-6323-4', 5, 1, 2, 380, 2020, [[4, st(10)], [3, st(7)]]],
];

const libros = new Map<number, LibroPrueba>(
  filas.map(([libro_id, titulo, autores, categoria_id, isbn, editorial_id, idioma_id, formato_libro_id, precio, anio, stock]) => [
    libro_id,
    {
      libro_id,
      titulo,
      autores,
      categoria_id,
      isbn,
      editorial_id,
      idioma_id,
      formato_libro_id,
      precio_venta: precio ?? undefined,
      anio_publicacion: anio,
      numero_edicion: '1.ª edición',
      descripcion: undefined,
      permite_digital: libro_id <= 4,
      stock: new Map(stock),
    },
  ]),
);

// Ejemplares (copias físicas con código de barras) de la sucursal de Comayagua y algunas de otras
type EjemplarPrueba = Omit<Ejemplar, 'estado' | 'sucursal'> & { libro_id: number; sucursal_id: number };
let siguienteEjemplar = 1;
const ejemplares = new Map<number, EjemplarPrueba>();
function crearEjemplar(libro_id: number, sucursal_id: number, estado_ejemplar_id: number, ubicacion: string | null, precio: number | null, dias: number) {
  const ejemplar_id = siguienteEjemplar++;
  ejemplares.set(ejemplar_id, {
    ejemplar_id,
    libro_id,
    sucursal_id,
    codigo_barras: `75000000000${String(ejemplar_id).padStart(2, '0')}`,
    ubicacion,
    estado_ejemplar_id,
    fecha_adquisicion: haceDias(dias).slice(0, 10),
    precio_adquisicion: precio,
  });
}
for (const [libro_id, ubic] of [[1, 'A'], [2, 'B'], [3, 'C'], [4, 'D'], [7, 'E'], [9, 'F']] as const) {
  crearEjemplar(libro_id, SUCURSAL, 1, `Estante ${ubic} · Cubículo 1`, 300, 400);
  crearEjemplar(libro_id, SUCURSAL, libro_id === 7 ? 2 : 1, `Estante ${ubic} · Cubículo 2`, 300, 200);
}
crearEjemplar(9, SUCURSAL, 5, 'Estante F · Cubículo 3', 280, 300); // dañado
crearEjemplar(2, 2, 1, 'Estante B · Cubículo 4', 315, 150);

const empleadoIncidencia = 'Wilmer Ávila';
let siguienteIncidencia = 4;
const incidencias = new Map<number, Omit<Incidencia, 'codigo_barras'>>([
  [1, { incidencia_id: 1, ejemplar_id: 1, tipo_incidencia: 'ETIQUETA', descripcion: 'Etiqueta de código ilegible.', estado: 'EN PROCESO', fecha_reporte: haceDias(6, '11:29:44'), fecha_resolucion: null, empleado: empleadoIncidencia }],
  [2, { incidencia_id: 2, ejemplar_id: 13, tipo_incidencia: 'HUMEDAD', descripcion: 'Se detectó humedad en el lomo.', estado: 'RESUELTA', fecha_reporte: haceDias(40, '08:33:46'), fecha_resolucion: haceDias(30, '08:33:46'), empleado: EMPLEADO }],
  [3, { incidencia_id: 3, ejemplar_id: 7, tipo_incidencia: 'HUMEDAD', descripcion: 'Páginas onduladas por humedad.', estado: 'RESUELTA', fecha_reporte: haceDias(60, '14:03:56'), fecha_resolucion: haceDias(51, '14:03:56'), empleado: empleadoIncidencia }],
]);

type MovimientoPrueba = MovimientoInventario & { libro_id: number };
let siguienteMovimiento = 1;
const movimientos: MovimientoPrueba[] = [];
function anotar(libro_id: number, sucursal_id: number, tipo_movimiento: MovimientoPrueba['tipo_movimiento'], cantidad: number, observacion: string, fecha = ahora(), empleado = EMPLEADO) {
  const movimiento_id = siguienteMovimiento++;
  movimientos.push({ movimiento_id, libro_id, sucursal: nombreDe(opciones.sucursales, sucursal_id), tipo_movimiento, cantidad, fecha_movimiento: fecha, empleado, observacion });
  return movimiento_id;
}
anotar(1, SUCURSAL, 'ENTRADA', 10, 'Libro 1: entrada. Compra a proveedor', haceDias(20));
anotar(2, SUCURSAL, 'SALIDA', 2, 'Libro 2: salida. Venta en mostrador', haceDias(4));
anotar(4, SUCURSAL, 'AJUSTE', 15, 'Libro 4: ajuste de existencia de 16 a 15. Conteo físico', haceDias(9));
anotar(6, SUCURSAL, 'TRASLADO', 4, 'Libro 6: traslado hacia sucursal 2', haceDias(15));
anotar(6, 2, 'TRASLADO', 4, 'Libro 6: traslado desde sucursal 4', haceDias(15));
anotar(9, SUCURSAL, 'SALIDA', 1, 'Libro 9: salida. Ejemplar dañado', haceDias(12));

// ---------- Cálculos ----------
function existe(id: number) {
  const l = libros.get(id);
  if (!l) throw new ErrorApi('NO_ENCONTRADO', `No existe el libro #${id}.`);
  return l;
}
const incidenciasAbiertas = (libro_id: number) =>
  [...incidencias.values()].filter((i) => i.estado !== 'RESUELTA' && ejemplares.get(i.ejemplar_id)?.libro_id === libro_id).length;

function fila(l: LibroPrueba): LibroInventario {
  return {
    libro_id: l.libro_id,
    titulo: l.titulo,
    isbn: l.isbn ?? null,
    autores: l.autores,
    categoria: nombreDe(opciones.categorias, l.categoria_id),
    precio_venta: l.precio_venta ?? null,
    disponible_sucursal: l.stock.get(SUCURSAL)?.disponible ?? 0,
    disponible_total: [...l.stock.values()].reduce((s, x) => s + x.disponible, 0),
    ejemplares: [...ejemplares.values()].filter((e) => e.libro_id === l.libro_id).length,
    incidencias_abiertas: incidenciasAbiertas(l.libro_id),
  };
}

function detalle(id: number): LibroDetalle {
  const { stock, ...l } = existe(id);
  return {
    ...l,
    categoria: nombreDe(opciones.categorias, l.categoria_id),
    editorial: nombreDe(opciones.editoriales, l.editorial_id),
    idioma: nombreDe(opciones.idiomas, l.idioma_id),
    formato: nombreDe(opciones.formatos, l.formato_libro_id),
    stock: [...stock.entries()]
      .map(([sucursal_id, s]) => ({ sucursal_id, sucursal: nombreDe(opciones.sucursales, sucursal_id), ...s }))
      .sort((a, b) => Number(b.sucursal_id === SUCURSAL) - Number(a.sucursal_id === SUCURSAL) || a.sucursal.localeCompare(b.sucursal)),
  };
}

function isbnRepetido(isbn: string | undefined, sinContar?: number) {
  if (isbn && [...libros.values()].some((l) => l.isbn === isbn && l.libro_id !== sinContar)) {
    throw new ErrorApi('ISBN_REPETIDO', 'Ya existe un libro con ese ISBN.');
  }
}

// Mismas reglas que dbo.sp_registrar_movimiento_inventario
function moverStock(m: RegistrarMovimiento): MovimientoRegistrado {
  const l = existe(m.libro_id);
  if (m.cantidad <= 0) throw new ErrorApi('50005', 'La cantidad debe ser mayor a cero.');
  if (m.ejemplar_id && ejemplares.get(m.ejemplar_id)?.libro_id !== m.libro_id) throw new ErrorApi('50009', 'El ejemplar no existe o no pertenece al libro.');
  if (m.tipo_movimiento === 'TRASLADO' && (!m.sucursal_destino_id || m.sucursal_destino_id === SUCURSAL)) {
    throw new ErrorApi('50008', 'Un traslado necesita una sucursal de destino distinta a la de origen.');
  }
  const origen = l.stock.get(SUCURSAL) ?? st(0, 0, 0, 0);
  l.stock.set(SUCURSAL, origen);
  const antes = origen.disponible;
  if ((m.tipo_movimiento === 'SALIDA' || m.tipo_movimiento === 'TRASLADO') && antes < m.cantidad) {
    throw new ErrorApi('50006', 'No hay existencias suficientes para la salida.');
  }
  const extra = m.observacion ? `. ${m.observacion}` : '';
  const id = l.libro_id;
  let nota = `Libro ${id}: ${m.tipo_movimiento === 'ENTRADA' ? 'entrada' : 'salida'}${extra}`;
  if (m.tipo_movimiento === 'ENTRADA') origen.disponible += m.cantidad;
  else if (m.tipo_movimiento === 'AJUSTE') {
    origen.disponible = m.cantidad;
    nota = `Libro ${id}: ajuste de existencia de ${antes} a ${m.cantidad}${extra}`;
  } else origen.disponible -= m.cantidad;
  origen.actualizado = ahora();

  if (m.tipo_movimiento === 'TRASLADO') nota = `Libro ${id}: traslado hacia sucursal ${m.sucursal_destino_id}${extra}`;
  const movimiento_id = anotar(id, SUCURSAL, m.tipo_movimiento, m.cantidad, nota);
  if (m.tipo_movimiento === 'TRASLADO') {
    const destino = l.stock.get(m.sucursal_destino_id!) ?? st(0, 0, 0, 0);
    destino.disponible += m.cantidad;
    destino.actualizado = ahora();
    l.stock.set(m.sucursal_destino_id!, destino);
    anotar(id, m.sucursal_destino_id!, 'TRASLADO', m.cantidad, `Libro ${id}: traslado desde sucursal ${SUCURSAL}${extra}`);
  }
  return { movimiento_id, cantidad_disponible: origen.disponible };
}

// ---------- Para la pantalla 19 (Compras): usa los mismos libros de prueba ----------
// Así una compra registrada en la 19 se ve como ENTRADA en la 17, igual que
// hace dbo.sp_registrar_compra_proveedor. Se quita al conectar las rutas reales.
export function librosDePrueba() {
  return [...libros.values()].map(({ libro_id, titulo, isbn, autores }) => ({ libro_id, titulo, isbn: isbn ?? null, autores }));
}
export const existenciaDePrueba = (libro_id: number, sucursal_id: number) => libros.get(libro_id)?.stock.get(sucursal_id)?.disponible ?? 0;
export function entradaPorCompra(libro_id: number, sucursal_id: number, cantidad: number, compraId: number, empleado: string) {
  const l = existe(libro_id);
  const s = l.stock.get(sucursal_id) ?? st(0, 0, 0, 0);
  s.disponible += cantidad;
  s.actualizado = ahora();
  l.stock.set(sucursal_id, s);
  anotar(libro_id, sucursal_id, 'ENTRADA', cantidad, `Compra a proveedor ${compraId}, libro ${libro_id}`, ahora(), empleado);
}

// ---------- Hooks que usa la pantalla ----------
const refrescar = (qc: ReturnType<typeof useQueryClient>) => qc.invalidateQueries({ queryKey: ['inventario'] });

// Para conectarlo: queryFn: () => pedir<OpcionesInventario>('/inventario/opciones')
export function useOpcionesInventario() {
  return useQuery({ queryKey: ['inventario', 'opciones'], staleTime: Infinity, queryFn: () => simular(opciones, 100) });
}

// RF-17.3 · Para conectarlo:
//   queryFn: () => pedir<LibroInventario[]>(`/inventario/libros?${new URLSearchParams(...)}`)
export function useLibrosInventario(f: FiltrosInventario) {
  return useQuery({
    queryKey: ['inventario', 'libros', f],
    placeholderData: (anterior) => anterior, // no parpadea al escribir
    queryFn: () => {
      const texto = f.texto.trim().toLowerCase();
      const resultado = [...libros.values()]
        .map(fila)
        .filter((l) => !texto || [String(l.libro_id), l.titulo, l.isbn ?? '', l.autores].some((v) => v.toLowerCase().includes(texto)))
        .filter((l) => !f.categoria_id || l.categoria === nombreDe(opciones.categorias, f.categoria_id))
        .filter((l) => f.solo !== 'POCO_STOCK' || l.disponible_sucursal < STOCK_MINIMO)
        .filter((l) => f.solo !== 'INCIDENCIAS' || l.incidencias_abiertas > 0)
        .sort((a, b) => a.titulo.localeCompare(b.titulo));
      return simular(resultado, 200);
    },
  });
}

// Para conectarlo: queryFn: () => pedir<LibroDetalle>(`/libros/${id}/inventario`)
export function useLibroDetalle(id: number) {
  return useQuery({ queryKey: ['inventario', 'detalle', id], retry: false, queryFn: () => simular(detalle(id)) });
}

// RF-17.1 · Para conectarlo:
//   mutationFn: (datos) => pedir<LibroDetalle>('/libros', { method: 'POST', body: JSON.stringify(datos) })
export function useRegistrarLibro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: DatosLibro): Promise<LibroDetalle> => {
      isbnRepetido(datos.isbn);
      const libro_id = Math.max(...libros.keys()) + 1;
      libros.set(libro_id, { ...datos, libro_id, stock: new Map() });
      return simular(detalle(libro_id));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.2 · Para conectarlo:
//   mutationFn: (datos) => pedir<LibroDetalle>(`/libros/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export function useEditarLibro(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: DatosLibro): Promise<LibroDetalle> => {
      const l = existe(id);
      isbnRepetido(datos.isbn, id);
      libros.set(id, { ...datos, libro_id: id, stock: l.stock });
      return simular(detalle(id));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.2 · Para conectarlo: mutationFn: (id) => pedir<null>(`/libros/${id}`, { method: 'DELETE' })
// No se borra un libro que todavía tiene existencias o ejemplares en uso (se conserva el historial).
export function useEliminarLibro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<null> => {
      const l = existe(id);
      const unidades = [...l.stock.values()].reduce((s, x) => s + x.disponible + x.reservada, 0);
      if (unidades > 0) throw new ErrorApi('CON_EXISTENCIAS', `No se puede eliminar: quedan ${unidades} unidades en las sucursales. Registra su salida primero.`);
      if ([...ejemplares.values()].some((e) => e.libro_id === id && e.estado_ejemplar_id !== DESCARTADO)) {
        throw new ErrorApi('CON_EJEMPLARES', 'No se puede eliminar: tiene ejemplares que no están descartados.');
      }
      libros.delete(id);
      return simular(null);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.4 · Para conectarlo: queryFn: () => pedir<Ejemplar[]>(`/libros/${libroId}/ejemplares`)
export function useEjemplares(libroId: number) {
  return useQuery({
    queryKey: ['inventario', 'ejemplares', libroId],
    queryFn: () =>
      simular(
        [...ejemplares.values()]
          .filter((e) => e.libro_id === libroId)
          .map(({ libro_id, sucursal_id, ...e }) => {
            void libro_id;
            return { ...e, sucursal: nombreDe(opciones.sucursales, sucursal_id), estado: nombreDe(opciones.estados_ejemplar, e.estado_ejemplar_id) };
          }),
      ),
  });
}

// RF-17.4 · Para conectarlo:
//   mutationFn: (datos) => pedir<Ejemplar>(`/libros/${libroId}/ejemplares`, { method: 'POST', body: JSON.stringify(datos) })
// Al agregar un ejemplar también entra 1 unidad al stock de la sucursal (movimiento ENTRADA).
export function useAgregarEjemplar(libroId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: NuevoEjemplar): Promise<number> => {
      existe(libroId);
      if ([...ejemplares.values()].some((e) => e.codigo_barras === datos.codigo_barras)) throw new ErrorApi('CODIGO_REPETIDO', 'Ya existe un ejemplar con ese código de barras.');
      const ejemplar_id = siguienteEjemplar++;
      ejemplares.set(ejemplar_id, {
        ejemplar_id,
        libro_id: libroId,
        sucursal_id: SUCURSAL,
        codigo_barras: datos.codigo_barras,
        ubicacion: datos.ubicacion ?? null,
        estado_ejemplar_id: 1,
        fecha_adquisicion: ahora().slice(0, 10),
        precio_adquisicion: datos.precio_adquisicion ?? null,
      });
      moverStock({ libro_id: libroId, tipo_movimiento: 'ENTRADA', cantidad: 1, ejemplar_id, observacion: `Nuevo ejemplar ${datos.codigo_barras}` });
      return simular(ejemplar_id);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.4 · Para conectarlo:
//   mutationFn: ({ ejemplar_id, ...datos }) => pedir<null>(`/ejemplares/${ejemplar_id}`, { method: 'PATCH', body: JSON.stringify(datos) })
export function useCambiarEstadoEjemplar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ ejemplar_id, estado_ejemplar_id }: CambiarEstadoEjemplar & { ejemplar_id: number }): Promise<null> => {
      const e = ejemplares.get(ejemplar_id);
      if (!e) throw new ErrorApi('NO_ENCONTRADO', 'El ejemplar no existe.');
      e.estado_ejemplar_id = estado_ejemplar_id;
      return simular(null, 150);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.5 · Para conectarlo: queryFn: () => pedir<Incidencia[]>(`/libros/${libroId}/incidencias`)
export function useIncidencias(libroId: number) {
  return useQuery({
    queryKey: ['inventario', 'incidencias', libroId],
    queryFn: () =>
      simular(
        [...incidencias.values()]
          .filter((i) => ejemplares.get(i.ejemplar_id)?.libro_id === libroId)
          .map((i) => ({ ...i, codigo_barras: ejemplares.get(i.ejemplar_id)!.codigo_barras }))
          .sort((a, b) => Number(a.estado === 'RESUELTA') - Number(b.estado === 'RESUELTA') || b.fecha_reporte.localeCompare(a.fecha_reporte)),
      ),
  });
}

// RF-17.5 · Para conectarlo:
//   mutationFn: (datos) => pedir<{ incidencia_id: number }>('/incidencias', { method: 'POST', body: JSON.stringify(datos) })
export function useReportarIncidencia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: ReportarIncidencia): Promise<number> => {
      if (!ejemplares.has(datos.ejemplar_id)) throw new ErrorApi('NO_ENCONTRADO', 'El ejemplar no existe.');
      const incidencia_id = siguienteIncidencia++;
      incidencias.set(incidencia_id, { incidencia_id, ...datos, estado: 'ABIERTA', fecha_reporte: ahora(), fecha_resolucion: null, empleado: EMPLEADO });
      return simular(incidencia_id);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.5 · Para conectarlo:
//   mutationFn: ({ incidencia_id, ...datos }) => pedir<null>(`/incidencias/${incidencia_id}`, { method: 'PATCH', body: JSON.stringify(datos) })
export function useCambiarEstadoIncidencia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ incidencia_id, estado }: CambiarEstadoIncidencia & { incidencia_id: number }): Promise<null> => {
      const i = incidencias.get(incidencia_id);
      if (!i) throw new ErrorApi('NO_ENCONTRADO', 'La incidencia no existe.');
      if (i.estado === 'RESUELTA') throw new ErrorApi('YA_RESUELTA', 'La incidencia ya está resuelta.');
      Object.assign(i, { estado, fecha_resolucion: estado === 'RESUELTA' ? ahora() : null });
      return simular(null, 150);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.6 · Para conectarlo: queryFn: () => pedir<MovimientoInventario[]>(`/libros/${libroId}/movimientos`)
export function useMovimientos(libroId: number) {
  return useQuery({
    queryKey: ['inventario', 'movimientos', libroId],
    queryFn: () =>
      simular(
        movimientos
          .filter((m) => m.libro_id === libroId)
          .map(({ libro_id, ...m }) => {
            void libro_id;
            return m;
          })
          .toSorted((a, b) => b.fecha_movimiento.localeCompare(a.fecha_movimiento) || b.movimiento_id - a.movimiento_id),
      ),
  });
}

// RF-17.6 · dbo.sp_registrar_movimiento_inventario. Para conectarlo:
//   mutationFn: (datos) => pedir<MovimientoRegistrado>('/inventario/movimientos', { method: 'POST', body: JSON.stringify(datos) })
export function useRegistrarMovimiento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: RegistrarMovimiento) => simular(moverStock(datos)),
    onSuccess: () => refrescar(qc),
  });
}
