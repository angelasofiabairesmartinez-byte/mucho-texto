// ============================================================
// Pantalla 13 · Inicio del empleado (Bloque 4)
// GET /api/empleados/yo/inicio · RF-13.1, RF-13.3, RF-13.4
// La API arma la respuesta con las vistas que ya existen
// (vw_clientes_prestamos_retrasados, vw_reservas_pendientes,
// vw_clientes_credenciales_inactivas, vw_multas_pendientes_cliente,
// vw_inventario_sucursal). Mientras tanto, la app usa datos de prueba
// (// MOCK en src/api/inicioEmpleado.ts).
// ============================================================

// RF-13.1 Datos de la sesión (lo que no trae Better Auth)
export type EmpleadoSesion = {
  empleado_id: number;
  nombre_completo: string;
  cargo: string;
  sucursal: string;
  ultimo_acceso: string | null; // fecha y hora ISO, de la bitácora
};

// RF-13.3 Pendientes del día: un contador por tema.
// "ruta" es la pantalla donde se atiende; la app solo muestra
// los pendientes de las pantallas que el rol puede abrir (RF-13.5).
export type PendienteDia = {
  clave:
    | 'vencen_hoy'
    | 'atrasados'
    | 'reservas_por_apartar'
    | 'credenciales_por_vencer'
    | 'multas_por_cobrar'
    | 'stock_bajo'
    | 'incidencias_abiertas';
  texto: string;
  cantidad: number;
  ruta: string;
  urgente: boolean; // se resalta en rojo
};

// RF-13.4 Por atender: casos concretos, del más antiguo al más nuevo
export type CasoPorAtender = {
  id: string;
  tipo: 'RESERVA' | 'ATRASO' | 'MULTA' | 'STOCK' | 'CREDENCIAL';
  titulo: string;
  detalle: string;
  fecha: string; // ISO
  ruta: string;
};

export type InicioEmpleado = {
  empleado: EmpleadoSesion;
  pendientes: PendienteDia[];
  por_atender: CasoPorAtender[];
};
