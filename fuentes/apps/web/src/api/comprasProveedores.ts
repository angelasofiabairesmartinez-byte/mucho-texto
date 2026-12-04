// Pantalla 19 · Compras y proveedores (Bloque 4)
// ============================================================
// MOCK: solo existe la ruta real POST /api/compras/proveedor (PR #45);
// las demás todavía no (Bloque 2). Registrar la compra imita a
// dbo.sp_registrar_compra_proveedor: mismas reglas y mismos errores
// (50001, 50003, 50004, 50005, 50006) y suma las unidades al inventario
// de prueba de la pantalla 17. Proveedores y compras salen de
// base-de-datos/DML (011, 012 y 023). Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CompraDetalle,
  CompraProveedorRegistrada,
  CompraResumen,
  DatosProveedor,
  FiltrosCompras,
  LibroCompra,
  OpcionesCompras,
  Proveedor,
  RegistrarCompraProveedor,
} from '@muchotexto/shared';
import { useSesion } from '../auth/sesion';
import { ErrorApi } from './cliente';
import { entradaPorCompra, existenciaDePrueba, librosDePrueba } from './inventario';
import { simular } from './simular';
// import { pedir } from './cliente';

const opciones: OpcionesCompras = {
  sucursal: { id: 4, nombre: 'Sucursal Comayagua' },
  sucursales: ['Sucursal Siguatepeque', 'Sucursal Tegucigalpa', 'Sucursal San Pedro Sula', 'Sucursal Comayagua', 'Sucursal La Ceiba', 'Sucursal Choluteca'].map(
    (nombre, i) => ({ id: i + 1, nombre }),
  ),
};

// ---------- Proveedores (DML/011_proveedor.sql) ----------
type ProveedorPrueba = Omit<Proveedor, 'compras' | 'ultima_compra'>;
const ciudades = ['Comayagua', 'El Progreso', 'Santa Rosa de Copán', 'Choloma', 'Siguatepeque'];
const filasProveedor: [string, string, string][] = [
  ['Distribuidora Libros del Sur', '+504 2565-7166', 'distribuidoralibro'],
  ['Importadora Letras Vivas', '+504 2963-9414', 'importadoraletrasv'],
  ['Papelería y Libros Central', '+504 2853-2250', 'papeleriaylibrosce'],
  ['Mayorista Páginas S.A.', '+504 2940-6577', 'mayoristapaginass'],
  ['Comercial Lectura Plus', '+504 2291-9815', 'comerciallecturapl'],
  ['Distribuciones El Saber', '+504 2499-5712', 'distribucioneselsa'],
  ['Grupo Editorial Norte', '+504 2668-3308', 'grupoeditorialnort'],
  ['Libros y Más Honduras', '+504 2860-6062', 'librosymashonduras'],
  ['Surtidora Académica', '+504 2225-7043', 'surtidoraacademica'],
  ['Importaciones Bibliomundo', '+504 2572-8554', 'importacionesbibli'],
  ['Distribuidora Cuentos y Letras', '+504 2632-2485', 'distribuidoracuent'],
  ['Comercializadora Tinta y Papel', '+504 2608-9166', 'comercializadorati'],
  ['Libros Express Centroamérica', '+504 2319-7970', 'librosexpresscentr'],
  ['Proveedora Universal de Textos', '+504 2718-9045', 'proveedorauniversa'],
  ['Distribuidora Ágora', '+504 2607-9595', 'distribuidoraagora'],
];
const proveedores = new Map<number, ProveedorPrueba>(
  filasProveedor.map(([nombre, telefono, dominio], i) => [
    i + 1,
    {
      proveedor_id: i + 1,
      nombre,
      telefono,
      correo: `ventas${String(i + 1).padStart(2, '0')}@${dominio}.example.com`,
      direccion: `Colonia Los Pinos, bloque ${i + 1}, ${ciudades[i % ciudades.length]}`,
    },
  ]),
);

// ---------- Compras (DML/012_compraproveedor.sql y 023_detallecompra.sql) ----------
type Linea = { libro_id: number; cantidad: number; costo_unitario: number };
type CompraPrueba = { compra_proveedor_id: number; fecha_compra: string; numero_factura: string | null; proveedor_id: number; empleado: string; lineas: Linea[] };

