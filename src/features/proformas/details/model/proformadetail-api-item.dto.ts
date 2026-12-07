// src/features/proformas/details/model/proformadetail-api-item.dto.ts
export type ProformaDetailApiItem = {
  id: number
  proforma_id: number
  product_service_id: number | null
  description: string
  unit: string | null
  quantity: number
  unit_price: number
  subtotal: number
  tax: number | null
  total: number
  order: number | null
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  proformadetail_created_at: string | null
  proformadetail_created_at_formatted: string | null
  proformadetail_updated_at: string | null
  proformadetail_updated_at_formatted: string | null
}
