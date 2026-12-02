import { create } from 'zustand'
import type { DashboardGroupKey } from '@/shared/config/dashboard-views'
import type { DashboardApiResponse } from '../model/dashboard-common.dto'
import type { DashboardPageBaseDto, DashboardPageRequestDto } from '../model/dashboard-page.dto'
import { readApiError } from '../lib/read-api-error'
import { dashboardService } from '../services/dashboard.service'
import { registerDashboardReset } from './dashboard-reset-registry'

// Store de UNA página del dashboard (uno por pantalla, creado con esta fábrica).
//
// Tiene dos formas de cargar (contrato V4 §3, "estrategia de carga"):
//   - loadPage(params)          → página completa. Se usa al entrar, al cambiar año, moneda,
//                                 vendedor o sucursales, y con el botón "Actualizar".
//   - loadBlocks(params, keys)  → SOLO algunos bloques (blocks[]) y se MEZCLAN con lo que ya hay.
//                                 Se usa al elegir mes o día (los bloques que dependen del periodo):
//                                 el gráfico anual no se vuelve a pedir.
//
// Respuestas viejas: cada petición lleva un número; solo se guarda la respuesta de la ÚLTIMA.
// reset() también sube el número, así una respuesta tardía de otra sesión nunca llena el store.
export type DashboardPageState<T extends DashboardPageBaseDto> = {
  hasLoaded: boolean
  /** Carga completa en curso. */
  isFetching: boolean
  /** La carga completa falló. */
  isError: boolean
  /** 403: el rol ya no tiene el grupo o la página. */
  isForbidden: boolean
  message: string | null
  data: T | null
  lastParams: DashboardPageRequestDto | null
  /** Bloques que se están recargando (selección de mes/día, categoría, series...). */
  refreshingBlocks: string[]
  /** Bloques cuya recarga parcial falló (el widget muestra error + reintentar). */
  failedBlocks: string[]
  loadPage: (params: DashboardPageRequestDto) => Promise<void>
  loadBlocks: (params: DashboardPageRequestDto, blocks: string[]) => Promise<void>
  reload: () => Promise<void>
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
  refreshingBlocks: [],
  failedBlocks: [],
}

// Compara filtros con JSON: son objetos pequeños de primitivos y arreglos.
function sameParams(a: DashboardPageRequestDto | null, b: DashboardPageRequestDto): boolean {
  return a !== null && JSON.stringify(a) === JSON.stringify(b)
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}

export function createDashboardPageStore<T extends DashboardPageBaseDto>(
  fetcher: (params: DashboardPageRequestDto) => Promise<DashboardApiResponse<T>>
) {
  let lastRequestId = 0
  // Bloques pedidos por una carga parcial que todavía no terminó: si llega otra carga parcial,
  // se piden juntos (si no, la primera se descartaría y sus bloques quedarían desactualizados).
  let pendingBlocks: string[] = []

  const store = create<DashboardPageState<T>>((set, get) => ({
    ...INITIAL_STATE,

    loadPage: async (params) => {
      const requestId = ++lastRequestId
      pendingBlocks = []
      // Con los MISMOS filtros (botón Actualizar) se mantiene lo que hay en pantalla; si cambió
      // algún filtro se borra, así nunca se ven cifras de otro periodo con las etiquetas nuevas.
      const keepData = sameParams(get().lastParams, params)
      set({
        isFetching: true,
        isError: false,
        isForbidden: false,
        lastParams: params,
        refreshingBlocks: [],
        failedBlocks: [],
        ...(keepData ? {} : { data: null, hasLoaded: false }),
      })
      try {
        const response = await fetcher(params)
        if (requestId !== lastRequestId) return
        if (!response.success) throw new Error(response.message)
        set({ hasLoaded: true, isFetching: false, message: response.message, data: response.data })
      } catch (error: unknown) {
        if (requestId !== lastRequestId) return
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
      }
    },

    loadBlocks: async (params, blocks) => {
      const current = get().data
      // Sin página cargada no hay con qué mezclar: se pide la página completa.
      if (!current) return get().loadPage(params)

      // Solo se piden bloques autorizados (los demás no vendrían igual).
      const authorized = current.page.authorized_blocks
      const requested = unique([...pendingBlocks, ...blocks]).filter((key) => authorized.includes(key))
      if (requested.length === 0) {
        set({ lastParams: params })
        return
      }

      const requestId = ++lastRequestId
      pendingBlocks = requested
      set({
        lastParams: params,
        refreshingBlocks: requested,
        failedBlocks: get().failedBlocks.filter((key) => !requested.includes(key)),
      })
      try {
        const response = await fetcher({ ...params, blocks: requested })
        if (requestId !== lastRequestId) return
        if (!response.success) throw new Error(response.message)
        pendingBlocks = []
        const merged = { ...get().data, ...response.data } as T
        // Un bloque pedido que no volvió = el rol lo perdió mientras tanto: se quita de pantalla.
        const record = merged as unknown as Record<string, unknown>
        for (const key of requested) {
          if (!(key in (response.data as object))) delete record[key]
        }
        set({ data: merged, refreshingBlocks: [], isError: false })
      } catch (error: unknown) {
        if (requestId !== lastRequestId) return
        pendingBlocks = []
        const apiError = readApiError(error)
        if (apiError.status === 403) {
          set({ ...INITIAL_STATE, hasLoaded: true, isError: true, isForbidden: true, message: apiError.message })
          return
        }
        set({ refreshingBlocks: [], failedBlocks: requested, message: apiError.message })
      }
    },

    reload: async () => {
      const params = get().lastParams
      if (params) await get().loadPage(params)
    },

    reset: () => {
      lastRequestId++
      pendingBlocks = []
      set({ ...INITIAL_STATE })
    },
  }))

  // Se anota para que resetDashboardState() también limpie esta página.
  registerDashboardReset(() => store.getState().reset())
  return store
}

/**
 * Atajo para crear el store de una página: `createPageStore<SalesPageDto>('commercial', 'sales')`.
 * Cada página guarda su store en su carpeta (ej. commercial/sales/lib/sales-page-store.ts).
 */
export function createPageStore<T extends DashboardPageBaseDto>(group: DashboardGroupKey, slug: string) {
  return createDashboardPageStore<T>((params) => dashboardService.getPage<T>(group, slug, params))
}
