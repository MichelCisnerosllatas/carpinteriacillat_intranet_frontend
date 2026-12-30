import type { CompanyBranchApiItem } from './companybranchget.dto'

export type CompanyBranchPostRequestDto = {
  name: string
  address: string
  sunat_code?: string
  schedule?: string
  latitude?: number
  longitude?: number
  status?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  companybranch_created_at?: string
}

export type CompanyBranchPostResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanyBranchApiItem
  errors?: Record<string, string[]>
}
