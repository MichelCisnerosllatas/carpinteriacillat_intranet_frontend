'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatDate } from '@/shared/lib/date'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { formatSaleCurrency } from '../../../data/data'
import { noteUrl, type SaleNote } from '../../../data/note'
import { mapNoteFromApi } from '../../../lib/notes'
import { saleNotesService } from '../../../services/sale-notes.service'
import { BillingLabel } from '../../billing/billing-label'
import { NoteTypeBadge } from '../note-type-badge'

/** Notas de crédito y débito de una venta, en su detalle. Si no tiene, no se muestra nada. */
export function SaleNotesSection({ saleId }: { saleId: number }) {
  const [notes, setNotes] = useState<SaleNote[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let ignore = false
    saleNotesService
      .getList({ sale_id: saleId, per_page: 100 })
      .then((res) => {
        if (!ignore) setNotes(res.data.map(mapNoteFromApi))
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })
    return () => {
      ignore = true
    }
  }, [saleId])

  if (failed) {
    return (
      <p className="text-destructive text-sm">
        No se pudieron cargar las notas de esta venta. Actualiza la página.
      </p>
    )
  }
  if (notes.length === 0) return null

  return (
    <Card className="gap-2 py-4">
      <CardHeader className="px-4 pb-0">
        <CardTitle className="text-sm">Notas de crédito y débito</CardTitle>
        <p className="text-muted-foreground text-xs">
          El total y el saldo de la venta no cambian con sus notas.
        </p>
      </CardHeader>
      <CardContent className="divide-y px-4">
        {notes.map((note) => (
          <div key={note.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
            <Link href={noteUrl(note.id)} className="text-primary font-medium hover:underline">
              {note.code}
            </Link>
            <NoteTypeBadge code={note.documentCode} />
            <span className="text-muted-foreground min-w-0 flex-1">
              {note.reasonDescription} · {formatDate(note.issueDate)}
            </span>
            <BillingLabel billing={note.billing} />
            <span className="font-medium tabular-nums">
              {formatSaleCurrency(note.total, note.sale.currency)}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
