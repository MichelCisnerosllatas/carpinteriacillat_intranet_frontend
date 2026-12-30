// Notas de crédito y débito: tipos, textos y direcciones.
import type { SaleBilling } from './schema'

/** Código SUNAT: 07 = nota de crédito, 08 = nota de débito. */
export type NoteCode = '07' | '08'

export const CREDIT_NOTE: NoteCode = '07'
export const DEBIT_NOTE: NoteCode = '08'

export const NOTE_KINDS: Record<
  NoteCode,
  { label: string; plural: string; url: string; description: string }
> = {
  '07': {
    label: 'Nota de crédito',
    plural: 'Notas de crédito',
    url: '/billing/credit-notes',
    description: 'Reduce o deja sin efecto una venta: anulación, devolución o descuento.',
  },
  '08': {
    label: 'Nota de débito',
    plural: 'Notas de débito',
    url: '/billing/debit-notes',
    description: 'Aumenta el importe de una venta: intereses, penalidad o aumento de precio.',
  },
}

/** Formulario de una nota nueva. Sin `saleId`, primero se elige la venta. */
export const newNoteUrl = (code: NoteCode, saleId?: number): string =>
  `/billing/note-form?type=${code}${saleId ? `&sale=${saleId}` : ''}`

/** Formulario para corregir una nota rechazada o no enviada. */
export const correctNoteUrl = (note: SaleNote): string =>
  `/billing/note-form?type=${note.documentCode}&note=${note.id}`

export const noteUrl = (noteId: number): string => `/billing/notes/${noteId}`

export type NoteReason = {
  code: string
  label: string
  /** true = la nota va por el total de la venta (no se cambian los importes). */
  full: boolean
}

export type SaleNoteDetail = {
  id: number
  /** Línea de la venta que ajusta. null = línea escrita a mano. */
  saleDetailId: number | null
  description: string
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
}
