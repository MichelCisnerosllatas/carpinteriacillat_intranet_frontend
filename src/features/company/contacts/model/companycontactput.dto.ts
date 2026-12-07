import type { CompanyContactApiItem, CompanyContactType } from './companycontactget.dto'

export type CompanyContactPutRequestDto = {
  name?: string
  phone: string
  type: CompanyContactType
  email?: string
  is_primary: 0 | 1
  show_on_website: 0 | 1
  order: number
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  companycontact_updated_at?: string
}

export type CompanyContactPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanyContactApiItem
  errors?: Record<string, string[]>
}
