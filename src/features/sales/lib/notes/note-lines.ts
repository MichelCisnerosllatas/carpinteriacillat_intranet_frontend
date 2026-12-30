import { CREDIT_NOTE, type NoteCode, type NoteReason, type SaleNote } from '../../data/note'
import type { Sale, SaleDetailView } from '../../data/schema'
import { round2 } from '../sale-pos'

/** Una fila del formulario de la nota. */
export type NoteLine = {
  key: string
  /** Línea de la venta que ajusta. null = línea escrita a mano (ej. "Intereses por mora"). */
  saleDetailId: number | null
  /** ¿Va en la nota? Las líneas de la venta se marcan; las escritas a mano siempre van. */
  included: boolean
  description: string
  quantity: number
  /** Valor unitario SIN IGV. */
  unitPrice: number
  /** Lo que se vendió: una nota de crédito no puede superarlo. */
  soldQuantity: number
  soldSubtotal: number
}

/** Valor unitario sin IGV y con el descuento ya restado (hasta 10 decimales, igual que el backend). */
const getNetPrice = (detail: SaleDetailView): number =>
  Number((detail.subtotal / detail.quantity).toFixed(10))

export const createManualLine = (description = ''): NoteLine => ({
  key: crypto.randomUUID(),
  saleDetailId: null,
  included: true,
  description,
  quantity: 1,
  unitPrice: 0,
  soldQuantity: 0,
  soldSubtotal: 0,
})

/**
 * Líneas con las que empieza el formulario al elegir un motivo:
 * - Motivo por el total (anulación, devolución total): todos los productos, sin poder cambiarlos.
 * - Los demás: los productos sin marcar, para elegir cuáles se ajustan.
 * - Débito: además, una línea libre con el nombre del motivo, que es lo más común.
 */
export function createLines(sale: Sale, code: NoteCode, reason: NoteReason): NoteLine[] {
  const isCredit = code === CREDIT_NOTE

  const productLines = sale.details.map((detail) => ({
    key: `detail-${detail.id}`,
    saleDetailId: detail.id,
    included: reason.full,
    description: detail.description,
    quantity: detail.quantity,
    // En débito se escribe solo el AUMENTO, por eso empieza en 0.
    unitPrice: isCredit ? getNetPrice(detail) : 0,
    soldQuantity: detail.quantity,
    soldSubtotal: detail.subtotal,
  }))

  return isCredit ? productLines : [...productLines, createManualLine(reason.label)]
}

/** Al corregir: los productos de la venta, con lo que ya tenía la nota encima. */
export function createLinesFromNote(sale: Sale, note: SaleNote, reason: NoteReason): NoteLine[] {
  const productLines = createLines(sale, note.documentCode, reason)
    .filter((line) => line.saleDetailId !== null)
    .map((line) => {
      const saved = note.details.find((d) => d.saleDetailId === line.saleDetailId)
      if (!saved) return line
      const { description, quantity, unitPrice } = saved
      return { ...line, included: true, description, quantity, unitPrice }
    })

  const manualLines = note.details
    .filter((d) => d.saleDetailId === null)
    .map((d) => ({
      ...createManualLine(d.description),
      quantity: d.quantity,
      unitPrice: d.unitPrice,
    }))

  return [...productLines, ...manualLines]
}

/** Importe de una línea, calculado igual que el backend (se redondea por línea). */
export function calculateNoteLine(line: NoteLine, sale: Sale) {
  const subtotal = round2(line.quantity * line.unitPrice)
  const tax = sale.isTaxed ? round2((subtotal * (sale.igvRateApplied ?? 0)) / 100) : 0
  return { subtotal, tax, total: round2(subtotal + tax) }
}

/** Totales de la nota: solo las líneas marcadas. */
export function calculateNoteTotals(lines: NoteLine[], sale: Sale) {
  const amounts = lines.filter((l) => l.included).map((l) => calculateNoteLine(l, sale))
  const sum = (key: 'subtotal' | 'tax' | 'total') =>
    round2(amounts.reduce((acc, amount) => acc + amount[key], 0))

  return { subtotal: sum('subtotal'), tax: sum('tax'), total: sum('total') }
}
