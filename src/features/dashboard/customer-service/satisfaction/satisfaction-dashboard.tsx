'use client'

import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { useCalendarSelection } from '@/features/dashboard/shared/lib/use-calendar-selection'
import { useDashboardPage } from '@/features/dashboard/shared/lib/use-dashboard-page'
import { DashboardPageFrame } from '@/features/dashboard/shared/ui/layout/dashboard-page-frame'
import { KpiGrid } from '@/features/dashboard/shared/ui/layout/kpi-grid'
import { WidgetGrid } from '@/features/dashboard/shared/ui/layout/widget-grid'
import { useSatisfactionPageStore } from './lib/satisfaction-page-store'
import { RatingDistributionChart } from './ui/charts/rating-distribution-chart'
import { RatingsMonthlyChart } from './ui/charts/ratings-monthly-chart'
import { RatingKpis } from './ui/kpis/rating-kpis'
import { RecentTestimoniesList } from './ui/tables/recent-testimonies-list'

const PAGE = 'customer-service.satisfaction' as const
const store = useSatisfactionPageStore

// Página "Atención al cliente › Satisfacción del cliente". Orden:
//   KPI (valoración media, opiniones) → distribución 5–1 estrellas (principal) →
//   valoración por mes + testimonios recientes. No es NPS.
export function SatisfactionDashboard() {
  useDashboardPage({ store, page: PAGE, sellerPermission: null })
  const selection = useCalendarSelection()
  const period = store((state) => state.data?.period)
  const reload = store((state) => state.reload)

  const ratingKpis = useBlockView(store, PAGE, 'rating_kpis')
  const byRating = useBlockView(store, PAGE, 'testimonies_by_rating')
  const ratingsMonthly = useBlockView(store, PAGE, 'ratings_monthly')
  const recent = useBlockView(store, PAGE, 'testimonies_recent')
  const anyVisible = [ratingKpis, byRating, ratingsMonthly, recent].some((slot) => slot.visible)

  return (
    <DashboardPageFrame
      store={store}
      page={PAGE}
      toolbar={{ showCurrency: false, showBranches: false }}
      expectsNoBlocks={!anyVisible}
    >
      <KpiGrid>{ratingKpis.visible && <RatingKpis view={ratingKpis.view} onRetry={reload} period={period} />}</KpiGrid>

      {byRating.visible && <RatingDistributionChart view={byRating.view} onRetry={reload} />}

      <WidgetGrid>
        {ratingsMonthly.visible && (
          <RatingsMonthlyChart
            view={ratingsMonthly.view}
            onRetry={reload}
            selectedMonth={selection.month}
            onToggleMonth={selection.toggleMonth}
            onClearMonth={selection.clearMonth}
          />
        )}
        {recent.visible && <RecentTestimoniesList view={recent.view} onRetry={reload} />}
      </WidgetGrid>
    </DashboardPageFrame>
  )
}
