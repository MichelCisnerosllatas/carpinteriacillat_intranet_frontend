import apiClient from '@/shared/api/apiClient'
import { COMPANY_SETTINGS_ENDPOINTS } from './company-settings.endpoint'
import type { CompanySettingGetResponseDto } from '../model/companysettingget.dto'
import type {
  CompanySettingPutRequestDto,
  CompanySettingPatchRequestDto,
  CompanySettingPutResponseDto,
} from '../model/companysettingput.dto'

/** Guardar también espera a fact_cillat (datos y logo): necesita más tiempo que lo normal. */
const SAVE_TIMEOUT_MS = 60_000

export const companySettingsService = {
  get: async (): Promise<CompanySettingGetResponseDto> => {
    const { data } = await apiClient.get<CompanySettingGetResponseDto>(COMPANY_SETTINGS_ENDPOINTS.v1.get)
    return data
  },

  put: async (param: CompanySettingPutRequestDto): Promise<CompanySettingPutResponseDto> => {
    const { data } = await apiClient.put<CompanySettingPutResponseDto>(COMPANY_SETTINGS_ENDPOINTS.v1.put, param)
    return data
  },

  patch: async (param: CompanySettingPatchRequestDto): Promise<CompanySettingPutResponseDto> => {
    const { data } = await apiClient.patch<CompanySettingPutResponseDto>(COMPANY_SETTINGS_ENDPOINTS.v1.patch, param, { timeout: SAVE_TIMEOUT_MS })
    return data
  },

  /** Envía a fact_cillat los datos ya guardados. El resultado viene en `data.billing_sync`. */
  syncBilling: async (): Promise<CompanySettingGetResponseDto> => {
    const { data } = await apiClient.post<CompanySettingGetResponseDto>(COMPANY_SETTINGS_ENDPOINTS.v1.billingSync, undefined, { timeout: SAVE_TIMEOUT_MS })
    return data
  },
}
