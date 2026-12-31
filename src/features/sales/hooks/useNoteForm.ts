// src/features/sales/hooks/useNoteForm.ts
'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { refreshList } from '@/shared/lib/list-refresh/refresh-list'
import { toastError } from '@/shared/lib/toast'
import {
  DEBIT_NOTE,
  NOTE_KINDS,
  noteUrl,
  type NoteCode,
  type NoteReason,
  type SaleNote,
} from '../data/note'
import type { Sale } from '../data/schema'
import { ejecutarEnSunat, mostrarResultado } from '../lib/billing'
import { createInstallment, installmentsToDto, type Installment } from '../lib/installments'
import {
  calculateNoteTotals,
  createLines,
  createLinesFromNote,
  mapNoteFromApi,
  validateNote,
  type NoteLine,
} from '../lib/notes'
import { formatCorrelative, formatMoney, type PosClient } from '../lib/sale-pos'
import type {
  NoteNumbers,
  SaleNoteFormDataResponseDto,
  SaleNotePutRequestDto,
} from '../model/salenote.dto'
import { saleNotesService } from '../services/sale-notes.service'
import { mapSaleFromApi } from '../stores/useSaleListStore'
import { useSaleNoteListStore } from '../stores/useSaleNoteListStore'

type Params = {
  /** Nota nueva: tipo con el que empieza y, si se abrió desde una venta, su id. */
  initialCode: NoteCode
  saleId: number | null
  /** Corregir: id de la nota (el tipo y la venta salen de ella). */
  noteId: number | null
}

const getClient = (sale: Sale): PosClient | null =>
  sale.clientId
    ? { id: sale.clientId, name: sale.clientBusinessName ?? '', document: sale.clientDocument }
    : null

/**
 * Formulario de una nota de crédito o débito.
 *
 *   tipo y motivo → cliente (opcional) y venta → llenar lo que pide el motivo → enviarNota()
 *
 * El motivo y la venta se pueden elegir en cualquier orden: las líneas se preparan cuando están
 * los dos.
 */
