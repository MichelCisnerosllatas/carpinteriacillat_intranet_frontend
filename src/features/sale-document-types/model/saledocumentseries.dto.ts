// Series: la general de cada comprobante y las propias de cada sucursal.
export type SaleDocumentSeriesDto = {
  id: number
  sale_document_type_id: number
  sale_document_type_name: string | null
  /** null = serie general de la empresa. */
  company_branch_id: number | null
  branch_name: string | null
  /** true = es la serie que figura en el tipo de comprobante. */
  is_general: boolean
  series: string
  /** Último número usado ANTES de este sistema. */
  last_correlative: number
  status: number
}

export type SaleDocumentSeriesListResponseDto = {
  success: boolean
  message: string
  data: SaleDocumentSeriesDto[]
}

export type SaleDocumentSeriesPostRequestDto = {
  sale_document_type_id: number
  company_branch_id: number
  series: string
  last_correlative: number
}

export type SaleDocumentSeriesPatchRequestDto = {
  last_correlative: number
  status: number
}
