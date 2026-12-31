import type { StoreApi } from 'zustand'
import { getDataChanges } from './data-changes'

// Evita pedir un listado dos veces seguidas. Ejemplo: al emitir una venta ya se actualizó el listado
// de ventas; al entrar a esa pantalla unos segundos después no hace falta pedirlo de nuevo.
//
//   1. Cada store de listado se anota con `trackListLoads(useXListStore)`.
//   2. Cada tabla, al entrar, usa `loadOnEnter(useXListStore)` en lugar de `load()`.
//
// El botón de actualizar, los filtros y las páginas siguen usando `load()`: siempre piden.

/** Tiempo en el que un listado se considera al día. */
const FRESH_MS = 60_000

/** Lo que tienen en común todos los stores de listado. */
export type ListState = {
  hasLoaded: boolean
  isFetching: boolean
  isError: boolean
  /** Paginación. Solo cambia al cargar la lista (no al cargar un registro suelto). */
  meta: unknown
  filters: object
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  load: (params?: any) => Promise<unknown>
}

type LoadInfo = {
  startedAt: number
  /** Cuántos cambios de datos había al empezar la carga. */
  changes: number
}

/** Última carga correcta de cada listado. */
const lastLoads = new WeakMap<object, LoadInfo>()

/** Anota cuándo se cargó bien el listado. Se llama una vez, debajo de cada store. */
export function trackListLoads<T extends ListState>(store: StoreApi<T>): void {
  let current: LoadInfo | null = null

  store.subscribe((now, before) => {
    if (now.isFetching && !before.isFetching) {
      current = { startedAt: Date.now(), changes: getDataChanges() }
    }
    if (now.meta === before.meta) return

    if (!now.meta)
      lastLoads.delete(store) // se vació el store
    else if (current) lastLoads.set(store, current)
  })
}

/** Espera a que termine la carga en curso, si hay una. */
export function waitUntilIdle<T extends ListState>(store: StoreApi<T>): Promise<void> {
  return new Promise((resolve) => {
    if (!store.getState().isFetching) return resolve()
    const unsubscribe = store.subscribe((state) => {
      if (state.isFetching) return
      unsubscribe()
      resolve()
    })
  })
}

/** ¿Los datos sirven tal como están? */
function isFresh<T extends ListState>(store: StoreApi<T>, params: object): boolean {
  const { hasLoaded, isError, filters } = store.getState()
  const lastLoad = lastLoads.get(store)
  if (!lastLoad || !hasLoaded || isError) return false

  const isRecent = Date.now() - lastLoad.startedAt < FRESH_MS
  const nothingChanged = lastLoad.changes === getDataChanges()
  // Ej.: los botones de la sección 3 no sirven si ahora se entra a la sección 5.
  const currentFilters = new Map<string, unknown>(Object.entries(filters))
  const sameFilters = Object.entries(params).every(
    ([key, value]) => currentFilters.get(key) === value
  )
  return isRecent && nothingChanged && sameFilters
}

/**
 * Carga de una tabla al entrar a la pantalla. No pide nada si el listado se cargó hace menos de un
 * minuto, con los mismos filtros, y desde entonces no se guardó ningún cambio.
 */
export async function loadOnEnter<T extends ListState>(
  store: StoreApi<T>,
  params: NonNullable<Parameters<T['load']>[0]> | object = {}
): Promise<void> {
  if (store.getState().isFetching) await waitUntilIdle(store)
  if (isFresh(store, params)) return
  await store.getState().load(params)
}
