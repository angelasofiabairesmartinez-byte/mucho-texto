// Genera base-de-datos/DML/900_datos_faker.sql con datos de prueba en español
// (clientes, préstamos, devoluciones, multas, reservas y ventas) para que la
// demo y los reportes se vean con volumen.
//
//   pnpm db:faker        -> escribe base-de-datos/DML/900_datos_faker.sql
//
// - Semilla fija: la misma versión de FakerJS siempre produce el mismo archivo.
// - Solo agrega filas nuevas (ids desde 1001): no modifica los datos de la
//   segunda entrega. Lee de ellos los precios y los ejemplares.
// - Después de cambiar este script, corre también: pnpm db:script
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fakerES_MX as faker } from '@faker-js/faker';

// ------------------------------------------------------------------
// Configuración
// ------------------------------------------------------------------
const SEMILLA = 20261201;
const ID_BASE = 1000; // los ids nuevos empiezan en 1001
const HOY = utc(2026, 12, 1); // fecha de referencia fija (no se usa la fecha real)
const INICIO = utc(2025, 4, 1); // primer día con movimiento
const DIAS_PRESTAMO = 15; // regla acordada: 15 días
const MULTA_POR_DIA = 500; // L 5.00 por día y por ejemplar (en centavos)

const CLIENTES = 120;
const PRESTAMOS_DEVUELTOS = 215;
const PRESTAMOS_POR_RESERVA = 45;
const PRESTAMOS_ABIERTOS = 45;
const VENTAS = 170;
const RESERVAS_PENDIENTES = 20;
const RESERVAS_VENCIDAS = 15;
const RESERVAS_CANCELADAS = 10;
const COPIAS_POR_LIBRO = 6;

const MINIMOS = { clientes: 100, prestamos: 200, ventas: 150 };

// Libros que NO reciben ejemplares nuevos: el 1 (las pruebas esperan 1
// disponible) y los que hoy no tienen ejemplar disponible (ahí se ponen las
// reservas pendientes, que tienen sentido solo si no hay copias libres).
const LIBRO_SIN_COPIAS_NUEVAS = 1;

// tipocliente: [id, peso, edad mínima, edad máxima, límite de préstamos]
const TIPOS_CLIENTE: [number, number, number, number, number][] = [
  [1, 40, 16, 26, 3], // Estudiante
  [6, 15, 13, 25, 3], // Joven
  [2, 10, 26, 60, 5], // Docente
  [3, 5, 25, 65, 5], // Investigador
  [7, 8, 22, 60, 3], // Empleado público
  [4, 7, 60, 85, 3], // Adulto mayor
  [11, 5, 20, 60, 5], // Cliente frecuente
  [13, 3, 25, 60, 7], // Socio premium
  [12, 4, 18, 65, 2], // Cliente ocasional
  [5, 3, 7, 11, 2], // Niño o niña
];

// Descuentos generales de DML/017_descuento.sql (sin tipo de cliente ni categoría)
const DESCUENTOS: { id: number; tipo: 'P' | 'M'; valor: number; inicio: Date }[] = [
  { id: 2, tipo: 'P', valor: 5, inicio: utc(2025, 1, 10) },
  { id: 5, tipo: 'P', valor: 25, inicio: utc(2025, 4, 1) },
  { id: 7, tipo: 'M', valor: 50, inicio: utc(2025, 3, 1) },
  { id: 8, tipo: 'M', valor: 25, inicio: utc(2025, 3, 1) },
  { id: 9, tipo: 'P', valor: 15, inicio: utc(2025, 1, 10) },
  { id: 13, tipo: 'P', valor: 20, inicio: utc(2025, 12, 1) },
  { id: 15, tipo: 'P', valor: 8, inicio: utc(2025, 1, 10) },
];

const EMPLEADOS = 30; // DML/003_empleado.sql
const CUBICULOS = 30; // DML/016_cubiculo.sql
const FORMAS_PAGO_MULTA = [1, 3, 4, 7, 13];
const ESTADO_PRESTAMO = { activo: 1, devuelto: 2, vencido: 3, renovado: 4, mora: 8 };
const ESTADO_EJEMPLAR = { disponible: 1, prestado: 2, reparacion: 4, danado: 5 };

