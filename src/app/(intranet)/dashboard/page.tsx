import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardGroupRedirect } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard' }

// /dashboard no tiene contenido propio: abre la PRIMERA página permitida (Comercial → Proformas →
// Atención al cliente; grupo.view + página.view) o muestra "sin acceso" si no puede ver ninguna.
export default function DashboardPage() {
  return (
    <>
      <Header fixed title='Dashboard' />
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardGroupRedirect />
      </main>
    </>
  )
}
