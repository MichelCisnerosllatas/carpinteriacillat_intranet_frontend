'use client'

import Link from 'next/link'
import { MessageSquareText, Package, Receipt, User } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { NOTE_KINDS, type SaleNote } from '../../../data/note'
import { useNoteActions } from '../../../hooks/useNoteActions'
import { formatMoney } from '../../../lib/sale-pos'
import { BillingStatusBox } from '../../billing/billing-status-box'
import { InstallmentsTable } from '../../installments/installments-table'
import { NoteTotals } from '../note-totals'
import { NotesBreadcrumb } from '../notes-breadcrumb'
import { NoteDescriptionChanges } from './note-description-changes'
import { NoteDetailHero } from './note-detail-hero'

interface NoteDetailContentProps {
  note: SaleNote
  /** Volver a cargar la nota (después de una acción o con el botón de actualizar). */
  onReload: () => Promise<void>
}

/** Detalle de una nota: respuesta de SUNAT, venta que modifica, motivo y líneas. */
export function NoteDetailContent({ note, onReload }: NoteDetailContentProps) {
  const actions = useNoteActions(note, () => void onReload())
  const canViewSale = useCan('sales.view')
  const { sale } = note
  // Motivo 03 (las notas antiguas podían tener líneas escritas a mano).
  const isDescriptionChange =
    note.reasonKind === 'description' && note.details.every((detail) => detail.originalDescription)

  return (
    <div className="flex flex-col gap-4">
      <NotesBreadcrumb title={`${NOTE_KINDS[note.documentCode].label} ${note.code}`} />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <NoteDetailHero note={note} onReload={onReload} />
        <BillingStatusBox doc={note} issueDate={note.issueDate} actions={actions} />

        <Card className="overflow-hidden py-0">
          <CardContent className="grid grid-cols-1 divide-y p-0 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex flex-col gap-1.5 p-3">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                <Receipt className="size-3.5" />
                Venta que modifica
              </span>
              {canViewSale ? (
                <Link
                  href={`/sales/${sale.id}`}
                  className="text-primary text-sm font-medium hover:underline"
                >
                  {sale.code}
                </Link>
              ) : (
                <span className="text-sm font-medium">{sale.code}</span>
              )}
              <span className="text-muted-foreground text-xs">
                Sucursal: {sale.branchName ?? '—'}
              </span>
            </div>
            <div className="flex flex-col gap-1.5 p-3">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                <User className="size-3.5" />
                Cliente
              </span>
              <span className="text-sm font-medium">{sale.clientName ?? 'Cliente varios'}</span>
              <span className="text-muted-foreground text-xs">{sale.clientDocument}</span>
            </div>
            <div className="flex flex-col gap-1.5 p-3">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                <MessageSquareText className="size-3.5" />
                Motivo
              </span>
              <span className="text-sm font-medium break-words">{note.reasonDescription}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-3 py-4">
          <CardHeader className="px-4 pb-0">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Package className="size-4" />
              {note.installments.length > 0 ? 'Cuotas nuevas' : 'Productos e importes'}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-4">
            {note.installments.length > 0 ? (
              <InstallmentsTable installments={note.installments} currency={sale.currency} />
            ) : isDescriptionChange ? (
              <NoteDescriptionChanges note={note} />
            ) : (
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
                        <TableCell className="font-medium whitespace-normal">
                          {detail.description}
                        </TableCell>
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
            )}
            <div className="ml-auto w-full max-w-xs">
              <NoteTotals
                subtotal={note.subtotal}
                tax={note.tax}
                total={note.total}
                currency={sale.currency}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