// ------------------------------------------------------------------
// Utilidades: fechas, azar y formato SQL
// ------------------------------------------------------------------
const DIA = 86_400_000;
function utc(a: number, m: number, d: number): Date {
  return new Date(Date.UTC(a, m - 1, d));
}
const sumar = (d: Date, n: number): Date => new Date(d.getTime() + n * DIA);
const dias = (a: Date, b: Date): number => Math.round((a.getTime() - b.getTime()) / DIA);
const maxF = (a: Date, b: Date): Date => (a > b ? a : b);
const minF = (a: Date, b: Date): Date => (a < b ? a : b);

faker.seed(SEMILLA);
const ent = (min: number, max: number): number => faker.number.int({ min, max });
const prob = (p: number): boolean => ent(1, 10_000) <= Math.round(p * 10_000);
const elegir = <T>(lista: T[]): T => lista[ent(0, lista.length - 1)];
const pesos = <T>(pares: [T, number][]): T =>
  faker.helpers.weightedArrayElement(pares.map(([value, weight]) => ({ value, weight })));
const diaEntre = (a: Date, b: Date): Date => sumar(a, ent(0, dias(b, a)));
const conHora = (d: Date): Date => new Date(d.getTime() + ent(8, 19) * 3_600_000 + ent(0, 59) * 60_000 + ent(0, 59) * 1000);

const q = (s: string): string => `N'${s.replace(/'/g, "''")}'`;
const fec = (d: Date): string => `'${d.toISOString().slice(0, 10)}'`;
const fh = (d: Date): string => `'${d.toISOString().slice(0, 19).replace('T', ' ')}'`;
const dec = (centavos: number): string => (centavos / 100).toFixed(2);
const NULO = 'NULL';
const opc = (v: string | null): string => (v === null ? NULO : q(v));
const sinAcentos = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// ------------------------------------------------------------------
// Lectura de los datos existentes (solo lectura)
// ------------------------------------------------------------------
const RAIZ = join(process.cwd(), 'base-de-datos');

