'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type PaginationState, type SortingState, type VisibilityState,
  flexRender, getCoreRowModel, getSortedRowModel, useReactTable,
} from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { DataTablePagination } from '@/shared/ui/data-table/pagination'
import { DataTableViewOptions } from '@/shared/ui/data-table/view-options'
import { DataTableBulkActions } from '@/shared/ui/data-table/bulk-actions'
import { useCan } from '@/features/auth/hooks/usePermission'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { VISIBILITY_STATES } from '@/shared/config/entity-states'
import { toastError, toastSuccess } from '@/shared/lib/toast'
import { swalDeleteConfirm } from '@/shared/lib/swal'
import { SECTION_ITEM_TYPES } from '../../data/data'
import { useSectionItemListStore } from '../../stores/useSectionItemListStore'
import { loadOnEnter } from '@/shared/lib/list-refresh/list-freshness'
import { useSectionItemDeleteStore } from '../../stores/useSectionItemDeleteStore'
import { getSectionItemsColumns } from './section-items-columns'
import { ErrorState } from '@/widgets/error/error-state'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'

interface SectionItemsTableProps {
  /** Cuando viene, la tabla queda fija a esta sección (uso embebido, ej. en el detalle de Section) — el filtro de sección no se muestra en la UI, se aplica siempre en el load(). */
  idSection?: number
  /** `type_section.web_settings.items_delete` — oculta "Eliminar" (por fila y masivo). Default
   * `true` (comportamiento de siempre). Crear se controla aparte, ocultando el botón "Nuevo
   * item" en `SectionDetailItemsTab`. */
  canDelete?: boolean
  /** `type_section.web_settings.items_reorder` — oculta la columna "Orden". Default `true`
   * (comportamiento de siempre). */
  canReorder?: boolean
}

