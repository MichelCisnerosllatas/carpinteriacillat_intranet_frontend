'use client'

import type { Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder, type ReportLinkOverrides } from '@/features/dashboard/shared/lib/use-report-href'
import { useSnapshotRange } from '@/features/dashboard/shared/lib/use-available-periods'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { OpportunitiesByStateDto } from '../../model/opportunities.dto'

type Props = {
  view: BlockView<PageBlock<OpportunitiesByStateDto>>
  onRetry: () => void
  currency: Currency
}

/** Filtro equivalente en el reporte de proformas para cada estado de oportunidad (contrato V4 §7). */
function reportFilterFor(state: string, range: { dateFrom: string; dateTo: string }): ReportLinkOverrides | null {
  if (state === 'PENDIENTE_VIGENTE' || state === 'POR_VENCER') return { status: 'PENDIENTE', range }
  if (state === 'VENCIDA') return { status: 'VENCIDA', range }
  if (state === 'ACEPTADA_SIN_VENTA') return { stage: 'accepted_without_sale', range }
  return null
}

// Gráfico PRINCIPAL de Oportunidades: barras horizontales del IMPORTE por estado (estados
// excluyentes de las proformas abiertas hoy). Regla de clic V6 §3: la fila abre el reporte de
// proformas con el filtro equivalente, desde el primer registro hasta hoy (foto actual). Un estado
// sin filtro equivalente no es clickeable.
export function OpportunitiesStateChart({ view, onRetry, currency }: Props) {
  const buildProformasLink = useReportLinkBuilder('proformas')
  const range = useSnapshotRange('proformas')

  // Destino de un estado (undefined = sin filtro equivalente o sin permiso del reporte).
  const stateHref = (state: string) => {
    const filter = reportFilterFor(state, range)
    return filter ? buildProformasLink(filter) : undefined
  }

  return (
    <DashboardWidgetCard
      title='Importe por estado de oportunidad'
      description={(block) => `Proformas abiertas hoy · Total ${formatAmount(block.total, currency)}`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='amount_pct' />}
      isEmpty={(block) => block.items.every((item) => item.count === 0)}
      emptyMessage='No hay proformas abiertas hoy.'
    >
      {(block) => {
        const maxTotal = Math.max(...block.items.map((item) => parseAmount(item.total) ?? 0), 0)
        return (
          <RankingBarList
            ariaLabel='Importe por estado de oportunidad'
            items={block.items.map((item) => ({
              id: item.state,
              label: item.label,
              sublabel: `${formatCount(item.count)} proformas`,
              valueLabel: formatAmount(item.total, currency),
              shareLabel: `${formatPct(item.amount_pct)} del importe abierto`,
              barPct: maxTotal > 0 ? ((parseAmount(item.total) ?? 0) / maxTotal) * 100 : 0,
              href: stateHref(item.state),
              linkLabel: `Ver proformas: ${item.label.toLowerCase()}`,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
