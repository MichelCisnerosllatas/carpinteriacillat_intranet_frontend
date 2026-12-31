import { create, type StoreApi, type UseBoundStore } from 'zustand'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { trackListLoads } from '@/shared/lib/list-refresh/list-freshness'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { NoteCode } from '../data/note'
import type { SalePaymentStatus } from '../data/schema'

export type PagedFilters = {
  search?: string
  branch_ids?: number[]
  date_from?: string
  date_to?: string
  /** Cuánto se cobró (solo en "Ventas facturadas"). */
  payment_status?: SalePaymentStatus
  /** Estado en SUNAT (solo en el listado de notas). */
  billing_status?: string[]
  /** Crédito o débito (solo en el listado de notas). */
  document_code?: NoteCode
  page?: number
  per_page?: number
}

export type PagedList<T> = {
  /** false = nunca se cargó: la pantalla muestra el círculo de "cargando". */
  hasLoaded: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: T[]
  meta: MetaPaginationType | null
  filters: PagedFilters
  /** Pide la lista. Lo que se pase se suma a los filtros que ya estaban puestos. */
  load: (changes?: PagedFilters) => Promise<void>
  clearFilters: () => Promise<void>
  /** Deja la lista como si nunca se hubiera cargado. */
  reset: () => void
}

export type PagedListStore<T> = UseBoundStore<StoreApi<PagedList<T>>>

type LoadPage<T> = (filters: PagedFilters) => Promise<{ items: T[]; meta: MetaPaginationType }>

const DEFAULT_FILTERS: PagedFilters = { page: 1, per_page: 10 }

/**
 * Crea el store de un listado de "Facturación". Todos funcionan igual (cargar, filtrar, paginar) y
 * solo cambia `loadPage`: de dónde salen los datos.
 *
 * El store sigue vivo al cambiar de pantalla: al volver se ven los datos anteriores mientras se
 * piden los nuevos por detrás.
 */
export const createPagedListStore = <T>(loadPage: LoadPage<T>) => {
  const useStore = create<PagedList<T>>((set, get) => {
    // Número de la última petición. Si llega la respuesta de una anterior, se ignora.
    let lastRequest = 0

    const request = async (filters: PagedFilters) => {
      const current = ++lastRequest
      set({ filters, isFetching: true })
      try {
        const { items, meta } = await loadPage(filters)
        if (current !== lastRequest) return
        set({ hasLoaded: true, isFetching: false, isError: false, message: null, items, meta })
      } catch (error: any) {
        if (current !== lastRequest) return
        set({
          hasLoaded: true,
          isFetching: false,
          isError: true,
          message: getApiErrorMessage(error, 'No se pudo cargar la lista.'),
        })
      }
    }

    return {
      hasLoaded: false,
      isFetching: false,
      isError: false,
      message: null,
      items: [],
      meta: null,
      filters: DEFAULT_FILTERS,

      load: (changes = {}) => request({ ...get().filters, ...changes }),

      clearFilters: () => request({ ...DEFAULT_FILTERS, per_page: get().filters.per_page }),

      reset: () => {
        lastRequest++
        set({
          hasLoaded: false,
          isFetching: false,
          isError: false,
          message: null,
          items: [],
          meta: null,
          filters: DEFAULT_FILTERS,
        })
      },
    }
  })

  // Para no pedir la lista dos veces seguidas (ver loadOnEnter).
  trackListLoads(useStore)
  return useStore
}
