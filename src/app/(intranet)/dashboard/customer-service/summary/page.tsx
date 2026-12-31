import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardHeaderBreadcrumb, DashboardPageHeader, CustomerServiceSummaryDashboard } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard · Resumen de atención' }

// /dashboard/customer-service/summary — permiso: grupo.view + página.view (lo revisa RoutePermissionGuard
// con sidebar-data.ts; el backend lo vuelve a validar y responde 403 si falta).
export default function CustomerServiceSummaryPage() {
  return (
    <>
      <Header fixed>
        <DashboardHeaderBreadcrumb page='customer-service.summary' />
      </Header>
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardPageHeader page='customer-service.summary' />
        <CustomerServiceSummaryDashboard />
      </main>
    </>
  )
}
