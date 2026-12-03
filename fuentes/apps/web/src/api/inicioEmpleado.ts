// Pantalla 13 · Inicio del empleado (Bloque 4)
// ============================================================
// MOCK: la ruta real todavía no existe (Bloque 2, issue #9).
// Para conectarlo, reemplazar queryFn por:
//   queryFn: () => pedir<InicioEmpleado>('/empleados/yo/inicio')
// ============================================================
import { useQuery } from '@tanstack/react-query';
import type { InicioEmpleado } from '@muchotexto/shared';
import { simular } from './simular';
// import { pedir } from './cliente';

const hoy = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD en la hora local
const haceDias = (dias: number) => {
  const f = new Date(`${hoy()}T12:00:00`);
  f.setDate(f.getDate() - dias);
  return f.toISOString().slice(0, 10);
};

// Mismos libros y clientes que los datos de prueba de las pantallas 14 y 16
function datosPrueba(nombre: string): InicioEmpleado {
  return {
    empleado: {
      empleado_id: 5,
      nombre_completo: nombre || 'Empleado de prueba',
      cargo: 'Bibliotecario',
      sucursal: 'Sucursal Comayagua Centro',
      ultimo_acceso: `${haceDias(1)}T16:42:00`,
    },
    pendientes: [
      { clave: 'vencen_hoy', texto: 'Préstamos vencen hoy', cantidad: 2, ruta: '/empleado/prestamos', urgente: false },
      { clave: 'atrasados', texto: 'Préstamos atrasados', cantidad: 3, ruta: '/empleado/prestamos', urgente: true },
      { clave: 'reservas_por_apartar', texto: 'Reservas por apartar', cantidad: 1, ruta: '/empleado/prestamos', urgente: false },
      { clave: 'credenciales_por_vencer', texto: 'Credenciales vencen este mes', cantidad: 4, ruta: '/empleado/clientes', urgente: false },
      { clave: 'multas_por_cobrar', texto: 'Multas por cobrar', cantidad: 2, ruta: '/empleado/caja', urgente: false },
      { clave: 'stock_bajo', texto: 'Libros con poco stock', cantidad: 5, ruta: '/empleado/inventario', urgente: true },
      { clave: 'incidencias_abiertas', texto: 'Incidencias sin resolver', cantidad: 1, ruta: '/empleado/inventario', urgente: false },
    ],
    por_atender: [
      { id: 'atraso-501', tipo: 'ATRASO', titulo: 'El pequeño explorador', detalle: 'José Alberto Martínez · 8 días de atraso · multa L 40.00', fecha: haceDias(8), ruta: '/empleado/prestamos' },
      { id: 'multa-2', tipo: 'MULTA', titulo: 'Multa pendiente de María López', detalle: 'L 45.00 · bloquea sus préstamos', fecha: haceDias(5), ruta: '/empleado/caja' },
      { id: 'cred-3', tipo: 'CREDENCIAL', titulo: 'Credencial vencida de Carlos Hernández', detalle: 'Renovarla para que pueda prestar', fecha: haceDias(3), ruta: '/empleado/clientes' },
      { id: 'stock-2', tipo: 'STOCK', titulo: 'Fundamentos de física moderna', detalle: 'Quedan 1 en esta sucursal (mínimo 3)', fecha: haceDias(2), ruta: '/empleado/inventario' },
      { id: 'reserva-7', tipo: 'RESERVA', titulo: 'Misión en la montaña', detalle: 'Reservado por Andrea Castro · apartar cuando lo devuelvan', fecha: haceDias(1), ruta: '/empleado/prestamos' },
    ],
  };
}

// RF-13.1, RF-13.3, RF-13.4
export function useInicioEmpleado(nombre: string) {
  return useQuery({
    queryKey: ['empleado', 'inicio'],
    queryFn: () => simular(datosPrueba(nombre)),
  });
}
