import Link from 'next/link'
import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/ui/data-table/column-header'
import { getSaleStatusOption, getSalePaymentStatusOption } from '../../data/data'
import type { Sale } from '../../data/schema'
import { BillingBadge } from '../billing/billing-badge'
import { SalesRowActions } from './sales-row-actions'
import { formatDate } from '@/shared/lib/date'
import { RegisteredAt } from '@/shared/ui/registered-at'

const formatCurrency = (value: number, currency: string) => `${currency} ${value.toFixed(2)}`

export const salesColumns: ColumnDef<Sale>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        aria-label="Seleccionar todos"
        className="translate-y-0.5"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(v) => row.toggleSelected(!!v)}
        aria-label="Seleccionar fila"
        className="translate-y-0.5"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: { className: 'w-[48px]' },
  },

  {
    accessorKey: 'code',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Código" />,
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Link
          href={`/sales/${row.original.id}`}
          className="text-primary text-sm font-medium hover:underline"
        >
          {row.original.code}
        </Link>
        {row.original.proformaCode && (
          <span className="text-muted-foreground text-xs">
            Desde proforma {row.original.proformaCode}
          </span>
        )}
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'min-w-[120px]', label: 'Código' },
  },

  {
    id: 'client',
    accessorFn: (row) => row.clientBusinessName ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Cliente" />,
    cell: ({ row }) => <span className="text-sm">{row.original.clientBusinessName ?? '—'}</span>,
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'min-w-[180px]', label: 'Cliente' },
  },

  {
    id: 'seller',
    accessorFn: (row) => row.sellerName ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Vendedor" />,
    cell: ({ row }) => (
      <span className="text-sm">{row.original.sellerName ?? '—'}</span>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'min-w-[140px]', label: 'Vendedor' },
  },

  {
    id: 'branch',
    accessorFn: (row) => row.branchName ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Sucursal" />,
    cell: ({ row }) => (
      <span className="text-sm">{row.original.branchName ?? '—'}</span>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'min-w-[140px]', label: 'Sucursal' },
  },

  {
    accessorKey: 'issueDate',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha de emisión" />,
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="text-sm">{formatDate(row.original.issueDate)}</span>
        <RegisteredAt businessDate={row.original.issueDate} createdAt={row.original.createdAt} />
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[130px]', label: 'Fecha de emisión' },
  },

  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
    cell: ({ row }) => {
      const opt = getSaleStatusOption(row.original.status)
      return (
        <Badge variant="outline" className={cn('text-xs', opt.badge)}>
          {opt.label}
        </Badge>
      )
    },
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[110px]', label: 'Estado' },
  },

  {
    id: 'billing',
    accessorFn: (row) => row.billing.label,
    header: ({ column }) => <DataTableColumnHeader column={column} title="SUNAT" />,
    cell: ({ row }) => <BillingBadge sale={row.original} />,
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[120px]', label: 'SUNAT' },
  },

  {
    accessorKey: 'paymentStatus',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Cobro" />,
    cell: ({ row }) => {
      const opt = getSalePaymentStatusOption(row.original.paymentStatus)
      return (
        <Badge variant="outline" className={cn('text-xs', opt.badge)}>
          {opt.label}
        </Badge>
      )
    },
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[110px]', label: 'Cobro' },
  },

  {
    accessorKey: 'total',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Total" />,
    cell: ({ row }) => (
      <div className="flex flex-col items-end">
        <span className="text-sm font-medium">
          {formatCurrency(row.original.total, row.original.currency)}
        </span>
        {row.original.discountTotal > 0 && (
          <span className="text-muted-foreground text-xs">
            Desc. {formatCurrency(row.original.discountTotal, row.original.currency)}
          </span>
        )}
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[130px] text-right', label: 'Total' },
  },

  {
    id: 'actions',
    cell: SalesRowActions,
    meta: { className: 'w-[48px]', label: 'Acciones' },
  },
]
