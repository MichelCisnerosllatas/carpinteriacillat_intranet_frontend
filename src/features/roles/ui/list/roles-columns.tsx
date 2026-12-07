import Link from 'next/link'
import { Lock } from 'lucide-react'
import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/ui/data-table/column-header'
import { roleStatusBadge } from '../../data/data'
import type { Role } from '../../data/schema'
import { RolesRowActions } from './roles-row-actions'
import { formatDateTime } from '@/shared/lib/date'

export const rolesColumns: ColumnDef<Role>[] = [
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
        // Los roles del sistema no se pueden seleccionar (no aplican las acciones masivas)
        disabled={!row.getCanSelect()}
        aria-label="Seleccionar fila"
        className="translate-y-0.5"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: { className: cn('inset-s-0 z-20 w-[48px] bg-background max-md:sticky') },
  },

  {
    id: 'data',
    accessorFn: (row) => `${row.name} ${row.description ?? ''}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Rol" />,
    cell: ({ row }) => {
      const role = row.original
      return (
        <div className="flex min-w-[280px] max-w-[480px] flex-col gap-1 py-2 text-xs leading-5">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/roles/${role.id}`} className="font-semibold text-primary hover:underline">{role.name}</Link>
            {role.isSystem && (
              <Badge variant="secondary" className="gap-1">
                <Lock className="size-3" /> Sistema
              </Badge>
            )}
          </div>
          {role.description && (
            <span className="text-muted-foreground">{role.description}</span>
          )}
        </div>
      )
    },
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'min-w-[280px]', label: 'Rol' },
  },

  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
    cell: ({ row }) => {
      const badgeColor = roleStatusBadge.get(row.original.status)
      return (
        <Badge variant="outline" className={cn('capitalize', badgeColor)}>
          {row.original.statusLabel}
        </Badge>
      )
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
    enableSorting: true,
    enableHiding: true,
    meta: { label: 'Estado' },
  },

  {
    id: 'dates',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Fechas" />,
    cell: ({ row }) => {
      const role = row.original
      return (
        <div className="flex w-[160px] flex-col gap-1 text-xs leading-5">
          <div className="flex flex-col">
            <span className="text-muted-foreground">Creado</span>
            <span className="font-medium text-foreground">{formatDateTime(role.createdAt)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-muted-foreground">Modificado</span>
            <span className="font-medium text-foreground">{formatDateTime(role.updatedAt)}</span>
          </div>
        </div>
      )
    },
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[170px] min-w-[170px]', label: 'Fechas' },
  },

  {
    id: 'actions',
    cell: RolesRowActions,
    meta: { label: 'Acciones' },
  },
]
