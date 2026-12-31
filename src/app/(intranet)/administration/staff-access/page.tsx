import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardBreadcrumb, StaffAccessDashboard } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Accesos del personal' }

// Antes en Dashboard (/dashboard/staff-access); ahora en Administración. Mismo permiso
// dashboard_staff.view y mismos widgets dashboard_staff.* (contrato V3 §10).
export default function StaffAccessPage() {
  return (
    <>
      <Header fixed title='Accesos del personal' />
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <div className='flex flex-col gap-2'>
          <DashboardBreadcrumb section='Administración' currentPage='Accesos del personal' />
          <h2 className='text-lg font-semibold tracking-tight'>Accesos del personal</h2>
          <p className='text-muted-foreground text-[13px]'>
            Inicios de sesión del periodo, dispositivos activos y solicitudes de acceso con Google
          </p>
        </div>
        <StaffAccessDashboard />
      </main>
    </>
  )
}
