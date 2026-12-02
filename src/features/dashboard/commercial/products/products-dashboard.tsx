'use client'

import { useState } from 'react'
import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useProductsPageStore } from './lib/products-page-store'
import { CategorySalesChart } from './ui/charts/category-sales-chart'
import { ProductsTrendChart } from './ui/charts/products-trend-chart'
import { TopProductsChart } from './ui/charts/top-products-chart'
import { ProductsKpis } from './ui/kpis/products-kpis'
import { MonthlyTopTable } from './ui/tables/monthly-top-table'

const PAGE = 'commercial.products' as const
const store = useProductsPageStore

// Página "Comercial › Productos y servicios". Orden:
//   filtros → 4 KPI → evolución mensual de 2–5 productos (principal) → ranking del periodo + por
//   categoría → top recalculado por mes.
// Selecciones locales de esta página (no van al store de filtros compartido):
//   - categoría  → recarga SOLO top_products (category_id)
//   - productos  → recarga SOLO products_trend (product_keys)
export function ProductsDashboard() {
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [productKeys, setProductKeys] = useState<string[]>([])
  const { canViewAll } = useDashboardPage({
    store,
    page: PAGE,
    sellerPermission: 'sales.view_all',
    extras: [
      { params: categoryId === null ? {} : { category_id: categoryId }, blocks: ['top_products'] },
      { params: productKeys.length > 0 ? { product_keys: productKeys } : {}, blocks: ['products_trend'] },
    ],
  })
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const month = useDashboardFiltersStore((state) => state.month)
  const period = store((state) => state.data?.period)
  const comparison = store((state) => state.data?.comparison)
  const reload = store((state) => state.reload)
  // Nombre de la categoría elegida (para el título del ranking).
  const categoryName = store((state) => {
    if (categoryId === null) return null
    const items = state.data?.by_category?.items ?? []
    return items.find((item) => (item.category_id ?? 0) === categoryId)?.name ?? 'Categoría elegida'
  })
  const currency = (period?.currency ?? filterCurrency) as Currency

  const productsKpis = useBlockView(store, PAGE, 'products_kpis')
  const productsTrend = useBlockView(store, PAGE, 'products_trend')
  const topProducts = useBlockView(store, PAGE, 'top_products')
  const byCategory = useBlockView(store, PAGE, 'by_category')
  const monthlyTop = useBlockView(store, PAGE, 'monthly_top')
  const anyVisible = [productsKpis, productsTrend, topProducts, byCategory, monthlyTop].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      comparison={comparison}
      toolbar={{ seller: { canFilter: canViewAll, ownLabel: 'Mis ventas' } }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>
        {productsKpis.visible && <ProductsKpis view={productsKpis.view} onRetry={reload} currency={currency} />}
      </KpiGrid>

      {productsTrend.visible && (
        <ProductsTrendChart view={productsTrend.view} onRetry={reload} currency={currency} onChangeKeys={setProductKeys} />
      )}

      <WidgetGrid>
        {topProducts.visible && (
          <TopProductsChart
            view={topProducts.view}
            onRetry={reload}
            currency={currency}
            categoryName={categoryName}
            onClearCategory={() => setCategoryId(null)}
          />
        )}
        {byCategory.visible && (
          <CategorySalesChart
            view={byCategory.view}
            onRetry={reload}
            currency={currency}
            selectedCategoryId={categoryId}
            onSelectCategory={setCategoryId}
          />
        )}
      </WidgetGrid>

      {monthlyTop.visible && (
        <MonthlyTopTable view={monthlyTop.view} onRetry={reload} currency={currency} selectedMonth={month} />
      )}
    </DashboardPageFrame>
  )
}
