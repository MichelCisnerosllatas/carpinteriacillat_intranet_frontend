import { create } from 'zustand'
import type { StorageFolder } from '../data/schema'
import { serverFoldersService } from '../services/storage-folders.service'
import type { StorageFolderPostRequestDto } from '../model/storagefolder.post.dto'
import type { StorageFolderPatchRequestDto, StorageFolderMoveRequestDto, StorageFolderDeleteRequestDto } from '../model/storagefolder.patch.dto'

type State = {
  isSubmitting: boolean
  error:        string | null
}

type Action = {
  create:       (payload: StorageFolderPostRequestDto) => Promise<boolean>
  /** Devuelve la carpeta con su ruta nueva, o null si falló (ver error). */
  rename:       (payload: StorageFolderPatchRequestDto) => Promise<StorageFolder | null>
  moveFolder:   (payload: StorageFolderMoveRequestDto) => Promise<StorageFolder | null>
  moveFoldersBulk: (items: StorageFolderMoveRequestDto[]) => Promise<{ done: number; errors: number; lastError?: string | null }>
  deleteFolder: (payload: StorageFolderDeleteRequestDto) => Promise<boolean>
  clearError:   () => void
}

export const useStorageFolderActionStore = create<State & Action>((set) => ({
  isSubmitting: false,
  error:        null,

  create: async (payload) => {
    set({ isSubmitting: true, error: null })
    try {
      const res = await serverFoldersService.create(payload)
      set({ isSubmitting: false })
      return res.success
    } catch (error: any) {
      const msg = error?.response?.data?.message ?? error?.message ?? 'Error al crear la carpeta.'
      set({ isSubmitting: false, error: msg })
      return false
    }
  },

  rename: async (payload) => {
    set({ isSubmitting: true, error: null })
    try {
      const res = await serverFoldersService.rename(payload)
      set({ isSubmitting: false })
      return res.data
    } catch (error: any) {
      const msg = error?.response?.data?.message ?? error?.message ?? 'Error al renombrar la carpeta.'
      set({ isSubmitting: false, error: msg })
      return null
    }
  },

  moveFolder: async (payload) => {
    set({ isSubmitting: true, error: null })
    try {
      const res = await serverFoldersService.move(payload)
      set({ isSubmitting: false })
      return res.data
    } catch (error: any) {
      const msg = error?.response?.data?.message ?? error?.message ?? 'Error al mover la carpeta.'
      set({ isSubmitting: false, error: msg })
      return null
    }
  },

  moveFoldersBulk: async (items) => {
    set({ isSubmitting: true, error: null })
    let done = 0, errors = 0
    let lastError: string | null = null
    for (const item of items) {
      try {
        const res = await serverFoldersService.move(item)
        if (res.success) done++
        else { errors++; lastError = res.message ?? 'Error desconocido' }
      } catch (error: any) {
        errors++
        lastError = error?.response?.data?.message ?? error?.message ?? 'Error al mover la carpeta.'
      }
    }
    set({ isSubmitting: false, error: lastError })
    return { done, errors, lastError }
  },

  deleteFolder: async (payload) => {
    set({ isSubmitting: true, error: null })
    try {
      const res = await serverFoldersService.delete(payload)
      set({ isSubmitting: false })
      return res.success
    } catch (error: any) {
      const msg = error?.response?.data?.message ?? error?.message ?? 'Error al eliminar la carpeta.'
      set({ isSubmitting: false, error: msg })
      return false
    }
  },

  clearError: () => set({ error: null }),
}))
