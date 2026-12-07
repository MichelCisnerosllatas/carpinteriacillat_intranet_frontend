import { create } from 'zustand'
import { saleDocumentTypesService } from '../services/sale-document-types.service'
import type { SaleDocumentTypePostRequestDto } from '../model/saledocumenttypepost.dto'
import type { SaleDocumentTypePutRequestDto } from '../model/saledocumenttypeput.dto'
import { useSaleDocumentTypeListStore } from '@/features/sale-document-types/stores/useSaleDocumentTypeListStore'
import { formatDatetime } from '@/shared/lib/utils'

type State = {
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]> | null
}

type Action = {
  create: (params: SaleDocumentTypePostRequestDto) => Promise<boolean>
  update: (id: number, data: Partial<SaleDocumentTypePutRequestDto>) => Promise<boolean>
  reset: () => void
}

export const useSaleDocumentTypeFormStore = create<State & Action>((set) => ({
  isSubmitting: false, error: null, fieldErrors: null,

  create: async (params) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await saleDocumentTypesService.post({ ...params, saledocumenttype_created_at: formatDatetime() })
      if (!res.success) { set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null }); return false }
      await useSaleDocumentTypeListStore.getState().load()
      set({ isSubmitting: false })
      return true
    } catch (error: any) {
      set({ isSubmitting: false, error: error?.response?.data?.message ?? error?.message ?? 'Error al crear.', fieldErrors: error?.response?.data?.errors ?? null })
      return false
    }
  },

  update: async (id, data) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await saleDocumentTypesService.patch(id, { ...data, saledocumenttype_updated_at: formatDatetime() })
      if (!res.success) { set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null }); return false }
      await useSaleDocumentTypeListStore.getState().load()
      set({ isSubmitting: false })
      return true
    } catch (error: any) {
      set({ isSubmitting: false, error: error?.response?.data?.message ?? error?.message ?? 'Error al actualizar.', fieldErrors: error?.response?.data?.errors ?? null })
      return false
    }
  },

  reset: () => set({ isSubmitting: false, error: null, fieldErrors: null }),
}))
