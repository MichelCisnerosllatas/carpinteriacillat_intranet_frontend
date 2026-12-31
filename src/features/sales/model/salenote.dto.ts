import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { NoteCode, NoteReason, ReasonKind } from '../data/note'
import type { InstallmentDto } from '../lib/installments'
import type { SaleBillingApiBlock, SaleJoinApiItem } from './sale-api-item.dto'

export type SaleNoteApiItem = {
  id: number
  document_code: NoteCode
  code: string
  issue_date: string
  reason_code: string
  reason_description: string
  reason_kind: ReasonKind
  with_igv: boolean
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
    original_description: string | null
    original_quantity: string | null
    original_unit_price: string | null
    original_total: string | null
    quantity: string
    unit_price: string
    subtotal: string
    tax: string
    total: string
  }[]
  installments: InstallmentDto[]
}

export type SaleNoteListRequestDto = {
  document_code?: NoteCode
  /** Estado en SUNAT, uno o varios (ver data/billing.ts). */
  billing_status?: string[]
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

/** Motivos de SUNAT de cada tipo de nota. */
export type SaleNoteReasonsResponseDto = {
  success: boolean
  message: string
  data: Record<NoteCode, NoteReason[]>
}

export type NoteNumbers = Record<NoteCode, { series: string; next_correlative: number } | null>

/** La venta elegida en el formulario y el máximo para notas de crédito. */
export type SaleNoteFormDataResponseDto = {
  success: boolean
  message: string
  data: {
    sale: SaleJoinApiItem
    credit_available: number
    /** true = SUNAT la recibió al crédito: admite el motivo 13. */
    is_credit_sale: boolean
    /** Serie y próximo número de cada tipo de nota. null = falta crear ese comprobante. */
    next_numbers?: NoteNumbers
  }
}

/** Corregir una nota (PUT): no cambian la venta ni el tipo de nota. */
export type SaleNotePutRequestDto = {
  reason_code: string
  reason_description?: string
  /** Solo en débito por interés o penalidad: false = sin IGV. */
  with_igv?: boolean
  /** Solo con el motivo 13, que no lleva productos. */
  installments?: InstallmentDto[]
  details?: {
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
