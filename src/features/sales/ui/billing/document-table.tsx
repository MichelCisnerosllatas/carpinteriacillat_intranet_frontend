'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { BranchMultiSelect, useShowBranchFilter } from '@/features/company/branches'
import { DataTableFilterActions } from '@/shared/ui/data-table/filter-actions'
import { DataTablePagination } from '@/shared/ui/data-table/pagination'
import { TableLoadingBar } from '@/shared/ui/data-table/table-loading-bar'
import { Input } from '@/shared/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { AlertError } from '@/widgets/alerts_components'
import type { PagedList } from '../../hooks/usePagedList'

interface DocumentTableProps<T> {
  list: PagedList<T>
  columns: ColumnDef<T>[]
  emptyText: string
  searchPlaceholder?: string
  /** Botones a la derecha de los filtros (ej. "Nueva nota"). */
  toolbar?: ReactNode
}

/** Tabla con filtros y páginas que usan todas las listas de "Facturación" (ventas y notas). */
export function DocumentTable<T>({
  list,
  columns,
  emptyText,
  searchPlaceholder = 'Código o cliente...',
  toolbar,
}: DocumentTableProps<T>) {
  const { filters, changeFilters, refresh } = list
  const showBranchFilter = useShowBranchFilter()

  // "Buscar" espera a que se deje de escribir para no pedir la lista en cada tecla.
  const [search, setSearch] = useState('')
  const appliedSearch = useRef('')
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
    list.clearFilters()
  }

  const pagination = {
    pageIndex: (filters.page ?? 1) - 1,
    pageSize: filters.per_page ?? 10,
  }
  const table = useReactTable({
    data: list.items,
    columns,
    pageCount: list.meta?.last_page ?? 1,
    manualPagination: true,
    state: { pagination },
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      changeFilters({ page: next.pageIndex + 1, per_page: next.pageSize })
    },
    getCoreRowModel: getCoreRowModel(),
  })

  const hasActiveFilters = Boolean(
    search || filters.branch_ids?.length || filters.date_from || filters.date_to
  )

  return (
    <div className="relative flex flex-1 flex-col gap-4">
      <TableLoadingBar active={list.isLoading} />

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
        {showBranchFilter && (
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Sucursales</span>
            <BranchMultiSelect
              value={filters.branch_ids ?? []}
              onValueChange={(ids) => changeFilters({ branch_ids: ids.length ? ids : undefined })}
              className="sm:w-[180px]"
            />
          </div>
        )}
        <label className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Fecha desde</span>
          <Input
            type="date"
            value={filters.date_from ?? ''}
            max={filters.date_to}
            onChange={(e) => changeFilters({ date_from: e.target.value })}
            className="h-8 sm:w-[145px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Fecha hasta</span>
          <Input
            type="date"
            value={filters.date_to ?? ''}
            min={filters.date_from}
            onChange={(e) => changeFilters({ date_to: e.target.value })}
            className="h-8 sm:w-[145px]"
          />
        </label>
        <DataTableFilterActions
          onClear={handleClear}
          onRefresh={refresh}
          hasActiveFilters={hasActiveFilters}
          isFetching={list.isLoading}
        />
        {toolbar && <div className="ml-auto">{toolbar}</div>}
      </div>

      {list.error && <AlertError title="No se pudo cargar la lista" message={list.error} />}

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
                <TableCell
                  colSpan={columns.length}
                  className="text-muted-foreground h-20 text-center text-sm"
                >
                  {list.isLoading ? 'Cargando...' : emptyText}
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
    </div>
  )
}