function filasDml(archivo: string): string[][] {
  const texto = readFileSync(join(RAIZ, 'DML', archivo), 'utf8');
  const filas: string[][] = [];
  for (const linea of texto.split(/\r?\n/)) {
    if (!/^\s*\(\d+,/.test(linea)) continue;
    filas.push(linea.match(/N'(?:[^']|'')*'|'(?:[^']|'')*'|-?\d+(?:\.\d+)?|NULL/g) ?? []);
  }
  return filas;
}

const precios = new Map<number, number>(); // libro_id -> precio_venta en centavos
for (const f of filasDml('022_libro.sql')) {
  if (f[4] !== 'NULL') precios.set(Number(f[0]), Math.round(parseFloat(f[4]) * 100));
}
const conDisponible = new Set<number>();
const todosLosLibros = new Set<number>(precios.keys());
for (const f of filasDml('025_ejemplar.sql')) {
  if (Number(f[6]) === ESTADO_EJEMPLAR.disponible) conDisponible.add(Number(f[4]));
}
if (precios.size === 0) throw new Error('No se pudieron leer los libros de DML/022_libro.sql');

const agotados = [...todosLosLibros].filter((id) => !conDisponible.has(id)).sort((a, b) => a - b);
const librosConCopias = [...todosLosLibros]
  .filter((id) => id !== LIBRO_SIN_COPIAS_NUEVAS && !agotados.includes(id))
  .sort((a, b) => a - b);

// ------------------------------------------------------------------
// Clientes
// ------------------------------------------------------------------
interface Cliente {
  id: number;
  registro: Date;
  tipo: number;
  limite: number;
  estado: 'ACTIVA' | 'VENCIDA' | 'SUSPENDIDA';
  vence: Date;
  desde: Date; // primer día en que puede pedir prestado
  hasta: Date; // último día en que puede pedir prestado
  vigenteHoy: boolean;
  persona: string[];
  telefonos: string[][];
  credencial: string[];
}
const clientes: Cliente[] = [];
const correos = new Set<string>();

for (let i = 1; i <= CLIENTES; i++) {
  const id = ID_BASE + i;
  const [tipo, , edadMin, edadMax, limite] = pesos(TIPOS_CLIENTE.map((t) => [t, t[1]] as [typeof t, number]));
  const sexo = elegir(['M', 'F']);
  const nombre = faker.person.firstName(sexo === 'M' ? 'male' : 'female');
  const segundoNombre = prob(0.45) ? faker.person.firstName(sexo === 'M' ? 'male' : 'female') : null;
  const apellido = faker.person.lastName();
  const segundoApellido = prob(0.85) ? faker.person.lastName() : null;
  const correo = `${sinAcentos(nombre)}.${sinAcentos(apellido)}${id}@example.com`;
  if (correos.has(correo)) throw new Error(`Correo repetido: ${correo}`);
  correos.add(correo);
  const nacimiento = sumar(HOY, -(ent(edadMin, edadMax) * 365 + ent(0, 364)));
  const registro = diaEntre(utc(2025, 3, 1), utc(2026, 11, 10));
  const vence = utc(registro.getUTCFullYear() + 1, registro.getUTCMonth() + 1, registro.getUTCDate());
  const suspendida = prob(0.04);
  const estado = suspendida ? 'SUSPENDIDA' : vence >= HOY ? 'ACTIVA' : 'VENCIDA';
  const desde = maxF(registro, INICIO);
  const hasta = suspendida ? minF(sumar(registro, 90), sumar(HOY, -1)) : minF(vence, sumar(HOY, -1));

  const telefonos: string[][] = [];
  const nTel = prob(0.3) ? 2 : 1;
  for (let t = 0; t < nTel; t++) {
    const fijo = t === 1 && prob(0.5);
    const numero = fijo
      ? `+504 2${ent(100, 999)}-${ent(1000, 9999)}`
      : `+504 ${elegir([3, 7, 8, 9])}${ent(100, 999)}-${ent(1000, 9999)}`;
    telefonos.push([q(numero), String(id), q(fijo ? 'F' : t === 0 ? 'P' : 'L')]);
  }

  clientes.push({
    id,
    registro,
    tipo,
    limite,
    estado,
    vence,
    desde,
    hasta,
    vigenteHoy: estado === 'ACTIVA',
    persona: [
      String(id), q(nombre), opc(segundoNombre), q(apellido), opc(segundoApellido),
      q(correo), q(sexo), fec(nacimiento),
    ],
    telefonos,
    credencial: [fec(registro), fec(vence), q(estado), String(id), String(ent(1, EMPLEADOS))],
  });
}

// ------------------------------------------------------------------
// Ejemplares nuevos (varias copias de los libros con copias nuevas)
// ------------------------------------------------------------------
interface Ejemplar {
  id: number;
  libro: number;
  adquisicion: Date;
  precio: number;
  cubiculo: number;
  excluido: number | null; // estado fijo si no está para préstamo
  libreDesde: number; // marca de tiempo desde la que está libre (Infinity: prestado hoy)
}
const ejemplares: Ejemplar[] = [];
const copiasDe = new Map<number, Ejemplar[]>();
for (const libro of librosConCopias) {
  for (let c = 0; c < COPIAS_POR_LIBRO; c++) {
    const e: Ejemplar = {
      id: ID_BASE + ejemplares.length + 1,
      libro,
      adquisicion: diaEntre(utc(2024, 6, 1), utc(2025, 3, 20)),
      precio: Math.round(((precios.get(libro) ?? 30000) * ent(60, 80)) / 100),
      cubiculo: ent(1, CUBICULOS),
      excluido: prob(0.04) ? elegir([ESTADO_EJEMPLAR.reparacion, ESTADO_EJEMPLAR.danado]) : null,
      libreDesde: 0,
    };
    ejemplares.push(e);
    copiasDe.set(libro, [...(copiasDe.get(libro) ?? []), e]);
  }
}

// ------------------------------------------------------------------
// Intenciones de préstamo (se procesan en orden cronológico)
// ------------------------------------------------------------------
type Tipo = 'devuelto' | 'activo' | 'renovado' | 'vencido' | 'mora';
interface Intencion {
  cliente: Cliente;
  fecha: Date;
  tipo: Tipo;
  libro?: number; // si viene de una reserva atendida
  reservaIdx?: number;
  orden: number;
}
interface ReservaPlan {
  cliente: Cliente;
  libro: number;
  fechaReserva: Date;
  fechaAtencion: Date;
}

function fechaPara(c: Cliente, desde: Date, hasta: Date): Date | null {
  const lo = maxF(c.desde, desde);
  const hi = minF(c.hasta, hasta);
  return lo > hi ? null : diaEntre(lo, hi);
}
function clienteConFecha(
  desde: Date,
  hasta: Date,
  filtro: (c: Cliente) => boolean = () => true,
): { cliente: Cliente; fecha: Date } | null {
  for (let intento = 0; intento < 60; intento++) {
    const cliente = elegir(clientes);
    if (!filtro(cliente)) continue;
    const fecha = fechaPara(cliente, desde, hasta);
    if (fecha) return { cliente, fecha };
  }
  return null;
}

const intenciones: Intencion[] = [];
const reservasAtendidas: ReservaPlan[] = [];
let orden = 0;

for (let i = 0; i < PRESTAMOS_POR_RESERVA; i++) {
  const libro = elegir(librosConCopias);
  const sel = clienteConFecha(utc(2025, 4, 3), sumar(HOY, -30));
  if (!sel) continue;
  reservasAtendidas.push({
    cliente: sel.cliente,
    libro,
    fechaReserva: maxF(sumar(sel.fecha, -ent(1, 2)), sel.cliente.registro),
    fechaAtencion: sel.fecha,
  });
  intenciones.push({ cliente: sel.cliente, fecha: sel.fecha, tipo: 'devuelto', libro, reservaIdx: reservasAtendidas.length - 1, orden: orden++ });
}
for (let i = 0; i < PRESTAMOS_DEVUELTOS; i++) {
  const sel = clienteConFecha(INICIO, sumar(HOY, -16));
  if (sel) intenciones.push({ cliente: sel.cliente, fecha: sel.fecha, tipo: 'devuelto', orden: orden++ });
}
const conAbierto = new Set<number>();
for (let i = 0; i < PRESTAMOS_ABIERTOS; i++) {
  const viejo = i >= PRESTAMOS_ABIERTOS - 10; // los últimos 10 están vencidos o en mora
  const sel = clienteConFecha(
    viejo ? sumar(HOY, -50) : sumar(HOY, -14),
    viejo ? sumar(HOY, -20) : sumar(HOY, -1),
    (c) => c.vigenteHoy && !conAbierto.has(c.id),
  );
  if (!sel) continue;
  conAbierto.add(sel.cliente.id);
  const tipo: Tipo = viejo ? (prob(0.5) ? 'vencido' : 'mora') : prob(0.25) ? 'renovado' : 'activo';
  intenciones.push({ cliente: sel.cliente, fecha: sel.fecha, tipo, orden: orden++ });
}
intenciones.sort((a, b) => a.fecha.getTime() - b.fecha.getTime() || a.orden - b.orden);

// ------------------------------------------------------------------
// Préstamos, devoluciones, multas e historial
// ------------------------------------------------------------------
interface Prestamo {
  id: number;
  cliente: Cliente;
  empleado: number;
  fecha: Date;
  vence: Date;
  estado: number;
  renov: number;
  obs: string | null;
  detalles: { id: number; ejemplar: number }[];
  devolucion: { id: number; fecha: Date; hora: Date; empleado: number } | null;
  reservaIdx?: number;
  historial: string[][];
}
const prestamos: Prestamo[] = [];
const devoluciones: string[][] = [];
const detallesDevolucion: string[][] = [];
const multas: string[][] = [];
const pagosMulta: string[][] = [];
const detallesPrestamo: string[][] = [];
const historial: string[][] = [];

// Control por cliente: préstamos ya creados y bloqueos por multa
const huellas = new Map<number, { hasta: number }[]>(); // hasta: devolución (Infinity si sigue abierto)
const bloqueos = new Map<number, { desde: number; hasta: number }[]>();
const CONDICIONES: [string, number][] = [
  ['Buen estado', 60], ['Con desgaste normal', 25], ['Páginas dobladas', 6], ['Con anotaciones', 5], ['Con manchas', 4],
];

let detalleId = ID_BASE;
let multaId = ID_BASE;
let devolucionId = ID_BASE;
const omitidos = { limite: 0, multa: 0, copias: 0 };

for (const it of intenciones) {
  const c = it.cliente;
  const t = it.fecha.getTime();

  // No puede pedir si superó su límite de préstamos o tiene una multa pendiente
  const abiertos = (huellas.get(c.id) ?? []).filter((h) => h.hasta >= t).length;
  if (abiertos >= c.limite) { omitidos.limite++; continue; }
  if ((bloqueos.get(c.id) ?? []).some((b) => t >= b.desde && t <= b.hasta)) { omitidos.multa++; continue; }

  // Libros del préstamo (1 a 3) y un ejemplar libre de cada uno
  const nLibros = it.libro ? 1 : pesos<number>([[1, 70], [2, 22], [3, 8]]);
  const libres = (libro: number) => (copiasDe.get(libro) ?? []).filter((e) => e.excluido === null && e.libreDesde <= t);
  const candidatos = it.libro ? [it.libro] : faker.helpers.shuffle(librosConCopias.filter((l) => libres(l).length > 0));
  const elegidos: Ejemplar[] = [];
  for (const libro of candidatos) {
    if (elegidos.length >= nLibros) break;
    const libresLibro = libres(libro);
    if (libresLibro.length > 0) elegidos.push(elegir(libresLibro));
  }
  if (elegidos.length === 0) { omitidos.copias++; continue; }

  const abierto = it.tipo !== 'devuelto';
  const renovado = it.tipo === 'renovado' || (!abierto && prob(0.08));
  const vence = sumar(it.fecha, renovado ? DIAS_PRESTAMO * 2 : DIAS_PRESTAMO);
  const estado = abierto
    ? { activo: ESTADO_PRESTAMO.activo, renovado: ESTADO_PRESTAMO.renovado, vencido: ESTADO_PRESTAMO.vencido, mora: ESTADO_PRESTAMO.mora }[it.tipo as 'activo' | 'renovado' | 'vencido' | 'mora']
    : ESTADO_PRESTAMO.devuelto;
  const empleado = ent(1, EMPLEADOS);
  const prestamoId = ID_BASE + prestamos.length + 1;

  // Devolución (solo si no sigue abierto)
  let devolucion: Prestamo['devolucion'] = null;
  let fechaDev: Date | null = null;
  if (!abierto) {
    fechaDev = prob(0.2)
      ? sumar(vence, ent(1, 14))
      : sumar(it.fecha, ent(1, Math.max(1, dias(vence, it.fecha))));
    fechaDev = minF(fechaDev, sumar(HOY, -1));
    devolucion = { id: ++devolucionId, fecha: fechaDev, hora: conHora(fechaDev), empleado: ent(1, EMPLEADOS) };
  }

  const detalles = elegidos.map((e) => ({ id: ++detalleId, ejemplar: e.id }));
  for (const e of elegidos) e.libreDesde = fechaDev ? sumar(fechaDev, 1).getTime() : Infinity;

  const hist: string[][] = [
    [String(prestamoId), String(empleado), fh(conHora(it.fecha)), NULO, q('Activo'), q('Préstamo registrado')],
  ];
  if (renovado) {
    const fRenov = minF(sumar(it.fecha, ent(3, 12)), fechaDev ?? sumar(HOY, -1));
    hist.push([String(prestamoId), NULO, fh(conHora(fRenov)), q('Activo'), q('Renovado'), q('Préstamo renovado')]);
  }
  if (devolucion && fechaDev) {
    hist.push([String(prestamoId), String(devolucion.empleado), fh(devolucion.hora),
      q(renovado ? 'Renovado' : 'Activo'), q('Devuelto'), q('Devolución registrada')]);
  }

  prestamos.push({
    id: prestamoId, cliente: c, empleado, fecha: it.fecha, vence, estado, renov: renovado ? 1 : 0,
    obs: prob(0.8) ? `Préstamo por ${DIAS_PRESTAMO} días.` : null,
    detalles, devolucion, reservaIdx: it.reservaIdx, historial: hist,
  });
  huellas.set(c.id, [...(huellas.get(c.id) ?? []), { hasta: fechaDev ? fechaDev.getTime() : Infinity }]);

  for (const d of detalles) detallesPrestamo.push([String(d.id), String(prestamoId), String(d.ejemplar)]);
  historial.push(...hist);

  if (devolucion && fechaDev) {
    devoluciones.push([String(devolucion.id), fh(devolucion.hora), NULO, String(devolucion.empleado)]);
    const atraso = dias(fechaDev, vence);
    for (const d of detalles) {
      detallesDevolucion.push([String(devolucion.id), String(d.id), q(pesos(CONDICIONES)), NULO]);
      if (atraso > 0) {
        const monto = atraso * MULTA_POR_DIA;
        const pagada = prob(0.75);
        multas.push([String(++multaId), fec(fechaDev), dec(monto), q('Retraso en la devolución'), q(pagada ? 'PAGADA' : 'PENDIENTE'), String(d.id)]);
        if (pagada) {
          const fechaPago = minF(sumar(fechaDev, ent(0, 14)), sumar(HOY, -1));
          pagosMulta.push([fh(conHora(fechaPago)), dec(monto), String(multaId), String(elegir(FORMAS_PAGO_MULTA))]);
          bloqueos.set(c.id, [...(bloqueos.get(c.id) ?? []), { desde: fechaDev.getTime(), hasta: fechaPago.getTime() + DIA }]);
        } else {
          bloqueos.set(c.id, [...(bloqueos.get(c.id) ?? []), { desde: fechaDev.getTime(), hasta: Infinity }]);
        }
      }
    }
  }
}

// ------------------------------------------------------------------
// Reservas
// ------------------------------------------------------------------
interface Reserva { fecha: Date; fila: string[] }
const reservas: Reserva[] = [];
const vence3 = (d: Date): Date => sumar(d, 3);

// Atendidas: dieron lugar a un préstamo
for (const p of prestamos) {
  if (p.reservaIdx === undefined) continue;
  const plan = reservasAtendidas[p.reservaIdx];
  const fr = conHora(plan.fechaReserva);
  const fa = maxF(conHora(plan.fechaAtencion), fr);
  reservas.push({
    fecha: fr,
    fila: [String(plan.cliente.id), String(plan.libro), fh(fr), fh(vence3(fr)), q('ATENDIDA'), fh(fa), q('R'),
      String(p.detalles[0].ejemplar), String(p.id)],
  });
}
const atendidas = reservas.length;

// Pendientes (libros sin ejemplares disponibles, de los últimos 3 días),
// vencidas y canceladas (libros sin ejemplares disponibles, más antiguas)
const pares = new Set<string>();
function reservaSimple(estado: string, desde: Date, hasta: Date, soloVigentes: boolean): void {
  for (let intento = 0; intento < 80; intento++) {
    const libro = elegir(agotados.length > 0 ? agotados : librosConCopias);
    const sel = clienteConFecha(desde, hasta, (c) => !soloVigentes || c.vigenteHoy);
    if (!sel || pares.has(`${sel.cliente.id}-${libro}`)) continue;
    pares.add(`${sel.cliente.id}-${libro}`);
    const fr = conHora(sel.fecha);
    reservas.push({
      fecha: fr,
      fila: [String(sel.cliente.id), String(libro), fh(fr), fh(vence3(fr)), q(estado), NULO, q('R'), NULO, NULO],
    });
    return;
  }
}
for (let i = 0; i < RESERVAS_PENDIENTES; i++) reservaSimple('PENDIENTE', sumar(HOY, -2), sumar(HOY, -1), true);
for (let i = 0; i < RESERVAS_VENCIDAS; i++) reservaSimple('VENCIDA', INICIO, sumar(HOY, -10), false);
for (let i = 0; i < RESERVAS_CANCELADAS; i++) reservaSimple('CANCELADA', INICIO, sumar(HOY, -10), false);
reservas.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());

