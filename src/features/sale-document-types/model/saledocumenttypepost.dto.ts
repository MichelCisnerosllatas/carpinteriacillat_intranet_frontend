import type { SaleDocumentTypeApiItem } from './saledocumenttypeget.dto'

export type SaleDocumentTypePostRequestDto = {
  name: string
  code?: string
  series: string
  description?: string | null
  status?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  saledocumenttype_created_at?: string
}

export type SaleDocumentTypePostResponseDto = {
  success: boolean
  status: number
  message: string
  data: SaleDocumentTypeApiItem
  errors?: Record<string, string[]>
}
