import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardHeaderBreadcrumb, DashboardPageHeader, SalesDashboard } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard · Resumen de ventas' }

// /dashboard/commercial/sales — permiso: grupo.view + página.view (lo revisa RoutePermissionGuard
// con sidebar-data.ts; el backend lo vuelve a validar y responde 403 si falta).
export default function SalesPage() {
  return (
    <>
      <Header fixed>
        <DashboardHeaderBreadcrumb page='commercial.sales' />
      </Header>
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardPageHeader page='commercial.sales' />
        <SalesDashboard />
      </main>
    </>
  )
}
