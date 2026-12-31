// src/features/sales/lib/sale-pos/validate.ts
import { calculateLine, round2, type CartTotals } from './calculate'
import type { CartLine, PaymentMode, PosClient, TaxConfig } from './types'
import { validateInstallments, type Installment } from '../installments'
import { validateInvoiceClient } from './document-rules'

/** Máximo que imprime el servicio de facturación. */
export const MAX_SHOWN_OBSERVATION = 500

export type PosValidationInput = {
  isEdit: boolean
  /** true = se va a emitir; false = solo guardar los cambios de un borrador. */
  emit: boolean
  client: PosClient | null
  isGenericClient: boolean
  /** true si el comprobante elegido es factura (code "01") — exige cliente. */
  isInvoice: boolean
  documentTypeId: number | null
  issueDate: string
  /** Observación que verá el cliente ('' si es interna o no hay). */
  observation: string
  lines: CartLine[]
  taxConfig: TaxConfig
  totals: CartTotals
  paymentMode: PaymentMode
  paymentAmount: number
  paymentMethod: string | null
  currency: string
  /** Cuotas de la factura. Vacío = al contado. */
  installments: Installment[]
  /** Lo que queda por pagar: las cuotas deben sumar esto. */
  balance: number
}

/**
 * Valida en el front lo mismo que valida el backend, para avisar ANTES de enviar. Las claves
 * son las mismas que usaría Laravel en un 422 ("client_id", "details.0.discount", "payments"...)
 * así la pantalla pinta igual un error local que uno del servidor.
 */
export function validatePosSale(input: PosValidationInput): Record<string, string> {
  const errors: Record<string, string> = {}

  // Al solo guardar un borrador no se exige el RUC (puede ser una venta anterior a esta regla),
  // pero el cliente sí: el backend también lo pide.
  const invoiceError = input.isInvoice ? validateInvoiceClient(input.client) : null
  if (invoiceError && (input.emit || !input.client)) {
    errors.client_id = invoiceError
  } else if (!input.client && !input.isGenericClient) {
    errors.client_id = 'Elige un cliente o "Cliente varios".'
  }

  if (!input.documentTypeId) errors.sale_document_type_id = 'Elige el tipo de comprobante.'
  if (!input.issueDate) errors.issue_date = 'La fecha es requerida.'

  if (input.lines.length === 0) {
    errors.details = 'Agrega al menos un producto o servicio.'
  }

  input.lines.forEach((line, i) => {
    if (!line.description.trim()) errors[`details.${i}.description`] = 'Escribe una descripción.'
    if (!(line.quantity > 0)) errors[`details.${i}.quantity`] = 'La cantidad debe ser mayor a 0.'
    if (line.unitPrice < 0) errors[`details.${i}.unit_price`] = 'El precio no puede ser negativo.'
    const { gross } = calculateLine(line, input.taxConfig)
    if (line.discount < 0 || round2(line.discount) > gross) {
      errors[`details.${i}.discount`] = 'El descuento no puede ser mayor al importe de la línea.'
    }
  })

  if (input.observation.trim().length > MAX_SHOWN_OBSERVATION) {
    errors.observation = `Para mostrarla en el comprobante, no debe superar ${MAX_SHOWN_OBSERVATION} caracteres.`
  }

  // En edición los pagos van por la sección de pagos existente, no por esta pantalla.
  if (!input.isEdit && input.paymentMode !== 'none') {
    if (input.paymentMode === 'partial') {
      if (!(input.paymentAmount > 0)) {
        errors.payments = 'Ingresa el monto del adelanto.'
      } else if (round2(input.paymentAmount) > input.totals.total) {
        errors.payments = 'Los pagos superan el total de la venta.'
      }
    }
    if (!input.paymentMethod) errors.payment_method = 'Elige el método de pago.'
  }

  if (input.installments.length > 0 && input.totals.total > 0 && input.balance <= 0) {
    errors.installments = 'El adelanto cubre todo el total. Baja el adelanto o elige Contado.'
  } else if (input.installments.length > 0) {
    const installmentsError = validateInstallments({
      installments: input.installments,
      total: input.balance,
      issueDate: input.issueDate,
      currency: input.currency,
      exact: true,
    })
    if (installmentsError) errors.installments = installmentsError
  }

  return errors
}

/** Nombre corto de cada dato, para el aviso "Falta completar: comprobante, cliente...". */
const FIELD_LABELS: { prefix: string; label: string }[] = [
  { prefix: 'sale_document_type_id', label: 'comprobante' },
  { prefix: 'issue_date', label: 'fecha' },
  { prefix: 'client_id', label: 'cliente' },
  { prefix: 'details', label: 'productos del carrito' },
  { prefix: 'observation', label: 'observaciones' },
  { prefix: 'payment', label: 'pago' },
  { prefix: 'installments', label: 'cuotas' },
]

/**
 * Resume TODOS los errores en una línea, en el orden de la pantalla (no solo el primero).
 * Ej: { client_id, details } → "Falta completar o corregir: cliente, productos del carrito."
 * Si hay uno solo se muestra su mensaje exacto, que explica mejor qué hacer.
 */
export function summarizePosErrors(errors: Record<string, string>): string {
  const keys = Object.keys(errors)
  if (keys.length === 1) return errors[keys[0]]
  const labels = FIELD_LABELS.filter(({ prefix }) => keys.some((k) => k.startsWith(prefix))).map(
    ({ label }) => label
  )
  return labels.length > 0
    ? `Falta completar o corregir: ${labels.join(', ')}.`
    : (Object.values(errors)[0] ?? '')
}

/** Primer campo con error según el orden de la pantalla (para llevar el cursor ahí). */
export function firstPosErrorField(errors: Record<string, string>): string | null {
  const keys = Object.keys(errors)
  return FIELD_LABELS.find(({ prefix }) => keys.some((k) => k.startsWith(prefix)))?.prefix ?? null
}
