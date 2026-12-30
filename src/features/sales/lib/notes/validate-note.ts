import { CREDIT_NOTE, type NoteCode, type NoteReason } from '../../data/note'
import type { Sale } from '../../data/schema'
import { formatMoney } from '../sale-pos'
import { calculateNoteLine, calculateNoteTotals, type NoteLine } from './note-lines'

type NoteToValidate = {
  sale: Sale
  code: NoteCode
  reason: NoteReason
  lines: NoteLine[]
  /** Lo que queda de la venta después de sus otras notas de crédito. */
  creditAvailable: number
}

/** Qué está mal en una línea, o null. */
export function getLineError(line: NoteLine, sale: Sale, code: NoteCode): string | null {
  if (!line.included) return null
  if (!line.description.trim()) return 'Escribe la descripción.'
  if (line.quantity <= 0) return 'La cantidad debe ser mayor que 0.'
  if (line.unitPrice <= 0) return 'El valor debe ser mayor que 0.'

  const { subtotal } = calculateNoteLine(line, sale)
  if (subtotal <= 0) return 'El importe debe ser mayor que 0.'

  // Solo en crédito: no se puede devolver más de lo que se vendió.
  if (code !== CREDIT_NOTE || line.saleDetailId === null) return null
  if (line.quantity > line.soldQuantity) return `Solo se vendieron ${line.soldQuantity}.`
  if (subtotal > line.soldSubtotal) {
    return `Supera lo vendido (${formatMoney(line.soldSubtotal, sale.currency)} sin IGV).`
  }
  return null
}

/** Primer problema de la nota, o null si se puede enviar. El backend revisa lo mismo. */
export function validateNote({
  sale,
  code,
  reason,
  lines,
  creditAvailable,
}: NoteToValidate): string | null {
  const included = lines.filter((line) => line.included)
  if (included.length === 0) return 'Marca al menos un producto o agrega una línea.'

  for (const line of included) {
    const error = getLineError(line, sale, code)
    if (error) return `${line.description.trim() || 'Línea sin descripción'}: ${error}`
  }

  if (code !== CREDIT_NOTE) return null

  const { total } = calculateNoteTotals(lines, sale)
  if (total > creditAvailable) {
    const max = formatMoney(creditAvailable, sale.currency)
    return reason.full
      ? `Este motivo es por el total de la venta, pero ya tiene otras notas de crédito. Queda: ${max}.`
      : `La nota supera lo que queda de la venta. Máximo: ${max} con IGV.`
  }
  return null
}
