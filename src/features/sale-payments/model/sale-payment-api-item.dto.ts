// src/features/sale-payments/model/sale-payment-api-item.dto.ts

export type SalePaymentApiItem = {
  id: number
  sale_id: number
  amount: number
  payment_date: string
  payment_method: string | null
  observation: string | null
  created_at: string
  updated_at: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  salepayment_created_at: string | null
  salepayment_created_at_formatted: string | null
  salepayment_updated_at: string | null
  salepayment_updated_at_formatted: string | null
}
