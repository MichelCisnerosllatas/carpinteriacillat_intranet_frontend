import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardHeaderBreadcrumb, DashboardPageHeader, ConversionDashboard } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard · Conversión en ventas' }

// /dashboard/proformas/conversion — permiso: grupo.view + página.view (lo revisa RoutePermissionGuard
// con sidebar-data.ts; el backend lo vuelve a validar y responde 403 si falta).
export default function ConversionPage() {
  return (
    <>
      <Header fixed>
        <DashboardHeaderBreadcrumb page='proformas.conversion' />
      </Header>
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardPageHeader page='proformas.conversion' />
        <ConversionDashboard />
      </main>
    </>
  )
}