// [id, fecha, proveedor, empleado, libro, cantidad, costo]
const filasCompra: [number, string, number, string, number, number, number][] = [
  [1, '2025-09-21', 1, 'José Martínez', 1, 10, 422],
  [2, '2025-12-07', 2, 'Roberto Figueroa', 2, 34, 315],
  [3, '2025-08-16', 3, 'Rosa Villanueva', 3, 15, 228],
  [4, '2025-09-26', 4, 'Marvin Banegas', 4, 41, 199],
  [5, '2025-04-18', 5, 'Rosa Villanueva', 5, 50, 346],
  [6, '2026-03-28', 6, 'Fabiola Sierra', 6, 36, 410],
  [7, '2025-11-09', 7, 'Fabiola Sierra', 7, 46, 185],
  [8, '2026-02-11', 8, 'Wendy Paz', 8, 31, 340],
  [9, '2026-01-19', 9, 'Allan Rivera', 9, 42, 257],
  [10, '2026-02-05', 10, 'Fernando Castellanos', 10, 32, 288],
  [11, '2025-12-05', 11, 'Edwin Maradiaga', 11, 15, 180],
  [12, '2025-06-16', 12, 'Lesly Mendoza', 12, 47, 283],
];
const compras: CompraPrueba[] = filasCompra.map(([id, fecha, proveedor_id, empleado, libro_id, cantidad, costo_unitario]) => ({
  compra_proveedor_id: id,
  fecha_compra: fecha,
  numero_factura: `F-2026-${String(id).padStart(4, '0')}`,
  proveedor_id,
  empleado,
  lineas: [{ libro_id, cantidad, costo_unitario }],
}));
let siguienteCompra = 13;

// ---------- Cálculos ----------
const redondear = (n: number) => Math.round(n * 100) / 100;
const titulo = (libro_id: number) => librosDePrueba().find((l) => l.libro_id === libro_id)?.titulo ?? `Libro #${libro_id}`;
const comprasDe = (proveedor_id: number) => compras.filter((c) => c.proveedor_id === proveedor_id);

function proveedor(id: number) {
  const p = proveedores.get(id);
  if (!p) throw new ErrorApi('NO_ENCONTRADO', 'El proveedor no existe.');
  return p;
}

function conResumen(p: ProveedorPrueba): Proveedor {
  const suyas = comprasDe(p.proveedor_id);
  return { ...p, compras: suyas.length, ultima_compra: suyas.map((c) => c.fecha_compra).sort().at(-1) ?? null };
}

function resumen(c: CompraPrueba): CompraResumen {
  return {
    compra_proveedor_id: c.compra_proveedor_id,
    fecha_compra: c.fecha_compra,
    numero_factura: c.numero_factura,
    proveedor_id: c.proveedor_id,
    proveedor: proveedores.get(c.proveedor_id)?.nombre ?? `Proveedor #${c.proveedor_id}`,
    empleado: c.empleado,
    libros: c.lineas.length,
    unidades: c.lineas.reduce((s, l) => s + l.cantidad, 0),
    total: redondear(c.lineas.reduce((s, l) => s + l.cantidad * l.costo_unitario, 0)),
  };
}

const ultimoCosto = (libro_id: number) =>
  compras
    .filter((c) => c.lineas.some((l) => l.libro_id === libro_id))
    .sort((a, b) => b.fecha_compra.localeCompare(a.fecha_compra) || b.compra_proveedor_id - a.compra_proveedor_id)[0]
    ?.lineas.find((l) => l.libro_id === libro_id)?.costo_unitario ?? null;

// El nombre no es único en la BD, pero un nombre repetido casi siempre es un error de dedo
function nombreRepetido(nombre: string, sinContar?: number) {
  const n = nombre.trim().toLowerCase();
  if ([...proveedores.values()].some((p) => p.nombre.toLowerCase() === n && p.proveedor_id !== sinContar)) {
    throw new ErrorApi('NOMBRE_REPETIDO', 'Ya existe un proveedor con ese nombre.');
  }
}
const limpiar = (d: DatosProveedor) => ({ nombre: d.nombre.trim(), telefono: d.telefono || null, correo: d.correo || null, direccion: d.direccion || null });

