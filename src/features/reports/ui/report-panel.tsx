'use client'

import { cn } from '@/shared/lib/utils'
import { REPORTS, reportUsesFilter } from '../data/reports.config'
import { buildReportParams } from '../lib/build-report-params'
import { chartHasData } from '../lib/chart-has-data'
import { buildReportUrlQuery } from '../lib/report-url'
import type { ReportBlocks } from '../lib/use-report-blocks'
import type { ReportKey } from '../model/report.dto'
import { useReportStore } from '../stores/useReportStore'
import { ReportCharts } from './report-charts'
import { ReportKpis } from './report-kpis'
import { ReportMessage } from './report-message'
import { ReportScope } from './report-scope'
import { ReportSkeleton } from './report-skeleton'
import { ReportTable } from './report-table'
import { ReportUniverse } from './report-universe'
import { ReportPagination } from './table/report-pagination'
import { ReportTableSummary } from './table/report-table-summary'

type Props = {
  report: ReportKey
  blocks: ReportBlocks
  canFilterSeller: boolean
}

// Resultado del reporte: universo y avisos → alcance → KPIs → gráficos → tabla paginada.
export function ReportPanel({ report, blocks, canFilterSeller }: Props) {
  const storeData = useReportStore((s) => s.data)
  const filters = useReportStore((s) => s.filters)
  const pagination = useReportStore((s) => s.pagination)
  const isFetching = useReportStore((s) => s.isFetching)
  const isError = useReportStore((s) => s.isError)
  const message = useReportStore((s) => s.message)
  const setPage = useReportStore((s) => s.setPage)
  const setPerPage = useReportStore((s) => s.setPerPage)

  const config = REPORTS[report]
  // Solo se muestra un resultado del reporte de esta página (evita ver otro mientras carga).
  const data = storeData?.report === report ? storeData : null

  if (!blocks.kpis && !blocks.charts && !blocks.table) {
    return <ReportMessage text='Tu rol no tiene habilitados los indicadores, gráficos ni la tabla de este reporte.' />
  }
  if (isError && !isFetching) return <ReportMessage error text={message ?? 'No se pudo generar el reporte.'} />
  if (!data) return <ReportSkeleton />

  // Moneda de las cifras: la que APLICÓ el backend (mensajes no tiene moneda).
  const currency = data.filters.currency ?? filters.period.currency
  const rows = blocks.table ? data.rows : []
  const meta = blocks.table ? data.table_meta : null
  const totalRows = meta?.total_rows ?? rows.length
  const hasChartData = blocks.charts && data.charts.some(chartHasData)
  // "Todo vacío": sin filas y sin gráficos con datos. Si el rol solo ve KPIs no se considera vacío.
  const isAllEmpty = (blocks.table || blocks.charts) && totalRows === 0 && !hasChartData

  return (
    <div className='flex min-w-0 flex-col gap-4'>
      <ReportUniverse data={data} />

      {(reportUsesFilter(report, 'seller') || reportUsesFilter(report, 'branches')) && (
        <ReportScope
          applied={data.filters}
          canViewAll={canFilterSeller}
          showSeller={reportUsesFilter(report, 'seller')}
          showBranches={reportUsesFilter(report, 'branches')}
        />
      )}

      {isAllEmpty ? (
        <ReportMessage text='No hay registros para los filtros seleccionados.' />
      ) : (
        // Mientras se recarga se deja ver el resultado anterior, un poco atenuado.
        <div className={cn('flex min-w-0 flex-col gap-4 transition-opacity', isFetching && 'opacity-60')}>
          {blocks.kpis && <ReportKpis kpis={data.kpis} currency={currency} />}
          {blocks.charts && <ReportCharts report={report} charts={data.charts} currency={currency} />}

          {meta && rows.length > 0 && (
            <>
              <ReportTableSummary meta={meta} />
              {/* key: al cambiar filtros o página se cierran las filas abiertas. */}
              <ReportTable
                key={buildReportUrlQuery(report, filters, pagination)}
                data={data}
                report={report}
                detailParams={buildReportParams(report, filters, null)}
                currency={currency}
                canDetail={blocks.detail}
                nullCellLabels={config.nullCellLabels}
              />
              {meta.paginated && (meta.last_page ?? 1) > 1 && (
                <ReportPagination
                  page={meta.page ?? pagination.page}
                  lastPage={meta.last_page ?? 1}
                  perPage={meta.per_page ?? pagination.perPage}
                  disabled={isFetching}
                  onPageChange={setPage}
                  onPerPageChange={setPerPage}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
