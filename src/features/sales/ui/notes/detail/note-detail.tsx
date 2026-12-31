'use client'

import { useCallback, useEffect, useState } from 'react'
import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState } from '@/widgets/error/error-state'
import type { SaleNote } from '../../../data/note'
import { mapNoteFromApi } from '../../../lib/notes'
import { saleNotesService } from '../../../services/sale-notes.service'
import { NoteDetailContent } from './note-detail-content'

/** Carga una nota y muestra su detalle. */
export function NoteDetail({ id }: { id: number }) {
  const [note, setNote] = useState<SaleNote | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    () =>
      saleNotesService
        .getById(id)
        .then((res) => {
          setNote(mapNoteFromApi(res.data))
          setError(null)
        })
        .catch((err: any) => setError(getApiErrorMessage(err, 'No se pudo cargar la nota.'))),
    [id]
  )

  useEffect(() => {
    void load()
  }, [load])

  if (error) {
    return (
      <ErrorState
        title="No se pudo cargar la nota"
        message={error}
        onPrimaryAction={() => {
          setError(null)
          void load()
        }}
      />
    )
  }
  if (!note) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  return <NoteDetailContent note={note} onReload={load} />
}
