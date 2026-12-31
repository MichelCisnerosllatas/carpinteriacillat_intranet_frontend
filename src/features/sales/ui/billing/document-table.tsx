'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type RowSelectionState,
  useReactTable,
} from '@tanstack/react-table'
import { BranchMultiSelect, useShowBranchFilter, useVisibleBranches } from '@/features/company/branches'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { DataTableFilterChips, getDateChips, type FilterChip } from '@/shared/ui/data-table/filter-chips'
import { DataTableFilterPanel } from '@/shared/ui/data-table/filter-panel'
import { DataTablePagination } from '@/shared/ui/data-table/pagination'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { loadOnEnter } from '@/shared/lib/list-refresh/list-freshness'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import { ErrorState } from '@/widgets/error/error-state'
import type { PagedFilters, PagedListStore } from '../../stores/createPagedListStore'
import { EmptyList } from './empty-list'
import { createSelectColumn } from './select-column'

interface DocumentTableProps<T> {
  /** Store del listado (ver stores/createPagedListStore.ts). */
  store: PagedListStore<T>
  columns: ColumnDef<T>[]
  /** Lo que se muestra cuando todavía no hay nada. */
  empty: { title: string; description: string; action?: ReactNode }
  searchPlaceholder?: string
  /** Filtros propios de una lista (ej. el tipo de nota). Van después de "Buscar". */
  renderFilters?: (changeFilters: (changes: PagedFilters) => void) => ReactNode
  /** Filtros propios que van dentro del panel "Filtros" (ej. el estado en SUNAT de una nota). */
  renderPanelFilters?: (changeFilters: (changes: PagedFilters) => void) => ReactNode
  /** Etiquetas de los `renderPanelFilters` que están puestos. */
  getPanelChips?: (changeFilters: (changes: PagedFilters) => void) => FilterChip[]
  /** Botones a la derecha de los filtros (ej. "Nueva nota"). */
  toolbar?: ReactNode
  /** Casillas para elegir varias filas. Sin esto, la tabla no tiene casillas. */
  selection?: TableSelection<T>
}

export interface TableSelection<T> {
  canSelect: (item: T) => boolean
  /** Por qué una fila no se puede elegir (sale al pasar el mouse por su casilla). */
  disabledHint: string
  /** Barra con las acciones de las filas elegidas. `select` cambia cuáles están elegidas. */
  renderBar: (selected: T[], select: (items: T[]) => void) => ReactNode
}

/**
 * Tabla con filtros y páginas que usan todas las listas de "Facturación" (ventas y notas).
 *
 * La primera vez muestra el círculo de "cargando". Las siguientes muestra los datos que ya tenía y
 * los vuelve a pedir por detrás.
 */
