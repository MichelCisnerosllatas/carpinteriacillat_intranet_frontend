'use client'

import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { useCustomersPageStore } from './lib/customers-page-store'
import { CustomersMonthlyChart } from './ui/charts/customers-monthly-chart'
import { CustomersKpis } from './ui/kpis/customers-kpis'
import { TopClientsTable } from './ui/tables/top-clients-table'

const PAGE = 'commercial.customers' as const
const store = useCustomersPageStore

// Página "Comercial › Clientes". Orden:
//   filtros → 4 KPI (compradores, nuevos, recurrentes, cliente varios) → compradores por mes
//   (principal, seleccionable) → ranking de clientes con participación.
export function CustomersDashboard() {
  const { canViewAll } = useDashboardPage({ store, page: PAGE, sellerPermission: 'sales.view_all' })
  const selection = useCalendarSelection()
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const period = store((state) => state.data?.period)
  const comparison = store((state) => state.data?.comparison)
  const reload = store((state) => state.reload)
  const currency = (period?.currency ?? filterCurrency) as Currency

  const customersKpis = useBlockView(store, PAGE, 'customers_kpis')
  const customersMonthly = useBlockView(store, PAGE, 'customers_monthly')
  const topClients = useBlockView(store, PAGE, 'top_clients')
  const anyVisible = [customersKpis, customersMonthly, topClients].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      comparison={comparison}
      toolbar={{ seller: { canFilter: canViewAll, ownLabel: 'Mis ventas' } }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>
        {customersKpis.visible && <CustomersKpis view={customersKpis.view} onRetry={reload} period={period} />}
      </KpiGrid>

      {customersMonthly.visible && (
        <CustomersMonthlyChart
          view={customersMonthly.view}
          onRetry={reload}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      {topClients.visible && <TopClientsTable view={topClients.view} onRetry={reload} currency={currency} />}
    </DashboardPageFrame>
  )
}
