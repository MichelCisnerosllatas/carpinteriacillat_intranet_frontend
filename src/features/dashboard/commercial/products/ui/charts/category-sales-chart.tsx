'use client'

import type { Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { SelectableBarList } from '@/features/dashboard/shared/ui/charts/selectable-bar-list'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { CommercialByCategoryDto } from '../../model/products.dto'

type Props = {
  view: BlockView<PageBlock<CommercialByCategoryDto>>
  onRetry: () => void
  currency: Currency
  /** Categoría que filtra el ranking de productos: id, 0 = "Sin categoría", null = ninguna. */
  selectedCategoryId: number | null
  onSelectCategory: (categoryId: number | null) => void
}

/** "Sin categoría" llega con category_id null; en el filtro del API se envía como 0. */
const toFilterId = (id: number | null) => id ?? 0

// Ventas por categoría en barras horizontales (orden descendente). Elegir una categoría FILTRA el
// ranking de productos (se recarga solo ese bloque con category_id): chip "<Categoría> ✕" + "Ver reporte ↗"
// (por category_id; "Sin categoría" no tiene reporte filtrado porque el reporte no admite 0).
export function CategorySalesChart({ view, onRetry, currency, selectedCategoryId, onSelectCategory }: Props) {
  const buildProductsLink = useReportLinkBuilder('productos')

  return (
    <DashboardWidgetCard
      title='Ventas por categoría'
      description={(block) => `${block.basis}: ${formatAmount(block.lines_total, currency)}`}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='share_pct' />}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin ventas por categoría en el periodo.'
      footer={(block) =>
        block.others_count > 0
          ? `Hay ${block.others_count} categorías más con montos menores.`
          : undefined
      }
    >
      {(block) => {
        const maxTotal = Math.max(...block.items.map((item) => parseAmount(item.total) ?? 0), 0)
        const selected = block.items.find((item) => toFilterId(item.category_id) === selectedCategoryId)
        return (
          <>
            <SelectableBarList
              ariaLabel='Ventas por categoría'
              selectedId={selectedCategoryId === null ? null : String(selectedCategoryId)}
              onSelect={(id) => onSelectCategory(id === null ? null : Number(id))}
              items={block.items.map((item) => ({
                id: String(toFilterId(item.category_id)),
                label: item.name,
                valueLabel: formatAmount(item.total, currency),
                shareLabel: `${formatPct(item.share_pct)} del total`,
                barPct: maxTotal > 0 ? ((parseAmount(item.total) ?? 0) / maxTotal) * 100 : 0,
              }))}
            />
            {selected && (
              <ChartFilterChip
                label={selected.name}
                onClear={() => onSelectCategory(null)}
                reportHref={selected.category_id === null ? undefined : buildProductsLink({ categoryId: selected.category_id })}
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
