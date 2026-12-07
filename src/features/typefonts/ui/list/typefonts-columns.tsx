import { useEffect } from 'react'
import Link from 'next/link'
import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/ui/data-table/column-header'
import { getStateOption } from '@/shared/config/entity-states'
import { fontFamilyStyle, loadGoogleFont } from '../../lib/load-google-font'
import type { TypeFont } from '../../data/schema'
import { TypeFontsRowActions } from './typefonts-row-actions'
import { formatDateTime } from '@/shared/lib/date'

function TypeFontNameCell({ font }: { font: TypeFont }) {
  useEffect(() => { loadGoogleFont(font.name) }, [font.name])

  return (
    <div className="flex min-w-[200px] flex-col gap-0.5 py-1.5">
      <Link href={`/typefonts/${font.id}`} className="text-sm font-medium leading-none text-primary hover:underline" style={fontFamilyStyle(font.name)}>{font.name}</Link>
      {font.description && (
        <span className="text-xs text-muted-foreground">{font.description}</span>
      )}
    </div>
  )
}

export const typefontsColumns: ColumnDef<TypeFont>[] = [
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
    accessorFn: (row) => `${row.name} ${row.description ?? ''}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tipografía" />,
    cell: ({ row }) => <TypeFontNameCell font={row.original} />,
    enableSorting: true,
    enableHiding: true,
    meta: { label: 'Tipografía' },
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
    cell: TypeFontsRowActions,
    meta: { className: 'w-[48px]', label: 'Acciones' },
  },
]
