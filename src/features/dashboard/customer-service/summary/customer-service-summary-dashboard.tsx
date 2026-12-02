'use client'

import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { RelatedPagesCard } from '@/features/dashboard/shared/ui/actions/related-pages-card'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useAttentionSummaryPageStore } from './lib/attention-summary-page-store'
import { AttentionStatusSummary } from './ui/charts/attention-status-summary'
import { ContactMonthlyChart } from './ui/charts/contact-monthly-chart'
import { AttentionSummaryKpis } from './ui/kpis/attention-summary-kpis'

const PAGE = 'customer-service.summary' as const
const store = useAttentionSummaryPageStore

// Página "Atención al cliente › Resumen de atención". Fuente GLOBAL (sin moneda, vendedor ni
// sucursal). Orden: 4 KPI → solicitudes por mes (principal) → estados resumidos + accesos a las
// páginas específicas del grupo.
export function CustomerServiceSummaryDashboard() {
  useDashboardPage({ store, page: PAGE, sellerPermission: null })
  const selection = useCalendarSelection()
  const period = store((state) => state.data?.period)
  const reload = store((state) => state.reload)

  const kpis = useBlockView(store, PAGE, 'kpis')
  const contactMonthly = useBlockView(store, PAGE, 'contact_monthly')
  const byStatus = useBlockView(store, PAGE, 'contact_by_status')
  const anyVisible = [kpis, contactMonthly, byStatus].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ showCurrency: false, showBranches: false }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>{kpis.visible && <AttentionSummaryKpis view={kpis.view} onRetry={reload} period={period} />}</KpiGrid>

      {contactMonthly.visible && (
        <ContactMonthlyChart
          view={contactMonthly.view}
          onRetry={reload}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      <WidgetGrid>
        {byStatus.visible && <AttentionStatusSummary view={byStatus.view} onRetry={reload} />}
        <RelatedPagesCard group='customer-service' current={PAGE} />
      </WidgetGrid>
    </DashboardPageFrame>
  )
}
