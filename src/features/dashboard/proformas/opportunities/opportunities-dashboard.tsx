'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import type { Currency } from '@/shared/ui/dashboard'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { useOpportunitiesPageStore } from './lib/opportunities-page-store'
import { OpportunitiesStateChart } from './ui/charts/opportunities-state-chart'
import { OpportunitiesKpis } from './ui/kpis/opportunities-kpis'
import { OpportunitiesTable } from './ui/tables/opportunities-table'

const PAGE = 'proformas.opportunities' as const
const store = useOpportunitiesPageStore

// Página "Proformas › Oportunidades comerciales". Todo es FOTO ACTUAL (depends_on: current):
// año/mes/día no cambian nada, por eso la barra de filtros no los ofrece.
// Orden: 4 KPI → importe por estado (principal) → próximas a vencer + vencidas.
export function OpportunitiesDashboard() {
  const { canViewAll } = useDashboardPage({ store, page: PAGE, sellerPermission: 'proformas.view_all' })
  const canPickSeller = useCan('sales.view_all') && canViewAll
  const filterCurrency = useDashboardFiltersStore((state) => state.currency)
  const period = store((state) => state.data?.period)
  const reload = store((state) => state.reload)
  const currency = (period?.currency ?? filterCurrency) as Currency

  const kpis = useBlockView(store, PAGE, 'opportunities_kpis')
  const byState = useBlockView(store, PAGE, 'opportunities_by_state')
  const expiringSoon = useBlockView(store, PAGE, 'expiring_soon')
  const expired = useBlockView(store, PAGE, 'expired')
  const anyVisible = [kpis, byState, expiringSoon, expired].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{
        showCalendar: false,
        seller: { canFilter: canPickSeller, ownLabel: canViewAll ? 'Todas las proformas' : 'Mis proformas' },
      }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>{kpis.visible && <OpportunitiesKpis view={kpis.view} onRetry={reload} currency={currency} />}</KpiGrid>

      {byState.visible && <OpportunitiesStateChart view={byState.view} onRetry={reload} currency={currency} />}

      <WidgetGrid>
        {expiringSoon.visible && (
          <DashboardWidgetCard
            title='Próximas a vencer'
            description={(block) => `Pendientes que vencen en los próximos ${block.days} días`}
            view={expiringSoon.view}
            onRetry={reload}
            isEmpty={(block) => block.items.length === 0}
            emptyMessage='No hay proformas por vencer en los próximos días.'
          >
            {(block) => (
              <OpportunitiesTable
                rows={block.items.map((item) => ({ ...item, days: item.days_remaining }))}
                currency={currency}
                daysLabel='Días restantes'
                formatDays={(days) => (days === 0 ? 'Vence hoy' : String(days))}
              />
            )}
          </DashboardWidgetCard>
        )}
        {expired.visible && (
          <DashboardWidgetCard
            title='Vencidas'
            description='Pendientes con vigencia pasada (las más recientes primero)'
            view={expired.view}
            onRetry={reload}
            isEmpty={(block) => block.items.length === 0}
            emptyMessage='No hay proformas vencidas.'
          >
            {(block) => (
              <OpportunitiesTable
                rows={block.items.map((item) => ({ ...item, days: item.days_overdue }))}
                currency={currency}
                daysLabel='Días vencida'
                formatDays={(days) => String(days)}
              />
            )}
          </DashboardWidgetCard>
        )}
      </WidgetGrid>
    </DashboardPageFrame>
  )
}
