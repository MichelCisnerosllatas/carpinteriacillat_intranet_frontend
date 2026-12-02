'use client'

import type { Currency } from '@/shared/ui/dashboard'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { getProductServiceId, useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { DashboardPageLink } from '@/features/dashboard/shared/ui/actions/dashboard-page-link'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { CommercialTopProductsDto } from '../../../commercial-common.dto'

type Props = {
  view: BlockView<PageBlock<CommercialTopProductsDto>>
  onRetry: () => void
  currency: Currency
}

/** En el Resumen de ventas solo se muestran los 3 primeros (V6 §1.3). */
const LIMIT = 3

// "Top 3 productos" del periodo (mismo bloque top_products que la página Productos). La fila abre el
// reporte del producto (solo productos del catálogo; los ítems libres no son clickeables).
// Pie → "Ver productos y servicios →" (solo si el rol puede abrir esa página).
export function TopProductsPreview({ view, onRetry, currency }: Props) {
  const buildProductsLink = useReportLinkBuilder('productos')

  return (
    <DashboardWidgetCard
      title='Top 3 productos'
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='share_pct' />}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin productos vendidos en el periodo.'
      footer={<DashboardPageLink page='commercial.products' label='Ver productos y servicios' />}
    >
      {(block) => {
        const items = block.items.slice(0, LIMIT)
        const maxTotal = Math.max(...items.map((item) => parseAmount(item.total) ?? 0), 0)
        return (
          <RankingBarList
            ariaLabel='Top 3 productos'
            items={items.map((item) => ({
              id: item.key,
              label: item.name,
              sublabel: item.type_label,
              valueLabel: formatAmount(item.total, currency),
              shareLabel: `${formatPct(item.share_pct)} del total`,
              barPct: maxTotal > 0 ? ((parseAmount(item.total) ?? 0) / maxTotal) * 100 : 0,
              href: getProductServiceId(item.key) === null ? undefined : buildProductsLink({ productKey: item.key }),
              linkLabel: `Ver reporte de ${item.name}`,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
