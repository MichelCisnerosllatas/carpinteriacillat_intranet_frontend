'use client'

import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { RelatedPagesCard } from '@/features/dashboard/shared/ui/actions/related-pages-card'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { useSalesPageStore } from './lib/sales-page-store'
import { useDailySalesView } from './lib/use-daily-sales-view'
import { SalesFlowCard } from './ui/charts/sales-flow-card'
import { SalesHighlightsCard } from './ui/highlights/sales-highlights-card'
import { CollectionsKpis } from './ui/kpis/collections-kpis'
import { GoalSummaryKpi } from './ui/kpis/goal-summary-kpi'
import { SoldKpi } from './ui/kpis/sold-kpi'
import { TopProductsPreview } from './ui/lists/top-products-preview'
import { LatestSalesTable } from './ui/tables/latest-sales-table'

const PAGE = 'commercial.sales' as const
const store = useSalesPageStore

// Página "Comercial › Resumen de ventas" (V6 §3). Orden:
//   filtros → Flujo de ventas (pestañas Por mes / Por día / Crecimiento)
//   → 4 cards (Vendido, Cobrado, Por cobrar, Meta del mes) → Lo destacado → Top 3 productos
//   → Últimas ventas → análisis relacionados.
// Cada bloque se monta solo si está autorizado; los demás se reacomodan sin huecos.
// Sin la línea "Comparado con…" bajo la barra (V6 §3): cada comparación dice sus meses en su card.
export function SalesDashboard() {
  const { canViewAll } = useDashboardPage({ store, page: PAGE, sellerPermission: 'sales.view_all' })
  const selection = useCalendarSelection()
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const period = store((state) => state.data?.period)
  const definitions = store((state) => state.data?.definitions)
  const reload = store((state) => state.reload)
  // Se muestra la moneda que aplicó el backend (o la elegida mientras carga).
  const currency = (period?.currency ?? filterCurrency) as Currency
  const year = period?.year ?? new Date().getFullYear()

  const salesKpis = useBlockView(store, PAGE, 'sales_kpis')
  const salesGrowth = useBlockView(store, PAGE, 'sales_growth')
  const collectionsKpis = useBlockView(store, PAGE, 'collections_kpis')
  const goal = useBlockView(store, PAGE, 'goal')
  const annualSales = useBlockView(store, PAGE, 'annual_sales')
  // Sin mes elegido, "Por día" muestra el mes actual (se pide aparte).
  const dailySales = useDailySalesView(useBlockView(store, PAGE, 'daily_sales'))
  const latestSales = useBlockView(store, PAGE, 'latest_sales')
  const highlights = useBlockView(store, PAGE, 'sales_highlights')
  const topProducts = useBlockView(store, PAGE, 'top_products')
  const anyVisible = [
    salesKpis,
    salesGrowth,
    collectionsKpis,
    goal,
    annualSales,
    dailySales,
    latestSales,
    highlights,
    topProducts,
  ].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ seller: { canFilter: canViewAll, ownLabel: 'Mis ventas' } }}
      expectsNoBlocks={!anyVisible}
    >
      <SalesFlowCard
        annual={annualSales}
        daily={dailySales}
        growth={salesGrowth}
        onRetry={reload}
        currency={currency}
        selectedMonth={selection.month}
        onToggleMonth={selection.toggleMonth}
        onClearMonth={selection.clearMonth}
      />

      <KpiGrid>
        {salesKpis.visible && (
          <SoldKpi
            view={salesKpis.view}
            growthView={salesGrowth.visible ? salesGrowth.view : null}
            onRetry={reload}
            currency={currency}
            hasMonth={selection.month !== null}
            definitions={definitions}
          />
        )}
        {collectionsKpis.visible && (
          <CollectionsKpis view={collectionsKpis.view} onRetry={reload} currency={currency} definitions={definitions} />
        )}
        {goal.visible && <GoalSummaryKpi view={goal.view} onRetry={reload} currency={currency} period={period} />}
      </KpiGrid>

      {highlights.visible && (
        <SalesHighlightsCard view={highlights.view} onRetry={reload} currency={currency} year={year} />
      )}

      {topProducts.visible && <TopProductsPreview view={topProducts.view} onRetry={reload} currency={currency} />}

      {latestSales.visible && <LatestSalesTable view={latestSales.view} onRetry={reload} currency={currency} />}

      <RelatedPagesCard group='commercial' current={PAGE} />
    </DashboardPageFrame>
  )
}
