import type { CompanyBranchApiItem } from './companybranchget.dto'

export type CompanyBranchPutRequestDto = {
  name: string
  address: string
  sunat_code?: string
  schedule?: string
  latitude?: number
  longitude?: number
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  companybranch_updated_at?: string
}

export type CompanyBranchPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanyBranchApiItem
  errors?: Record<string, string[]>
}
