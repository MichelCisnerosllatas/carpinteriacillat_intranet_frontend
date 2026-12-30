'use client'

import { useCallback, useEffect, useState } from 'react'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { Skeleton } from '@/shared/ui/skeleton'
import { AlertError } from '@/widgets/alerts_components'
import type { SaleNote } from '../../data/note'
import { mapNoteFromApi } from '../../lib/notes'
import { saleNotesService } from '../../services/sale-notes.service'
import { NoteDetailContent } from './note-detail-content'

/** Carga una nota y muestra su detalle. */
export function NoteDetail({ id }: { id: number }) {
  const [note, setNote] = useState<SaleNote | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    saleNotesService
      .getById(id)
      .then((res) => setNote(mapNoteFromApi(res.data)))
      .catch((err: any) => setError(getApiErrorMessage(err, 'No se pudo cargar la nota.')))
  }, [id])

  useEffect(load, [load])

  if (error) return <AlertError title="No se pudo cargar la nota" message={error} />
  if (!note) return <Skeleton className="h-96 w-full rounded-xl" />

  return <NoteDetailContent note={note} onDone={load} />
}
