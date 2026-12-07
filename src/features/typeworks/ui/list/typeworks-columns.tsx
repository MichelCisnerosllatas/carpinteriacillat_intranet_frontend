import Link from 'next/link'
import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/ui/data-table/column-header'
import { getStateOption } from '@/shared/config/entity-states'
import type { TypeWork } from '../../data/schema'
import { TypeWorksRowActions } from './typeworks-row-actions'
import { formatDateTime } from '@/shared/lib/date'

export const typeworksColumns: ColumnDef<TypeWork>[] = [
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
    accessorFn: (row) => `${row.name} ${row.key}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tipo de trabajo" />,
    cell: ({ row }) => (
      <div className="flex min-w-[180px] flex-col gap-1 py-1.5">
        <Link href={`/typeworks/${row.original.id}`} className="text-sm font-medium leading-none text-primary hover:underline">{row.original.name}</Link>
        <span className="w-fit rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{row.original.key}</span>
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { label: 'Tipo de trabajo' },
  },

  {
    id: 'description',
    accessorFn: (row) => row.description ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Descripción" />,
    cell: ({ row }) => (
      <span className="line-clamp-2 max-w-[320px] text-xs text-muted-foreground" title={row.original.description ?? undefined}>
        {row.original.description || '—'}
      </span>
    ),
    enableSorting: false,
    enableHiding: true,
    meta: { label: 'Descripción' },
  },

  {
    id: 'webWorksCount',
    accessorKey: 'webWorksCount',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Trabajos" />,
    cell: ({ row }) => (
      <Badge variant="secondary" className="text-xs tabular-nums">{row.original.webWorksCount}</Badge>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[100px]', label: 'Trabajos' },
  },

  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
    cell: ({ row }) => {
      const opt = getStateOption(row.original.stateValue)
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
          <span className="text-[10px] font-medium text-muted-foreground/60 uppercase tracking-wide">Registro</span>
          <span className="text-muted-foreground">{formatDateTime(row.original.createdAt)}</span>
        </div>
        {row.original.updatedAt && (
          <div className="flex flex-col mt-0.5">
            <span className="text-[10px] font-medium text-muted-foreground/60 uppercase tracking-wide">Actualización</span>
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
    cell: TypeWorksRowActions,
    meta: { className: 'w-[48px]', label: 'Acciones' },
  },
]