// ------------------------------------------------------------------
// Ventas (facturas, líneas y formas de pago)
// ------------------------------------------------------------------
const librosVendibles = [...precios.keys()].sort((a, b) => a - b);
const fechasVenta = Array.from({ length: VENTAS }, () => conHora(diaEntre(INICIO, HOY))).sort((a, b) => a.getTime() - b.getTime());
const facturas: string[][] = [];
const lineas: string[][] = [];
const pagos: string[][] = [];

fechasVenta.forEach((fecha, idx) => {
  const id = ID_BASE + idx + 1;
  const canal = prob(0.2) ? 'L' : 'T';
  const posibles = clientes.filter((c) => c.registro <= fecha);
  const cliente = canal === 'L' || prob(0.65) ? (posibles.length > 0 ? elegir(posibles) : null) : null;
  const canalFinal = cliente === null ? 'T' : canal;
  facturas.push([String(id), fh(fecha), cliente ? String(cliente.id) : NULO, String(ent(1, EMPLEADOS)), q(canalFinal)]);

  const nLineas = pesos<number>([[1, 35], [2, 35], [3, 20], [4, 10]]);
  let total = 0;
  for (const libro of faker.helpers.shuffle(librosVendibles).slice(0, nLineas)) {
    const precio = precios.get(libro) ?? 0;
    const cantidad = pesos<number>([[1, 70], [2, 22], [3, 8]]);
    const vigentes = DESCUENTOS.filter((d) => d.inicio <= fecha);
    const desc = prob(0.25) && vigentes.length > 0 ? elegir(vigentes) : null;
    const porUnidad = desc
      ? desc.tipo === 'P' ? Math.round((precio * desc.valor) / 100) : Math.min(desc.valor * 100, precio)
      : 0;
    const descuento = porUnidad * cantidad;
    const conImpuesto = prob(0.9);
    const montoImpuesto = conImpuesto ? Math.round(((precio * cantidad - descuento) * 15) / 100) : 0;
    total += precio * cantidad - descuento + montoImpuesto;
    lineas.push([String(id), String(libro), String(cantidad), dec(precio), dec(descuento), desc ? String(desc.id) : NULO,
      String(conImpuesto ? 1 : 3), dec(montoImpuesto)]);
  }

  const formas = canalFinal === 'L'
    ? pesos<number[]>([[[8], 50], [[2], 30], [[7], 20]])
    : pesos<number[]>([[[1], 35], [[2], 20], [[3], 20], [[4], 5], [[7], 5], [[13], 5], [[1, 2], 5], [[1, 3], 5]]);
  const referencia = (f: number): string => (f === 1 ? NULO : q(`REF-${faker.string.alphanumeric({ length: 8, casing: 'upper' })}`));
  if (formas.length === 1) {
    pagos.push([String(id), String(formas[0]), dec(total), referencia(formas[0])]);
  } else {
    const primero = Math.round(total / 2);
    pagos.push([String(id), String(formas[0]), dec(primero), referencia(formas[0])]);
    pagos.push([String(id), String(formas[1]), dec(total - primero), referencia(formas[1])]);
  }
});

