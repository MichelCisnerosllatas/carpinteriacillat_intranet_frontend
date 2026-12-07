import Link from 'next/link'
import { type ColumnDef } from '@tanstack/react-table'
import { Sofa, Star } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/ui/data-table/column-header'
import { formatTestimonyRating, getTestimonyStateOption } from '../../data/data'
import type { Testimony } from '../../data/schema'
import { TestimonyRowActions } from './testimony-row-actions'
import { formatDateTime } from '@/shared/lib/date'

interface TestimonyColumnsOptions {
  hideDelete?: boolean
}

export const getTestimonyColumns = ({ hideDelete }: TestimonyColumnsOptions = {}): ColumnDef<Testimony>[] => [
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
    accessorFn: (row) => `${row.name} ${row.role ?? ''} ${row.city ?? ''}`,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Testimonio" />,
    cell: ({ row }) => (
      <div className="flex min-w-[200px] flex-col gap-0.5 py-1.5">
        <Link href={`/testimony/${row.original.id}`} className="text-sm font-medium leading-none text-primary hover:underline">
          {row.original.name}
        </Link>
        {(row.original.role || row.original.city) && (
          <span className="text-xs text-muted-foreground truncate max-w-[260px]">
            {[row.original.role, row.original.city].filter(Boolean).join(' · ')}
          </span>
        )}
      </div>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { label: 'Testimonio' },
  },

  {
    id: 'section',
    accessorFn: (row) => row.sectionName ?? row.idSection,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Sección" />,
    cell: ({ row }) => (
      <Badge variant="secondary" className="text-xs font-normal">
        {row.original.sectionName ?? `Sección #${row.original.idSection}`}
      </Badge>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[140px]', label: 'Sección' },
  },

  {
    // Trabajo de la galería web al que pertenece la reseña ("—" = reseña general)
    id: 'webWork',
    accessorFn: (row) => row.webWorkTitle ?? '',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Trabajo" />,
    cell: ({ row }) => row.original.webWorkTitle
      ? (
        <span className="flex max-w-[180px] items-center gap-1 text-xs">
          <Sofa className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{row.original.webWorkTitle}</span>
        </span>
      )
      : <span className="text-xs text-muted-foreground">—</span>,
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[160px]', label: 'Trabajo' },
  },

  {
    id: 'rating',
    accessorFn: (row) => row.rating ?? 0,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Valoración" />,
    cell: ({ row }) => (
      <Badge variant="outline" className="gap-1 font-mono text-xs">
        <Star className="size-3 fill-amber-400 text-amber-400" />
        {formatTestimonyRating(row.original.rating)}
      </Badge>
    ),
    enableSorting: true,
    enableHiding: true,
    meta: { className: 'w-[100px]', label: 'Valoración' },
  },

  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
    cell: ({ row }) => {
      // Muestra también "Pendiente" (reseña de la web por aprobar)
      const opt = getTestimonyStateOption(row.original.stateValue)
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
    id: 'visibleOnWeb',
    accessorFn: (row) => row.isVisibleOnWeb,
    header: ({ column }) => <DataTableColumnHeader column={column} title="En el sitio web" />,
    cell: ({ row }) => {
      const visible = row.original.isVisibleOnWeb
      if (visible === null) return <span className="text-xs text-muted-foreground">—</span>
      return (
        <Badge
          variant="outline"
          className={cn(
            'text-xs',
            visible ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-muted-foreground/20 text-muted-foreground'
          )}
        >
          {visible ? 'Visible' : 'Oculto'}
        </Badge>
      )
    },
    enableSorting: false,
    enableHiding: true,
    meta: { className: 'w-[120px]', label: 'En el sitio web' },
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
    cell: ({ row }) => <TestimonyRowActions row={row} hideDelete={hideDelete} />,
    meta: { className: 'w-[48px]', label: 'Acciones' },
  },
]

/**
 * Igual que `getTestimonyColumns` pero sin la columna "Sección" — se usa cuando la tabla está
 * embebida dentro del tab de una sección concreta (`idSection` fijo), donde repetir el nombre de
 * la sección en cada fila no aporta nada.
 */
export const getTestimonyScopedColumns = (opts: TestimonyColumnsOptions = {}): ColumnDef<Testimony>[] =>
  getTestimonyColumns(opts).filter((c) => c.id !== 'section')
