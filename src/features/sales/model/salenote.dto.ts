import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { NoteCode, NoteReason } from '../data/note'
import type { SaleBillingApiBlock, SaleJoinApiItem } from './sale-api-item.dto'

export type SaleNoteApiItem = {
  id: number
  document_code: NoteCode
  code: string
  issue_date: string
  reason_code: string
  reason_description: string
  subtotal: string
  tax: string
  total: string
  user_name: string | null
  billing: SaleBillingApiBlock
  sale: {
    id: number
    code: string
    currency: string
    client_name: string | null
    client_document: string | null
    branch_name: string | null
  }
  details: {
    id: number
    sale_detail_id: number | null
    description: string
    quantity: string
    unit_price: string
    subtotal: string
    tax: string
    total: string
  }[]
}

export type SaleNoteListRequestDto = {
  document_code?: NoteCode
  sale_id?: number
  search?: string
  branch_ids?: number[]
  date_from?: string
  date_to?: string
  per_page?: number
  page?: number
}

export type SaleNoteListResponseDto = {
  success: boolean
  message: string
  data: SaleNoteApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType
}

export type SaleNoteResponseDto = {
  success: boolean
  message: string
  data: SaleNoteApiItem
}

/** Lo que necesita el formulario: la venta, los motivos de SUNAT y el máximo para crédito. */
export type SaleNoteFormDataResponseDto = {
  success: boolean
  message: string
  data: {
    sale: SaleJoinApiItem
    reasons: Record<NoteCode, NoteReason[]>
    credit_available: number
  }
}

/** Corregir una nota (PUT): no cambian la venta ni el tipo de nota. */
export type SaleNotePutRequestDto = {
  reason_code: string
  reason_description?: string
  details: {
    sale_detail_id: number | null
    description: string
    quantity: number
    /** Sin IGV. */
    unit_price: number
  }[]
}

export type SaleNotePostRequestDto = SaleNotePutRequestDto & {
  sale_id: number
  document_code: NoteCode
}
