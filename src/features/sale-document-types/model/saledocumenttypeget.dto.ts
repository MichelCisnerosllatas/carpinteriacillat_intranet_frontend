import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

export type SaleDocumentTypeApiItem = {
  id: number
  name: string
  code: string | null
  series: string
  /** Nota interna: para qué sirve este tipo. */
  description: string | null
  status: number
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  saledocumenttype_created_at: string | null
  saledocumenttype_created_at_formatted: string | null
  saledocumenttype_updated_at: string | null
  saledocumenttype_updated_at_formatted: string | null
}

export type SaleDocumentTypeListRequestDto = {
  search?: string
  status?: number
  per_page?: number
  page?: number
}

export type SaleDocumentTypeListResponseDto = {
  success: boolean
  status: number
  message: string
  data: SaleDocumentTypeApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}

export type SaleDocumentTypeGetByIdResponseDto = {
  success: boolean
  status: number
  message: string
  data: SaleDocumentTypeApiItem
}
