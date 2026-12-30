'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import type { ColumnDef } from '@tanstack/react-table'
import { useCan } from '@/features/auth/hooks/usePermission'
import { formatDate } from '@/shared/lib/date'
import { ACCEPTED_STATUSES, VOIDED_STATUSES } from '../../data/billing'
import { formatSaleCurrency } from '../../data/data'
import type { Sale } from '../../data/schema'
import { useBillingList } from '../../hooks/useBillingList'
import { BillingBadge } from './billing-badge'
import { BillingFileLinks } from './billing-file-links'
import { BillingRowActions } from './billing-row-actions'
import { DocumentTable } from './document-table'

interface BillingTableProps {
  /** accepted = "Ventas facturadas", voided = "Ventas anuladas". */
  view: 'accepted' | 'voided'
}

/** Ventas aceptadas o anuladas en SUNAT, con sus documentos. */
export function BillingTable({ view }: BillingTableProps) {
  const list = useBillingList(view === 'accepted' ? ACCEPTED_STATUSES : VOIDED_STATUSES)
  const { refresh } = list
  const canViewSale = useCan('sales.view')

  const columns = useMemo<ColumnDef<Sale>[]>(
    () => [
      {
        id: 'code',
        header: 'Comprobante',
        cell: ({ row: { original: sale } }) => (
          <div className="flex flex-col">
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
        id: 'billing',
        header: 'SUNAT',
        cell: ({ row }) => <BillingBadge sale={row.original} />,
      },
      {
        id: 'files',
        header: 'Documentos',
        cell: ({ row }) => <BillingFileLinks doc={row.original} />,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => <BillingRowActions sale={row.original} onDone={refresh} />,
      },
    ],
    [canViewSale, refresh]
  )

  return (
    <DocumentTable
      list={list}
      columns={columns}
      emptyText={
        view === 'accepted'
          ? 'No hay ventas aceptadas por SUNAT para mostrar.'
          : 'No hay ventas anuladas en SUNAT para mostrar.'
      }
    />
  )
}
