// Notas de crédito y débito: tipos, textos y direcciones.
import type { InstallmentView, SaleBilling } from './schema'

/** Código SUNAT: 07 = nota de crédito, 08 = nota de débito. */
export type NoteCode = '07' | '08'

export const CREDIT_NOTE: NoteCode = '07'
export const DEBIT_NOTE: NoteCode = '08'

/** Listado de notas (crédito y débito juntas). */
export const NOTES_URL = '/billing/notes'

type NoteKind = {
  label: string
  /** Nombre corto para etiquetas y filtros. */
  shortLabel: string
  description: string
  /** Color de la etiqueta. */
  badge: string
}

export const NOTE_KINDS: Record<NoteCode, NoteKind> = {
  '07': {
    label: 'Nota de crédito',
    shortLabel: 'Crédito',
    description: 'Reduce o deja sin efecto una venta: anulación, devolución o descuento.',
    badge: 'border-sky-300 bg-sky-100/40 text-sky-900 dark:text-sky-200',
  },
  '08': {
    label: 'Nota de débito',
    shortLabel: 'Débito',
    description: 'Aumenta el importe de una venta: intereses, penalidad o aumento de precio.',
    badge: 'border-violet-300 bg-violet-100/40 text-violet-900 dark:text-violet-200',
  },
}

export const NOTE_CODES: NoteCode[] = [CREDIT_NOTE, DEBIT_NOTE]

/** Explicación corta de cada motivo de SUNAT. Los motivos llegan del backend. */
export const REASON_HELP: Record<NoteCode, Record<string, string>> = {
  '07': {
    '01': 'La venta no se llegó a realizar.',
    '02': 'El comprobante salió con el RUC de otro cliente.',
    '03': 'La descripción de un producto está mal escrita.',
    '04': 'Rebaja sobre toda la venta.',
    '05': 'Rebaja sobre uno o más productos.',
    '06': 'El cliente devolvió todo.',
    '07': 'El cliente devolvió solo una parte.',
    '08': 'Productos que se entregan sin cobrar.',
    '09': 'Se cobró más de lo que correspondía.',
    '10': 'Otro caso que reduce la venta.',
    '11': 'Solo para facturas de exportación.',
    '12': 'Solo para facturas de arroz pilado.',
    '13': 'Cambia las cuotas o fechas de una factura al crédito.',
  },
  '08': {
    '01': 'El cliente pagó tarde y se le cobran intereses.',
    '02': 'Se cobró menos de lo que correspondía.',
    '03': 'Penalidad u otro cobro adicional.',
  },
}

/** Formulario de una nota nueva. Sin `saleId`, la venta se elige en el formulario. */
export const newNoteUrl = (code: NoteCode = CREDIT_NOTE, saleId?: number): string =>
  `/billing/note-form?type=${code}${saleId ? `&sale=${saleId}` : ''}`

/** Formulario para corregir una nota rechazada o no enviada. */
export const correctNoteUrl = (note: SaleNote): string =>
  `/billing/note-form?type=${note.documentCode}&note=${note.id}`

export const noteUrl = (noteId: number): string => `${NOTES_URL}/${noteId}`

/**
 * Qué pide cada motivo: de esto dependen los campos del formulario. Lo manda el backend
 * (SaleNote::REASON_KINDS), así la regla está en un solo lugar.
 */
export type ReasonKind =
  | 'full' // toda la venta, sin cambios
  | 'description' // corregir la descripción de un producto, en cero
  | 'discount' // descuento sobre toda la venta, en % o en monto
  | 'item' // descuento por unidad de un producto
  | 'return' // cantidad devuelta
  | 'price' // precio facturado y precio correcto
  | 'amount' // concepto y monto
  | 'installments' // cuotas nuevas, sin productos
  | 'unavailable' // solo corrige facturas que este sistema no emite

export type NoteReason = {
  code: string
  label: string
  kind: ReasonKind
}

export type SaleNoteDetail = {
  id: number
  /** Línea de la venta que ajusta. null = línea escrita a mano. */
  saleDetailId: number | null
  description: string
  /** Cómo figura el producto en la venta. */
  originalDescription: string | null
  /** Cantidad, precio sin IGV y total del producto en la venta. */
  originalQuantity: number
  originalUnitPrice: number
  originalTotal: number
  quantity: number
  unitPrice: number
  subtotal: number
  tax: number
  total: number
}

export type SaleNote = {
  isNote: true
  id: number
  documentCode: NoteCode
  code: string
  issueDate: string
  reasonCode: string
  reasonDescription: string
  reasonKind: ReasonKind
  /** false = nota de débito sin IGV. */
  withIgv: boolean
  subtotal: number
  tax: number
  total: number
  userName: string | null
  billing: SaleBilling
  /** Venta que modifica. */
  sale: {
    id: number
    code: string
    currency: string
    clientName: string | null
    clientDocument: string | null
    branchName: string | null
  }
  details: SaleNoteDetail[]
  /** Cuotas nuevas (solo con el motivo 13). */
  installments: InstallmentView[]
}
