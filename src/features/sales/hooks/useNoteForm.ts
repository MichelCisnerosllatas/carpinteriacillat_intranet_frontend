// src/features/sales/hooks/useNoteForm.ts
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { toastError } from '@/shared/lib/toast'
import { NOTE_KINDS, noteUrl, type NoteCode, type NoteReason, type SaleNote } from '../data/note'
import type { Sale } from '../data/schema'
import { ejecutarEnSunat, mostrarResultado } from '../lib/billing'
import {
  calculateNoteTotals,
  createLines,
  createLinesFromNote,
  createManualLine,
  mapNoteFromApi,
  validateNote,
  type NoteLine,
} from '../lib/notes'
import { formatMoney } from '../lib/sale-pos'
import type { SaleNotePutRequestDto } from '../model/salenote.dto'
import { saleNotesService } from '../services/sale-notes.service'
import { mapSaleFromApi } from '../stores/useSaleListStore'

/** Lo que llega del backend al abrir el formulario. */
type NoteFormData = {
  sale: Sale
  code: NoteCode
  reasons: NoteReason[]
  creditAvailable: number
  /** Nota que se está corrigiendo. null = nota nueva. */
  note: SaleNote | null
}

type Params = {
  /** Nota nueva: tipo y venta. */
  code: NoteCode
  saleId: number | null
  /** Corregir: id de la nota (el tipo y la venta salen de ella). */
  noteId: number | null
}

/**
 * Formulario de una nota de crédito o débito.
 *
 *   cargar los datos → elegir el motivo (prepara las líneas) → ajustar las líneas → enviarNota()
 */
export function useNoteForm({ code, saleId, noteId }: Params) {
  const router = useRouter()
  const [data, setData] = useState<NoteFormData | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [reasonCode, setReasonCode] = useState('')
  const [reasonDescription, setReasonDescription] = useState('')
  const [lines, setLines] = useState<NoteLine[]>([])

  // PASO 1: cargar la venta, los motivos y, si se corrige, la nota.
  useEffect(() => {
    let ignore = false

    const cargar = async () => {
      const note = noteId ? mapNoteFromApi((await saleNotesService.getById(noteId)).data) : null
      const res = await saleNotesService.getFormData(note?.sale.id ?? saleId!)
      if (ignore) return

      const sale = mapSaleFromApi(res.data.sale)
      const noteCode = note?.documentCode ?? code
      const reasons = res.data.reasons[noteCode]
      const creditAvailable = Number(res.data.credit_available)
      setData({ sale, code: noteCode, reasons, creditAvailable, note })

      const savedReason = reasons.find((r) => r.code === note?.reasonCode)
      if (note && savedReason) {
        setReasonCode(savedReason.code)
        setReasonDescription(note.reasonDescription)
        setLines(createLinesFromNote(sale, note, savedReason))
      }
    }

    cargar().catch((error: any) => {
      if (!ignore) setLoadError(getApiErrorMessage(error, 'No se pudo abrir el formulario.'))
    })

    return () => {
      ignore = true
    }
  }, [code, saleId, noteId])

  const reason = data?.reasons.find((r) => r.code === reasonCode) ?? null
  const totals = data ? calculateNoteTotals(lines, data.sale) : null

  // PASO 2: el motivo decide qué líneas se muestran y si se pueden cambiar.
  const elegirMotivo = (newCode: string) => {
    const newReason = data?.reasons.find((r) => r.code === newCode)
    if (!data || !newReason) return
    setReasonCode(newCode)
    setReasonDescription(newReason.label)
    setLines(createLines(data.sale, data.code, newReason))
  }

  // PASO 3: ajustar las líneas.
  const cambiarLinea = (key: string, changes: Partial<NoteLine>) =>
    setLines((prev) => prev.map((line) => (line.key === key ? { ...line, ...changes } : line)))

  const agregarLinea = () => setLines((prev) => [...prev, createManualLine()])

  const quitarLinea = (key: string) => setLines((prev) => prev.filter((line) => line.key !== key))

  // PASO 4: guardar y enviar a SUNAT.
  const enviarNota = async () => {
    if (!data || !totals) return
    const { sale, note, creditAvailable } = data

    if (!reason) {
      toastError('Falta el motivo', 'Elige por qué se hace la nota.')
      return
    }
    const error = validateNote({ sale, code: data.code, reason, lines, creditAvailable })
    if (error) {
      toastError('Revisa la nota', error)
      return
    }

    const body: SaleNotePutRequestDto = {
      reason_code: reason.code,
      reason_description: reasonDescription.trim() || undefined,
      details: lines
        .filter((line) => line.included)
        .map((line) => ({
          sale_detail_id: line.saleDetailId,
          description: line.description.trim(),
          quantity: line.quantity,
          unit_price: line.unitPrice,
        })),
    }

    const saved = await ejecutarEnSunat({
      title: `¿Enviar la ${NOTE_KINDS[data.code].label.toLowerCase()}?`,
      text: `${reason.label} de ${sale.code} por ${formatMoney(totals.total, sale.currency)}. Se guardará y se enviará a SUNAT.`,
      confirmText: 'Sí, enviar',
      loadingTitle: 'Enviando a SUNAT...',
      request: async () => {
        const res = note
          ? await saleNotesService.put(note.id, body)
          : await saleNotesService.post({ ...body, sale_id: sale.id, document_code: data.code })
        return mapNoteFromApi(res.data)
      },
    })
    if (!saved) return

    await mostrarResultado(saved)
    router.push(noteUrl(saved.id))
  }

  return {
    data,
    loadError,
    reason,
    reasonDescription,
    lines,
    totals,
    elegirMotivo,
    setReasonDescription,
    cambiarLinea,
    agregarLinea,
    quitarLinea,
    enviarNota,
  }
}
