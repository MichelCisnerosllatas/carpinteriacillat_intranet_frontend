'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { formatDate } from '@/shared/lib/date'
import { Button } from '@/shared/ui/button'
import { formatSaleCurrency } from '../../data/data'
import { NOTE_KINDS, newNoteUrl, noteUrl, type NoteCode, type SaleNote } from '../../data/note'
import { useNoteList } from '../../hooks/useNoteList'
import { BillingFileLinks } from '../billing/billing-file-links'
import { BillingLabel } from '../billing/billing-label'
import { DocumentTable } from '../billing/document-table'
import { NoteRowActions } from './note-row-actions'

/** Listado de notas de crédito ('07') o de débito ('08'), con el botón para crear una. */
export function NotesTable({ code }: { code: NoteCode }) {
  const list = useNoteList(code)
  const { refresh } = list
  const canViewSale = useCan('sales.view')
  const canCreate = useCan('billing.send')
  const label = NOTE_KINDS[code].label.toLowerCase()

  const columns = useMemo<ColumnDef<SaleNote>[]>(
    () => [
      {
        id: 'code',
        header: 'Nota',
        cell: ({ row: { original: note } }) => (
          <div className="flex flex-col">
            <Link
              href={noteUrl(note.id)}
              className="text-primary text-sm font-medium hover:underline"
            >
              {note.code}
            </Link>
            <span className="text-muted-foreground text-xs">{note.reasonDescription}</span>
          </div>
        ),
      },
      {
        id: 'sale',
        header: 'Modifica a',
        cell: ({ row: { original: note } }) =>
          canViewSale ? (
            <Link href={`/sales/${note.sale.id}`} className="text-primary text-sm hover:underline">
              {note.sale.code}
            </Link>
          ) : (
            <span className="text-sm">{note.sale.code}</span>
          ),
      },
      {
        id: 'client',
        header: 'Cliente',
        cell: ({ row: { original: note } }) => (
          <div className="flex flex-col">
            <span className="text-sm">{note.sale.clientName ?? 'Cliente varios'}</span>
            <span className="text-muted-foreground text-xs">{note.sale.clientDocument}</span>
          </div>
        ),
      },
      {
        id: 'issueDate',
        header: 'Fecha',
        cell: ({ row }) => <span className="text-sm">{formatDate(row.original.issueDate)}</span>,
      },
      {
        id: 'total',
        header: 'Total',
        cell: ({ row: { original: note } }) => (
          <span className="text-sm font-medium tabular-nums">
            {formatSaleCurrency(note.total, note.sale.currency)}
          </span>
        ),
      },
      {
        id: 'billing',
        header: 'SUNAT',
        cell: ({ row }) => <BillingLabel billing={row.original.billing} />,
      },
      {
        id: 'files',
        header: 'Documentos',
        cell: ({ row }) => <BillingFileLinks doc={row.original} />,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => <NoteRowActions note={row.original} onDone={refresh} />,
      },
    ],
    [canViewSale, refresh]
  )

  return (
    <DocumentTable
      list={list}
      columns={columns}
      searchPlaceholder="Nota, venta o cliente..."
      emptyText={`No hay ninguna ${label} para mostrar.`}
      toolbar={
        canCreate && (
          <Button size="sm" asChild>
            <Link href={newNoteUrl(code)}>
              <Plus className="size-4" />
              Nueva {label}
            </Link>
          </Button>
        )
      }
    />
  )
}
