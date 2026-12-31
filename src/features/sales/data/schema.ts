import { z } from 'zod'

export const saleStatusSchema = z.union([
  z.literal('GUARDADA'),
  z.literal('EMITIDA'),
  z.literal('ANULADA'),
])
export type SaleStatus = z.infer<typeof saleStatusSchema>

export const salePaymentStatusSchema = z.union([
  z.literal('PENDIENTE'),
  z.literal('PARCIAL'),
  z.literal('PAGADO'),
])
export type SalePaymentStatus = z.infer<typeof salePaymentStatusSchema>

// Línea de detalle tal como viene del join (solo lectura, usada en el detalle/documento)
export const saleDetailViewSchema = z.object({
  id: z.number(),
  productServiceId: z.number().nullable(),
  description: z.string(),
  unit: z.string().nullable(),
  quantity: z.number(),
  unitPrice: z.number(),
  discount: z.number(),
  subtotal: z.number(),
  tax: z.number().nullable(),
  total: z.number(),
  order: z.number().nullable(),
})
export type SaleDetailView = z.infer<typeof saleDetailViewSchema>

// Pago de la venta. Lo muestra y edita la sección "Cobros" (features/sale-payments).
export const salePaymentViewSchema = z.object({
  id: z.number(),
  amount: z.number(),
  paymentDate: z.string(),
  paymentMethod: z.string().nullable(),
  observation: z.string().nullable(),
  createdAt: z.string(),
})
export type SalePaymentView = z.infer<typeof salePaymentViewSchema>

// Cuota de una factura al crédito.
export const installmentViewSchema = z.object({
  amount: z.number(),
  /** Fecha de vencimiento "Y-m-d". */
  dueDate: z.string(),
})
export type InstallmentView = z.infer<typeof installmentViewSchema>

// Anulación pedida a SUNAT. Sus documentos son otros: los del comprobante no cambian.
export const billingVoidSchema = z.object({
  /** false = SUNAT todavía la está procesando. */
  isAccepted: z.boolean(),
  reason: z.string().nullable(),
  requestedAt: z.string().nullable(),
  ticket: z.string().nullable(),
  files: z.object({
    /** PDF con la marca "ANULADO". null = se crea la primera vez que se abre. */
    pdfA4: z.string().nullable(),
    pdfTicket: z.string().nullable(),
    /** XML y CDR de la baja. */
    xml: z.string().nullable(),
    cdr: z.string().nullable(),
  }),
})
export type BillingVoid = z.infer<typeof billingVoidSchema>

// Estado de una venta o de una nota en SUNAT. `can*` dice qué se puede hacer según el estado; el permiso
// (billing.send, billing.void) se revisa aparte con useCan().
export const saleBillingSchema = z.object({
  status: z.string(),
  label: z.string(),
  tone: z.enum(['success', 'danger', 'warning', 'neutral']),
  message: z.string().nullable(),
  sentAt: z.string().nullable(),
  sunatCode: z.string().nullable(),
  observations: z.array(z.string()),
  /** null = no tiene documentos en SUNAT. */
  files: z
    .object({
      pdfA4: z.string().nullable(),
      pdfTicket: z.string().nullable(),
      xml: z.string().nullable(),
      cdr: z.string().nullable(),
    })
    .nullable(),
  /** null = no se pidió su anulación. */
  void: billingVoidSchema.nullable(),
  canSend: z.boolean(),
  canCorrect: z.boolean(),
  canVoid: z.boolean(),
  /** Días que quedan para anular: 0 = hoy es el último. null = no se puede anular. */
  voidDaysLeft: z.number().nullable(),
  /** Venció el plazo para anular. En una venta corresponde una nota de crédito. */
  voidExpired: z.boolean(),
  /** Nota de crédito que dejó la venta sin efecto. */
  cancelledByNote: z.object({ id: z.number(), code: z.string() }).nullable(),
  canCheck: z.boolean(),
  /** Volver a crear los archivos que se hayan borrado. */
  canRecover: z.boolean(),
  /** Anulación en proceso y la consulta automática está activada (Configuración de Ventas). */
  autoCheck: z.boolean(),
  /** Solo ventas aceptadas: se le puede hacer una nota de crédito o débito. */
  canCreateNote: z.boolean(),
})
export type SaleBilling = z.infer<typeof saleBillingSchema>

export const saleSchema = z.object({
  id: z.number(),
  clientId: z.number().nullable(),
  clientBusinessName: z.string().nullable(),
  // DNI/RUC del cliente: hace falta para validar la factura al emitir.
  clientDocument: z.string().nullable(),
  saleDocumentTypeId: z.number().nullable(),
  saleDocumentTypeName: z.string().nullable(),
  saleDocumentTypeCode: z.string().nullable(),
  series: z.string(),
  correlative: z.number(),
  code: z.string(),
  issueDate: z.string(),
  // Ya vienen formateadas desde el backend — usarlas en la UI en vez de formatear las fechas
  // ISO en el propio front (mismo criterio que proformas).
  issueDateFormatted: z.string().nullable(),
  dueDate: z.string().nullable(),
  dueDateFormatted: z.string().nullable(),
  isTaxed: z.boolean(),
  igvRateApplied: z.number().nullable(),
  /** Código SUNAT: 10 gravada, 20 exonerada, 30 inafecta. */
  igvAffectation: z.enum(['10', '20', '30']),
  paymentMethod: z.string().nullable(),
  subtotal: z.number(),
  tax: z.number(),
  total: z.number(),
  discountTotal: z.number(),
  proformaId: z.number().nullable(),
  proformaCode: z.string().nullable(),
  // Vendedor (usuario) que registró la venta.
  userId: z.number().nullable(),
  sellerName: z.string().nullable(),
  // Sucursal donde se registró la venta.
  companyBranchId: z.number().nullable(),
  branchName: z.string().nullable(),
  amountPaid: z.number(),
  balance: z.number(),
  paymentStatus: salePaymentStatusSchema,
  currency: z.string(),
  status: saleStatusSchema,
  billing: saleBillingSchema,
  observation: z.string().nullable(),
  /** true = la observación sale en el PDF del cliente. */
  showObservation: z.boolean(),
  details: z.array(saleDetailViewSchema),
  payments: z.array(salePaymentViewSchema),
  /** Cuotas pactadas al vender. Vacío = al contado. */
  installments: z.array(installmentViewSchema),
  /** Las que valen hoy: una nota de crédito con motivo 13 las cambia. */
  currentInstallments: z.array(installmentViewSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Sale = z.infer<typeof saleSchema>
