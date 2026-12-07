import Link from 'next/link'
import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/ui/data-table/column-header'
import { getStateOption } from '@/shared/config/entity-states'
import type { CompanyBankAccount } from '../../data/schema'
import { CompanyBankAccountsRowActions } from './company-bank-accounts-row-actions'
import { BankLogo } from './bank-logo'
import { formatDateTime } from '@/shared/lib/date'

export const companyBankAccountsColumns: ColumnDef<CompanyBankAccount>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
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
    id: 'info',
    accessorFn: (row) => `${row.bank} ${row.accountNumber} ${row.accountType ?? ''}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Cuenta" />,
    cell: ({ row }) => {
      const { bank, accountNumber, accountType, logo } = row.original
      return (
        <div className="flex min-w-[240px] items-center gap-3 py-1.5">
          <BankLogo logo={logo} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <Link href={`/company-bank-accounts/${row.original.id}`} className="text-sm font-medium leading-none text-primary hover:underline">{bank}</Link>
            <span className="font-mono text-xs text-muted-foreground">{accountNumber}</span>
            {accountType && (
              <span className="truncate text-xs text-muted-foreground">{accountType}</span>
            )}
          </div>
        </div>
      )
    },
    enableSorting: true,
    enableHiding: true,
    meta: { label: 'Cuenta' },
  },

  {
    accessorKey: 'currency',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Moneda" />,
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">{row.original.currency}</span>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[90px]', label: 'Moneda' },
  },

  {
    accessorKey: 'order',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Orden" />,
    cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.order}</span>,
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[80px]', label: 'Orden' },
  },

  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
    cell: ({ row }) => {
      const opt = getStateOption(row.original.status)
      return (
        <Badge variant="outline" className={cn('text-xs', opt.badge)}>
          {opt.label}
        </Badge>
      )
    },
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[120px]', label: 'Estado' },
  },

  {
    id: 'dates',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Fechas" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5 text-xs">
        <div className="flex flex-col">
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground/60">Registro</span>
          <span className="text-muted-foreground">{formatDateTime(row.original.createdAt)}</span>
        </div>
        {row.original.updatedAt && (
          <div className="mt-0.5 flex flex-col">
            <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground/60">Actualización</span>
            <span className="text-[11px] text-muted-foreground opacity-70">{formatDateTime(row.original.updatedAt)}</span>
          </div>
        )}
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[160px]', label: 'Fechas' },
  },

  {
    id: 'actions',
    cell: CompanyBankAccountsRowActions,
    meta: { className: 'w-[48px]', label: 'Acciones' },
  },
]