export function useNoteForm({ initialCode, saleId, noteId }: Params) {
  const router = useRouter()
  const [allReasons, setAllReasons] = useState<Record<NoteCode, NoteReason[]> | null>(null)
  /** Nota que se está corrigiendo. null = nota nueva. */
  const [note, setNote] = useState<SaleNote | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [code, setCode] = useState<NoteCode>(initialCode)
  const [reasonCode, setReasonCode] = useState('')
  const [reasonDescription, setReasonDescription] = useState('')

  const [client, setClient] = useState<PosClient | null>(null)
  const [sale, setSale] = useState<Sale | null>(null)
  /** Lo que queda de la venta después de sus otras notas de crédito. */
  const [creditAvailable, setCreditAvailable] = useState(0)
  const [isLoadingSale, setIsLoadingSale] = useState(false)
  const [saleLoadError, setSaleLoadError] = useState<string | null>(null)
  /** true = SUNAT recibió la factura al crédito: admite el motivo 13. */
  const [isCreditSale, setIsCreditSale] = useState(false)
  /** Serie y próximo número de cada tipo de nota, según la venta elegida. */
  const [nextNumbers, setNextNumbers] = useState<NoteNumbers | null>(null)
  const [lines, setLines] = useState<NoteLine[]>([])
  /** Cuotas nuevas (motivo 13): empiezan con las que tiene la factura. */
  const [installments, setInstallments] = useState<Installment[]>([])
  /** Intereses y penalidades: apagado al inicio, porque normalmente no llevan IGV. */
  const [chargesIgv, setChargesIgv] = useState(false)

  /** true después de intentar enviar: recién ahí se marca en rojo lo que falta. */
  const [showErrors, setShowErrors] = useState(false)
  const [isSending, setIsSending] = useState(false)

  // Número de la última venta pedida: si llega la respuesta de una anterior, se ignora.
  const lastSaleRequest = useRef(0)

  const reasons = allReasons?.[code] ?? []
  const reason = reasons.find((r) => r.code === reasonCode) ?? null
  /** Solo un cobro adicional (débito 01 y 03) puede ir sin el IGV de la venta. */
  const canChooseIgv = code === DEBIT_NOTE && reason?.kind === 'amount' && Boolean(sale?.isTaxed)
  const withIgv = canChooseIgv ? chargesIgv : true
  // Al corregir, la nota conserva su número, salvo que SUNAT la haya rechazado.
  const keepsNumber = note !== null && note.billing.status !== 'rechazado'
  const nextNumber = sale ? nextNumbers?.[code] : null
  /** Número de la nota. El de una nota nueva es referencial: el definitivo se asigna al guardar. */
  const noteNumber = keepsNumber
    ? note.code
    : nextNumber
      ? `${nextNumber.series}-${formatCorrelative(nextNumber.next_correlative)}`
      : null
  const totals = sale
    ? calculateNoteTotals(lines, sale, withIgv)
    : { subtotal: 0, tax: 0, total: 0 }

  const mostrarVenta = ({ data }: SaleNoteFormDataResponseDto): Sale => {
    const newSale = mapSaleFromApi(data.sale)
    setSale(newSale)
    setClient(getClient(newSale))
    setCreditAvailable(Number(data.credit_available))
    setIsCreditSale(data.is_credit_sale)
    setNextNumbers(data.next_numbers ?? null)
    setInstallments(
      newSale.currentInstallments.map(({ amount, dueDate }) => createInstallment(amount, dueDate))
    )
    return newSale
  }

  // ─── Tipo y motivo ───
  /** Crédito y débito tienen motivos distintos: al cambiar de tipo se vuelve a elegir el motivo. */
  const cambiarTipo = (newCode: NoteCode) => {
    setCode(newCode)
    setReasonCode('')
    setReasonDescription('')
    setLines([])
  }

  /** El motivo decide qué campos se muestran: se empieza de nuevo con los suyos. */
  const elegirMotivo = (newCode: string) => {
    const newReason = reasons.find((r) => r.code === newCode)
    if (!newReason) return
    setReasonCode(newCode)
    setReasonDescription(newReason.label)
    setShowErrors(false)
    if (sale) setLines(createLines(sale, newReason))
  }

  // ─── Cliente y venta ───
  const quitarVenta = () => {
    lastSaleRequest.current += 1
    setIsLoadingSale(false)
    setSaleLoadError(null)
    setSale(null)
    setLines([])
  }

  /** El cliente solo sirve para encontrar la venta. Si no es el de la venta elegida, se quita. */
  const elegirCliente = (newClient: PosClient | null) => {
    setClient(newClient)
    if (!sale || sale.clientId !== newClient?.id) quitarVenta()
  }

  /** Trae la venta completa (con sus productos). Mientras carga no se pueden cambiar los selects. */
  const elegirVenta = async (id: number) => {
    quitarVenta()
    const current = lastSaleRequest.current
    setIsLoadingSale(true)
    try {
      const res = await saleNotesService.getFormData(id)
      if (current !== lastSaleRequest.current) return
      const newSale = mostrarVenta(res)
      if (reason) setLines(createLines(newSale, reason))
    } catch (error: any) {
      if (current !== lastSaleRequest.current) return
      setSaleLoadError(getApiErrorMessage(error, 'No se pudo cargar la venta.'))
    }
    setIsLoadingSale(false)
  }

  // ─── Al entrar: motivos y, si corresponde, la nota o la venta ───
  useEffect(() => {
    let ignore = false

    const cargar = async () => {
      const [reasonsRes, noteRes] = await Promise.all([
        saleNotesService.getReasons(),
        noteId ? saleNotesService.getById(noteId) : null,
      ])
      if (ignore) return
      if (!noteRes) {
        setAllReasons(reasonsRes.data)
        if (saleId) await elegirVenta(saleId)
        return
      }

      // Corregir: se empieza con lo que ya tenía la nota.
      const savedNote = mapNoteFromApi(noteRes.data)
      const saleRes = await saleNotesService.getFormData(savedNote.sale.id)
      if (ignore) return
      const savedSale = mostrarVenta(saleRes)
      setAllReasons(reasonsRes.data)
      setNote(savedNote)
      setCode(savedNote.documentCode)
      setChargesIgv(savedNote.withIgv)
      if (savedNote.installments.length > 0) {
        setInstallments(
          savedNote.installments.map(({ amount, dueDate }) => createInstallment(amount, dueDate))
        )
      }
      const savedReason = reasonsRes.data[savedNote.documentCode].find(
        (r) => r.code === savedNote.reasonCode
      )
      if (savedReason) {
        setReasonCode(savedReason.code)
        setReasonDescription(savedNote.reasonDescription)
        setLines(createLinesFromNote(savedSale, savedNote, savedReason))
      }
    }

    cargar().catch((error: any) => {
      if (!ignore) setLoadError(getApiErrorMessage(error, 'No se pudo abrir el formulario.'))
    })

    return () => {
      ignore = true
    }
  }, [saleId, noteId])

  // ─── Líneas ───
  const cambiarLinea = (key: string, changes: Partial<NoteLine>) =>
    setLines((prev) => prev.map((line) => (line.key === key ? { ...line, ...changes } : line)))

  // ─── Errores: cada uno se muestra en su campo ───
  const getSaleError = (): string | null => {
    if (saleLoadError) return saleLoadError
    if (!sale) return showErrors && !isLoadingSale ? 'Elige la factura o boleta.' : null
    const cancelledBy = sale.billing.cancelledByNote
    if (!note && cancelledBy) return `${sale.code} ya se anuló con la nota ${cancelledBy.code}.`
    // Al corregir, la venta ya se revisó cuando se creó la nota.
    return note || sale.billing.canCreateNote ? null : `${sale.code} no admite notas en SUNAT.`
  }

  const linesError =
    sale && reason
      ? validateNote({
          sale,
          code,
          reason,
          lines,
          withIgv,
          installments,
          creditAvailable,
          isCreditSale,
        })
      : null

  const errors = {
    reason: showErrors && !reason ? 'Elige el motivo.' : null,
    sale: getSaleError(),
    lines: showErrors ? linesError : null,
  }

  // ─── Guardar y enviar a SUNAT ───
  const enviarNota = async () => {
    if (isSending || isLoadingSale) return
    setShowErrors(true)
    if (!sale || !reason || errors.sale || linesError) {
      toastError('Revisa la nota', linesError ?? 'Completa los campos en rojo.')
      return
    }

    const body: SaleNotePutRequestDto = {
      reason_code: reason.code,
      reason_description: reasonDescription.trim() || undefined,
      ...(canChooseIgv ? { with_igv: withIgv } : {}),
      // El motivo 13 cambia las cuotas y no lleva productos. Los demás, al revés.
      ...(reason.kind === 'installments'
        ? { installments: installmentsToDto(installments) }
        : {
            details: lines
              .filter((line) => line.included)
              .map((line) => ({
                sale_detail_id: line.saleDetailId,
                description: line.description.trim(),
                quantity: line.quantity,
                unit_price: line.unitPrice,
              })),
          }),
    }

    setIsSending(true)
    const saved = await ejecutarEnSunat({
      title: `¿Enviar la ${NOTE_KINDS[code].label.toLowerCase()}?`,
      text: `${reasonDescription.trim() || reason.label}. Venta ${sale.code}, total de la nota: ${formatMoney(totals.total, sale.currency)}. Se guardará y se enviará a SUNAT.`,
      confirmText: 'Sí, enviar',
      loadingTitle: 'Enviando a SUNAT...',
      request: async () => {
        const res = note
          ? await saleNotesService.put(note.id, body)
          : await saleNotesService.post({ ...body, sale_id: sale.id, document_code: code })
        // "Cargando" sigue hasta que el listado de notas también esté al día.
        await refreshList(useSaleNoteListStore, ['billing.view', 'sales.view'])
        return mapNoteFromApi(res.data)
      },
    })
    if (!saved) {
      setIsSending(false)
      return
    }

    await mostrarResultado(saved)
    router.push(noteUrl(saved.id))
  }

  return {
    /** false = todavía se están pidiendo los motivos (y la nota, si se corrige). */
    isReady: allReasons !== null,
    loadError,
    note,
    code,
    reasons,
    reason,
    reasonDescription,
    client,
    sale,
    creditAvailable,
    isLoadingSale,
    isSending,
    lines,
    installments,
    isCreditSale,
    canChooseIgv,
    withIgv,
    noteNumber,
    totals,
    errors,
    showErrors,
    cambiarTipo,
    elegirMotivo,
    setReasonDescription,
    elegirCliente,
    elegirVenta,
    quitarVenta,
    cambiarLinea,
    setInstallments,
    setChargesIgv,
    enviarNota,
  }
}
