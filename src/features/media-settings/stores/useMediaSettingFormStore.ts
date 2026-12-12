import { create } from 'zustand'
import { mediaSettingsService } from '../services/media-settings.service'
import type { MediaSettingPutRequestDto } from '../model/mediasettingput.dto'
import { mapMediaSettingFromApi, useMediaSettingStore } from './useMediaSettingStore'

type State = {
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]> | null
}

type Action = {
  update: (data: MediaSettingPutRequestDto) => Promise<boolean>
  reset: () => void
}

export const useMediaSettingFormStore = create<State & Action>((set) => ({
  isSubmitting: false, error: null, fieldErrors: null,

  update: async (data) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await mediaSettingsService.put(data)
      if (!res.success) { set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null }); return false }
      if (res.data) useMediaSettingStore.getState().setData(mapMediaSettingFromApi(res.data))
      else useMediaSettingStore.getState().setForceReload(true)
      set({ isSubmitting: false })
      return true
    } catch (error: any) {
      set({
        isSubmitting: false,
        error: error?.response?.data?.message ?? error?.message ?? 'No se pudo guardar la configuración.',
        fieldErrors: error?.response?.data?.errors ?? null,
      })
      return false
    }
  },

  reset: () => set({ isSubmitting: false, error: null, fieldErrors: null }),
}))
