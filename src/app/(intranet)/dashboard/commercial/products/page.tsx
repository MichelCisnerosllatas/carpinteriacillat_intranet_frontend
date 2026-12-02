import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardPageHeader, ProductsDashboard } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard · Productos y servicios' }

// /dashboard/commercial/products — permiso: grupo.view + página.view (lo revisa RoutePermissionGuard
// con sidebar-data.ts; el backend lo vuelve a validar y responde 403 si falta).
export default function ProductsPage() {
  return (
    <>
      <Header fixed title='Productos y servicios' />
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardPageHeader page='commercial.products' />
        <ProductsDashboard />
      </main>
    </>
  )
}
