'use client'

import { Ban } from 'lucide-react'
import { formatDateTime } from '@/shared/lib/date'
import type { BillingDocument } from '../../data/billing'
import { VoidFileLinks } from './void-file-links'

/** Tarjeta roja "Anulación" del detalle: motivo, fecha, ticket y sus propios documentos. */
export function BillingVoidCard({ doc }: { doc: BillingDocument }) {
  const anulacion = doc.billing.void
  if (!anulacion) return null

  return (
    <section className="border-destructive/40 bg-destructive/5 flex gap-3 rounded-xl border p-4">
      <Ban className="text-destructive mt-0.5 size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h4 className="text-sm font-semibold">
          {anulacion.isAccepted ? 'Anulación' : 'Anulación en proceso'}
        </h4>
        {anulacion.reason && (
          <p className="text-sm break-words">
            <span className="text-muted-foreground">Motivo:</span> {anulacion.reason}
          </p>
        )}
        <p className="text-muted-foreground text-xs">
          {anulacion.requestedAt && <>Pedida el {formatDateTime(anulacion.requestedAt)}</>}
          {anulacion.ticket && <> · Ticket: {anulacion.ticket}</>}
        </p>
        <p className="text-sm">
          {anulacion.isAccepted
            ? 'Este comprobante ya no tiene validez. Sus documentos originales siguen arriba.'
            : 'El comprobante sigue vigente hasta que SUNAT responda.'}
        </p>
        <div className="mt-2">
          <VoidFileLinks doc={doc} />
        </div>
      </div>
    </section>
  )
}
