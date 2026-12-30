// src/features/sales/model/sale-api-item.dto.ts

export type SaleStatusApi = 'GUARDADA' | 'EMITIDA' | 'ANULADA'
export type SalePaymentStatusApi = 'PENDIENTE' | 'PARCIAL' | 'PAGADO'

// Línea de detalle tal como viene en el join — definición propia (duplicada a propósito, igual
// que ProformaDetailApiItem en proformas/model/proforma-api-item.dto.ts) para no acoplar esta
// feature al modelo interno de sale-details; ambas solo se relacionan por id.
export type SaleDetailApiItem = {
  id: number
  sale_id: number
  product_service_id: number | null
  description: string
  unit: string | null
  quantity: number
  unit_price: number
  // Descuento en MONTO por línea (contrato §1). subtotal = round(cant × precio, 2) − discount.
  // Opcional por compatibilidad con respuestas antiguas — el mapper lo trata como 0.
  discount?: number | string
  subtotal: number
  tax: number | null
  total: number
  order: number | null
  created_at: string
  updated_at: string | null
}

// Pago tal como viene en el join — de solo lectura por ahora (ver TODO(sale-payments) en
// sale-detail.tsx). El CRUD interactivo de pagos se agrega en un paso posterior.
export type SalePaymentApiItem = {
  id: number
  sale_id: number
  amount: number
  payment_date: string
  payment_method: string | null
  observation: string | null
  created_at: string
  updated_at: string | null
}

/** Archivos del comprobante electrónico: enlace para abrirlo, o null si todavía no se guardó. */
export type SaleBillingFilesApi = Partial<
  Record<'pdf_a4' | 'pdf_ticket_80' | 'xml' | 'cdr_xml' | 'cdr_zip' | 'zip' | 'qr', string | null>
>

// Bloque `billing`: estado de la venta en SUNAT (ver SaleBillingBlock.php en el backend).
export type SaleBillingApiBlock = {
  /** 'no_enviado', 'aceptado', 'rechazado'... (ver data/billing.ts). */
  status: string
  label: string
  tone: 'success' | 'danger' | 'warning' | 'neutral'
  /** Lo que respondió SUNAT, o por qué no se pudo enviar. */
  message: string | null
  sent_at: string | null
  sunat_code: string | null
  observations: string[]
  files: SaleBillingFilesApi | null
  can_send: boolean
  can_correct: boolean
  can_void: boolean
  can_check: boolean
  can_create_note: boolean
}

// Item plano — devuelto por GET /sales (sin relaciones). A diferencia de proformas, sales NO
// tiene motor de PDF ni campos de plantilla/firma/lugar de emisión/atención — ver sales.md.
export type SaleApiItem = {
  id: number
  client_id: number | null
  sale_document_type_id: number
  series: string
  correlative: number
  code: string
  issue_date: string
  issue_date_formatted: string | null
  due_date: string | null
  due_date_formatted: string | null
  // Solo se envía (opcionalmente) al crear — inmutable después. Ver salepost.dto.ts.
  is_taxed: boolean
  // Solo lectura — snapshot de la tasa de IGV aplicada por el servidor al crear.
  igv_rate_applied: number | null
  payment_method: string | null
  // subtotal/tax/total: solo lectura, recalculados en servidor desde sale_details.
  subtotal: number
  tax: number
  total: number
  // Suma de los descuentos de las líneas (solo lectura, contrato §1).
  discount_total?: number | string
  // Proforma de la que salió esta venta (contrato §6) — null si se hizo desde cero.
  proforma_id?: number | null
  proforma_code?: string | null
  // Vendedor que registró la venta (contrato §11). Opcionales por si el backend aún no los manda.
  user_id?: number | null
  seller_name?: string | null
  // Sucursal donde se registró (BranchScope del backend). null = sin sucursal.
  company_branch_id?: number | null
  branch_name?: string | null
  // amount_paid/balance/payment_status: solo lectura, recalculados en servidor desde sale_payments.
  amount_paid: number
  balance: number
  payment_status: SalePaymentStatusApi
  currency: string
  status: SaleStatusApi
  /** Opcional por si el backend aún no lo manda. */
  billing?: SaleBillingApiBlock
  observation: string | null
  // Columnas propias (hora local del cliente, "Y-m-d H:i:s" — ver FECHAS.md del backend).
  sale_created_at: string | null
  sale_created_at_formatted: string | null
  sale_updated_at: string | null
  sale_updated_at_formatted: string | null
  created_at: string
  updated_at: string | null
}

// Item con relaciones — devuelto por GET /sales-join
export type SaleJoinApiItem = SaleApiItem & {
  client: {
    id: number
    business_name: string
    document_number?: string | null
  } | null
  sale_document_type: {
    id: number
    name: string
    code: string | null
  } | null
  details: SaleDetailApiItem[]
  payments: SalePaymentApiItem[]
}
