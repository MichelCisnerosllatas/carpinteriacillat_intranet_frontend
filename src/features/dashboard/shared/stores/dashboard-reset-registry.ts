// Lista de funciones "reset" de TODOS los stores del dashboard (páginas, filtros, periodos,
// Accesos del personal). Cada store se anota aquí al crearse; así esta carpeta compartida no
// necesita importar las páginas (la dependencia va de la página hacia shared, nunca al revés).

const resetters = new Set<() => void>()

/** Lo llama cada store al crearse: `registerDashboardReset(() => store.getState().reset())`. */
export function registerDashboardReset(reset: () => void) {
  resetters.add(reset)
}

// Limpia TODO el estado del dashboard (datos y filtros). Se llama al cambiar de usuario, rol,
// permisos o sucursal, para no mostrar cifras de la sesión anterior (contrato V4 §8.1).
export function resetDashboardState() {
  resetters.forEach((reset) => reset())
}
