'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useConversionPageStore } from './lib/conversion-page-store'
import { ConversionCohortsChart } from './ui/charts/conversion-cohorts-chart'
import { ConversionRateChart } from './ui/charts/conversion-rate-chart'
import { ProformasFunnelChart } from './ui/charts/proformas-funnel-chart'
import { ConversionKpis } from './ui/kpis/conversion-kpis'

const PAGE = 'proformas.conversion' as const
const store = useConversionPageStore

// Página "Proformas › Conversión en ventas". Orden:
//   filtros → 4 KPI → cotizado vs ventas vinculadas por cohorte (principal) →
//   embudo de hitos + tasa de conversión mensual con su denominador.
export function ConversionDashboard() {
  const { canViewAll } = useDashboardPage({ store, page: PAGE, sellerPermission: 'proformas.view_all' })
  const canPickSeller = useCan('sales.view_all') && canViewAll
  const selection = useCalendarSelection()
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const period = store((state) => state.data?.period)
  const definitions = store((state) => state.data?.definitions)
  const reload = store((state) => state.reload)
  const currency = (period?.currency ?? filterCurrency) as Currency

  const kpis = useBlockView(store, PAGE, 'kpis')
  const cohorts = useBlockView(store, PAGE, 'conversion_cohorts')
  const funnel = useBlockView(store, PAGE, 'funnel')
  const anyVisible = [kpis, cohorts, funnel].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ seller: { canFilter: canPickSeller, ownLabel: canViewAll ? 'Todas las proformas' : 'Mis proformas' } }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>
        {kpis.visible && (
          <ConversionKpis view={kpis.view} onRetry={reload} currency={currency} period={period} definitions={definitions} />
        )}
      </KpiGrid>

      {cohorts.visible && (
        <ConversionCohortsChart
          view={cohorts.view}
          onRetry={reload}
          currency={currency}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      <WidgetGrid>
        {funnel.visible && <ProformasFunnelChart view={funnel.view} onRetry={reload} />}
        {cohorts.visible && <ConversionRateChart view={cohorts.view} onRetry={reload} />}
      </WidgetGrid>
    </DashboardPageFrame>
  )
}
