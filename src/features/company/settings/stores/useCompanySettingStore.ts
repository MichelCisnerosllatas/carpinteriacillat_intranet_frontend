import { create } from 'zustand'
import { companySettingsService } from '../services/company-settings.service'
import type { CompanySettingApiItem } from '../model/companysettingget.dto'
import type { CompanySettingPatchRequestDto, CompanySettingPutRequestDto } from '../model/companysettingput.dto'
import { getStateOption } from '@/shared/config/entity-states'
import type { CompanySetting } from '../data/schema'
import { formatDatetime } from '@/shared/lib/utils'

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
    createdAt: item.companysetting_created_at ?? item.created_at,
    updatedAt: item.companysetting_updated_at ?? item.updated_at,
  }
}

type State = {
  data: CompanySetting | null
  hasLoaded: boolean
  isLoading: boolean
  isError: boolean
  message: string | null
}

type Action = {
  fetch: () => Promise<boolean>
  update: (payload: CompanySettingPatchRequestDto | CompanySettingPutRequestDto) => Promise<boolean>
  reset: () => void
}

export const useCompanySettingStore = create<State & Action>((set, get) => ({
  data: null,
  hasLoaded: false,
  isLoading: false,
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
        message: error?.response?.data?.message ?? error?.message ?? 'Error al actualizar la configuración.',
      })
      return false
    }
  },

  reset: () => set({ data: null, hasLoaded: false, isLoading: false, isError: false, message: null }),
}))
