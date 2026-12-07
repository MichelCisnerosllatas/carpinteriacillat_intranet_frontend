import type { SaleDetailApiItem } from './sale-detail-api-item.dto'

// tax NUNCA se envía — mismo motivo que en saledetailpost.dto.ts.
export type SaleDetailPutRequestDto = {
  sale_id?: number
  product_service_id?: number
  description?: string
  unit?: string
  quantity?: number
  unit_price?: number
  order?: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  saledetail_updated_at?: string
}

export type SaleDetailPutResponseDto = {
  success: boolean
  status: number
  message: string
  data: SaleDetailApiItem
  errors?: Record<string, string[]>
}
