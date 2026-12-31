'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { formatDate } from '@/shared/lib/date'
import { Button } from '@/shared/ui/button'
import { formatSaleCurrency } from '../../../data/data'
import { NOTE_BILLING_FILTERS } from '../../../data/billing'
import { newNoteUrl, noteUrl, type SaleNote } from '../../../data/note'
import { useSaleNoteListStore } from '../../../stores/useSaleNoteListStore'
import { BillingLabel } from '../../billing/billing-label'
import { DocumentTable } from '../../billing/document-table'
import { NoteTypeBadge } from '../note-type-badge'
import { NoteRowActions } from './note-row-actions'
import { NotesBillingFilter } from './notes-billing-filter'
import { NotesFilters } from './notes-filters'

/** Listado de notas de crédito y débito, con el botón para crear una. */
export function NotesTable() {
  const list = useSaleNoteListStore()
  const { load } = list
  const canViewSale = useCan('sales.view')
  const canCreate = useCan('billing.send')

  const columns = useMemo<ColumnDef<SaleNote>[]>(
    () => [
      {
        id: 'code',
        header: 'Nota',
        cell: ({ row: { original: note } }) => (
          // El motivo puede ser largo: máximo 2 líneas (completo al pasar el mouse).
          <div className="flex w-[260px] flex-col whitespace-normal">
            <Link
              href={noteUrl(note.id)}
              className="text-primary text-sm font-medium hover:underline"
            >
              {note.code}
            </Link>
            <span
              className="text-muted-foreground line-clamp-2 text-xs"
              title={note.reasonDescription}
            >
              {note.reasonDescription}
            </span>
          </div>
        ),
      },
      {
        id: 'type',
        header: 'Tipo',
        cell: ({ row }) => <NoteTypeBadge code={row.original.documentCode} />,
      },
      {
        id: 'sale',
        header: 'Venta que modifica',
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
        id: 'actions',
        header: '',
        cell: ({ row }) => <NoteRowActions note={row.original} onDone={() => void load()} />,
      },
    ],
    [canViewSale, load]
  )

  const newNoteButton = canCreate && (
    <Button size="sm" asChild>
      <Link href={newNoteUrl()}>
        <Plus className="size-4" />
        Nueva nota
      </Link>
    </Button>
  )

  const billing = NOTE_BILLING_FILTERS.find((f) => f.statuses === list.filters.billing_status)

  return (
    <DocumentTable
      store={useSaleNoteListStore}
      columns={columns}
      searchPlaceholder="Nota, venta o cliente..."
      renderFilters={(changeFilters) => (
        <NotesFilters filters={list.filters} onChange={changeFilters} />
      )}
      renderPanelFilters={(changeFilters) => (
        <NotesBillingFilter filters={list.filters} onChange={changeFilters} />
      )}
      getPanelChips={(changeFilters) =>
        billing
          ? [
              {
                label: 'SUNAT',
                value: billing.label,
                onRemove: () => changeFilters({ billing_status: undefined }),
              },
            ]
          : []
      }
      toolbar={newNoteButton}
      empty={{
        title: 'Todavía no hay notas',
        description:
          'Haz una nota de crédito para anular, devolver o descontar una venta, o una de débito para aumentarla.',
        action: newNoteButton,
      }}
    />
  )
}
