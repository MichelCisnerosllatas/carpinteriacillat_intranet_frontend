import type { SaleDocumentTypeApiItem } from './saledocumenttypeget.dto'

export type SaleDocumentTypePutRequestDto = {
  name: string
  code?: string
  series: string
  description?: string | null
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  saledocumenttype_updated_at?: string
}

export type SaleDocumentTypePutResponseDto = {
  success: boolean
  status: number
  message: string
  data: SaleDocumentTypeApiItem
  errors?: Record<string, string[]>
}
