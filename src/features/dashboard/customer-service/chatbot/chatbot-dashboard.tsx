'use client'

import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useChatbotPageStore } from './lib/chatbot-page-store'
import { ChatbotMonthlyChart } from './ui/charts/chatbot-monthly-chart'
import { ChatbotOptionsChart } from './ui/charts/chatbot-options-chart'
import { ChatbotStatusChart } from './ui/charts/chatbot-status-chart'
import { ChatbotKpis } from './ui/kpis/chatbot-kpis'
import { ChatbotLatestTable } from './ui/tables/chatbot-latest-table'

const PAGE = 'customer-service.chatbot' as const
const store = useChatbotPageStore

// Página "Atención al cliente › Conversaciones del chatbot". Orden:
//   KPI → conversaciones iniciadas por mes (principal) → estados + opciones más consultadas →
//   últimas conversaciones. Conversaciones ≠ mensajes. No hay reporte: solo › a Conversaciones.
export function ChatbotDashboard() {
  useDashboardPage({ store, page: PAGE, sellerPermission: null })
  const selection = useCalendarSelection()
  const period = store((state) => state.data?.period)
  const reload = store((state) => state.reload)

  const kpis = useBlockView(store, PAGE, 'chatbot_kpis')
  const monthly = useBlockView(store, PAGE, 'chatbot_monthly')
  const byStatus = useBlockView(store, PAGE, 'chatbot_by_status')
  const topOptions = useBlockView(store, PAGE, 'chatbot_top_options')
  const latest = useBlockView(store, PAGE, 'chatbot_latest')
  const anyVisible = [kpis, monthly, byStatus, topOptions, latest].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ showCurrency: false, showBranches: false }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>{kpis.visible && <ChatbotKpis view={kpis.view} onRetry={reload} period={period} />}</KpiGrid>

      {monthly.visible && (
        <ChatbotMonthlyChart
          view={monthly.view}
          onRetry={reload}
          selectedMonth={selection.month}
          onToggleMonth={selection.toggleMonth}
          onClearMonth={selection.clearMonth}
        />
      )}

      <WidgetGrid>
        {byStatus.visible && <ChatbotStatusChart view={byStatus.view} onRetry={reload} />}
        {topOptions.visible && <ChatbotOptionsChart view={topOptions.view} onRetry={reload} />}
      </WidgetGrid>

      {latest.visible && <ChatbotLatestTable view={latest.view} onRetry={reload} />}
    </DashboardPageFrame>
  )
}
