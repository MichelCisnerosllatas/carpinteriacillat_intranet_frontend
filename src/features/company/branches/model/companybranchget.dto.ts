import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

export type CompanyBranchApiItem = {
  id: number
  name: string
  address: string
  sunat_code?: string
  schedule: string | null
  latitude: number | null
  longitude: number | null
  status: number
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  companybranch_created_at: string | null
  companybranch_created_at_formatted: string | null
  companybranch_updated_at: string | null
  companybranch_updated_at_formatted: string | null
}

export type CompanyBranchListRequestDto = {
  search?: string
  status?: number
  per_page?: number
  page?: number
}

export type CompanyBranchListResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanyBranchApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}