// Mismas reglas y mensajes que dbo.sp_registrar_compra_proveedor
function registrar(d: RegistrarCompraProveedor, empleado: string): CompraProveedorRegistrada {
  if (!proveedores.has(d.proveedorId)) throw new ErrorApi('50001', 'El proveedor no existe.');
  if (!opciones.sucursales.some((s) => s.id === d.sucursalId)) throw new ErrorApi('50003', 'La sucursal no existe.');
  if (d.detalle.length === 0) throw new ErrorApi('50004', 'Debe indicar al menos un libro.');
  const existentes = new Set(librosDePrueba().map((l) => l.libro_id));
  if (d.detalle.some((l) => !existentes.has(l.libroId))) throw new ErrorApi('50005', 'Uno de los libros no existe.');
  if (d.detalle.some((l) => l.cantidad <= 0 || l.costoUnitario <= 0)) throw new ErrorApi('50006', 'La cantidad y el costo deben ser mayores a cero.');

  const compra_proveedor_id = siguienteCompra++;
  const lineas = d.detalle.map((l) => ({ libro_id: l.libroId, cantidad: l.cantidad, costo_unitario: redondear(l.costoUnitario) }));
  compras.push({
    compra_proveedor_id,
    fecha_compra: new Date().toLocaleDateString('en-CA'), // fecha de hoy (YYYY-MM-DD), como GETDATE()
    numero_factura: d.numeroFactura?.trim() || null,
    proveedor_id: d.proveedorId,
    empleado,
    lineas,
  });
  // El SP agrupa por libro: suma a inventariosucursal y deja un movimiento ENTRADA por libro
  const porLibro = new Map<number, number>();
  for (const l of lineas) porLibro.set(l.libro_id, (porLibro.get(l.libro_id) ?? 0) + l.cantidad);
  for (const [libro_id, cantidad] of porLibro) entradaPorCompra(libro_id, d.sucursalId, cantidad, compra_proveedor_id, empleado);

  return { compra_proveedor_id, total: redondear(lineas.reduce((s, l) => s + l.cantidad * l.costo_unitario, 0)) };
}

// ---------- Hooks que usa la pantalla ----------
const refrescar = (qc: ReturnType<typeof useQueryClient>) => qc.invalidateQueries({ queryKey: ['compras'] });

// Para conectarlo: queryFn: () => pedir<OpcionesCompras>('/compras/opciones')
export function useOpcionesCompras() {
  return useQuery({ queryKey: ['compras', 'opciones'], staleTime: Infinity, queryFn: () => simular(opciones, 100) });
}

// RF-19.1 · Para conectarlo: queryFn: () => pedir<Proveedor[]>(`/proveedores?texto=${encodeURIComponent(texto)}`)
export function useProveedores(texto = '') {
  return useQuery({
    queryKey: ['compras', 'proveedores', texto],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const t = texto.trim().toLowerCase();
      const lista = [...proveedores.values()]
        .filter((p) => !t || [String(p.proveedor_id), p.nombre, p.telefono ?? '', p.correo ?? '', p.direccion ?? ''].some((v) => v.toLowerCase().includes(t)))
        .map(conResumen)
        .sort((a, b) => a.nombre.localeCompare(b.nombre));
      return simular(lista, 200);
    },
  });
}

// RF-19.1 · Para conectarlo:
//   mutationFn: (datos) => pedir<Proveedor>('/proveedores', { method: 'POST', body: JSON.stringify(datos) })
export function useRegistrarProveedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: DatosProveedor): Promise<Proveedor> => {
      nombreRepetido(datos.nombre);
      const proveedor_id = Math.max(0, ...proveedores.keys()) + 1;
      proveedores.set(proveedor_id, { proveedor_id, ...limpiar(datos) });
      return simular(conResumen(proveedor(proveedor_id)));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-19.1 · Para conectarlo:
//   mutationFn: (datos) => pedir<Proveedor>(`/proveedores/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export function useEditarProveedor(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (datos: DatosProveedor): Promise<Proveedor> => {
      proveedor(id);
      nombreRepetido(datos.nombre, id);
      proveedores.set(id, { proveedor_id: id, ...limpiar(datos) });
      return simular(conResumen(proveedor(id)));
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-19.1 · Para conectarlo: mutationFn: (id) => pedir<null>(`/proveedores/${id}`, { method: 'DELETE' })
// Un proveedor con compras no se borra (fk_compra_proveedor), para no perder el historial.
export function useEliminarProveedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<null> => {
      proveedor(id);
      const n = comprasDe(id).length;
      if (n > 0) throw new ErrorApi('CON_COMPRAS', `No se puede eliminar: tiene ${n} compra${n > 1 ? 's' : ''} registrada${n > 1 ? 's' : ''}.`);
      proveedores.delete(id);
      return simular(null);
    },
    onSuccess: () => refrescar(qc),
  });
}

