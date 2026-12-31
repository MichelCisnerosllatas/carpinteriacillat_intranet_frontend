import { create } from 'zustand'
import { trackListLoads } from '@/shared/lib/list-refresh/list-freshness'
import { buildImageUrl } from '@/shared/lib/images'
import { videosService } from '../services/videos.service'
import { getVideoStateOption } from '../data/data'
import type { VideoListRequestDto, VideoApiItem } from '../model/videoget.dto'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { Video } from '../data/schema'

type State = {
  hasLoaded: boolean
  isInitialLoading: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: Video[]
  links: LinksPaginationType | null
  meta: MetaPaginationType | null
  filters: VideoListRequestDto
  currentItem: Video | null
  /** false = load() reutiliza los datos ya cargados (hasLoaded) en vez de pedirlos de nuevo. Por defecto true. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: (params?: VideoListRequestDto) => Promise<boolean>
  setCurrentItem: (item: Video | null) => void
  reset: () => void
}

const defaultFilters: VideoListRequestDto = {
  page: 1, per_page: 12, search: '', source: undefined, state: undefined, date_from: '', date_to: '',
}

const toNumberOrNull = (v: number | string | null | undefined): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

/** API → UI. Exportada para el detalle/formulario (que piden el video por id). */
export const mapVideoFromApi = (item: VideoApiItem): Video => {
  const stateOpt = getVideoStateOption(item.video_state)
  return {
    id: item.id_video,
    name: item.video_name,
    title: item.video_title,
    description: item.video_description,
    source: item.video_source,
    externalId: item.video_external_id,
    url: item.video_url,
    patch: item.video_patch,
    type: item.video_type,
    size: toNumberOrNull(item.video_size),
    duration: toNumberOrNull(item.video_duration),
    posterId: item.id_image,
    posterUrl: buildImageUrl(item.poster?.url),
    posterName: item.poster?.name ?? null,
    stateValue: item.video_state,
    statusLabel: stateOpt.label,
    usageCount: item.usage_count ?? 0,
    // Valor crudo (columna propia, hora de Perú): la UI lo formatea con '@/shared/lib/date'.
    createdAt: item.video_created_at ?? item.created_at ?? '',
    updatedAt: item.video_updated_at ?? item.updated_at ?? '',
  }
}

export const useVideoListStore = create<State & Action>((set, get) => ({
  hasLoaded: false, isInitialLoading: false, isFetching: false,
  isError: false, message: null, items: [], links: null, meta: null,
  filters: defaultFilters, currentItem: null,
  forceReload: true,

  setForceReload: (value) => set({ forceReload: value }),
  setCurrentItem: (item) => set({ currentItem: item }),

  load: async (params = {}) => {
    if (get().isFetching) return false
    if (!get().forceReload && get().hasLoaded) return true
    const nextFilters = { ...get().filters, ...params }
    set({ filters: nextFilters, isFetching: true })
    try {
      const response = await videosService.getList(nextFilters)
      if (!response.success) throw new Error(response.message)
      set({
        hasLoaded: true, isInitialLoading: false, isFetching: false, isError: false,
        message: response.message,
        items: (response.data ?? []).map(mapVideoFromApi),
        links: response.links, meta: response.meta,
        filters: { ...nextFilters, page: response.meta?.current_page ?? nextFilters.page, per_page: response.meta?.per_page ?? nextFilters.per_page },
      })
      return true
    } catch (error: any) {
      set({ hasLoaded: true, isInitialLoading: false, isFetching: false, isError: true, message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar los videos.' })
      return false
    }
  },

  reset: () => set({ hasLoaded: false, isInitialLoading: false, isFetching: false, isError: false, message: null, items: [], links: null, meta: null, filters: defaultFilters }),
}))

// Para no pedir la lista dos veces seguidas (ver loadOnEnter).
trackListLoads(useVideoListStore)
