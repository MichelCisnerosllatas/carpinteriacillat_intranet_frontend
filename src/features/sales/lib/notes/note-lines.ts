import { CREDIT_NOTE, type NoteCode, type NoteReason, type SaleNote } from '../../data/note'
import type { Sale, SaleDetailView } from '../../data/schema'
import { round2 } from '../sale-pos'

/** Una fila del formulario de la nota: un producto de la venta o un concepto escrito a mano. */
export type NoteLine = {
  key: string
  /** Línea de la venta que ajusta. null = concepto escrito a mano (ej. "Intereses por mora"). */
  saleDetailId: number | null
  /** ¿Va en la nota? Los productos se marcan; el concepto siempre va. */
  included: boolean
  description: string
  quantity: number
  /** Valor unitario SIN IGV que va en la nota (en el motivo de precio: la diferencia). */
  unitPrice: number
  /** Cómo está en la venta. En un concepto escrito a mano, todo en 0. */
  sold: {
    description: string
    quantity: number
    subtotal: number
    /** Valor unitario sin IGV y con el descuento ya restado. */
    price: number
  }
}

/** Hasta 10 decimales, igual que el backend. */
const round10 = (value: number): number => Number(value.toFixed(10))

const getNetPrice = (detail: SaleDetailView): number => round10(detail.subtotal / detail.quantity)

const createManualLine = (description: string, unitPrice = 0): NoteLine => ({
  key: 'concept',
  saleDetailId: null,
  included: true,
  description,
  quantity: 1,
  unitPrice,
  sold: { description: '', quantity: 0, subtotal: 0, price: 0 },
})

/**
 * Líneas con las que empieza el formulario al elegir un motivo:
 * - Concepto y monto (o descuento global): una sola línea, con el nombre del motivo.
 * - Cuotas: ninguna.
 * - Los demás: los productos de la venta, para marcar cuáles se ajustan.
 */
export function createLines(sale: Sale, reason: NoteReason): NoteLine[] {
  const { kind } = reason
  if (kind === 'installments' || kind === 'unavailable') return []
  if (kind === 'amount' || kind === 'discount') return [createManualLine(reason.label)]

  return sale.details.map((detail) => {
    const price = getNetPrice(detail)
    return {
      key: `detail-${detail.id}`,
      saleDetailId: detail.id,
      // Con un solo producto no hay nada que elegir.
      included: kind === 'full' || sale.details.length === 1,
      description: detail.description,
      // Corregir la descripción no devuelve nada: SUNAT la espera con cantidad 1 y sin valor.
      quantity: kind === 'description' ? 1 : detail.quantity,
      unitPrice: kind === 'full' || kind === 'return' ? price : 0,
      sold: {
        description: detail.description,
        quantity: detail.quantity,
        subtotal: detail.subtotal,
        price,
      },
    }
  })
}

/** Al corregir: las líneas del motivo, con lo que ya tenía la nota encima. */
export function createLinesFromNote(sale: Sale, note: SaleNote, reason: NoteReason): NoteLine[] {
  // El total de los conceptos: una nota antigua podía tener varios, ahora es uno.
  const concepts = note.details.filter((d) => d.saleDetailId === null)
  const conceptAmount = round2(concepts.reduce((sum, d) => sum + d.subtotal, 0))

  return createLines(sale, reason).map((line) => {
    if (line.saleDetailId === null) {
      return concepts.length > 0
        ? { ...line, description: concepts[0].description, unitPrice: conceptAmount }
        : line
    }
    const saved = note.details.find((d) => d.saleDetailId === line.saleDetailId)
    if (!saved || reason.kind === 'full') return line
    return {
      ...line,
      included: true,
      quantity: saved.quantity,
      description: reason.kind === 'description' ? saved.description : line.description,
      unitPrice: reason.kind === 'return' ? line.unitPrice : saved.unitPrice,
    }
  })
}

/**
 * Motivo de precio: se escribe el precio correcto y la nota lleva solo la diferencia. En crédito el
 * correcto es menor que el facturado; en débito, mayor.
 */
export const getCorrectPrice = (line: NoteLine, code: NoteCode): number =>
  round10(line.sold.price + (code === CREDIT_NOTE ? -line.unitPrice : line.unitPrice))

export const getPriceDifference = (line: NoteLine, code: NoteCode, correctPrice: number): number =>
  round10(code === CREDIT_NOTE ? line.sold.price - correctPrice : correctPrice - line.sold.price)

/** Importe de una línea, calculado igual que el backend (se redondea por línea). */
export function calculateNoteLine(line: NoteLine, sale: Sale, withIgv: boolean) {
  const subtotal = round2(line.quantity * line.unitPrice)
  const rate = sale.isTaxed && withIgv ? (sale.igvRateApplied ?? 0) : 0
  const tax = round2((subtotal * rate) / 100)
  return { subtotal, tax, total: round2(subtotal + tax) }
}

/** Totales de la nota: solo las líneas marcadas. */
export function calculateNoteTotals(lines: NoteLine[], sale: Sale, withIgv: boolean) {
  const amounts = lines.filter((l) => l.included).map((l) => calculateNoteLine(l, sale, withIgv))
  const sum = (key: 'subtotal' | 'tax' | 'total') =>
    round2(amounts.reduce((acc, amount) => acc + amount[key], 0))

  return { subtotal: sum('subtotal'), tax: sum('tax'), total: sum('total') }
}
