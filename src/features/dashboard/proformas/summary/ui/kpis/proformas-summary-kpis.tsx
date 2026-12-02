'use client'

import { AlertTriangle, FileCheck2, FileClock, FileText, HandCoins } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { useSnapshotRange } from '@/features/dashboard/shared/lib/use-available-periods'
import { DashboardPageLink } from '@/features/dashboard/shared/ui/actions/dashboard-page-link'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { ProformasDefinitionsDto, ProformasKpisDto } from '../../../proformas-common.dto'

type Props = {
  view: BlockView<PageBlock<ProformasKpisDto>>
  onRetry: () => void
  currency: Currency
  period: DashboardCalendarPeriodDto | undefined
  definitions: ProformasDefinitionsDto | undefined
}

// 4 KPI del Resumen de proformas: emitidas, importe cotizado, pendientes ACTUALES (foto de hoy, no
// del periodo) y convertidas del conjunto. Una proforma NUNCA es un ingreso confirmado: el valor
// cotizado y el de la venta real se muestran separados.
export function ProformasSummaryKpis({ view, onRetry, currency, period, definitions }: Props) {
  const proformasHref = useReportHref('proformas')
  // Foto ACTUAL: se abre desde el primer registro de proformas hasta hoy (V5 §2).
  const snapshotRange = useSnapshotRange('proformas')
  const pendingHref = useReportHref('proformas', { status: 'PENDIENTE', range: snapshotRange })

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores de proformas' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Proformas emitidas'
        icon={FileText}
        value={formatCount(block.issued_count)}
        action={
          <>
            <AvailabilityHint reason={notice} />
            {definitions?.cohort && <InfoPopover label='Qué se cuenta'>{definitions.cohort}</InfoPopover>}
          </>
        }
        description={
          block.cancelled_count > 0
            ? `Sin anuladas · Anuladas aparte: ${formatCount(block.cancelled_count)} (${formatAmount(block.cancelled_total, currency)})`
            : 'Sin anuladas'
        }
        footer={<ReportLink href={proformasHref} label='Ver reporte' />}
      />
      <KpiCard
        title='Importe cotizado'
        icon={FileCheck2}
        value={formatAmount(block.quoted_total, currency)}
        description='Valor de las proformas emitidas: no es un ingreso'
      />
      <KpiCard
        title='Pendientes actuales'
        icon={FileClock}
        value={formatCount(block.pending.count)}
        description={`${formatAmount(block.pending.total, currency)} · foto de hoy`}
        footer={<ReportLink href={pendingHref} label='Ver pendientes' />}
      />
      <KpiCard
        title='Convertidas en venta'
        icon={HandCoins}
        value={formatCount(block.converted.proformas_count)}
        action={<FormulaHint meta={block.meta} field='conversion_rate_pct' period={period} />}
        description={
          <>
            {formatPct(block.conversion_rate_pct, 'Sin emitidas')} de las emitidas · Ventas reales:{' '}
            {formatAmount(block.converted.sales_total, currency)}
            {block.converted_without_sale_count > 0 && (
              <span className='mt-1 flex items-center gap-1 text-amber-700 dark:text-amber-300'>
                <AlertTriangle className='h-3 w-3' /> {formatCount(block.converted_without_sale_count)} marcadas CONVERTIDA sin
                venta válida (no cuentan)
              </span>
            )}
          </>
        }
        footer={<DashboardPageLink page='proformas.conversion' label='Ir a Conversión' />}
      />
    </>
  )
}