// ------------------------------------------------------------------
// Comprobaciones
// ------------------------------------------------------------------
const resumen = {
  clientes: clientes.length,
  prestamos: prestamos.length,
  ventas: facturas.length,
  reservas: reservas.length,
  ejemplares: ejemplares.length,
  multas: multas.length,
};
if (resumen.clientes < MINIMOS.clientes) throw new Error(`Faltan clientes: ${resumen.clientes}`);
if (resumen.prestamos < MINIMOS.prestamos) throw new Error(`Faltan préstamos: ${resumen.prestamos} (omitidos: ${JSON.stringify(omitidos)})`);
if (resumen.ventas < MINIMOS.ventas) throw new Error(`Faltan ventas: ${resumen.ventas}`);

// ------------------------------------------------------------------
// Salida SQL
// ------------------------------------------------------------------
const salida: string[] = [];
function bloque(tabla: string, columnas: string[], filas: string[][], conId = false): void {
  if (filas.length === 0) return;
  salida.push(`-- ${tabla} (${filas.length} filas)`);
  if (conId) salida.push(`SET IDENTITY_INSERT dbo.${tabla} ON;`);
  for (let i = 0; i < filas.length; i += 500) {
    const trozo = filas.slice(i, i + 500).map((f) => `  (${f.join(', ')})`).join(',\n');
    salida.push(`INSERT INTO dbo.${tabla} (${columnas.join(', ')}) VALUES\n${trozo};`);
  }
  if (conId) salida.push(`SET IDENTITY_INSERT dbo.${tabla} OFF;`);
  salida.push('GO\n');
}

