'use client'

import { FilterX } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatPct, formatQuantity } from '@/features/dashboard/shared/lib/formatters'
import { getProductServiceId, useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { RankingBarList } from '@/features/dashboard/shared/ui/charts/ranking-bar-list'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { CommercialTopProductsDto } from '../../model/products.dto'

type Props = {
  view: BlockView<PageBlock<CommercialTopProductsDto>>
  onRetry: () => void
  currency: Currency
  /** Nombre de la categoría que filtra el ranking (null = todas). */
  categoryName: string | null
  onClearCategory: () => void
}

// Ranking del PERIODO de la barra global: barras horizontales en orden descendente con importe,
// cantidad y participación sobre el total de líneas (nunca sobre el top 10). Regla de clic V6 §3:
// la fila abre el reporte filtrado por product_service_id; los ítems libres no tienen destino
// (fila no clickeable).
export function TopProductsChart({ view, onRetry, currency, categoryName, onClearCategory }: Props) {
  const buildProductsLink = useReportLinkBuilder('productos')

  return (
    <DashboardWidgetCard
      title={`Top productos y servicios${categoryName ? ` · ${categoryName}` : ''}`}
      description={(block) => `${block.basis}: ${formatAmount(block.lines_total, currency)}`}
      view={view}
      onRetry={onRetry}
      action={(block) => (
        <>
          {categoryName && (
            <Button type='button' size='sm' variant='ghost' onClick={onClearCategory}>
              <FilterX className='h-4 w-4' /> Quitar categoría
            </Button>
          )}
          <FormulaHint meta={block.meta} field='share_pct' />
        </>
      )}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin productos vendidos en el periodo.'
    >
      {(block) => {
        const maxTotal = Math.max(...block.items.map((item) => parseAmount(item.total) ?? 0), 0)
        return (
          <RankingBarList
            ariaLabel='Top productos y servicios'
            items={block.items.map((item) => ({
              id: item.key,
              label: item.name,
              sublabel: `${item.type_label} · ${item.mixed_units ? 'Unidades mixtas' : formatQuantity(item.quantity, item.unit)}`,
              valueLabel: formatAmount(item.total, currency),
              shareLabel: `${formatPct(item.share_pct)} del total`,
              barPct: maxTotal > 0 ? ((parseAmount(item.total) ?? 0) / maxTotal) * 100 : 0,
              // Solo productos del catálogo tienen reporte filtrado.
              href: getProductServiceId(item.key) === null ? undefined : buildProductsLink({ productKey: item.key }),
              linkLabel: `Ver reporte de ${item.name}`,
            }))}
          />
        )
      }}
    </DashboardWidgetCard>
  )
}
