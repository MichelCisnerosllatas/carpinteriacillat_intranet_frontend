import { create } from 'zustand'
import { salePaymentsService } from '../services/sale-payments.service'
import { useSaleListStore } from '@/features/sales'
import type { SalePaymentPostRequestDto } from '../model/salepaymentpost.dto'
import type { SalePaymentPutRequestDto } from '../model/salepaymentput.dto'
import { formatDatetime } from '@/shared/lib/utils'

type State = {
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]> | null
}

type Action = {
  create: (params: SalePaymentPostRequestDto) => Promise<boolean>
  update: (id: number, saleId: number, data: SalePaymentPutRequestDto) => Promise<boolean>
  reset: () => void
}

/**
 * Registrar y editar pagos. El backend recalcula lo pagado y el saldo; después se recarga la venta,
 * que ya trae sus pagos y sus montos nuevos.
 */
export const useSalePaymentFormStore = create<State & Action>((set) => ({
  isSubmitting: false, error: null, fieldErrors: null,

  create: async (params) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await salePaymentsService.post({ ...params, salepayment_created_at: formatDatetime() })
      if (!res.success) { set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null }); return false }
      await useSaleListStore.getState().loadOne(params.sale_id)
      set({ isSubmitting: false })
      return true
    } catch (error: any) {
      set({ isSubmitting: false, error: error?.response?.data?.message ?? error?.message ?? 'Error al crear.', fieldErrors: error?.response?.data?.errors ?? null })
      return false
    }
  },

  update: async (id, saleId, data) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await salePaymentsService.patch(id, { ...data, salepayment_updated_at: formatDatetime() })
      if (!res.success) { set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null }); return false }
      await useSaleListStore.getState().loadOne(saleId)
      set({ isSubmitting: false })
      return true
    } catch (error: any) {
      set({ isSubmitting: false, error: error?.response?.data?.message ?? error?.message ?? 'Error al actualizar.', fieldErrors: error?.response?.data?.errors ?? null })
      return false
    }
  },

  reset: () => set({ isSubmitting: false, error: null, fieldErrors: null }),
}))
