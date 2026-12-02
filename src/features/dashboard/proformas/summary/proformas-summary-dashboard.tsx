'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { RelatedPagesCard } from '@/features/dashboard/shared/ui/actions/related-pages-card'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useProformasSummaryPageStore } from './lib/proformas-summary-page-store'
import { ProformasMonthlyChart } from './ui/charts/proformas-monthly-chart'
import { ProformasStatusChart } from './ui/charts/proformas-status-chart'
import { ProformasSummaryKpis } from './ui/kpis/proformas-summary-kpis'

const PAGE = 'proformas.summary' as const
const store = useProformasSummaryPageStore

// Página "Proformas › Resumen de proformas". Orden:
//   filtros → 4 KPI → emitidas por mes (principal, cantidad/importe) → estados →
//   accesos a Oportunidades y Conversión.
export function ProformasSummaryDashboard() {
  const { canViewAll } = useDashboardPage({ store, page: PAGE, sellerPermission: 'proformas.view_all' })
  // El selector de vendedores usa GET /sellers, que exige sales.view_all.
  const canPickSeller = useCan('sales.view_all') && canViewAll
  const selection = useCalendarSelection()
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const period = store((state) => state.data?.period)
  const definitions = store((state) => state.data?.definitions)
  const reload = store((state) => state.reload)
  const currency = (period?.currency ?? filterCurrency) as Currency

  const kpis = useBlockView(store, PAGE, 'kpis')
  const monthly = useBlockView(store, PAGE, 'monthly')
  const byStatus = useBlockView(store, PAGE, 'by_status')
  const anyVisible = [kpis, monthly, byStatus].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ seller: { canFilter: canPickSeller, ownLabel: canViewAll ? 'Todas las proformas' : 'Mis proformas' } }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>
        {kpis.visible && (
          <ProformasSummaryKpis view={kpis.view} onRetry={reload} currency={currency} period={period} definitions={definitions} />
        )}
      </KpiGrid>

      {monthly.visible && (
        <ProformasMonthlyChart
          view={monthly.view}
          onRetry={reload}
          currency={currency}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      <WidgetGrid>
        {byStatus.visible && <ProformasStatusChart view={byStatus.view} onRetry={reload} currency={currency} />}
        <RelatedPagesCard group='proformas' current={PAGE} />
      </WidgetGrid>
    </DashboardPageFrame>
  )
}
