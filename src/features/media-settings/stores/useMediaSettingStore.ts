import { create } from 'zustand'
import { mediaSettingsService } from '../services/media-settings.service'
import type { MediaSettingApiItem } from '../model/mediasettingget.dto'
import type { MediaSetting } from '../data/schema'

const toNumberOrNull = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

/** API → UI. */
export const mapMediaSettingFromApi = (item: MediaSettingApiItem): MediaSetting => ({
  videoMaxMb: Number(item.video_max_mb),
  videoAllowedTypes: Array.isArray(item.video_allowed_types) ? item.video_allowed_types : [],
  imageMaxMb: Number(item.image_max_mb),
  serverUploadMaxMb: toNumberOrNull(item.server?.upload_max_mb),
  serverPostMaxMb: toNumberOrNull(item.server?.post_max_mb),
  serverEffectiveMaxMb: toNumberOrNull(item.server?.effective_max_mb),
  updatedAt: item.updated_at ?? null,
})

type State = {
  data: MediaSetting | null
  hasLoaded: boolean
  isLoading: boolean
  isError: boolean
  message: string | null
  /** true = load() vuelve a pedir aunque ya haya datos. Por defecto false: el formulario de video solo los pide una vez. */
  forceReload: boolean
}

type Action = {
  setForceReload: (value: boolean) => void
  load: () => Promise<boolean>
  /** Reemplaza los datos (tras guardar en la página de configuración). */
  setData: (data: MediaSetting) => void
  reset: () => void
}

/**
 * Límites de archivos (videos e imágenes) + límites del servidor. Lo usan la página
 * «Configuración de archivos» y el formulario de video (para validar antes de subir).
 */
export const useMediaSettingStore = create<State & Action>((set, get) => ({
  data: null,
  hasLoaded: false,
  isLoading: false,
  isError: false,
  message: null,
  forceReload: false,

  setForceReload: (value) => set({ forceReload: value }),
  setData: (data) => set({ data, hasLoaded: true, isError: false }),

  load: async () => {
    if (get().isLoading) return false
    if (!get().forceReload && get().hasLoaded && get().data) return true
    set({ isLoading: true, isError: false, message: null })
    try {
      const res = await mediaSettingsService.get()
      if (!res.success || !res.data) throw new Error(res.message)
      set({ data: mapMediaSettingFromApi(res.data), hasLoaded: true, isLoading: false, forceReload: false })
      return true
    } catch (error: any) {
      set({
        hasLoaded: true, isLoading: false, isError: true,
        message: error?.response?.data?.message ?? error?.message ?? 'No se pudo cargar la configuración de archivos.',
      })
      return false
    }
  },

  reset: () => set({ data: null, hasLoaded: false, isLoading: false, isError: false, message: null }),
}))
