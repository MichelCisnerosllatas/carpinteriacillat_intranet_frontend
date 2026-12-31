'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import type { ColumnDef } from '@tanstack/react-table'
import { useCan } from '@/features/auth/hooks/usePermission'
import { formatDate } from '@/shared/lib/date'
import { formatSaleCurrency } from '../../data/data'
import type { Sale } from '../../data/schema'
import { useAcceptedSalesStore, useVoidedSalesStore } from '../../stores/useBillingListStores'
import { PaymentStatusBadge } from '../payment-status-badge'
import { BillingBadge } from './billing-badge'
import { BillingFileLinks } from './billing-file-links'
import { BillingRowActions } from './billing-row-actions'
import { DocumentTable, type TableSelection } from './document-table'
import { PaymentStatusFilter } from './payment-status-filter'
import { VoidFileLinks } from './void-file-links'
import { VoidManyBar } from './void-many-bar'

interface BillingTableProps {
  /** accepted = "Ventas facturadas", voided = "Ventas anuladas". */
  view: 'accepted' | 'voided'
}

const STORES = { accepted: useAcceptedSalesStore, voided: useVoidedSalesStore }

const EMPTY = {
  accepted: {
    title: 'Todavía no hay ventas facturadas',
    description: 'Aquí aparecen las facturas y boletas cuando SUNAT las acepta.',
  },
  voided: {
    title: 'No hay ventas anuladas en SUNAT',
    description: 'Aquí aparecen las facturas y boletas cuya anulación se pidió a SUNAT.',
  },
}

/** Cuánto se cobró y, si todavía debe, cuánto falta. */
const paymentColumn: ColumnDef<Sale> = {
  id: 'payment',
  header: 'Cobro',
  cell: ({ row: { original: sale } }) => (
    <div className="flex flex-col items-start gap-0.5">
      <PaymentStatusBadge status={sale.paymentStatus} />
      {sale.balance > 0 && (
        <span className="text-muted-foreground text-xs tabular-nums">
          Falta {formatSaleCurrency(sale.balance, sale.currency)}
        </span>
      )}
    </div>
  ),
}

/** Ventas aceptadas o anuladas en SUNAT, con sus documentos. */
export function BillingTable({ view }: BillingTableProps) {
  const store = STORES[view]
  const load = store((state) => state.load)
  const filters = store((state) => state.filters)
  const canViewSale = useCan('sales.view')
  const canVoid = useCan('billing.void')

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
      // Una venta anulada ya no se cobra.
      ...(view === 'accepted' ? [paymentColumn] : []),
      {
        id: 'billing',
        header: 'SUNAT',
        cell: ({ row }) => <BillingBadge sale={row.original} />,
      },
      {
        id: 'files',
        header: 'Documentos',
        // En "Ventas anuladas" van solo los de la anulación; los originales están en el detalle.
        cell: ({ row }) =>
          view === 'voided' ? (
            <VoidFileLinks doc={row.original} />
          ) : (
            <BillingFileLinks doc={row.original} />
          ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => <BillingRowActions sale={row.original} onDone={() => void load()} />,
      },
    ],
    [canViewSale, load, view]
  )

  // Solo en "Ventas facturadas": marcar varias boletas y facturas para anularlas.
  const selection: TableSelection<Sale> = {
    canSelect: (sale) => sale.billing.canVoid,
    disabledHint: 'Ya no se puede anular: venció el plazo o tiene una nota de crédito por el total.',
    renderBar: (sales, select) => <VoidManyBar sales={sales} onSelect={select} />,
  }

  return (
    <DocumentTable
      store={store}
      columns={columns}
      renderFilters={
        view === 'accepted'
          ? (changeFilters) => <PaymentStatusFilter filters={filters} onChange={changeFilters} />
          : undefined
      }
      empty={EMPTY[view]}
      selection={view === 'accepted' && canVoid ? selection : undefined}
    />
  )
}
