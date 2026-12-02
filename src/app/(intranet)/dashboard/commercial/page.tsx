import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { DashboardGroupRedirect } from '@/features/dashboard'

export const metadata: Metadata = { title: 'Dashboard · Comercial' }

// Ruta V3 del grupo "Comercial" (antes una página larga). Ahora el grupo es un acordeón del sidebar:
// esta ruta abre la PRIMERA página permitida del grupo conservando los filtros válidos de la URL,
// o muestra "sin acceso" si el rol no tiene ninguna (contrato V4 §8.1).
export default function CommercialGroupRedirectPage() {
  return (
    <>
      <Header fixed title='Comercial' />
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <DashboardGroupRedirect group='commercial' />
      </main>
    </>
  )
}
