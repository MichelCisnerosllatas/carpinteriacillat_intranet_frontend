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
import { DataTableBulkActions } from '@/shared/ui/data-table/bulk-actions'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { toastError, toastSuccess } from '@/shared/lib/toast'
import { swalDeleteConfirm } from '@/shared/lib/swal'
import { ClientSelect } from '@/features/clients'
import { SellerSelect } from '@/features/sellers'
import { BranchMultiSelect, useShowBranchFilter } from '@/features/company/branches'
import { useSaleListStore } from '../../stores/useSaleListStore'
import { useSaleDeleteStore } from '../../stores/useSaleDeleteStore'
import { SALE_STATUS_OPTIONS, SALE_PAYMENT_STATUS_OPTIONS } from '../../data/data'
import { BILLING_FILTERS } from '../../data/billing'
import type { SaleStatus, SalePaymentStatus } from '../../data/schema'
import { salesColumns } from './sales-columns'
import { ErrorState } from '@/widgets/error/error-state'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import { useCan } from '@/features/auth/hooks/usePermission'

/** Opción elegida en el filtro SUNAT → estados que se piden al backend. */
const billingStatuses = (option: string) =>
  BILLING_FILTERS.find((f) => f.value === option)?.statuses

export function SalesTable() {
  const { items, meta, filters, hasLoaded, isInitialLoading, isFetching, isError, message, load, reset } =
    useSaleListStore()
  const { bulkDeleteItems } = useSaleDeleteStore()

  // La única acción masiva es eliminar (ver ROLES_Y_PERMISOS.md)
  const canDelete = useCan('sales.delete')
  // Solo quien ve las ventas de TODOS puede filtrar por vendedor (contrato §11).
  const canViewAll = useCan('sales.view_all')
  // Filtro de sucursales: solo si el usuario puede ver más de una (company_branches.view_all).
  const showBranchFilter = useShowBranchFilter()
  // Sin acciones masivas no tiene sentido la columna de selección
  const columns = useMemo(
    () => (canDelete ? salesColumns : salesColumns.filter((c) => c.id !== 'select')),
    [canDelete]
  )

  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [search, setSearch] = useState(filters.search ?? '')
  const [status, setStatus] = useState<string>(filters.status ?? 'all')
  const [paymentStatus, setPaymentStatus] = useState<string>(filters.payment_status ?? 'all')
  const [billing, setBilling] = useState<string>(
    BILLING_FILTERS.find((f) => f.statuses === filters.billing_status)?.value ?? 'all'
  )
  const [clientId, setClientId] = useState<number | null>(filters.client_id ?? null)
  const [sellerId, setSellerId] = useState<number | null>(filters.user_id ?? null)
  const [branchIds, setBranchIds] = useState<number[]>(filters.branch_ids ?? [])
  const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')
  const [dateTo, setDateTo] = useState(filters.date_to ?? '')
  const [isBulkLoading, setIsBulkLoading] = useState(false)
  /** true solo mientras hay un fetch disparado por el usuario (filtro/búsqueda/paginación) — no en la carga automática al entrar al módulo. Controla la TableLoadingBar. */
  const [isUserFetching, setIsUserFetching] = useState(false)

  const pagination = useMemo<PaginationState>(
    () => ({
      pageIndex: Math.max((filters.page ?? 1) - 1, 0),
      pageSize: filters.per_page ?? 10,
    }),
    [filters.page, filters.per_page]
  )

  const appliedSearch = useRef(search)

  useEffect(() => {
    void load()
  }, [])

  // "Buscar" es texto libre: se espera a que el usuario deje de escribir (debounce) antes de
  // disparar la petición y encender la barra, para no parpadear en cada tecla.
  useEffect(() => {
    if (appliedSearch.current === search) return
    appliedSearch.current = search

    const t = window.setTimeout(() => {
      setIsUserFetching(true)
      void load({
        search,
        status: status === 'all' ? undefined : (status as SaleStatus),
        payment_status: paymentStatus === 'all' ? undefined : (paymentStatus as SalePaymentStatus),
        billing_status: billingStatuses(billing),
        client_id: clientId ?? undefined,
        user_id: sellerId ?? undefined,
        branch_ids: branchIds.length ? branchIds : undefined,
        date_from: dateFrom,
        date_to: dateTo,
        page: 1,
      }).finally(() => setIsUserFetching(false))
    }, 500)
    return () => window.clearTimeout(t)
  }, [search])

  // Estado/Cobro/Cliente/Fecha son acciones discretas (un clic o una selección), no texto que
  // se esté escribiendo: se disparan de inmediato, sin esperar el debounce de "Buscar".
  const applyFilters = (overrides: {
    status?: string
    paymentStatus?: string
    billing?: string
    clientId?: number | null
    sellerId?: number | null
    branchIds?: number[]
    dateFrom?: string
    dateTo?: string
  }) => {
    const nextStatus = overrides.status ?? status
    const nextPaymentStatus = overrides.paymentStatus ?? paymentStatus
    const nextClientId = overrides.clientId !== undefined ? overrides.clientId : clientId
    const nextSellerId = overrides.sellerId !== undefined ? overrides.sellerId : sellerId
    const nextBranchIds = overrides.branchIds ?? branchIds
    const nextDateFrom = overrides.dateFrom ?? dateFrom
    const nextDateTo = overrides.dateTo ?? dateTo
    setIsUserFetching(true)
    void load({
      search,
      status: nextStatus === 'all' ? undefined : (nextStatus as SaleStatus),
      payment_status: nextPaymentStatus === 'all' ? undefined : (nextPaymentStatus as SalePaymentStatus),
      billing_status: billingStatuses(overrides.billing ?? billing),
      client_id: nextClientId ?? undefined,
      user_id: nextSellerId ?? undefined,
      branch_ids: nextBranchIds.length ? nextBranchIds : undefined,
      date_from: nextDateFrom,
      date_to: nextDateTo,
      page: 1,
    }).finally(() => setIsUserFetching(false))
  }

  const handleStatusChange = (value: string) => { setStatus(value); applyFilters({ status: value }) }
  const handlePaymentStatusChange = (value: string) => { setPaymentStatus(value); applyFilters({ paymentStatus: value }) }
  const handleBillingChange = (value: string) => { setBilling(value); applyFilters({ billing: value }) }
  const handleClientIdChange = (value: number | null) => { setClientId(value); applyFilters({ clientId: value }) }
  const handleSellerIdChange = (value: number | null) => { setSellerId(value); applyFilters({ sellerId: value }) }
  const handleBranchIdsChange = (value: number[]) => { setBranchIds(value); applyFilters({ branchIds: value }) }
  const handleDateFromChange = (value: string) => { setDateFrom(value); applyFilters({ dateFrom: value }) }
  const handleDateToChange = (value: string) => { setDateTo(value); applyFilters({ dateTo: value }) }

  const table = useReactTable({
    data: items,
    columns,
    pageCount: meta?.last_page ?? 1,
    manualPagination: true,
    state: { sorting, pagination, rowSelection, columnVisibility },
    enableRowSelection: canDelete,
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

  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length

  const resetFilters = () => {
    appliedSearch.current = ''
    setSearch('')
    setStatus('all')
    setPaymentStatus('all')
    setBilling('all')
    setClientId(null)
    setSellerId(null)
    setBranchIds([])
    setDateFrom('')
    setDateTo('')
    setIsUserFetching(true)
    void load({
      search: '',
      status: undefined,
      payment_status: undefined,
      billing_status: undefined,
      client_id: undefined,
      user_id: undefined,
      branch_ids: undefined,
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

  const hasActiveFilters = search !== '' || status !== 'all' || paymentStatus !== 'all' || billing !== 'all' || clientId !== null || sellerId !== null || branchIds.length > 0 || dateFrom !== '' || dateTo !== ''

  const handleBulkDelete = async () => {
    await swalDeleteConfirm(
      `¿Eliminar ${selectedCount} registro(s)?`,
      'Esta acción no se puede deshacer.',
      async ({ close, showError }) => {
        const ids = selectedRows.map((r) => r.original.id)
        const ok = await bulkDeleteItems(ids)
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
        title='Error al cargar ventas'
        message={message?.toString()}
        primaryLabel="Reintentar"
        onPrimaryAction={() => {
          reset()
          void load()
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
            <span className="text-muted-foreground text-xs">Buscar</span>
            <Input
              placeholder="Código o cliente..."
              value={search}
              disabled={isFetching}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-full sm:w-[200px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Estado</span>
            <Select value={status} disabled={isFetching} onValueChange={handleStatusChange}>
              <SelectTrigger className="h-8 w-full sm:w-[140px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                {SALE_STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Cobro</span>
            <Select value={paymentStatus} disabled={isFetching} onValueChange={handlePaymentStatusChange}>
              <SelectTrigger className="h-8 w-full sm:w-[140px]">
                <SelectValue placeholder="Cobro" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los cobros</SelectItem>
                {SALE_PAYMENT_STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">SUNAT</span>
            <Select value={billing} disabled={isFetching} onValueChange={handleBillingChange}>
              <SelectTrigger className="h-8 w-full sm:w-[140px]">
                <SelectValue placeholder="SUNAT" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {BILLING_FILTERS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Cliente</span>
            <div className="w-full sm:w-[200px]">
              <ClientSelect
                value={clientId}
                onValueChange={handleClientIdChange}
                showAll
                disabled={isFetching}
                placeholder="Todos"
              />
            </div>
          </div>
          {canViewAll && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">Vendedor</span>
              <div className="w-full sm:w-[180px]">
                <SellerSelect
                  value={sellerId}
                  onValueChange={handleSellerIdChange}
                  showAll
                  allLabel="Todos"
                  disabled={isFetching}
                  className="h-8"
                />
              </div>
            </div>
          )}
          {showBranchFilter && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">Sucursales</span>
              <div className="w-full sm:w-[180px]">
                <BranchMultiSelect
                  value={branchIds}
                  onValueChange={handleBranchIdsChange}
                  disabled={isFetching}
                />
              </div>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Fecha desde</span>
            <Input
              type="date"
              value={dateFrom}
              disabled={isFetching}
              onChange={(e) => handleDateFromChange(e.target.value)}
              className="h-8 w-full sm:w-[145px]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Fecha hasta</span>
            <Input
              type="date"
              value={dateTo}
              disabled={isFetching}
              onChange={(e) => handleDateToChange(e.target.value)}
              className="h-8 w-full sm:w-[145px]"
            />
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
                  <TableHead
                    key={h.id}
                    colSpan={h.colSpan}
                    className={cn('bg-muted/50 text-xs', (h.column.columnDef.meta as any)?.className)}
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
                <TableCell colSpan={salesColumns.length} className="text-muted-foreground h-20 text-center text-sm">
                  No hay ventas para mostrar.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination
        table={table}
        className="mt-auto"
        summary={meta ? `Mostrando ${meta.from ?? 0} - ${meta.to ?? 0} de ${meta.total ?? 0} registros` : 'Sin registros'}
      />

      <DataTableBulkActions
        selectedCount={selectedCount}
        isLoading={isBulkLoading}
        onDelete={canDelete ? handleBulkDelete : undefined}
        onClear={() => table.resetRowSelection()}
      />
    </div>
  )
}
