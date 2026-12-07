// Qué pantallas puede abrir cada rol. La usan el menú lateral, RutaProtegida
// y los accesos rápidos del inicio del empleado.
//
// El administrador entra a todas las pantallas de empleados y de administración,
// pero no a las del cliente: esas trabajan con la cuenta de un cliente
// (sus préstamos, su carrito, su credencial) y la API también las cierra con 403.
export function puedeVer(roles: string[], rol: string) {
  if (roles.length === 0 || roles.includes(rol)) return true;
  return rol === 'Administrador' && !roles.includes('Cliente');
}
