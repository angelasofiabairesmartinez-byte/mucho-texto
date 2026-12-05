// Pantalla 22 · Ajustes (Bloque 4)
// ============================================================
// MOCK: las rutas reales todavía no existen (Bloque 2, issue #9).
// Los datos salen de base-de-datos/DML (008, 009, 014, 017, 018, 019,
// 020, 024, 026, 032 y 034). Guardar valida igual que los CHECK y UNIQUE
// de las tablas y deja cada cambio en la bitácora de la pantalla 21.
// Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CATALOGOS,
  GuardarAjustes,
  type Ajustes,
  type AjustesGuardados,
  type Catalogo,
  type FilaCatalogo,
} from '@muchotexto/shared';
import { useSesion } from '../auth/sesion';
import { ErrorApi } from './cliente';
import { simular } from './simular';
import { auditarCambio } from './usuariosBitacora';
// import { pedir } from './cliente';

const nombres = (lista: string[]): FilaCatalogo[] => lista.map((nombre, i) => ({ id: i + 1, nombre, descripcion: null }));
const conDescripcion = (lista: [string, string][]): FilaCatalogo[] => lista.map(([nombre, descripcion], i) => ({ id: i + 1, nombre, descripcion }));

let datos: Ajustes = {
  // DML/009_tipocliente.sql: [nombre, descripcion, limite_prestamos, limite_renovaciones]
  tipos_cliente: (
    [
      ['Estudiante', 'Lector inscrito en un centro educativo.', 3, 1],
      ['Docente', 'Educador de cualquier nivel.', 5, 2],
      ['Investigador', 'Persona que consulta fuentes con fines de estudio.', 5, 2],
      ['Adulto mayor', 'Cliente de 60 años o más.', 3, 1],
      ['Niño o niña', 'Lector menor de 12 años.', 2, 0],
      ['Joven', 'Lector de entre 12 y 25 años.', 3, 1],
      ['Empleado público', 'Trabajador de una institución del Estado.', 3, 1],
      ['Empresa', 'Cliente corporativo.', 10, 2],
      ['Institución educativa', 'Escuela, colegio o universidad.', 10, 2],
      ['Biblioteca aliada', 'Biblioteca con convenio de intercambio.', 8, 2],
      ['Cliente frecuente', 'Cliente con compras o préstamos recurrentes.', 5, 2],
      ['Cliente ocasional', 'Cliente con visitas esporádicas.', 2, 0],
      ['Socio premium', 'Cliente con membresía de beneficios.', 7, 3],
      ['Visitante', 'Persona que consulta en sala.', 0, 0],
      ['Jubilado', 'Cliente jubilado o pensionado.', 3, 1],
    ] as const
  ).map(([nombre, descripcion, limite_prestamos, limite_renovaciones], i) => ({ id: i + 1, nombre, descripcion, limite_prestamos, limite_renovaciones })),

  // DML/017_descuento.sql: [nombre, descripcion, tipo, valor, inicio, fin, estado, tipo_cliente_id, categoria_id]
  descuentos: (
    [
      ['Descuento estudiante', 'Para estudiantes con carné vigente.', 'PORCENTAJE', 10, '2025-01-10', null, 1, 1, null],
      ['Cliente frecuente', 'Beneficio por compras recurrentes.', 'PORCENTAJE', 5, '2025-01-10', null, 1, null, null],
      ['Promoción de temporada', 'Descuento por temporada alta.', 'PORCENTAJE', 15, '2025-06-01', null, 1, null, 1],
      ['Adulto mayor', 'Para clientes de 60 años o más.', 'PORCENTAJE', 20, '2025-01-10', null, 1, 4, null],
      ['Día del libro', 'Celebración del Día del Libro.', 'PORCENTAJE', 25, '2025-04-01', null, 1, null, null],
      ['Liquidación de inventario', 'Salida de títulos con poca rotación.', 'PORCENTAJE', 30, '2025-08-01', null, 1, null, 4],
      ['Cupón de bienvenida', 'Monto fijo para nuevos clientes.', 'MONTO_FIJO', 50, '2025-03-01', null, 1, null, null],
      ['Bono lector', 'Monto fijo por lectura del mes.', 'MONTO_FIJO', 25, '2025-03-01', null, 1, null, null],
      ['Descuento a empleados', 'Beneficio interno del personal.', 'PORCENTAJE', 15, '2025-01-10', null, 1, null, null],
      ['Compra mayorista', 'Para compras de gran volumen.', 'PORCENTAJE', 12, '2025-02-01', null, 1, 8, null],
      ['Aniversario de la librería', 'Promoción por aniversario.', 'PORCENTAJE', 18, '2025-05-05', '2025-05-31', 0, null, null],
      ['Black Friday 2025', 'Promoción de fin de noviembre.', 'PORCENTAJE', 35, '2025-11-28', '2025-11-30', 0, null, null],
      ['Fin de año', 'Descuento de temporada navideña.', 'PORCENTAJE', 20, '2025-12-01', null, 1, null, null],
      ['Regreso a clases', 'Campaña escolar de inicio de año.', 'PORCENTAJE', 10, '2025-12-15', null, 1, null, 12],
      ['Membresía premium', 'Beneficio exclusivo de socios.', 'PORCENTAJE', 8, '2025-01-10', null, 1, null, null],
    ] as const
  ).map(([nombre, descripcion, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, tipo_cliente_id, categoria_id], i) => ({
    id: i + 1,
    nombre,
    descripcion,
    tipo_descuento,
    valor,
    fecha_inicio,
    fecha_fin,
    estado,
    tipo_cliente_id,
    categoria_id,
  })),

  // DML/032_impuesto.sql: [nombre, porcentaje, fin, estado] (todos empiezan el 2024-01-01)
  impuestos: (
    [
      ['ISV 15%', 15, null, 1], ['ISV 18%', 18, null, 1], ['Exento', 0, null, 1], ['Impuesto selectivo 5%', 5, null, 1],
      ['Impuesto selectivo 10%', 10, null, 1], ['Tasa municipal 1%', 1, null, 1], ['Tasa municipal 2%', 2, null, 1],
      ['Impuesto de turismo 4%', 4, null, 1], ['Contribución especial 3%', 3, null, 1], ['Impuesto cultural 2%', 2, null, 1],
      ['Impuesto educativo 1%', 1, null, 1], ['Impuesto ambiental 2.5%', 2.5, null, 1], ['Recargo regional 0.5%', 0.5, null, 1],
      ['Impuesto temporal 6%', 6, '2025-12-31', 0], ['Impuesto de lujo 12%', 12, '2025-12-31', 0],
    ] as const
  ).map(([nombre, porcentaje, fecha_fin, estado], i) => ({ id: i + 1, nombre, porcentaje, fecha_inicio: '2024-01-01', fecha_fin, estado })),

  catalogos: {
    categoria: conDescripcion([
      ['Ficción', 'Novelas y cuentos de narrativa literaria.'], ['Ciencia', 'Divulgación y textos de ciencias naturales.'],
      ['Tecnología', 'Informática, programación y tecnología.'], ['Historia', 'Historia nacional, regional y universal.'],
      ['Biografía', 'Biografías, memorias y testimonios.'], ['Infantil', 'Libros para lectores de primera infancia.'],
      ['Juvenil', 'Literatura para adolescentes y jóvenes.'], ['Poesía', 'Poemarios y antologías poéticas.'],
      ['Arte', 'Artes visuales, música y fotografía.'], ['Cocina', 'Recetarios y gastronomía.'],
      ['Salud', 'Salud, nutrición y bienestar.'], ['Educación', 'Pedagogía y material de apoyo escolar.'],
      ['Negocios', 'Finanzas, emprendimiento y administración.'], ['Autoayuda', 'Desarrollo personal y hábitos.'],
      ['Filosofía', 'Pensamiento, ética y filosofía.'],
    ]),
    editorial: nombres([
      'Editorial Horizonte', 'Ediciones del Valle', 'Editorial Cumbre', 'Ediciones Mesoamérica', 'Editorial Faro',
      'Ediciones Río Blanco', 'Editorial Sendero', 'Ediciones Pico Bonito', 'Editorial Aurora Boreal', 'Ediciones La Ceiba',
      'Editorial Cordillera', 'Ediciones Lago Azul', 'Editorial Mirador', 'Ediciones Ceibal', 'Editorial Tierra Firme',
    ]),
    idioma: nombres([
      'Español', 'Inglés', 'Francés', 'Portugués', 'Italiano', 'Alemán', 'Catalán', 'Latín', 'Náhuatl', 'Garífuna',
      'Chino mandarín', 'Japonés', 'Árabe', 'Ruso', 'Miskito',
    ]),
    formato: nombres([
      'Tapa dura', 'Tapa blanda', 'Edición de bolsillo', 'eBook (EPUB)', 'Audiolibro', 'PDF digital', 'Rústica', 'Cartoné',
      'Espiral', 'Braille', 'Edición de lujo', 'Álbum ilustrado', 'Cómic', 'Revista encuadernada', 'Libro de tela',
    ]),
    forma_pago: nombres([
      'Efectivo', 'Tarjeta de crédito', 'Tarjeta de débito', 'Transferencia bancaria', 'Cheque', 'Depósito bancario',
      'Billetera móvil', 'Pago en línea', 'Vale de regalo', 'Nota de crédito', 'Pago mixto', 'Pago a plazos', 'Código QR',
      'Cupón de canje', 'Pago contra entrega',
    ]),
    estado_ejemplar: conDescripcion([
      ['Disponible', 'Listo para préstamo o venta.'], ['Prestado', 'Actualmente en poder de un cliente.'],
      ['Reservado', 'Apartado para un cliente.'], ['En reparación', 'En proceso de encuadernación o reparación.'],
      ['Dañado', 'Con daños que impiden su uso.'], ['Perdido', 'No localizado tras inventario.'],
      ['En catalogación', 'Pendiente de registro y clasificación.'], ['En tránsito', 'En traslado entre sucursales.'],
      ['Descartado', 'Dado de baja definitivamente.'], ['En exhibición', 'Expuesto en sala o vitrina.'],
      ['En restauración', 'En proceso de restauración.'], ['En cuarentena', 'Aislado por revisión de calidad.'],
      ['Donado', 'Entregado como donación.'], ['Retirado de circulación', 'Fuera de uso por decisión administrativa.'],
      ['Solo consulta en sala', 'No sale de la sucursal.'],
    ]),
    estado_prestamo: conDescripcion([
      ['Activo', 'Préstamo vigente.'], ['Devuelto', 'Todos los ejemplares fueron devueltos.'],
      ['Vencido', 'Pasó la fecha límite sin devolución.'], ['Renovado', 'Se amplió el plazo de entrega.'],
      ['Reservado', 'Préstamo apartado, aún sin entrega.'], ['Perdido', 'El ejemplar fue reportado como perdido.'],
      ['Dañado', 'Se devolvió con daños.'], ['En mora', 'Con multas pendientes de pago.'],
      ['Cancelado', 'Cancelado antes de la entrega.'], ['Pendiente de entrega', 'Aprobado, falta entregar al cliente.'],
      ['Pendiente de devolución', 'Esperando la devolución del ejemplar.'], ['Parcialmente devuelto', 'Devolvió solo parte de los ejemplares.'],
      ['En revisión', 'Bajo revisión administrativa.'], ['Extendido', 'Con plazo extendido por excepción.'],
      ['Cerrado', 'Préstamo finalizado y sin saldo pendiente.'],
    ]),
  },

  // DML/014_sucursal.sql
  sucursales: (
    [
      ['Siguatepeque', '2321-6234'], ['Tegucigalpa', '2714-9385'], ['San Pedro Sula', '2862-2681'], ['Comayagua', '2428-7891'],
      ['La Ceiba', '2786-9975'], ['Choluteca', '2948-9042'], ['El Progreso', '2969-8226'], ['Danlí', '2445-1041'],
      ['Juticalpa', '2828-2322'], ['Santa Rosa de Copán', '2313-5706'], ['Tela', '2300-8367'], ['Puerto Cortés', '2211-9032'],
      ['Choloma', '2895-6148'], ['La Esperanza', '2415-7508'], ['Catacamas', '2457-6696'],
    ] as const
  ).map(([ciudad, telefono], i) => ({
    id: i + 1,
    nombre: `Sucursal ${ciudad}`,
    direccion: `Barrio El Centro, frente al parque central, ${ciudad}`,
    telefono: `+504 ${telefono}`,
  })),

  // Fijas en la BD: sp_registrar_prestamo (@dias_prestamo = 15) y fn_calcular_multa (L 5.00 por día)
  reglas: { plazo_prestamo_dias: 15, multa_por_dia: 5 },
};

