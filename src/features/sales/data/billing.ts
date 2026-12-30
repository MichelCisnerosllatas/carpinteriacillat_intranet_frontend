// Facturación electrónica: textos, colores y opciones del estado de una venta en SUNAT.
import { todayLocal } from '@/shared/lib/date'
import type { Sale, SaleBilling } from './schema'

/** Lo que se envía a SUNAT: una venta, o una nota de crédito/débito (`isNote`). */
export type BillingDocument = Pick<Sale, 'id' | 'code' | 'billing'> & { isNote?: true }

/** Factura y boleta: los únicos comprobantes que se envían a SUNAT. */
const BILLABLE_CODES = ['01', '03']

export const isBillable = (sale: Sale): boolean =>
  BILLABLE_CODES.includes(sale.saleDocumentTypeCode ?? '')

/** ¿Tiene sentido mostrar su estado SUNAT? Una venta Guardada que nunca se envió, no. */
export const showsBilling = (sale: Sale): boolean =>
  sale.billing.status !== 'no_enviado' || (isBillable(sale) && sale.status === 'EMITIDA')

// ─── Colores (verde = aceptado, rojo = rechazado, ámbar = por revisar, gris = sin enviar) ───
type Tone = SaleBilling['tone']

export const BILLING_BADGE: Record<Tone, string> = {
  success: 'border-green-300 bg-green-100/40 text-green-900 dark:text-green-200',
  danger: 'border-red-300 bg-red-100/40 text-red-900 dark:text-red-200',
  warning: 'border-amber-300 bg-amber-100/40 text-amber-900 dark:text-amber-200',
  neutral: 'border-neutral-300 bg-neutral-300/30 text-neutral-700 dark:text-neutral-300',
}

export const BILLING_BOX: Record<Tone, string> = {
  success: 'border-green-500/50 bg-green-500/10',
  danger: 'border-red-500/50 bg-red-500/10',
  warning: 'border-amber-500/50 bg-amber-500/10',
  neutral: 'border-border bg-muted/40',
}

// ─── Grupos de estados (los usan el filtro y las páginas de Facturación) ───
export const ACCEPTED_STATUSES = ['aceptado', 'aceptado_con_observaciones']
export const VOIDED_STATUSES = ['anulado', 'anulacion_en_proceso']

/** Opciones del filtro "SUNAT" del listado de ventas. */
export const BILLING_FILTERS: { value: string; label: string; statuses: string[] }[] = [
  { value: 'unsent', label: 'No enviado', statuses: ['no_enviado'] },
  { value: 'accepted', label: 'Aceptado', statuses: ACCEPTED_STATUSES },
  { value: 'rejected', label: 'Rechazado', statuses: ['rechazado'] },
  {
    value: 'review',
    label: 'Por revisar',
    statuses: ['sin_respuesta', 'error', 'desconocido', 'anulacion_en_proceso'],
  },
  { value: 'voided', label: 'Anulado', statuses: ['anulado'] },
]

// ─── Reglas ───
/**
 * ¿Se puede pasar a "Anulada" solo aquí? No, si SUNAT tiene (o podría tener) el comprobante: en ese
 * caso se usa "Anular en SUNAT". El backend aplica la misma regla.
 */
export const canCancelWithoutSunat = (sale: Sale): boolean =>
  ['no_enviado', 'rechazado', 'error', 'anulado'].includes(sale.billing.status)

const MAX_DAYS = 3
const DAY_IN_MS = 24 * 60 * 60 * 1000

/** ¿Pasaron más de 3 días desde esa fecha? Entonces SUNAT la recibirá con la fecha de hoy. */
export const isTooOldForSunat = (issueDate: string): boolean =>
  (Date.parse(todayLocal()) - Date.parse(issueDate.slice(0, 10))) / DAY_IN_MS > MAX_DAYS

export const OLD_DATE_NOTICE =
  'Pasaron más de 3 días desde la fecha del comprobante: SUNAT lo recibirá con la fecha de hoy.'
