import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

export type CompanyBankAccountApiItem = {
  id: number
  bank: string
  account_number: string
  account_type: string | null
  currency: string
  logo: string | null
  order: number
  status: number
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  companybankaccount_created_at: string | null
  companybankaccount_created_at_formatted: string | null
  companybankaccount_updated_at: string | null
  companybankaccount_updated_at_formatted: string | null
}

export type CompanyBankAccountListRequestDto = {
  search?: string
  status?: number
  currency?: string
  per_page?: number
  page?: number
}

export type CompanyBankAccountListResponseDto = {
  success: boolean
  status: number
  message: string
  data: CompanyBankAccountApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}
