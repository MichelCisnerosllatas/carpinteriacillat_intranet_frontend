import { create } from 'zustand'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import type {
  SaleDocumentSeriesDto,
  SaleDocumentSeriesPatchRequestDto,
  SaleDocumentSeriesPostRequestDto,
} from '../model/saledocumentseries.dto'
import { saleDocumentSeriesService } from '../services/sale-document-series.service'

type State = {
  /** false = nunca se cargó: la pantalla muestra el círculo de "cargando". */
  hasLoaded: boolean
  items: SaleDocumentSeriesDto[]
  isLoading: boolean
  /** No se pudo cargar la lista. */
  loadError: string | null
  isSaving: boolean
  /** No se pudo guardar una serie. */
  saveError: string | null
}

type Action = {
  load: () => Promise<void>
  create: (params: SaleDocumentSeriesPostRequestDto) => Promise<boolean>
  update: (id: number, params: SaleDocumentSeriesPatchRequestDto) => Promise<boolean>
  clearSaveError: () => void
}

export const useSaleDocumentSeriesStore = create<State & Action>((set, get) => {
  /** Guarda y vuelve a cargar la lista. Devuelve true si salió bien. */
  const save = async (request: () => Promise<void>): Promise<boolean> => {
    set({ isSaving: true, saveError: null })
    try {
      await request()
      set({ isSaving: false })
      void get().load()
      return true
    } catch (error: any) {
      set({ isSaving: false, saveError: getApiErrorMessage(error, 'No se pudo guardar la serie.') })
      return false
    }
  }

  return {
    hasLoaded: false,
    items: [],
    isLoading: false,
    loadError: null,
    isSaving: false,
    saveError: null,

    load: async () => {
      set({ isLoading: true })
      try {
        const res = await saleDocumentSeriesService.getList()
        set({ hasLoaded: true, items: res.data, isLoading: false, loadError: null })
      } catch (error: any) {
        set({
          hasLoaded: true,
          isLoading: false,
          loadError: getApiErrorMessage(error, 'No se pudieron cargar las series.'),
        })
      }
    },

    create: (params) => save(() => saleDocumentSeriesService.post(params)),
    update: (id, params) => save(() => saleDocumentSeriesService.patch(id, params)),
    clearSaveError: () => set({ saveError: null }),
  }
})
