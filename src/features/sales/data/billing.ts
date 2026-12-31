// Facturación electrónica: textos, colores y opciones del estado de una venta en SUNAT.
import { todayLocal } from '@/shared/lib/date'
import type { Sale, SaleBilling } from './schema'

/** Lo que se envía a SUNAT: una venta, o una nota de crédito/débito (`isNote`). */
export type BillingDocument = Pick<Sale, 'id' | 'code' | 'billing'> & { isNote?: true }

/** Factura y boleta: los únicos comprobantes que se envían a SUNAT. */
const BILLABLE_CODES = ['01', '03']

export const isBillable = (sale: Sale): boolean =>
  BILLABLE_CODES.includes(sale.saleDocumentTypeCode ?? '')

export const isReceipt = (sale: Sale): boolean => sale.saleDocumentTypeCode === '03'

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
const REVIEW_STATUSES = ['sin_respuesta', 'error', 'desconocido']
/** Lo que falta facturar: es lo que muestra "Ventas". Lo demás está en Facturación. */
export const UNBILLED_STATUSES = ['no_enviado', 'rechazado', ...REVIEW_STATUSES]

type BillingFilter = { value: string; label: string; statuses: string[] }

const UNSENT: BillingFilter = { value: 'unsent', label: 'No enviado', statuses: ['no_enviado'] }
const REJECTED: BillingFilter = { value: 'rejected', label: 'Rechazado', statuses: ['rechazado'] }

/** Opciones del filtro "SUNAT" de "Ventas" (juntas suman UNBILLED_STATUSES). */
export const SALE_BILLING_FILTERS: BillingFilter[] = [
  UNSENT,
  REJECTED,
  { value: 'review', label: 'Por revisar', statuses: REVIEW_STATUSES },
]

/** Opciones del filtro "SUNAT" del listado de notas: ahí se ven todas juntas. */
export const NOTE_BILLING_FILTERS: BillingFilter[] = [
  UNSENT,
  { value: 'accepted', label: 'Aceptado', statuses: ACCEPTED_STATUSES },
  REJECTED,
  {
    value: 'review',
    label: 'Por revisar',
    statuses: [...REVIEW_STATUSES, 'anulacion_en_proceso'],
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

/** Cuánto queda para anular en SUNAT, o que ya venció. null = no corresponde avisar. */
export const getVoidDeadlineText = ({ billing, isNote }: BillingDocument): string | null => {
  if (billing.voidExpired) {
    return isNote
      ? 'Venció el plazo de 7 días para anular esta nota.'
      : 'Venció el plazo de 7 días para anular. Para dejarla sin efecto, crea una nota de crédito.'
  }
  if (billing.voidDaysLeft === null) return null
  if (billing.voidDaysLeft === 0) return 'Hoy es el último día para anular.'
  return billing.voidDaysLeft === 1
    ? 'Queda 1 día para anular.'
    : `Quedan ${billing.voidDaysLeft} días para anular.`
}

const MAX_DAYS = 3
const DAY_IN_MS = 24 * 60 * 60 * 1000

/** ¿Pasaron más de 3 días desde esa fecha? Entonces SUNAT la recibirá con la fecha de hoy. */
export const isTooOldForSunat = (issueDate: string): boolean =>
  (Date.parse(todayLocal()) - Date.parse(issueDate.slice(0, 10))) / DAY_IN_MS > MAX_DAYS

export const OLD_DATE_NOTICE =
  'Pasaron más de 3 días desde la fecha del comprobante: SUNAT lo recibirá con la fecha de hoy.'
