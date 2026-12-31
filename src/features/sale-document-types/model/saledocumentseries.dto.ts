// Series: la general de cada comprobante y las propias de cada sucursal.
export type SaleDocumentSeriesDto = {
  id: number
  sale_document_type_id: number
  sale_document_type_name: string | null
  /** 1 = el tipo de comprobante está activo. */
  sale_document_type_status: number | null
  /** Código SUNAT: 01 factura, 03 boleta, 07 nota de crédito, 08 nota de débito. */
  document_code: string | null
  /** null = serie general de la empresa. */
  company_branch_id: number | null
  branch_name: string | null
  /** true = es la serie que figura en el tipo de comprobante. */
  is_general: boolean
  series: string
  /** Último número usado ANTES de este sistema. */
  last_correlative: number
  /** Último número emitido en este sistema. Mayor que 0 = la serie ya no se puede cambiar. */
  last_issued: number
  /** Número que tendrá el próximo comprobante. */
  next_correlative: number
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

/** Solo se envía lo que cambió. */
export type SaleDocumentSeriesPatchRequestDto = {
  series?: string
  last_correlative?: number
  status?: number
}