// RF-19.2 · Para conectarlo:
//   queryFn: () => pedir<LibroCompra[]>(`/compras/libros?buscar=${encodeURIComponent(buscar)}&sucursal_id=${sucursalId}`)
export function useLibrosCompra(buscar: string, sucursalId: number) {
  const t = buscar.trim().toLowerCase();
  return useQuery({
    queryKey: ['compras', 'libros', t, sucursalId],
    enabled: t.length > 0,
    placeholderData: (anterior) => anterior,
    queryFn: () =>
      simular(
        librosDePrueba()
          .filter((l) => [String(l.libro_id), l.titulo, l.isbn ?? '', l.autores].some((v) => v.toLowerCase().includes(t)))
          .slice(0, 8)
          .map((l): LibroCompra => ({ ...l, ultimo_costo: ultimoCosto(l.libro_id), disponible_sucursal: existenciaDePrueba(l.libro_id, sucursalId) })),
        150,
      ),
  });
}

// RF-19.3 · dbo.sp_registrar_compra_proveedor. La ruta YA EXISTE; para conectarlo:
//   mutationFn: (datos) => pedir<CompraProveedorRegistrada>('/compras/proveedor', { method: 'POST', body: JSON.stringify(datos) })
// Ojo: hoy la ruta solo deja entrar a Bibliotecario, Operador de préstamos y Administrador
// (el menú también muestra la 19 a Gerente y Compras).
export function useRegistrarCompra() {
  const qc = useQueryClient();
  const sesion = useSesion();
  return useMutation({
    mutationFn: async (datos: RegistrarCompraProveedor) => simular(registrar(datos, sesion.nombre || 'Empleado de prueba')),
    onSuccess: () => {
      refrescar(qc);
      qc.invalidateQueries({ queryKey: ['inventario'] }); // la pantalla 17 ve las existencias nuevas
    },
  });
}

// RF-19.4 · Para conectarlo:
//   queryFn: () => pedir<CompraResumen[]>(`/compras?${new URLSearchParams(...)}`)
export function useCompras(f: FiltrosCompras) {
  return useQuery({
    queryKey: ['compras', 'lista', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const t = f.texto.trim().toLowerCase();
      const lista = compras
        .filter((c) => !f.proveedor_id || c.proveedor_id === f.proveedor_id)
        .filter((c) => !t || String(c.compra_proveedor_id) === t.replace('#', '') || (c.numero_factura ?? '').toLowerCase().includes(t))
        .sort((a, b) => b.fecha_compra.localeCompare(a.fecha_compra) || b.compra_proveedor_id - a.compra_proveedor_id)
        .map(resumen);
      return simular(lista, 200);
    },
  });
}

// RF-19.4 · Para conectarlo: queryFn: () => pedir<CompraDetalle>(`/compras/${id}`)
export function useCompraDetalle(id: number | null) {
  return useQuery({
    queryKey: ['compras', 'detalle', id],
    enabled: id !== null,
    retry: false,
    queryFn: () => {
      const c = compras.find((x) => x.compra_proveedor_id === id);
      if (!c) throw new ErrorApi('NO_ENCONTRADO', 'La compra no existe.');
      const detalle: CompraDetalle = {
        ...resumen(c),
        lineas: c.lineas.map((l) => ({ ...l, titulo: titulo(l.libro_id), subtotal: redondear(l.cantidad * l.costo_unitario) })),
      };
      return simular(detalle, 150);
    },
  });
}