// Igual que los UNIQUE de nombre de las tablas (sin importar mayúsculas ni tildes, como Latin1_General_100_CI_AI)
const clave = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
function nombresRepetidos<T extends { id: number | null; nombre: string }>(actuales: T[], cambios: T[], donde: string) {
  const final = new Map(actuales.map((f) => [f.id, f.nombre]));
  cambios.forEach((c, i) => final.set(c.id ?? -1 - i, c.nombre));
  const vistos = new Set<string>();
  for (const n of final.values()) {
    if (vistos.has(clave(n))) throw new ErrorApi('NOMBRE_REPETIDO', `${donde}: "${n}" está repetido.`);
    vistos.add(clave(n));
  }
}

// Aplica los cambios de una lista: los de id null se agregan con id nuevo
function aplicar<T extends { id: number | null }>(lista: T[], cambios: T[]) {
  const nueva = lista.map((f) => cambios.find((c) => c.id === f.id) ?? f);
  let siguiente = Math.max(0, ...lista.map((f) => f.id ?? 0)) + 1;
  for (const c of cambios.filter((c) => c.id === null)) nueva.push({ ...c, id: siguiente++ });
  return nueva;
}

function guardar(d: GuardarAjustes, quien: number): AjustesGuardados {
  const valido = GuardarAjustes.safeParse(d);
  if (!valido.success) throw new ErrorApi('DATOS_NO_VALIDOS', valido.error.issues[0]?.message ?? 'Hay datos no válidos.');
  for (const t of d.tipos_cliente) if (!datos.tipos_cliente.some((x) => x.id === t.id)) throw new ErrorApi('NO_ENCONTRADO', 'Un tipo de cliente no existe.');
  for (const c of d.catalogos) {
    const def = CATALOGOS[c.catalogo];
    if (!def.editable) throw new ErrorApi('SOLO_LECTURA', `${def.nombre} no se pueden cambiar desde aquí.`);
    if (c.nombre.length > def.max) throw new ErrorApi('DATOS_NO_VALIDOS', `${def.nombre}: máximo ${def.max} caracteres.`);
  }
  nombresRepetidos(datos.sucursales, d.sucursales, 'Sucursales');
  for (const cat of Object.keys(CATALOGOS) as Catalogo[])
    nombresRepetidos(datos.catalogos[cat], d.catalogos.filter((c) => c.catalogo === cat), CATALOGOS[cat].nombre);

  // Todo validado: se guarda junto (como una transacción)
  const catalogos = { ...datos.catalogos };
  for (const cat of Object.keys(CATALOGOS) as Catalogo[]) {
    const cambios = d.catalogos.filter((c) => c.catalogo === cat).map(({ catalogo: _, ...f }) => f);
    if (cambios.length) catalogos[cat] = aplicar(datos.catalogos[cat], cambios);
  }
  datos = {
    ...datos,
    tipos_cliente: aplicar(datos.tipos_cliente, d.tipos_cliente),
    descuentos: aplicar(datos.descuentos, d.descuentos),
    impuestos: aplicar(datos.impuestos, d.impuestos),
    sucursales: aplicar(datos.sucursales, d.sucursales),
    catalogos,
  };

  // Una fila de bitácora por cambio
  const anotar = (tabla: string, filas: { id: number | null; nombre: string }[]) =>
    filas.forEach((f) => auditarCambio(quien, f.id === null ? 'INSERT' : 'UPDATE', tabla, f.id, `${f.id === null ? 'Agregado' : 'Modificado'} en Ajustes: ${f.nombre}.`));
  anotar('tipocliente', d.tipos_cliente);
  anotar('descuento', d.descuentos);
  anotar('impuesto', d.impuestos);
  anotar('sucursal', d.sucursales);
  for (const c of d.catalogos) anotar(CATALOGOS[c.catalogo].tabla, [c]);

  const cambios = d.tipos_cliente.length + d.descuentos.length + d.impuestos.length + d.catalogos.length + d.sucursales.length;
  return { cambios, ajustes: datos };
}

// ---------- Hooks que usa la pantalla ----------

// Para conectarlo: queryFn: () => pedir<Ajustes>('/ajustes')
export function useAjustes() {
  return useQuery({ queryKey: ['ajustes'], staleTime: Infinity, queryFn: () => simular(structuredClone(datos), 200) });
}

// RF-22.6 · Para conectarlo:
//   mutationFn: (cambios) => pedir<AjustesGuardados>('/ajustes', { method: 'PUT', body: JSON.stringify(cambios) })
export function useGuardarAjustes() {
  const qc = useQueryClient();
  const quien = useSesion().usuarioId ?? 10;
  return useMutation({
    mutationFn: async (cambios: GuardarAjustes) => simular(structuredClone(guardar(cambios, quien)), 400),
    onSuccess: (r) => {
      qc.setQueryData(['ajustes'], r.ajustes);
      qc.invalidateQueries({ queryKey: ['usuarios', 'bitacora'] }); // la bitácora de la pantalla 21 ve los cambios
    },
  });
}
