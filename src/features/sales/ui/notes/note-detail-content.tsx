'use client'

import Link from 'next/link'
import { useCan } from '@/features/auth/hooks/usePermission'
import { formatDate } from '@/shared/lib/date'
import { Card, CardContent } from '@/shared/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { NOTE_KINDS, type SaleNote } from '../../data/note'
import { useNoteActions } from '../../hooks/useNoteActions'
import { formatMoney } from '../../lib/sale-pos'
import { BillingStatusBox } from '../billing/billing-status-box'
import { NoteTotals } from './note-totals'
import { NotesBreadcrumb } from './notes-breadcrumb'

interface NoteDetailContentProps {
  note: SaleNote
  /** Volver a cargar la nota después de una acción. */
  onDone: () => void
}

/** Detalle de una nota: respuesta de SUNAT, venta que modifica, motivo y líneas. */
export function NoteDetailContent({ note, onDone }: NoteDetailContentProps) {
  const actions = useNoteActions(note, onDone)
  const canViewSale = useCan('sales.view')
  const { label, plural, url } = NOTE_KINDS[note.documentCode]
  const { sale } = note

  return (
    <div className="flex flex-col gap-4">
      <NotesBreadcrumb title={`${label} ${note.code}`} listLabel={plural} listUrl={url} />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <BillingStatusBox doc={note} issueDate={note.issueDate} actions={actions} />

        <Card className="py-4">
          <CardContent className="grid gap-4 px-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-muted-foreground text-xs">Modifica a</p>
              {canViewSale ? (
                <Link
                  href={`/sales/${sale.id}`}
                  className="text-primary font-medium hover:underline"
                >
                  {sale.code}
                </Link>
              ) : (
                <p className="font-medium">{sale.code}</p>
              )}
              <p className="text-muted-foreground text-xs">Sucursal: {sale.branchName ?? '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Cliente</p>
              <p className="font-medium">{sale.clientName ?? 'Cliente varios'}</p>
              <p className="text-muted-foreground text-xs">{sale.clientDocument}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Motivo</p>
              <p className="font-medium">{note.reasonDescription}</p>
              <p className="text-muted-foreground text-xs">
                {formatDate(note.issueDate)} · {note.userName ?? '—'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="py-4">
          <CardContent className="flex flex-col gap-3 px-4">
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="min-w-[200px]">Descripción</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="text-right">IGV</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {note.details.map((detail) => (
                    <TableRow key={detail.id} className="tabular-nums">
                      <TableCell className="font-medium">{detail.description}</TableCell>
                      <TableCell className="text-right">{detail.quantity}</TableCell>
                      <TableCell className="text-right">
                        {formatMoney(detail.subtotal, sale.currency)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatMoney(detail.tax, sale.currency)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatMoney(detail.total, sale.currency)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <NoteTotals
              subtotal={note.subtotal}
              tax={note.tax}
              total={note.total}
              currency={sale.currency}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