salida.push(`/* ============================================================
   900_datos_faker.sql - datos de prueba con volumen (FakerJS)
   GENERADO con scripts/generar-dml.ts (semilla ${SEMILLA}). No editar a mano:
   para regenerarlo corre pnpm db:faker y luego pnpm db:script.
   Fecha de referencia de los datos: ${HOY.toISOString().slice(0, 10)}.
   Solo agrega filas (ids desde ${ID_BASE + 1}); no modifica los datos de la segunda entrega.
   Contenido: ${resumen.clientes} clientes, ${resumen.ejemplares} ejemplares nuevos,
   ${resumen.prestamos} préstamos (${devoluciones.length} devoluciones, ${multas.length} multas),
   ${resumen.reservas} reservas y ${resumen.ventas} ventas.
   ============================================================ */
`);

bloque('persona', ['id', 'nombre', 'segundo_nombre', 'apellido', 'segundo_apellido', 'correo', 'genero', 'fecha_nacimiento'],
  clientes.map((c) => c.persona), true);
bloque('telefono', ['numero', 'persona_id', 'tipo'], clientes.flatMap((c) => c.telefonos));
bloque('cliente', ['id', 'fecha_registro', 'persona_id', 'tipo_cliente_id'],
  clientes.map((c) => [String(c.id), fec(c.registro), String(c.id), String(c.tipo)]), true);
