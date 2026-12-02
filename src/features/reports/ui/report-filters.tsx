'use client'

import type { ReactNode } from 'react'
import { DashboardFilters } from '@/shared/ui/dashboard'
import { REPORTS } from '../data/reports.config'
import type { ReportKey } from '../model/report.dto'
import { useReportStore } from '../stores/useReportStore'
import { ReportIssuedUpToFilter } from './filters/report-issued-up-to-filter'
import { ReportSpecificFilter } from './filters/report-specific-filter'

type Props = {
  report: ReportKey
  canFilterSeller: boolean
  /** Botones al final de la fila (Actualizar, Exportar). */
  actions: ReactNode
}

// Fila de filtros de la página: periodo (o "emitidas hasta" en Cuentas por cobrar), moneda y
// SOLO los filtros específicos que el reporte admite (reports.config.ts → filters).
export function ReportFilters({ report, canFilterSeller, actions }: Props) {
  const config = REPORTS[report]
  const period = useReportStore((s) => s.filters.period)
  const setPeriod = useReportStore((s) => s.setPeriod)

  const specificFilters = config.filters.map((filter) => (
    <ReportSpecificFilter key={filter} report={report} filter={filter} canFilterSeller={canFilterSeller} />
  ))

  if (config.dateMode === 'issued_up_to') {
    return (
      <ReportIssuedUpToFilter value={period} onChange={setPeriod} actions={actions}>
        {specificFilters}
      </ReportIssuedUpToFilter>
    )
  }

  return (
    <DashboardFilters value={period} onChange={setPeriod} showCurrency={config.usesCurrency} actions={actions}>
      {specificFilters}
    </DashboardFilters>
  )
}
