// src/features/users/ui/list/users-table.tsx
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
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { DataTableFilterChips, getDateChips, type FilterChip } from '@/shared/ui/data-table/filter-chips'
import { DataTableFilterPanel } from '@/shared/ui/data-table/filter-panel'
import { ENTITY_STATES } from '@/shared/config/entity-states'
import { swalDeleteConfirm } from '@/shared/lib/swal'
import { toastError, toastSuccess } from '@/shared/lib/toast'
import { useUserListStore } from '@/features/users/stores/useUserListStore'
import { loadOnEnter } from '@/shared/lib/list-refresh/list-freshness'
import { useUserDeleteStore } from '../../stores/useUserDeleteStore'
import { useCan } from '@/features/auth/hooks/usePermission'
import { UsersError } from '../users-error'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import { usersColumns } from './users-columns'

export function UsersTable() {
  const { users, meta, filters, hasLoaded, isInitialLoading, isFetching, isError, message, load, reset } = useUserListStore()

  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [search, setSearch] = useState(filters.search ?? '')
  const [isBulkLoading, setIsBulkLoading] = useState(false)
  /** true solo mientras hay un fetch disparado por el usuario (filtro/búsqueda/paginación) — no en la carga automática al entrar al módulo. Controla la TableLoadingBar. */
  const [isUserFetching, setIsUserFetching] = useState(false)

  const [state, setState] = useState<string>(filters.state !== undefined ? String(filters.state) : 'all')
  const [role, setRole] = useState<string>(filters.role !== undefined ? String(filters.role) : 'all')
  const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')
  const [dateTo, setDateTo] = useState(filters.date_to ?? '')

  const pagination = useMemo<PaginationState>(() => ({
    pageIndex: Math.max((filters.page ?? 1) - 1, 0),
    pageSize: filters.per_page ?? 10,
  }), [filters.page, filters.per_page])

  const roleOptions = [
    { label: 'Administrador', value: '1' },
  ]

  const { bulkToggleState, bulkDeleteItems } = useUserDeleteStore()

  // Acciones masivas según permisos (ver ROLES_Y_PERMISOS.md)
  const canState = useCan('users.state')
  const canDelete = useCan('users.delete')
  const canBulk = canState || canDelete
  // Sin acciones masivas permitidas, ocultamos la columna de selección
  const columns = useMemo(
    () => (canBulk ? usersColumns : usersColumns.filter((c) => c.id !== 'select')),
    [canBulk],
  )

  const appliedSearch = useRef(search)

  useEffect(() => {
    void loadOnEnter(useUserListStore)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // "Buscar" es texto libre: se espera a que el usuario deje de escribir (debounce) antes de
  // disparar la petición y encender la barra, para no parpadear en cada tecla.
  useEffect(() => {
    if (appliedSearch.current === search) return
    appliedSearch.current = search

    const timeout = window.setTimeout(() => {
      setIsUserFetching(true)
      void load({
        search,
        state: state === 'all' ? undefined : Number(state),
        role: role === 'all' ? undefined : Number(role),
        date_from: dateFrom,
        date_to: dateTo,
        page: 1,
      }).finally(() => setIsUserFetching(false))
    }, 500)

    return () => window.clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  // Estado/Rol/Fecha son acciones discretas (un clic o una selección), no texto que se esté
  // escribiendo: se disparan de inmediato, sin esperar el debounce de "Buscar".
  const applyFilters = (overrides: { state?: string; role?: string; dateFrom?: string; dateTo?: string }) => {
    const nextState = overrides.state ?? state
    const nextRole = overrides.role ?? role
    const nextDateFrom = overrides.dateFrom ?? dateFrom
    const nextDateTo = overrides.dateTo ?? dateTo
    setIsUserFetching(true)
    void load({
      search,
      state: nextState === 'all' ? undefined : Number(nextState),
      role: nextRole === 'all' ? undefined : Number(nextRole),
      date_from: nextDateFrom,
      date_to: nextDateTo,
      page: 1,
    }).finally(() => setIsUserFetching(false))
  }

  const handleStateChange = (value: string) => { setState(value); applyFilters({ state: value }) }
  const handleRoleChange = (value: string) => { setRole(value); applyFilters({ role: value }) }
  const handleDateFromChange = (value: string) => { setDateFrom(value); applyFilters({ dateFrom: value }) }
  const handleDateToChange = (value: string) => { setDateTo(value); applyFilters({ dateTo: value }) }
  const handleDatesClear = () => { setDateFrom(''); setDateTo(''); applyFilters({ dateFrom: '', dateTo: '' }) }

  const table = useReactTable({
    data: users,
    columns,
    pageCount: meta?.last_page ?? 1,
    manualPagination: true,
    state: { sorting, pagination, rowSelection, columnVisibility },
    enableRowSelection: canBulk,
    onPaginationChange: (updater) => {
      const nextPagination = typeof updater === 'function' ? updater(pagination) : updater

      setIsUserFetching(true)
      void load({
        page: nextPagination.pageIndex + 1,
        per_page: nextPagination.pageSize,
      }).finally(() => setIsUserFetching(false))
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length

  const resetFilters = () => {
    appliedSearch.current = ''
    setSearch('')
    setState('all')
    setRole('all')
    setDateFrom('')
    setDateTo('')

    setIsUserFetching(true)
    void load({
      search: '',
      state: undefined,
      role: undefined,
      date_from: '',
      date_to: '',
      page: 1,
    }).finally(() => setIsUserFetching(false))
  }

  // Vuelve a pedir la lista con los filtros y la página actuales
  const handleRefresh = () => {
    setIsUserFetching(true)
    void load().finally(() => setIsUserFetching(false))
  }

  const hasActiveFilters = search !== '' || state !== 'all' || role !== 'all' || dateFrom !== '' || dateTo !== ''

  // Filtros del panel que están puestos (se muestran como etiquetas bajo la barra)
  const filterChips: FilterChip[] = [
    ...(role !== 'all'
      ? [{ label: 'Rol', value: roleOptions.find((o) => o.value === role)?.label ?? role, onRemove: () => handleRoleChange('all') }]
      : []),
    ...getDateChips(dateFrom, dateTo, handleDatesClear),
  ]

  const handleBulkActivate = async () => {
    setIsBulkLoading(true)
    try {
      const rows = selectedRows.map((r) => ({ id: r.original.id }))
      const ok = await bulkToggleState(rows, 1)
      if (ok) { toastSuccess('Activados', `${selectedCount} usuario(s) activado(s).`); table.resetRowSelection() }
      else toastError('Error', 'No se pudieron activar todos los usuarios.')
    } finally { setIsBulkLoading(false) }
  }

  const handleBulkDeactivate = async () => {
    setIsBulkLoading(true)
    try {
      const rows = selectedRows.map((r) => ({ id: r.original.id }))
      const ok = await bulkToggleState(rows, 0)
      if (ok) { toastSuccess('Desactivados', `${selectedCount} usuario(s) desactivado(s).`); table.resetRowSelection() }
      else toastError('Error', 'No se pudieron desactivar todos los usuarios.')
    } finally { setIsBulkLoading(false) }
  }

  const handleBulkDelete = async () => {
    await swalDeleteConfirm(
      `¿Eliminar ${selectedCount} usuario(s)?`, 'Esta acción no se puede deshacer.',
      async ({ close, showError }) => {
        const ids = selectedRows.map((r) => r.original.id)
        const ok = await bulkDeleteItems(ids)
        if (ok) {
          toastSuccess('Eliminados', `${selectedCount} usuario(s) eliminado(s).`)
          table.resetRowSelection()
          close()
        } else {
          showError('No se pudieron eliminar todos los usuarios.')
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
      <UsersError
        title="Error al cargar usuarios"
        message={message ?? 'No se pudieron cargar los usuarios'}
        isLoading={isFetching}
        showRetryButton={true}
        onRetry={async () => {
          reset();
          await load();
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
            <Input placeholder="Nombre o correo..." value={search} disabled={isFetching} onChange={(e) => setSearch(e.target.value)} className="h-8 w-full sm:w-[220px]" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Estado</span>
            <Select value={state} disabled={isFetching} onValueChange={handleStateChange}>
              <SelectTrigger className="h-8 w-full sm:w-[155px]"><SelectValue placeholder="Estado" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                {ENTITY_STATES.map((s) => <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>)}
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
              <span className="text-xs text-muted-foreground">Rol</span>
              <Select value={role} disabled={isFetching} onValueChange={handleRoleChange}>
                <SelectTrigger className="h-8 w-full"><SelectValue placeholder="Rol" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los roles</SelectItem>
                  {roleOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                  ))}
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
        <DataTableViewOptions table={table} />
      </div>

      <DataTableFilterChips chips={filterChips} disabled={isFetching} />

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="group/row">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    className={cn(
                      'whitespace-nowrap bg-muted',
                      (header.column.columnDef.meta as { className?: string })?.className
                    )}
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'} className={cn('group/row', selectedCount > 0 && !row.getIsSelected() && 'opacity-60')}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        'bg-background align-middle group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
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
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No hay usuarios para mostrar.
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

      <DataTableBulkActions
        selectedCount={selectedCount}
        isLoading={isBulkLoading}
        onActivate={canState ? handleBulkActivate : undefined}
        onDeactivate={canState ? handleBulkDeactivate : undefined}
        onDelete={canDelete ? handleBulkDelete : undefined}
        onClear={() => table.resetRowSelection()}
      />
    </div>
  )
}
