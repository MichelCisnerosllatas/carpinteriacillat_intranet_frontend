import type { CompanySettingApiItem } from './companysettingget.dto'

export type CompanySettingPutRequestDto = {
  business_name: string
  // null = borrar el dato. Si no se envía, el backend deja el que estaba.
  trade_name?: string | null
  tax_id?: string | null
  tax_address?: string | null
  logo?: string | null
  status: number
  ubigeo?: string | null
  department?: string | null
  province?: string | null
  district?: string | null
  urbanization?: string | null
  billing_phone?: string | null
  billing_email?: string | null
  website?: string | null
  document_lookup_url?: string | null
  /** true = guardar también en fact_cillat. */
  sync_billing?: boolean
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
