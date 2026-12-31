'use client'

// Banco de videos: tarjetas con miniatura + filtros (buscar, proveedor, estado, fechas) +
// paginación del servidor + acciones masivas (activar / desactivar / eliminar).
// Se usa TanStack Table solo para la paginación y la selección (las filas se pintan como tarjetas).

import { useEffect, useMemo, useRef, useState } from 'react'
import { type ColumnDef, type PaginationState, type RowSelectionState, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { Film } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { DataTablePagination } from '@/shared/ui/data-table/pagination'
import { DataTableBulkActions } from '@/shared/ui/data-table/bulk-actions'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { DataTableFilterChips, getDateChips, type FilterChip } from '@/shared/ui/data-table/filter-chips'
import { DataTableFilterPanel } from '@/shared/ui/data-table/filter-panel'
import { toastError, toastSuccess } from '@/shared/lib/toast'
import { swalDeleteConfirm } from '@/shared/lib/swal'
import { ErrorState } from '@/widgets/error/error-state'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import { useCan } from '@/features/auth/hooks/usePermission'
import { useVideoListStore } from '../../stores/useVideoListStore'
import { loadOnEnter } from '@/shared/lib/list-refresh/list-freshness'
import { useVideoDeleteStore } from '../../stores/useVideoDeleteStore'
import { VIDEO_SOURCES, VIDEO_STATES } from '../../data/data'
import type { Video } from '../../data/schema'
import type { VideoSource } from '../../model/videoget.dto'
import { VideoCard } from './video-card'

const ALL = 'all'

// Sin columnas visibles: la tabla solo maneja paginación y selección
const COLUMNS: ColumnDef<Video>[] = [{ id: 'id', accessorKey: 'id' }]

type FilterOverrides = { source?: string; state?: string; dateFrom?: string; dateTo?: string }

export function VideosGrid() {
  const { items, meta, filters, hasLoaded, isInitialLoading, isFetching, isError, message, load, reset } = useVideoListStore()
  const { bulkToggleState, bulkDeleteItems } = useVideoDeleteStore()

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [search, setSearch]     = useState(filters.search ?? '')
  const [source, setSource]     = useState<string>(filters.source ?? ALL)
  const [state, setState]       = useState<string>(filters.state !== undefined ? String(filters.state) : ALL)
  const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')
  const [dateTo, setDateTo]     = useState(filters.date_to ?? '')
  const [isBulkLoading, setIsBulkLoading] = useState(false)
  /** true solo mientras hay un fetch disparado por el usuario. Controla la TableLoadingBar. */
  const [isUserFetching, setIsUserFetching] = useState(false)
  const appliedSearch = useRef(search)

  // Acciones masivas según permisos (ver ROLES_Y_PERMISOS.md)
  const canState = useCan('videos.state')
  const canDelete = useCan('videos.delete')
  const canBulk = canState || canDelete

  const pagination = useMemo<PaginationState>(() => ({
    pageIndex: Math.max((filters.page ?? 1) - 1, 0),
    pageSize: filters.per_page ?? 12,
  }), [filters.page, filters.per_page])

  useEffect(() => { void loadOnEnter(useVideoListStore) }, [])

  const runLoad = (params: Parameters<typeof load>[0]) => {
    setIsUserFetching(true)
    setRowSelection({})
    void load(params).finally(() => setIsUserFetching(false))
  }

  const buildParams = (o: FilterOverrides = {}) => {
    const s = o.source ?? source
    const st = o.state ?? state
    return {
      search,
      source: s === ALL ? undefined : (s as VideoSource),
      state: st === ALL ? undefined : Number(st),
      date_from: o.dateFrom ?? dateFrom,
      date_to: o.dateTo ?? dateTo,
      page: 1,
    }
  }

  // "Buscar" es texto libre: debounce de 500 ms
  useEffect(() => {
    if (appliedSearch.current === search) return
    appliedSearch.current = search
    const t = window.setTimeout(() => runLoad(buildParams()), 500)
    return () => window.clearTimeout(t)
  }, [search])

  const table = useReactTable({
    data: items,
    columns: COLUMNS,
    getRowId: (row) => String(row.id),
    pageCount: meta?.last_page ?? 1,
    manualPagination: true,
    state: { pagination, rowSelection },
    enableRowSelection: canBulk,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      runLoad({ page: next.pageIndex + 1, per_page: next.pageSize })
    },
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
  })

  const selectedIds = table.getSelectedRowModel().rows.map((r) => r.original.id)
  const selectedCount = selectedIds.length

  const hasActiveFilters = search !== '' || source !== ALL || state !== ALL || dateFrom !== '' || dateTo !== ''

  const handleSourceChange = (value: string) => { setSource(value); runLoad(buildParams({ source: value })) }
  const handleDateFromChange = (value: string) => { setDateFrom(value); runLoad(buildParams({ dateFrom: value })) }
  const handleDateToChange = (value: string) => { setDateTo(value); runLoad(buildParams({ dateTo: value })) }
  const handleDatesClear = () => { setDateFrom(''); setDateTo(''); runLoad(buildParams({ dateFrom: '', dateTo: '' })) }

  // Filtros del panel que están puestos (se muestran como etiquetas bajo la barra)
  const filterChips: FilterChip[] = [
    ...(source !== ALL
      ? [{ label: 'Origen', value: VIDEO_SOURCES.find((o) => o.value === source)?.label ?? source, onRemove: () => handleSourceChange(ALL) }]
      : []),
    ...getDateChips(dateFrom, dateTo, handleDatesClear),
  ]

  const resetFilters = () => {
    appliedSearch.current = ''
    setSearch(''); setSource(ALL); setState(ALL); setDateFrom(''); setDateTo('')
    runLoad({ search: '', source: undefined, state: undefined, date_from: '', date_to: '', page: 1 })
  }

  const handleBulkState = async (newState: number) => {
    setIsBulkLoading(true)
    const ok = await bulkToggleState(selectedIds, newState)
    if (ok) {
      toastSuccess(newState === 1 ? 'Videos activados' : 'Videos desactivados', `${selectedCount} video(s) actualizados.`)
      table.resetRowSelection()
    } else {
      toastError('Error', useVideoDeleteStore.getState().error ?? 'No se pudieron actualizar todos los videos.')
    }
    setIsBulkLoading(false)
  }

  const handleBulkDelete = async () => {
    await swalDeleteConfirm(
      `¿Eliminar ${selectedCount} video(s)?`,
      'Los videos subidos se borran también del servidor. Los que se usan en algún trabajo no se eliminan.',
      async ({ close, showError }) => {
        const ok = await bulkDeleteItems(selectedIds)
        if (ok) {
          toastSuccess('Eliminados', `${selectedCount} video(s) eliminado(s).`)
          table.resetRowSelection()
          close()
        } else {
          table.resetRowSelection()
          showError(useVideoDeleteStore.getState().error ?? 'No se pudieron eliminar todos los videos.')
        }
      },
      { title: 'Eliminando...' },
    )
  }

  if (!hasLoaded && !isInitialLoading) return <CircleProgressIndicatorPage />

  if (isError) {
    return (
      <ErrorState
        isPrimaryLoading={isFetching}
        title="Error al cargar los videos"
        message={message ?? undefined}
        primaryLabel="Reintentar"
        onPrimaryAction={() => { reset(); void load() }}
      />
    )
  }

  const rows = table.getRowModel().rows

  return (
    <div className="relative flex flex-1 flex-col gap-4">
      <TableLoadingBar active={isUserFetching} />

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Buscar</span>
          <Input placeholder="Nombre, título..." value={search} disabled={isFetching} onChange={(e) => setSearch(e.target.value)} className="h-8 w-full sm:w-[220px]" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Estado</span>
          <Select value={state} disabled={isFetching} onValueChange={(v) => { setState(v); runLoad(buildParams({ state: v })) }}>
            <SelectTrigger className="h-8 w-full sm:w-[145px]"><SelectValue placeholder="Estado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todos los estados</SelectItem>
              {VIDEO_STATES.map((s) => <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <DataTableFilterPanel
          activeCount={filterChips.length}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateFromChange={handleDateFromChange}
          onDateToChange={handleDateToChange}
          disabled={isFetching}
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Origen</span>
            <Select value={source} disabled={isFetching} onValueChange={handleSourceChange}>
              <SelectTrigger className="h-8 w-full"><SelectValue placeholder="Origen" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos los orígenes</SelectItem>
                {VIDEO_SOURCES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </DataTableFilterPanel>
        <DataTableFilterActions onClear={resetFilters} onRefresh={() => runLoad({})} hasActiveFilters={hasActiveFilters} isFetching={isFetching} />
      </div>

      <DataTableFilterChips chips={filterChips} disabled={isFetching} />

      {rows.length === 0 ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-center text-sm text-muted-foreground">
          <Film className="size-8" />
          {hasActiveFilters ? 'No hay videos con esos filtros.' : 'Todavía no hay videos en el banco.'}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-4">
          {rows.map((row) => (
            <VideoCard
              key={row.id}
              video={row.original}
              selectable={canBulk}
              selected={row.getIsSelected()}
              onToggleSelect={() => row.toggleSelected()}
              dimmed={selectedCount > 0}
            />
          ))}
        </div>
      )}

      <DataTablePagination table={table} className="mt-auto"
        summary={meta ? `Mostrando ${meta.from ?? 0} - ${meta.to ?? 0} de ${meta.total ?? 0} videos` : 'Sin registros'}
      />

      <DataTableBulkActions
        selectedCount={selectedCount}
        isLoading={isBulkLoading}
        onActivate={canState ? () => handleBulkState(1) : undefined}
        onDeactivate={canState ? () => handleBulkState(0) : undefined}
        onDelete={canDelete ? handleBulkDelete : undefined}
        onClear={() => table.resetRowSelection()}
      />
    </div>
  )
}