export function DocumentTable<T extends { id: number }>({
  store,
  columns,
  empty,
  searchPlaceholder = 'Código o cliente...',
  renderFilters,
  renderPanelFilters,
  getPanelChips,
  toolbar,
  selection,
}: DocumentTableProps<T>) {
  const list = store()
  const { filters, hasLoaded, load, clearFilters } = list
  const showBranchFilter = useShowBranchFilter()
  const visibleBranches = useVisibleBranches()

  // La barra de carga solo sale cuando la recarga la pidió el usuario, no al entrar a la pantalla.
  const [isUserFetching, setIsUserFetching] = useState(false)
  const showProgress = useCallback((request: Promise<void>) => {
    setIsUserFetching(true)
    void request.finally(() => setIsUserFetching(false))
  }, [])

  useEffect(() => {
    void loadOnEnter(store)
  }, [store])

  // Filas elegidas. Al cambiar de página o de filtro se empieza de nuevo: solo se elige lo que se ve.
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const selectItems = (items: T[]) =>
    setRowSelection(Object.fromEntries(items.map((item) => [String(item.id), true])))

  /** Cambia un filtro y vuelve a la página 1 (salvo que se cambie la página). */
  const changeFilters = useCallback(
    (changes: PagedFilters) => {
      setRowSelection({})
      showProgress(load({ page: 1, ...changes }))
    },
    [load, showProgress]
  )

  // "Buscar" espera a que se deje de escribir para no pedir la lista en cada tecla.
  const [search, setSearch] = useState(filters.search ?? '')
  const appliedSearch = useRef(search)
  useEffect(() => {
    if (appliedSearch.current === search) return
    const timer = window.setTimeout(() => {
      appliedSearch.current = search
      changeFilters({ search })
    }, 500)
    return () => window.clearTimeout(timer)
  }, [search, changeFilters])

  const handleClear = () => {
    appliedSearch.current = ''
    setSearch('')
    selectItems([])
    showProgress(clearFilters())
  }

  const pagination = {
    pageIndex: (filters.page ?? 1) - 1,
    pageSize: filters.per_page ?? 10,
  }
  const tableColumns = selection
    ? [createSelectColumn<T>(selection.disabledHint), ...columns]
    : columns
  const table = useReactTable({
    data: list.items,
    columns: tableColumns,
    getRowId: (item) => String(item.id),
    enableRowSelection: (row) => selection?.canSelect(row.original) ?? false,
    onRowSelectionChange: setRowSelection,
    pageCount: list.meta?.last_page ?? 1,
    manualPagination: true,
    state: { pagination, rowSelection },
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      changeFilters({ page: next.pageIndex + 1, per_page: next.pageSize })
    },
    getCoreRowModel: getCoreRowModel(),
  })

  // Se vuelve a revisar: al recargar la lista, una fila elegida pudo dejar de cumplir la condición.
  const selectedItems = table
    .getRowModel()
    .rows.filter((row) => row.getIsSelected() && row.getCanSelect())
    .map((row) => row.original)

  const { page: _page, per_page: _perPage, ...ownFilters } = filters
  const hasAppliedFilters = Object.values(ownFilters).some((value) => value?.length)

  // Filtros del panel que están puestos (se muestran como etiquetas bajo la barra)
  const branchIds = filters.branch_ids ?? []
  const filterChips: FilterChip[] = [
    ...(getPanelChips?.(changeFilters) ?? []),
    ...(branchIds.length > 0
      ? [
          {
            label: 'Sucursales',
            value: visibleBranches
              .filter((b) => branchIds.includes(b.id))
              .map((b) => b.name)
              .join(', '),
            onRemove: () => changeFilters({ branch_ids: undefined }),
          },
        ]
      : []),
    ...getDateChips(filters.date_from ?? '', filters.date_to ?? '', () =>
      changeFilters({ date_from: undefined, date_to: undefined })
    ),
  ]

  if (!hasLoaded) return <CircleProgressIndicatorPage />

  if (list.isError) {
    return (
      <ErrorState
        title="No se pudo cargar la lista"
        message={list.message ?? undefined}
        isPrimaryLoading={list.isFetching}
        // Se reintenta sin filtros, por si el error lo causó uno de ellos.
        onPrimaryAction={() => {
          appliedSearch.current = ''
          setSearch('')
          list.reset()
          void load()
        }}
      />
    )
  }

  return (
    <div className="relative flex flex-1 flex-col gap-4">
      <TableLoadingBar active={isUserFetching} />

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Buscar</span>
          <Input
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 w-full sm:w-[220px]"
          />
        </label>
        {renderFilters?.(changeFilters)}
        <DataTableFilterPanel
          activeCount={filterChips.length}
          dateFrom={filters.date_from ?? ''}
          dateTo={filters.date_to ?? ''}
          onDateFromChange={(value) => changeFilters({ date_from: value })}
          onDateToChange={(value) => changeFilters({ date_to: value })}
        >
          {renderPanelFilters?.(changeFilters)}
          {showBranchFilter && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">Sucursales</span>
              <BranchMultiSelect
                value={branchIds}
                onValueChange={(ids) => changeFilters({ branch_ids: ids.length ? ids : undefined })}
              />
            </div>
          )}
        </DataTableFilterPanel>
        <DataTableFilterActions
          onClear={handleClear}
          onRefresh={() => showProgress(load())}
          hasActiveFilters={Boolean(search) || hasAppliedFilters}
          isFetching={list.isFetching}
        />
        {toolbar && <div className="ml-auto">{toolbar}</div>}
      </div>

      <DataTableFilterChips chips={filterChips} />

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id} className="bg-muted/50 text-xs">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="py-2">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {list.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={tableColumns.length} className="whitespace-normal">
                  {hasAppliedFilters ? (
                    <EmptyList
                      title="Sin resultados"
                      description="Ningún registro coincide con los filtros."
                      action={
                        <Button size="sm" variant="outline" onClick={handleClear}>
                          Limpiar filtros
                        </Button>
                      }
                    />
                  ) : (
                    <EmptyList {...empty} />
                  )}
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
          list.meta
            ? `Mostrando ${list.meta.from ?? 0} - ${list.meta.to ?? 0} de ${list.meta.total ?? 0} registros`
            : 'Sin registros'
        }
      />

      {selectedItems.length > 0 && selection?.renderBar(selectedItems, selectItems)}
    </div>
  )
}
