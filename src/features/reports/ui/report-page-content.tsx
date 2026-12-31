'use client'

import { Loader2, RefreshCw } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { REPORTS } from '../data/reports.config'
import type { ReportPageConfig } from '../data/report-pages'
import { isReportPeriodReady } from '../lib/build-report-params'
import type { ReportSearchParams } from '../lib/report-url'
import { useReportBlocks } from '../lib/use-report-blocks'
import { useReportPage } from '../lib/use-report-page'
import { useReportStore } from '../stores/useReportStore'
import { ReportExportButtons } from './report-export-buttons'
import { ReportFilters } from './report-filters'
import { ReportPanel } from './report-panel'

type Props = {
  page: ReportPageConfig
  searchParams: ReportSearchParams
}

// Composición de una página de reporte: filtros (con Actualizar / Exportar) y resultado.
// Se monta solo cuando el usuario ya tiene permiso de ver el reporte (ver ReportPageView).
export function ReportPageContent({ page, searchParams }: Props) {
  const { report } = page
  const { canFilterSeller } = useReportPage(page, searchParams)
  const blocks = useReportBlocks(report)

  const filters = useReportStore((s) => s.filters)
  const isFetching = useReportStore((s) => s.isFetching)
  const load = useReportStore((s) => s.load)
  const periodReady = isReportPeriodReady(report, filters)

  return (
    <div className='flex min-w-0 flex-col gap-4'>
      <ReportFilters
        report={report}
        canFilterSeller={canFilterSeller}
        actions={
          <>
            <IconButton
              className='size-8'
              label='Actualizar'
              onClick={() => load()}
              disabled={isFetching || !periodReady}
              icon={isFetching ? <Loader2 className='animate-spin' /> : <RefreshCw />}
            />
            {blocks.export && <ReportExportButtons disabled={!periodReady} />}
          </>
        }
      />

      {!periodReady && (
        <p className='text-destructive text-xs'>
          {REPORTS[report].dateMode === 'issued_up_to'
            ? 'Elige la fecha “Ventas emitidas hasta”.'
            : 'Revisa el rango: la fecha “Desde” debe ser anterior o igual a “Hasta”.'}
        </p>
      )}

      <ReportPanel report={report} blocks={blocks} canFilterSeller={canFilterSeller} />
    </div>
  )
}
