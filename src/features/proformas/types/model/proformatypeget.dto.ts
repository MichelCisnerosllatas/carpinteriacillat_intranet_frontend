import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

export type ProformaTypeApiItem = {
  id: number
  name: string
  code: string | null
  /** Nota interna: para qué sirve este tipo. */
  description: string | null
  status: number
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  proformatype_created_at: string | null
  proformatype_created_at_formatted: string | null
  proformatype_updated_at: string | null
  proformatype_updated_at_formatted: string | null
}

export type ProformaTypeListRequestDto = {
  search?: string
  status?: number
  per_page?: number
  page?: number
}

export type ProformaTypeListResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTypeApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}

export type ProformaTypeGetByIdResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProformaTypeApiItem
}
