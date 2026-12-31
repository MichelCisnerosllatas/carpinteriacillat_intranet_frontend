import { CREDIT_NOTE, type NoteCode, type NoteReason } from '../../data/note'
import type { Sale } from '../../data/schema'
import { validateInstallments, type Installment } from '../installments'
import { formatMoney, round2 } from '../sale-pos'
import { calculateNoteTotals, type NoteLine } from './note-lines'

type NoteToValidate = {
  sale: Sale
  code: NoteCode
  reason: NoteReason
  lines: NoteLine[]
  withIgv: boolean
  installments: Installment[]
  /** Lo que queda de la venta después de sus otras notas de crédito. */
  creditAvailable: number
  /** true = SUNAT recibió la factura al crédito. */
  isCreditSale: boolean
}

export const NOT_CREDIT_SALE =
  'Este motivo solo sirve para facturas que se enviaron a SUNAT al crédito, con sus cuotas.'

/** Qué falta escribir cuando el valor de la línea está en 0, según el motivo. */
const getMissingValue = ({ kind }: NoteReason, code: NoteCode): string => {
  if (kind === 'item') return 'Escribe el descuento por unidad.'
  if (kind !== 'price') return 'Escribe el monto.'
  return code === CREDIT_NOTE
    ? 'El precio correcto debe ser menor que el facturado.'
    : 'El precio correcto debe ser mayor que el facturado.'
}

/** Qué está mal en una línea, o null. */
export function getLineError(
  line: NoteLine,
  sale: Sale,
  code: NoteCode,
  reason: NoteReason
): string | null {
  if (!line.included) return null

  if (reason.kind === 'description') {
    const text = line.description.trim()
    return !text || text === line.sold.description.trim() ? 'Escribe cómo debe decir.' : null
  }

  const isProduct = line.saleDetailId !== null
  if (!isProduct && !line.description.trim()) return 'Escribe el concepto.'
  if (line.quantity <= 0) return 'La cantidad debe ser mayor que 0.'

  const subtotal = round2(line.quantity * line.unitPrice)
  if (subtotal <= 0) return getMissingValue(reason, code)

  // Solo se ajustan las unidades que se vendieron.
  if (isProduct && line.quantity > line.sold.quantity) {
    return `Solo se vendieron ${line.sold.quantity}.`
  }
  // Solo en crédito: no se puede devolver más de lo que se cobró.
  if (isProduct && code === CREDIT_NOTE && subtotal > line.sold.subtotal) {
    return `Supera lo vendido (${formatMoney(line.sold.subtotal, sale.currency)} sin IGV).`
  }
  return null
}

/** Primer problema de la nota, o null si se puede enviar. El backend revisa lo mismo. */
export function validateNote({
  sale,
  code,
  reason,
  lines,
  withIgv,
  installments,
  creditAvailable,
  isCreditSale,
}: NoteToValidate): string | null {
  if (reason.kind === 'unavailable') return 'Este motivo no se puede usar en este sistema.'

  if (reason.kind === 'installments') {
    if (!isCreditSale) return NOT_CREDIT_SALE
    return validateInstallments({
      installments,
      total: creditAvailable,
      issueDate: sale.issueDate.slice(0, 10),
      currency: sale.currency,
      exact: false,
    })
  }

  const included = lines.filter((line) => line.included)
  if (included.length === 0) return 'Marca al menos un producto.'

  for (const line of included) {
    const error = getLineError(line, sale, code, reason)
    if (error) return line.saleDetailId === null ? error : `${line.sold.description}: ${error}`
  }

  if (code !== CREDIT_NOTE) return null

  const { total } = calculateNoteTotals(lines, sale, withIgv)
  if (total > creditAvailable) {
    const max = formatMoney(creditAvailable, sale.currency)
    return reason.kind === 'full'
      ? `Este motivo es por el total de la venta, pero ya tiene otras notas de crédito. Queda: ${max}.`
      : `La nota supera lo que queda de la venta. Máximo: ${max} en total.`
  }
  return null
}
