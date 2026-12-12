import { create } from 'zustand'
import { videosService } from '../services/videos.service'
import { useVideoListStore } from './useVideoListStore'
import { useVideoSelectStore } from './useVideoSelectStore'

type State = {
  isLoading: boolean
  error: string | null
}

type Action = {
  toggleState: (id: number, newState: number) => Promise<boolean>
  deleteItem: (id: number) => Promise<boolean>
  bulkToggleState: (ids: number[], newState: number) => Promise<boolean>
  bulkDeleteItems: (ids: number[]) => Promise<boolean>
}

/** Mensaje del backend. El 409 («Este video se usa en N trabajo(s)...») se muestra tal cual. */
const errorMessage = (error: unknown, fallback: string): string => {
  const err = error as { response?: { status?: number; data?: { message?: string } }; message?: string }
  if (err.response?.status === 409) return err.response.data?.message ?? 'Este video se usa en uno o más trabajos. Quítalo de ellos antes de eliminarlo.'
  return err.response?.data?.message ?? err.message ?? fallback
}

const afterChange = async () => {
  useVideoSelectStore.getState().setForceReload(true)
  await useVideoListStore.getState().load()
}

export const useVideoDeleteStore = create<State & Action>((set) => ({
  isLoading: false,
  error: null,

  // PATCH solo con el estado
  toggleState: async (id, newState) => {
    set({ isLoading: true, error: null })
    try {
      await videosService.patch(id, { video_state: newState })
      await afterChange()
      return true
    } catch (error) {
      set({ error: errorMessage(error, 'No se pudo cambiar el estado.') })
      return false
    } finally {
      set({ isLoading: false })
    }
  },

  deleteItem: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await videosService.delete(id)
      await afterChange()
      return true
    } catch (error) {
      set({ error: errorMessage(error, 'No se pudo eliminar el video.') })
      return false
    } finally {
      set({ isLoading: false })
    }
  },

  bulkToggleState: async (ids, newState) => {
    set({ isLoading: true, error: null })
    try {
      const results = await Promise.allSettled(ids.map((id) => videosService.patch(id, { video_state: newState })))
      await afterChange()
      const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected')
      if (failed.length > 0) {
        set({ error: `${failed.length} de ${ids.length} video(s) no se pudieron actualizar: ${errorMessage(failed[0].reason, 'error desconocido')}` })
        return false
      }
      return true
    } finally {
      set({ isLoading: false })
    }
  },

  // Uno por uno (allSettled): los que están en uso responden 409 y no detienen a los demás.
  bulkDeleteItems: async (ids) => {
    set({ isLoading: true, error: null })
    try {
      const results = await Promise.allSettled(ids.map((id) => videosService.delete(id)))
      await afterChange()
      const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected')
      if (failed.length > 0) {
        const deleted = ids.length - failed.length
        const inUse = failed.filter((f) => (f.reason as { response?: { status?: number } })?.response?.status === 409).length
        const detail = inUse === failed.length
          ? `${inUse} se usan en trabajos: quítalos de ellos antes de eliminarlos.`
          : errorMessage(failed[0].reason, 'error desconocido')
        set({ error: `Se eliminaron ${deleted} de ${ids.length} video(s). ${failed.length} no se pudieron eliminar: ${detail}` })
        return false
      }
      return true
    } finally {
      set({ isLoading: false })
    }
  },
}))
