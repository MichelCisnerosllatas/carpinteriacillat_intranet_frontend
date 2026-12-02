'use client'

import { Settings } from 'lucide-react'
import { TextLink } from '@/shared/ui/text-link'
import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useGoalsPageStore } from './lib/goals-page-store'
import { GoalProgressCard } from './ui/charts/goal-progress-card'
import { GoalsAnnualCard } from './ui/charts/goals-annual-card'
import { GoalsMonthlyChart } from './ui/charts/goals-monthly-chart'
import { GoalKpis } from './ui/kpis/goal-kpis'
import { SellersGoalsTable } from './ui/tables/sellers-goals-table'

const PAGE = 'commercial.goals' as const
const store = useGoalsPageStore

// Página "Comercial › Metas de ventas". Orden:
//   filtros → 4 KPI (meta, vendido, faltante, cumplimiento) → vendido vs meta por mes (principal)
//   → avance del mes + meta anual → metas por vendedor (solo sales.view_all o superadmin, V5 §1).
// "Configurar metas" solo si el backend dice actions.configure_goals (sale_goals.update):
// ver metas NO concede editarlas.
export function GoalsDashboard() {
  // canViewAll = sales.view_all (useCan ya devuelve true para el superadmin).
  const { canViewAll } = useDashboardPage({ store, page: PAGE, sellerPermission: 'sales.view_all' })
  const selection = useCalendarSelection()
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const period = store((state) => state.data?.period)
  const comparison = store((state) => state.data?.comparison)
  const canConfigure = store((state) => state.data?.actions?.configure_goals === true)
  const reload = store((state) => state.reload)
  const currency = (period?.currency ?? filterCurrency) as Currency

  const goal = useBlockView(store, PAGE, 'goal')
  const goalsMonthly = useBlockView(store, PAGE, 'goals_monthly')
  const goalsAnnual = useBlockView(store, PAGE, 'goals_annual')
  const bySeller = useBlockView(store, PAGE, 'by_seller')
  const showSellers = bySeller.visible && canViewAll
  const anyVisible = [goal, goalsMonthly, goalsAnnual].some((slot) => slot.visible) || showSellers

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      comparison={comparison}
      toolbar={{ seller: { canFilter: canViewAll, ownLabel: 'Mis ventas' } }}
      expectsNoBlocks={!anyVisible}
    >
      {canConfigure && (
        <div className='flex justify-end'>
          <TextLink href='/sale-goals' icon={<Settings />}>
            Configurar metas
          </TextLink>
        </div>
      )}

      <KpiGrid>
        {goal.visible && <GoalKpis view={goal.view} onRetry={reload} currency={currency} period={period} />}
      </KpiGrid>

      {goalsMonthly.visible && (
        <GoalsMonthlyChart
          view={goalsMonthly.view}
          onRetry={reload}
          currency={currency}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      <WidgetGrid>
        {goal.visible && <GoalProgressCard view={goal.view} onRetry={reload} currency={currency} />}
        {goalsAnnual.visible && <GoalsAnnualCard view={goalsAnnual.view} onRetry={reload} currency={currency} />}
      </WidgetGrid>

      {showSellers && <SellersGoalsTable view={bySeller.view} onRetry={reload} currency={currency} />}
    </DashboardPageFrame>
  )
}
