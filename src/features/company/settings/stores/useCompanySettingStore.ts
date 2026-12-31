import { create } from 'zustand'
import { companySettingsService } from '../services/company-settings.service'
import type { CompanySettingApiItem } from '../model/companysettingget.dto'
import type { CompanySettingPatchRequestDto, CompanySettingPutRequestDto } from '../model/companysettingput.dto'
import { getStateOption } from '@/shared/config/entity-states'
import type { CompanySetting } from '../data/schema'
import { formatDatetime } from '@/shared/lib/utils'
import { getApiErrorMessage } from '@/shared/lib/api-errors'

function mapCompanySettingFromApi(item: CompanySettingApiItem): CompanySetting {
  const state = getStateOption(item.status)
  return {
    id: item.id,
    businessName: item.business_name,
    tradeName: item.trade_name,
    taxId: item.tax_id,
    taxAddress: item.tax_address,
    logo: item.logo,
    status: item.status,
    statusLabel: state.label,
    statusValue: state.value,
    ubigeo: item.ubigeo,
    department: item.department,
    province: item.province,
    district: item.district,
    urbanization: item.urbanization,
    billingPhone: item.billing_phone,
    billingEmail: item.billing_email,
    website: item.website,
    documentLookupUrl: item.document_lookup_url,
    billingSync: {
      status: item.billing_sync.status,
      message: item.billing_sync.message,
      syncedAt: item.billing_sync.synced_at_formatted,
    },
    createdAt: item.companysetting_created_at ?? item.created_at,
    updatedAt: item.companysetting_updated_at ?? item.updated_at,
  }
}

type State = {
  data: CompanySetting | null
  hasLoaded: boolean
  isLoading: boolean
  /** Se están enviando a fact_cillat los datos ya guardados (botón "Reintentar"). */
  isSyncing: boolean
  isError: boolean
  message: string | null
}

type Action = {
  fetch: () => Promise<boolean>
  update: (payload: CompanySettingPatchRequestDto | CompanySettingPutRequestDto) => Promise<boolean>
  /** Envía a fact_cillat los datos ya guardados. Devuelve el error, o null si salió bien. */
  syncBilling: () => Promise<string | null>
  reset: () => void
}

export const useCompanySettingStore = create<State & Action>((set, get) => ({
  data: null,
  hasLoaded: false,
  isLoading: false,
  isSyncing: false,
  isError: false,
  message: null,

  fetch: async () => {
    if (get().isLoading) return false
    set({ isLoading: true, isError: false, message: null })
    try {
      const res = await companySettingsService.get()
      if (!res.success) {
        set({ isLoading: false, isError: true, message: res.message })
        return false
      }
      set({ isLoading: false, hasLoaded: true, data: mapCompanySettingFromApi(res.data) })
      return true
    } catch (error: any) {
      set({
        isLoading: false,
        isError: true,
        message: error?.response?.data?.message ?? error?.message ?? 'Error al obtener la configuración.',
      })
      return false
    }
  },

  update: async (payload) => {
    set({ isLoading: true, isError: false, message: null })
    try {
      const res = await companySettingsService.patch({ ...payload, companysetting_updated_at: formatDatetime() })
      if (!res.success) {
        set({ isLoading: false, isError: true, message: res.message })
        return false
      }
      set({ isLoading: false, data: mapCompanySettingFromApi(res.data) })
      return true
    } catch (error: any) {
      set({
        isLoading: false,
        isError: true,
        message: getApiErrorMessage(error, 'No se pudo guardar la configuración.'),
      })
      return false
    }
  },

  syncBilling: async () => {
    set({ isSyncing: true })
    try {
      const res = await companySettingsService.syncBilling()
      const data = mapCompanySettingFromApi(res.data)
      // Solo se actualiza el estado: así no se pierde lo que se esté escribiendo en el formulario.
      set((s) => ({ isSyncing: false, data: s.data && { ...s.data, billingSync: data.billingSync } }))
      return data.billingSync.status === 'error' ? data.billingSync.message : null
    } catch (error: any) {
      set({ isSyncing: false })
      return getApiErrorMessage(error, 'No se pudo conectar con el servidor.')
    }
  },

  reset: () => set({ data: null, hasLoaded: false, isLoading: false, isSyncing: false, isError: false, message: null }),
}))