bloque('credencial', ['fecha_registro', 'fecha_vencimiento', 'estado', 'cliente_id', 'empleado_id'], clientes.map((c) => c.credencial));

const enPrestamo = new Set(prestamos.filter((p) => p.devolucion === null).flatMap((p) => p.detalles.map((d) => d.ejemplar)));
bloque('ejemplar', ['id', 'codigo_barras', 'fecha_adquisicion', 'precio_adquisicion', 'libro_id', 'cubiculo_id', 'estado_ejemplar_id'],
  ejemplares.map((e) => [
    String(e.id), q(`7500000${String(e.id).padStart(6, '0')}`), fec(e.adquisicion), dec(e.precio), String(e.libro), String(e.cubiculo),
    String(e.excluido ?? (enPrestamo.has(e.id) ? ESTADO_EJEMPLAR.prestado : ESTADO_EJEMPLAR.disponible)),
  ]), true);

bloque('prestamo', ['id', 'fecha_prestamo', 'fecha_vencimiento', 'observacion', 'cliente_id', 'empleado_id', 'estado_prestamo_id', 'numero_renovaciones'],
  prestamos.map((p) => [String(p.id), fec(p.fecha), fec(p.vence), opc(p.obs), String(p.cliente.id), String(p.empleado), String(p.estado), String(p.renov)]), true);
