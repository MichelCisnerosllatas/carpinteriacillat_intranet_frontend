import { create } from 'zustand'
import type { DashboardApiResponse } from '@/features/dashboard/shared/model/dashboard-common.dto'
import { readApiError } from '@/features/dashboard/shared/lib/read-api-error'

// Todos los endpoints del dashboard se cargan igual (GET con filtros → guardar data), así que en
// vez de copiar el mismo store varias veces usamos esta "fábrica": un store por recurso remoto.
export type DashboardStoreState<P, T> = {
  hasLoaded: boolean
  isFetching: boolean
  isError: boolean
  /** true si el backend respondió 403 (el rol perdió la pantalla o el widget). */
  isForbidden: boolean
  message: string | null
  data: T | null
  lastParams: P | null
  load: (params: P) => Promise<boolean>
  reload: () => Promise<boolean>
  reset: () => void
}

const INITIAL_STATE = {
  hasLoaded: false,
  isFetching: false,
  isError: false,
  isForbidden: false,
  message: null,
  data: null,
  lastParams: null,
}

// Compara filtros con JSON: son objetos pequeños de primitivos y arreglos de números/strings.
function sameParams<P>(a: P | null, b: P): boolean {
  return a !== null && JSON.stringify(a) === JSON.stringify(b)
}

export function createDashboardStore<P, T>(fetcher: (params: P) => Promise<DashboardApiResponse<T>>) {
  // Contador de peticiones: si el usuario cambia el filtro rápido, solo se guarda la respuesta
  // de la ÚLTIMA petición (una respuesta lenta anterior no debe pisar a la nueva).
  let lastRequestId = 0

  return create<DashboardStoreState<P, T>>((set, get) => ({
    ...INITIAL_STATE,

    load: async (params) => {
      const requestId = ++lastRequestId
      // Si cambió algún filtro (año, mes, moneda, vendedor, sucursal...) se borra la data anterior:
      // así nunca se ven cifras de otro periodo o alcance con las etiquetas nuevas mientras carga.
      // Con los mismos filtros (botón Actualizar) se mantiene lo que ya había en pantalla.
      const keepData = sameParams(get().lastParams, params)
      set({
        isFetching: true,
        isError: false,
        isForbidden: false,
        lastParams: params,
        ...(keepData ? {} : { data: null, hasLoaded: false }),
      })
      try {
        const response = await fetcher(params)
        if (requestId !== lastRequestId) return false
        if (!response.success) throw new Error(response.message)
        set({ hasLoaded: true, isFetching: false, isError: false, message: response.message, data: response.data })
        return true
      } catch (error: unknown) {
        if (requestId !== lastRequestId) return false
        const apiError = readApiError(error)
        set({
          hasLoaded: true,
          isFetching: false,
          isError: true,
          isForbidden: apiError.status === 403,
          message: apiError.message,
          // Un 403 significa que ya no tiene permiso: no se deja data vieja en memoria.
          ...(apiError.status === 403 ? { data: null } : {}),
        })
        return false
      }
    },

    reload: async () => {
      const params = get().lastParams
      return params ? get().load(params) : false
    },

    // Se usa al cerrar sesión, cambiar de usuario/rol o perder el permiso. Incrementa el contador
    // para que una respuesta que todavía está en camino NO vuelva a llenar el store después.
    reset: () => {
      lastRequestId++
      set({ ...INITIAL_STATE })
    },
  }))
}
