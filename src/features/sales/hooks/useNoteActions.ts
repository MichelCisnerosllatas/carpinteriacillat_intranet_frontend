// src/features/sales/hooks/useNoteActions.ts
'use client'

import { useRouter } from 'next/navigation'
import { correctNoteUrl, type SaleNote } from '../data/note'
import { mapNoteFromApi } from '../lib/notes'
import { saleNotesService } from '../services/sale-notes.service'
import { useBillingActions } from './useBillingActions'

/** Acciones de SUNAT de una nota de crédito o débito: enviar, corregir, anular y consultar. */
export function useNoteActions(note: SaleNote, onDone: () => void) {
  const router = useRouter()

  const actions = useBillingActions<SaleNote>({
    doc: note,
    issueDate: note.issueDate,
    clientName: note.sale.clientName,
    requests: {
      send: async () => mapNoteFromApi((await saleNotesService.sendBilling(note.id)).data),
      void: async (reason) =>
        mapNoteFromApi((await saleNotesService.voidBilling(note.id, reason)).data),
      check: async () => mapNoteFromApi((await saleNotesService.checkBilling(note.id)).data),
      recoverFiles: () => saleNotesService.recoverFiles(note.id),
    },
    onDone,
  })

  /** Abre el formulario con los datos de la nota para cambiarlos y volver a enviarla. */
  const corregir = () => router.push(correctNoteUrl(note))

  return { ...actions, corregir }
}
