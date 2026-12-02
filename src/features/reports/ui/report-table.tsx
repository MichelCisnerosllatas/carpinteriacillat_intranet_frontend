'use client'

import { Fragment, useState } from 'react'
import { cn } from '@/shared/lib/utils'
import type { Currency } from '@/shared/ui/dashboard'
import { formatReportCell, isNumericColumn } from '../lib/format-cell'
import { getRowHref } from '../lib/report-links'
import type { ReportDataDto, ReportKey, ReportRequestDto, ReportRowDto, ReportTotalsDto } from '../model/report.dto'
import { ReportRowDetail } from './report-row-detail'
import { ReportRowActions } from './table/report-row-actions'
import { ReportTotalsCard } from './table/report-totals-card'
import { ReportTotalsRow } from './table/report-totals-row'

type Props = {
  data: ReportDataDto
  report: ReportKey
  /** Filtros con los que se generó el reporte (se reenvían al pedir el detalle de una fila). */
  detailParams: ReportRequestDto
  currency: Currency
  /** report_<slug>.detail (además el backend debe mandar has_detail). */
  canDetail: boolean
  /** Texto para celdas null con significado (ej. "Unidades mixtas"). */
  nullCellLabels?: Record<string, string>
}

// Clave estable de cada fila: su id (si lo trae) más la posición.
const rowKey = (row: ReportRowDto, index: number) => `${row.id ?? 'x'}-${index}`

const hasValues = (totals: ReportTotalsDto | null): totals is ReportTotalsDto =>
  totals !== null && Object.keys(totals).length > 0

// Tabla genérica: pinta cualquier reporte a partir de columns / rows / totals del backend.
// - En pantallas medianas o grandes: <table> con encabezado y totales fijos (sticky).
// - En el celular: tarjetas apiladas (una por fila), porque una tabla ancha no se puede leer.
// TOTALES = totales GLOBALES de toda la consulta (no de la página). El subtotal de la página solo
// se muestra si hay varias páginas o si el backend recortó las filas.
export function ReportTable({ data, report, detailParams, currency, canDetail, nullCellLabels = {} }: Props) {
  const { columns, rows, totals, page_totals: pageTotals, table_meta: meta } = data
  const hasDetail = data.has_detail && canDetail
  const showActions = hasDetail || rows.some((row) => getRowHref(row.link) !== null)
  const showPageTotals =
    hasValues(pageTotals) && meta !== null && ((meta.paginated && (meta.last_page ?? 1) > 1) || meta.truncated)
  // Número de la primera fila de esta página (para la columna #).
  const offset = meta?.paginated && meta.page && meta.per_page ? (meta.page - 1) * meta.per_page : 0
  const leadingCells = showActions ? 2 : 1

  // Filas abiertas: se guardan por clave para poder abrir varias a la vez.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const toggle = (key: string) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
  const canExpand = (row: ReportRowDto) => hasDetail && typeof row.id === 'number'
  const cell = (row: ReportRowDto, key: string, type: (typeof columns)[number]['type']) =>
    formatReportCell(row[key], type, currency, nullCellLabels[key])

  // La primera columna (ej. comprobante, cliente) hace de título en las tarjetas del celular.
  const [titleColumn, ...restColumns] = columns

  return (
    <div className='flex flex-col gap-3'>
      {/* ── Escritorio / tablet ── */}
      <div className='bg-card hidden max-h-[70vh] overflow-auto rounded-xl border md:block'>
        <table className='w-full min-w-max text-sm'>
          <thead className='bg-muted sticky top-0 z-10'>
            <tr>
              {showActions && (
                <th className='w-20 px-2 py-2.5'>
                  <span className='sr-only'>Acciones</span>
                </th>
              )}
              <th className='text-muted-foreground w-12 px-3 py-2.5 text-left text-xs font-medium'>#</th>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'text-foreground px-3 py-2.5 text-xs font-semibold whitespace-nowrap',
                    isNumericColumn(column.type) ? 'text-right' : 'text-left'
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => {
              const key = rowKey(row, index)
              const isOpen = expanded[key] ?? false
              return (
                <Fragment key={key}>
                  <tr className={cn('hover:bg-accent-warm/60 border-b transition-colors', isOpen && 'bg-muted/40')}>
                    {showActions && (
                      <td className='px-2 py-1'>
                        <ReportRowActions row={row} canExpand={canExpand(row)} isOpen={isOpen} onToggle={() => toggle(key)} />
                      </td>
                    )}
                    <td className='text-muted-foreground px-3 py-2 text-xs tabular-nums'>{offset + index + 1}</td>
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn('max-w-[280px] truncate px-3 py-2', isNumericColumn(column.type) && 'text-right tabular-nums')}
                        title={String(row[column.key] ?? '')}
                      >
                        {cell(row, column.key, column.type)}
                      </td>
                    ))}
                  </tr>
                  {isOpen && typeof row.id === 'number' && (
                    <tr className='bg-muted/30 border-b'>
                      {/* colSpan cubre todas las columnas: acciones + # + datos. */}
                      <td colSpan={columns.length + leadingCells} className='max-w-0'>
                        <ReportRowDetail report={report} id={row.id} params={detailParams} currency={currency} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>

          {(hasValues(totals) || showPageTotals) && (
            <tfoot className='bg-muted sticky bottom-0 z-10'>
              {showPageTotals && pageTotals && (
                <ReportTotalsRow
                  label='Subtotal de la página'
                  columns={columns}
                  totals={pageTotals}
                  currency={currency}
                  leadingCells={leadingCells}
                />
              )}
              {hasValues(totals) && (
                <ReportTotalsRow
                  label='TOTALES'
                  columns={columns}
                  totals={totals}
                  currency={currency}
                  leadingCells={leadingCells}
                  emphasis
                />
              )}
            </tfoot>
          )}
        </table>
      </div>

      {/* ── Celular: tarjetas apiladas ── */}
      <div className='flex flex-col gap-2 md:hidden'>
        {rows.map((row, index) => {
          const key = rowKey(row, index)
          const isOpen = expanded[key] ?? false
          return (
            <div key={key} className='bg-card rounded-xl border'>
              <div className='flex items-start justify-between gap-2 p-3 pb-2'>
                <p className='min-w-0 truncate font-semibold'>
                  {titleColumn ? cell(row, titleColumn.key, titleColumn.type) : `#${offset + index + 1}`}
                </p>
                {showActions && (
                  <ReportRowActions row={row} canExpand={canExpand(row)} isOpen={isOpen} onToggle={() => toggle(key)} />
                )}
              </div>
              <dl className='grid grid-cols-2 gap-x-3 gap-y-1.5 px-3 pb-3'>
                {restColumns.map((column) => (
                  <div key={column.key} className='min-w-0'>
                    <dt className='text-muted-foreground text-[11px]'>{column.label}</dt>
                    <dd className={cn('truncate text-sm', isNumericColumn(column.type) && 'tabular-nums')}>
                      {cell(row, column.key, column.type)}
                    </dd>
                  </div>
                ))}
              </dl>
              {isOpen && typeof row.id === 'number' && (
                <div className='bg-muted/30 border-t'>
                  <ReportRowDetail report={report} id={row.id} params={detailParams} currency={currency} />
                </div>
              )}
            </div>
          )
        })}

        {showPageTotals && pageTotals && (
          <ReportTotalsCard title='Subtotal de la página' columns={columns} totals={pageTotals} currency={currency} />
        )}
        {hasValues(totals) && <ReportTotalsCard title='Totales' columns={columns} totals={totals} currency={currency} emphasis />}
      </div>
    </div>
  )
}
