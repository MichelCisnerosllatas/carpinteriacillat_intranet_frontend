'use client'

import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useContactsPageStore } from './lib/contacts-page-store'
import { ContactAttendedMonthlyChart } from './ui/charts/contact-attended-monthly-chart'
import { ContactProjectTypeChart } from './ui/charts/contact-project-type-chart'
import { ContactStatusChart } from './ui/charts/contact-status-chart'
import { ContactsKpis } from './ui/kpis/contacts-kpis'
import { LatestPendingTable } from './ui/tables/latest-pending-table'

const PAGE = 'customer-service.contacts' as const
const store = useContactsPageStore

// Página "Atención al cliente › Mensajes de contacto". Orden:
//   4 KPI → recibidos vs atendidos por mes (principal) → tipos de proyecto + dona de estados →
//   últimos pendientes con acceso a gestión.
export function ContactsDashboard() {
  useDashboardPage({ store, page: PAGE, sellerPermission: null })
  const selection = useCalendarSelection()
  const period = store((state) => state.data?.period)
  const reload = store((state) => state.reload)

  const kpis = useBlockView(store, PAGE, 'contacts_kpis')
  const attendedMonthly = useBlockView(store, PAGE, 'contact_attended_monthly')
  const byProjectType = useBlockView(store, PAGE, 'contact_by_project_type')
  const byStatus = useBlockView(store, PAGE, 'contact_by_status')
  const latestPending = useBlockView(store, PAGE, 'latest_pending')
  const anyVisible = [kpis, attendedMonthly, byProjectType, byStatus, latestPending].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ showCurrency: false, showBranches: false }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>{kpis.visible && <ContactsKpis view={kpis.view} onRetry={reload} period={period} />}</KpiGrid>

      {attendedMonthly.visible && (
        <ContactAttendedMonthlyChart
          view={attendedMonthly.view}
          onRetry={reload}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      <WidgetGrid>
        {byProjectType.visible && <ContactProjectTypeChart view={byProjectType.view} onRetry={reload} />}
        {byStatus.visible && <ContactStatusChart view={byStatus.view} onRetry={reload} />}
      </WidgetGrid>

      {latestPending.visible && <LatestPendingTable view={latestPending.view} onRetry={reload} />}
    </DashboardPageFrame>
  )
}