bloque('detalleprestamo', ['id', 'prestamo_id', 'ejemplar_id'], detallesPrestamo, true);
bloque('historialprestamo', ['prestamo_id', 'empleado_id', 'fecha_cambio', 'estado_anterior', 'estado_nuevo', 'observacion'], historial);
bloque('devolucion', ['id', 'fecha_devolucion', 'observacion', 'empleado_id'], devoluciones, true);
bloque('detalledevolucion', ['devolucion_id', 'detalle_prestamo_id', 'condicion_entrega', 'observacion'], detallesDevolucion);
bloque('multa', ['id', 'fecha_generacion', 'monto', 'motivo', 'estado', 'detalle_prestamo_id'], multas, true);
bloque('pagomulta', ['fecha_pago', 'monto', 'multa_id', 'forma_pago_id'], pagosMulta);
bloque('reserva', ['cliente_id', 'libro_id', 'fecha_reserva', 'fecha_vencimiento', 'estado', 'fecha_atencion', 'tipo', 'ejemplar_id', 'prestamo_id'],
  reservas.map((r) => r.fila));
bloque('factura', ['id', 'fecha', 'cliente_id', 'empleado_id', 'canal'], facturas, true);
bloque('detallefactura', ['factura_id', 'libro_id', 'cantidad', 'precio_unitario', 'descuento', 'descuento_id', 'impuesto_id', 'monto_impuesto'], lineas);
bloque('facturaformapago', ['factura_id', 'forma_pago_id', 'monto', 'referencia'], pagos);

writeFileSync(join(RAIZ, 'DML', '900_datos_faker.sql'), salida.join('\n'), 'utf8');
console.log('900_datos_faker.sql generado:', JSON.stringify(resumen), 'atendidas:', atendidas, 'omitidos:', JSON.stringify(omitidos));