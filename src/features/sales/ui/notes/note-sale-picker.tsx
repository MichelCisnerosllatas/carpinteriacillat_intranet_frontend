'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import type { ColumnDef } from '@tanstack/react-table'
import { formatDate } from '@/shared/lib/date'
import { Button } from '@/shared/ui/button'
import { ACCEPTED_STATUSES } from '../../data/billing'
import { formatSaleCurrency } from '../../data/data'
import { newNoteUrl, type NoteCode } from '../../data/note'
import type { Sale } from '../../data/schema'
import { useBillingList } from '../../hooks/useBillingList'
import { DocumentTable } from '../billing/document-table'

/** Primer paso de una nota nueva: elegir la venta. Solo salen las aceptadas por SUNAT. */
export function NoteSalePicker({ code }: { code: NoteCode }) {
  const router = useRouter()
  const list = useBillingList(ACCEPTED_STATUSES)

  const columns = useMemo<ColumnDef<Sale>[]>(
    () => [
      {
        id: 'code',
        header: 'Comprobante',
        cell: ({ row: { original: sale } }) => (
          <div className="flex flex-col">
            <span className="text-sm font-medium">{sale.code}</span>
            <span className="text-muted-foreground text-xs">{sale.saleDocumentTypeName}</span>
          </div>
        ),
      },
      {
        id: 'client',
        header: 'Cliente',
        cell: ({ row: { original: sale } }) => (
          <div className="flex flex-col">
            <span className="text-sm">{sale.clientBusinessName ?? 'Cliente varios'}</span>
            <span className="text-muted-foreground text-xs">{sale.clientDocument}</span>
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
        cell: ({ row: { original: sale } }) => (
          <span className="text-sm font-medium tabular-nums">
            {formatSaleCurrency(sale.total, sale.currency)}
          </span>
        ),
      },
      {
        id: 'choose',
        header: '',
        cell: ({ row: { original: sale } }) => (
          <Button
            size="sm"
            variant="outline"
            aria-label={`Elegir ${sale.code}`}
            onClick={() => router.push(newNoteUrl(code, sale.id))}
          >
            Elegir
          </Button>
        ),
      },
    ],
    [code, router]
  )

  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-muted-foreground text-sm">
        Elige la venta que quieres modificar. Solo aparecen las aceptadas por SUNAT.
      </p>
      <DocumentTable
        list={list}
        columns={columns}
        emptyText="No hay ventas aceptadas por SUNAT para elegir."
      />
    </div>
  )
}
