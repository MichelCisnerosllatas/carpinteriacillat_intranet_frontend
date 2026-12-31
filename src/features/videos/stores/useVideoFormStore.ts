import { create } from 'zustand'
import { refreshList } from '@/shared/lib/list-refresh/refresh-list'
import { isCancel } from 'axios'
import { videosService } from '../services/videos.service'
import type { VideoApiItem } from '../model/videoget.dto'
import type { VideoPostRequestDto } from '../model/videopost.dto'
import type { VideoPutRequestDto } from '../model/videoput.dto'
import { useVideoListStore } from './useVideoListStore'
import { useVideoSelectStore } from './useVideoSelectStore'

type State = {
  isSubmitting: boolean
  /** 0..100 mientras se sube un archivo; null si no hay subida en curso. */
  uploadProgress: number | null
  error: string | null
  fieldErrors: Record<string, string[]> | null
}

type Action = {
  /**
   * Crea el video (link o archivo). Devuelve el registro creado (para agregarlo de inmediato a un
   * trabajo) o null si falló — en ese caso `error`/`fieldErrors` traen el detalle.
   */
  create: (params: VideoPostRequestDto) => Promise<VideoApiItem | null>
  /** Cancela la subida en curso (si la hay). */
  cancelUpload: () => void
  update: (id: number, data: VideoPutRequestDto) => Promise<VideoApiItem | null>
  reset: () => void
}

let uploadController: AbortController | null = null

/** La galería se actualiza de una vez; el selector de videos, la próxima vez que se abra. */
const refreshVideoLists = async () => {
  useVideoSelectStore.getState().setForceReload(true)
  await refreshList(useVideoListStore, 'videos.view')
}

export const useVideoFormStore = create<State & Action>((set) => ({
  isSubmitting: false, uploadProgress: null, error: null, fieldErrors: null,

  create: async (params) => {
    const isFile = Boolean(params.video_file)
    uploadController = isFile ? new AbortController() : null
    set({ isSubmitting: true, uploadProgress: isFile ? 0 : null, error: null, fieldErrors: null })
    try {
      const res = await videosService.post(params, {
        signal: uploadController?.signal,
        onProgress: (percent) => set({ uploadProgress: percent }),
      })
      if (!res.success || !res.data) {
        set({ isSubmitting: false, uploadProgress: null, error: res.message, fieldErrors: res.errors ?? null })
        return null
      }
      await refreshVideoLists()
      set({ isSubmitting: false, uploadProgress: null })
      return res.data
    } catch (error: any) {
      const status = error?.response?.status
      const message = isCancel(error)
        ? 'Subida cancelada.'
        : status === 413
          ? 'El archivo es demasiado grande para el servidor. Revisa «Configuración de archivos».'
          : error?.code === 'ECONNABORTED'
            ? 'La subida tardó demasiado y se cortó. Intenta con una conexión más estable o un archivo más liviano.'
            : error?.response?.data?.message ?? error?.message ?? 'No se pudo crear el video.'
      set({ isSubmitting: false, uploadProgress: null, error: message, fieldErrors: error?.response?.data?.errors ?? null })
      return null
    } finally {
      uploadController = null
    }
  },

  cancelUpload: () => { uploadController?.abort() },

  update: async (id, data) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await videosService.put(id, data)
      if (!res.success || !res.data) { set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null }); return null }
      await refreshVideoLists()
      set({ isSubmitting: false })
      return res.data
    } catch (error: any) {
      set({ isSubmitting: false, error: error?.response?.data?.message ?? error?.message ?? 'No se pudo actualizar el video.', fieldErrors: error?.response?.data?.errors ?? null })
      return null
    }
  },

  reset: () => set({ isSubmitting: false, uploadProgress: null, error: null, fieldErrors: null }),
}))
