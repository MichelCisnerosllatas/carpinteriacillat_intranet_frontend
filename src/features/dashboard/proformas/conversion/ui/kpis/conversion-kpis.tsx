'use client'

import { BadgeCheck, HandCoins, Percent, ThumbsUp } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { DashboardCalendarPeriodDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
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

// 4 KPI de Conversión (cohorte = proformas emitidas en el periodo, sin anuladas):
//   convertidas · tasa de conversión (con su numerador/denominador) · tasa de aceptación (estado
//   ACTUAL, no hay historial) · importe de las ventas REALES vinculadas (≠ importe cotizado).
export function ConversionKpis({ view, onRetry, currency, period, definitions }: Props) {
  const convertedHref = useReportHref('proformas', { stage: 'converted_with_sale' })

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores de conversión' onRetry={onRetry} />
  const { block, notice } = view

  return (
    <>
      <KpiCard
        title='Proformas convertidas'
        icon={BadgeCheck}
        value={formatCount(block.converted.proformas_count)}
        action={<AvailabilityHint reason={notice} />}
        description={`De ${formatCount(block.issued_count)} emitidas · una proforma con varias ventas cuenta una vez`}
        footer={<ReportLink href={convertedHref} label='Ver convertidas' />}
      />
      <KpiCard
        title='Tasa de conversión'
        icon={Percent}
        value={formatPct(block.conversion_rate_pct, 'Sin emitidas')}
        action={<FormulaHint meta={block.meta} field='conversion_rate_pct' period={period} />}
        description={`${formatCount(block.converted.proformas_count)} de ${formatCount(block.issued_count)} proformas`}
      />
      <KpiCard
        title='Tasa de aceptación'
        icon={ThumbsUp}
        value={formatPct(block.acceptance_rate_pct, 'Sin emitidas')}
        action={<FormulaHint meta={block.meta} field='acceptance_rate_pct' period={period} note={definitions?.acceptance} />}
        description={`${formatCount(block.accepted_or_converted_count)} aceptadas o convertidas (estado actual)`}
      />
      <KpiCard
        title='Importe vendido vinculado'
        icon={HandCoins}
        value={formatAmount(block.converted.sales_total, currency)}
        action={
          <InfoPopover label='Qué se suma'>
            {definitions?.conversion}. Es el valor real de las ventas, distinto del cotizado.
          </InfoPopover>
        }
        description={`${formatCount(block.converted.sales_count)} ventas · Cotizado: ${formatAmount(block.quoted_total, currency)}`}
      />
    </>
  )
}
