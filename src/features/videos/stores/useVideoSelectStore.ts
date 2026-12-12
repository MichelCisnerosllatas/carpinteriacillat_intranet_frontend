import { create } from 'zustand'
import { videosService } from '../services/videos.service'
import type { VideoApiItem } from '../model/videoget.dto'

type State = {
  /** Página actual del selector «Elegir del banco» (solo videos activos). */
  options: VideoApiItem[]
  search: string
  page: number
  lastPage: number
  total: number
  isLoading: boolean
  isError: boolean
  hasLoaded: boolean
  /** true = load() vuelve a pedir aunque la búsqueda/página no cambie (tras crear/editar/eliminar). */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: (params?: { search?: string; page?: number }) => Promise<void>
}

export const useVideoSelectStore = create<State & Action>((set, get) => ({
  options: [],
  search: '',
  page: 1,
  lastPage: 1,
  total: 0,
  isLoading: false,
  isError: false,
  hasLoaded: false,
  forceReload: false,

  setForceReload: (value) => set({ forceReload: value }),

  load: async (params = {}) => {
    const search = params.search ?? get().search
    const page = params.page ?? (params.search !== undefined && params.search !== get().search ? 1 : get().page)
    const same = search === get().search && page === get().page
    if (get().hasLoaded && same && !get().forceReload) return
    set({ isLoading: true, isError: false, search, page })
    try {
      const res = await videosService.getForSelect({ search: search.trim() || undefined, page, state: 1 })
      if (!res.success) throw new Error(res.message)
      // Si mientras tanto cambió la búsqueda, se descarta esta respuesta
      if (get().search !== search || get().page !== page) return
      set({
        options: res.data ?? [],
        lastPage: res.meta?.last_page ?? 1,
        total: res.meta?.total ?? (res.data ?? []).length,
        isLoading: false, hasLoaded: true, forceReload: false,
      })
    } catch {
      set({ isError: true, isLoading: false, hasLoaded: true })
    }
  },
}))
