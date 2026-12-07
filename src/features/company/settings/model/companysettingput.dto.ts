import type { CompanySettingApiItem } from './companysettingget.dto'

export type CompanySettingPutRequestDto = {
  business_name: string
  trade_name?: string
  tax_id?: string
  tax_address?: string
  logo?: string
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  companysetting_updated_at?: string
}

export type CompanySettingPatchRequestDto = Partial<CompanySettingPutRequestDto>

export type CompanySettingPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanySettingApiItem
  errors?: Record<string, string[]>
}
