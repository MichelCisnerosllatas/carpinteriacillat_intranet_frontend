'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type PaginationState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { DataTablePagination } from '@/shared/ui/data-table/pagination'
import { DataTableViewOptions } from '@/shared/ui/data-table/view-options'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { DataTableFilterChips, getDateChips, type FilterChip } from '@/shared/ui/data-table/filter-chips'
import { DataTableFilterPanel } from '@/shared/ui/data-table/filter-panel'
import { useUserDeviceListStore } from '../../stores/useUserDeviceListStore'
import { loadOnEnter } from '@/shared/lib/list-refresh/list-freshness'
import { userDevicesColumns } from './user-devices-columns'
import { UserDevicesError } from '../user-devices-error'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'

const PLATFORM_OPTIONS = [
  { value: 'all',     label: 'Todas las plataformas' },
  { value: 'ios',     label: 'iOS' },
  { value: 'android', label: 'Android' },
  { value: 'web',     label: 'Web' },
  { value: 'desktop', label: 'Desktop' },
]

const DEVICE_TYPE_OPTIONS = [
  { value: 'all',     label: 'Todos los tipos' },
  { value: 'mobile',  label: 'Móvil' },
  { value: 'tablet',  label: 'Tablet' },
  { value: 'desktop', label: 'Escritorio' },
  { value: 'api',     label: 'API / Herramienta' },
  { value: 'unknown', label: 'Desconocido' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos los estados' },
  { value: '1',   label: 'Activa' },
  { value: '0',   label: 'Cerrada' },
]

export function UserDevicesTable() {
  const {
    devices, meta, filters, hasLoaded, isInitialLoading,
    isFetching, isError, message, load, reset,
  } = useUserDeviceListStore()

  const [rowSelection, setRowSelection]         = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting]                   = useState<SortingState>([])
  const [search, setSearch]                     = useState(filters.search ?? '')
  const [status, setStatus]                     = useState<string>('all')
  const [platform, setPlatform]                 = useState<string>('all')
  const [deviceType, setDeviceType]             = useState<string>('all')
  const [dateFrom, setDateFrom]                 = useState(filters.date_from ?? '')
  const [dateTo, setDateTo]                     = useState(filters.date_to ?? '')
  /** true solo mientras hay un fetch disparado por el usuario (filtro/búsqueda/paginación) — no en la carga automática al entrar al módulo. Controla la TableLoadingBar. */
  const [isUserFetching, setIsUserFetching]     = useState(false)

  const pagination = useMemo<PaginationState>(() => ({
    pageIndex: Math.max((filters.page ?? 1) - 1, 0),
    pageSize: filters.per_page ?? 15,
  }), [filters.page, filters.per_page])

  const appliedSearch = useRef(search)

  useEffect(() => { void loadOnEnter(useUserDeviceListStore) }, [])

  // "Buscar" es texto libre: se espera a que el usuario deje de escribir (debounce) antes de
  // disparar la petición y encender la barra, para no parpadear en cada tecla.
  useEffect(() => {
    if (appliedSearch.current === search) return
    appliedSearch.current = search

    const timeout = window.setTimeout(() => {
      setIsUserFetching(true)
      void load({
        search,
        is_active: status === 'all' ? undefined : (Number(status) as 0 | 1),
        platform: platform === 'all' ? undefined : platform,
        device_type: deviceType === 'all' ? undefined : deviceType,
        date_from: dateFrom,
        date_to: dateTo,
        page: 1,
      }).finally(() => setIsUserFetching(false))
    }, 500)
    return () => window.clearTimeout(timeout)
  }, [search])

  // Estado/Plataforma/Tipo/Fecha son acciones discretas (un clic o una selección), no texto
  // que se esté escribiendo: se disparan de inmediato, sin esperar el debounce de "Buscar".
  const applyFilters = (overrides: {
    status?: string
    platform?: string
    deviceType?: string
    dateFrom?: string
    dateTo?: string
  }) => {
    const nextStatus = overrides.status ?? status
    const nextPlatform = overrides.platform ?? platform
    const nextDeviceType = overrides.deviceType ?? deviceType
    const nextDateFrom = overrides.dateFrom ?? dateFrom
    const nextDateTo = overrides.dateTo ?? dateTo
    setIsUserFetching(true)
    void load({
      search,
      is_active: nextStatus === 'all' ? undefined : (Number(nextStatus) as 0 | 1),
      platform: nextPlatform === 'all' ? undefined : nextPlatform,
      device_type: nextDeviceType === 'all' ? undefined : nextDeviceType,
      date_from: nextDateFrom,
      date_to: nextDateTo,
      page: 1,
    }).finally(() => setIsUserFetching(false))
  }

  const handleStatusChange = (value: string) => { setStatus(value); applyFilters({ status: value }) }
  const handlePlatformChange = (value: string) => { setPlatform(value); applyFilters({ platform: value }) }
  const handleDeviceTypeChange = (value: string) => { setDeviceType(value); applyFilters({ deviceType: value }) }
  const handleDateFromChange = (value: string) => { setDateFrom(value); applyFilters({ dateFrom: value }) }
  const handleDateToChange = (value: string) => { setDateTo(value); applyFilters({ dateTo: value }) }
  const handleDatesClear = () => { setDateFrom(''); setDateTo(''); applyFilters({ dateFrom: '', dateTo: '' }) }

  const table = useReactTable({
    data: devices,
    columns: userDevicesColumns,
    pageCount: meta?.last_page ?? 1,
    manualPagination: true,
    state: { sorting, pagination, rowSelection, columnVisibility },
    enableRowSelection: false,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      setIsUserFetching(true)
      void load({ page: next.pageIndex + 1, per_page: next.pageSize }).finally(() => setIsUserFetching(false))
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const resetFilters = () => {
    appliedSearch.current = ''
    setSearch(''); setStatus('all'); setPlatform('all')
    setDeviceType('all'); setDateFrom(''); setDateTo('')
    setIsUserFetching(true)
    void load({
      search: '', is_active: undefined, platform: undefined,
      device_type: undefined, date_from: '', date_to: '', page: 1,
    }).finally(() => setIsUserFetching(false))
  }

  // Vuelve a pedir la lista con los filtros y la página actuales
  const handleRefresh = () => {
    setIsUserFetching(true)
    void load().finally(() => setIsUserFetching(false))
  }

  const hasActiveFilters = search !== '' || status !== 'all' || platform !== 'all' || deviceType !== 'all' || dateFrom !== '' || dateTo !== ''

  // Filtros del panel que están puestos (se muestran como etiquetas bajo la barra)
  const filterChips: FilterChip[] = [
    ...(platform !== 'all'
      ? [{ label: 'Plataforma', value: PLATFORM_OPTIONS.find((o) => o.value === platform)?.label ?? platform, onRemove: () => handlePlatformChange('all') }]
      : []),
    ...(deviceType !== 'all'
      ? [{ label: 'Tipo', value: DEVICE_TYPE_OPTIONS.find((o) => o.value === deviceType)?.label ?? deviceType, onRemove: () => handleDeviceTypeChange('all') }]
      : []),
    ...getDateChips(dateFrom, dateTo, handleDatesClear),
  ]

  if (!hasLoaded && !isInitialLoading) {
    return (
      <CircleProgressIndicatorPage/>
    )
  }

  if (isError) {
    return (
      <UserDevicesError
        title="Error al cargar dispositivos"
        message={message ?? 'No se pudieron cargar los dispositivos.'}
        isLoading={isFetching}
        showRetryButton
        onRetry={async () => { reset(); await load() }}
      />
    )
  }

  return (
    <div className="relative flex flex-1 flex-col gap-4">
      <TableLoadingBar active={isUserFetching} />

      {/* Filtros */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-1 flex-wrap items-end gap-2">

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Buscar</span>
            <Input
              placeholder="Usuario, IP, browser..."
              value={search}
              disabled={isFetching}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-full sm:w-[220px]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Estado</span>
            <Select value={status} disabled={isFetching} onValueChange={handleStatusChange}>
              <SelectTrigger className="h-8 w-full sm:w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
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
              <span className="text-xs text-muted-foreground">Plataforma</span>
              <Select value={platform} disabled={isFetching} onValueChange={handlePlatformChange}>
                <SelectTrigger className="h-8 w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PLATFORM_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Tipo</span>
              <Select value={deviceType} disabled={isFetching} onValueChange={handleDeviceTypeChange}>
                <SelectTrigger className="h-8 w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEVICE_TYPE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </DataTableFilterPanel>

          <div className="flex flex-col justify-end">
            <DataTableFilterActions
              onClear={resetFilters}
              onRefresh={handleRefresh}
              hasActiveFilters={hasActiveFilters}
              isFetching={isFetching}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <DataTableViewOptions table={table} />
        </div>
      </div>

      <DataTableFilterChips chips={filterChips} disabled={isFetching} />

      {/* Tabla */}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="group/row">
                {hg.headers.map((h) => (
                  <TableHead
                    key={h.id}
                    colSpan={h.colSpan}
                    className={cn(
                      'whitespace-nowrap bg-muted',
                      (h.column.columnDef.meta as { className?: string })?.className
                    )}
                  >
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="group/row">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        'bg-background align-middle group-hover/row:bg-muted',
                        (cell.column.columnDef.meta as { className?: string })?.className
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={userDevicesColumns.length} className="h-24 text-center text-muted-foreground">
                  No hay dispositivos para mostrar.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination
        table={table}
        className="mt-auto"
        summary={
          meta
            ? `Mostrando ${meta.from ?? 0} - ${meta.to ?? 0} de ${meta.total ?? 0} registros`
            : 'Sin registros'
        }
      />
    </div>
  )
}
