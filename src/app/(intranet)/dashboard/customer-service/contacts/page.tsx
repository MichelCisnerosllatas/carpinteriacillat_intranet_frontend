import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardHeaderBreadcrumb, DashboardPageHeader, ContactsDashboard } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard · Mensajes de contacto' }

// /dashboard/customer-service/contacts — permiso: grupo.view + página.view (lo revisa RoutePermissionGuard
// con sidebar-data.ts; el backend lo vuelve a validar y responde 403 si falta).
export default function ContactsPage() {
  return (
    <>
      <Header fixed>
        <DashboardHeaderBreadcrumb page='customer-service.contacts' />
      </Header>
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardPageHeader page='customer-service.contacts' />
        <ContactsDashboard />
      </main>
    </>
  )
}