export function SectionItemsTable({ idSection, canDelete = true, canReorder = true }: SectionItemsTableProps) {
  const {
    items, meta, filters, hasLoaded, isInitialLoading, isFetching, isError, message,
    load, reset,
  } = useSectionItemListStore()
  const { bulkToggleState, bulkDeleteItems } = useSectionItemDeleteStore()

  // Acciones masivas solo si tiene permiso (ver ROLES_Y_PERMISOS.md)
  const canStatePerm = useCan('section_items.state')
  const canDeletePerm = useCan('section_items.delete')
  const canBulk = canStatePerm || (canDelete && canDeletePerm)

  const columns = useMemo(() => {
    const cols = getSectionItemsColumns({ hideDelete: !canDelete, hideOrder: !canReorder })
    // Sin acciones masivas no tiene sentido la columna de selección
    return canBulk ? cols : cols.filter((c) => c.id !== 'select')
  }, [canDelete, canReorder, canBulk])

  const [rowSelection, setRowSelection]         = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting]                   = useState<SortingState>([])
  const [search, setSearch]                     = useState(filters.search ?? '')
  const [type, setType]                         = useState<string>(filters.type ?? 'all')
  const [state, setState]                       = useState<string>(filters.state !== undefined ? String(filters.state) : 'all')
  const [isBulkLoading, setIsBulkLoading]       = useState(false)
  /** true solo mientras hay un fetch disparado por el usuario (filtro/búsqueda/paginación) — no en la carga automática al entrar al módulo. Controla la TableLoadingBar. */
  const [isUserFetching, setIsUserFetching]     = useState(false)

  const pagination = useMemo<PaginationState>(() => ({
    pageIndex: Math.max((filters.page ?? 1) - 1, 0),
    pageSize: filters.per_page ?? 10,
  }), [filters.page, filters.per_page])

  const appliedSearch = useRef(search)

  useEffect(() => { void loadOnEnter(useSectionItemListStore, { id_section: idSection, page: 1 }) }, [idSection])

  // "Buscar" es texto libre: se espera a que el usuario deje de escribir (debounce) antes de
  // disparar la petición y encender la barra, para no parpadear en cada tecla.
  useEffect(() => {
    if (appliedSearch.current === search) return
    appliedSearch.current = search

    const t = window.setTimeout(() => {
      setIsUserFetching(true)
      void load({ id_section: idSection, search, type: type === 'all' ? undefined : type, state: state === 'all' ? undefined : Number(state), page: 1 }).finally(() => setIsUserFetching(false))
    }, 500)
    return () => window.clearTimeout(t)
  }, [search])

  // Tipo/Estado son acciones discretas (una selección), no texto que se esté escribiendo: se
  // disparan de inmediato, sin esperar el debounce de "Buscar".
  const applyFilters = (overrides: { type?: string; state?: string }) => {
    const nextType = overrides.type ?? type
    const nextState = overrides.state ?? state
    setIsUserFetching(true)
    void load({ id_section: idSection, search, type: nextType === 'all' ? undefined : nextType, state: nextState === 'all' ? undefined : Number(nextState), page: 1 }).finally(() => setIsUserFetching(false))
  }

  const handleTypeChange = (value: string) => { setType(value); applyFilters({ type: value }) }
  const handleStateChange = (value: string) => { setState(value); applyFilters({ state: value }) }

  const table = useReactTable({
    data: items,
    columns,
    pageCount: meta?.last_page ?? 1,
    manualPagination: true,
    state: { sorting, pagination, rowSelection, columnVisibility },
    enableRowSelection: canBulk,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      setIsUserFetching(true)
      void load({ id_section: idSection, page: next.pageIndex + 1, per_page: next.pageSize }).finally(() => setIsUserFetching(false))
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const selectedRows  = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length

  const resetFilters = () => {
    appliedSearch.current = ''
    setSearch(''); setType('all'); setState('all')
    setIsUserFetching(true)
    void load({ id_section: idSection, search: '', type: undefined, state: undefined, page: 1 }).finally(() => setIsUserFetching(false))
  }

  // Vuelve a pedir la lista con los filtros y la página actuales
  const handleRefresh = () => {
    setIsUserFetching(true)
    void load().finally(() => setIsUserFetching(false))
  }

  const hasActiveFilters = search !== '' || type !== 'all' || state !== 'all'

  const handleBulkActivate = async () => {
    setIsBulkLoading(true)
    try {
      const ids = selectedRows.map((r) => r.original.id)
      const ok  = await bulkToggleState(ids, 1)
      if (ok) { toastSuccess('Activados', `${selectedCount} registro(s) activado(s).`); table.resetRowSelection() }
      else toastError('Error', 'No se pudieron activar todos los registros.')
    } finally { setIsBulkLoading(false) }
  }

  const handleBulkDeactivate = async () => {
    setIsBulkLoading(true)
    try {
      const ids = selectedRows.map((r) => r.original.id)
      const ok  = await bulkToggleState(ids, 0)
      if (ok) { toastSuccess('Desactivados', `${selectedCount} registro(s) desactivado(s).`); table.resetRowSelection() }
      else toastError('Error', 'No se pudieron desactivar todos los registros.')
    } finally { setIsBulkLoading(false) }
  }

  const handleBulkDelete = async () => {
    await swalDeleteConfirm(
      `¿Eliminar ${selectedCount} registro(s)?`, 'Esta acción no se puede deshacer.',
      async ({ close, showError }) => {
        const ids = selectedRows.map((r) => r.original.id)
        const ok  = await bulkDeleteItems(ids)
        if (ok) {
          toastSuccess('Eliminados', `${selectedCount} registro(s) eliminado(s).`)
          table.resetRowSelection()
          close()
        } else {
          showError('No se pudieron eliminar todos los registros.')
        }
      },
      { title: 'Eliminando...' }
    )
  }

  if (!hasLoaded && !isInitialLoading) {
    return (
      <CircleProgressIndicatorPage/>
    )
  }

  if (isError) {
    return (
      <ErrorState
        isPrimaryLoading={isFetching}
        title='Error'
        message={message?.toString()}
        primaryLabel="Reintentar"
        onPrimaryAction={() => {
          reset();
          void load({ id_section: idSection })
        }}
      />
    )
  }

  return (
    <div className="relative flex flex-1 flex-col gap-4">
      <TableLoadingBar active={isUserFetching} />

      <div className="flex items-end justify-between gap-2">
        <div className="flex flex-1 flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Buscar</span>
            <Input placeholder="Título, label, clave..." value={search} disabled={isFetching} onChange={(e) => setSearch(e.target.value)} className="h-8 w-full sm:w-[220px]" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Tipo</span>
            <Select value={type} disabled={isFetching} onValueChange={handleTypeChange}>
              <SelectTrigger className="h-8 w-full sm:w-[160px]"><SelectValue placeholder="Tipo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los tipos</SelectItem>
                {SECTION_ITEM_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Estado</span>
            <Select value={state} disabled={isFetching} onValueChange={handleStateChange}>
              <SelectTrigger className="h-8 w-full sm:w-[155px]"><SelectValue placeholder="Estado" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                {VISIBILITY_STATES.map((s) => <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col justify-end">
            <DataTableFilterActions
              onClear={resetFilters}
              onRefresh={handleRefresh}
              hasActiveFilters={hasActiveFilters}
              isFetching={isFetching}
            />
          </div>
        </div>
        <DataTableViewOptions table={table} />
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id} colSpan={h.colSpan} className={cn('bg-muted/50 text-xs', (h.column.columnDef.meta as any)?.className)}>
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className={cn('transition-colors', selectedCount > 0 && !row.getIsSelected() && 'opacity-50')}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cn('py-2', (cell.column.columnDef.meta as any)?.className)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-20 text-center text-sm text-muted-foreground">
                  No hay registros para mostrar.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination table={table} className="mt-auto"
        summary={meta ? `Mostrando ${meta.from ?? 0} - ${meta.to ?? 0} de ${meta.total ?? 0} registros` : 'Sin registros'}
      />

      <DataTableBulkActions
        selectedCount={selectedCount}
        isLoading={isBulkLoading}
        onActivate={canStatePerm ? handleBulkActivate : undefined}
        onDeactivate={canStatePerm ? handleBulkDeactivate : undefined}
        onDelete={canDelete && canDeletePerm ? handleBulkDelete : undefined}
        onClear={() => table.resetRowSelection()}
      />
    </div>
  )
}
