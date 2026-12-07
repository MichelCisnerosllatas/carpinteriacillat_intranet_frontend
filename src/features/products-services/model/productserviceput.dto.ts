import type { ProductServiceApiItem, ProductServiceType } from './product-service-api-item.dto'

export type ProductServicePutRequestDto = {
  furniture_id?: number | null
  name: string
  description?: string
  unit?: string
  default_price: number
  type: ProductServiceType
  status: number
  /** Hora local del navegador ("Y-m-d H:i:s") — columna propia, ver FECHAS.md. */
  productservice_updated_at?: string
}

export type ProductServicePutResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProductServiceApiItem
  errors?: Record<string, string[]>
}
