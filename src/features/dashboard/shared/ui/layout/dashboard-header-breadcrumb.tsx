import { getDashboardGroup, getDashboardPage, type DashboardPageKey } from '@/shared/config/dashboard-views'
import { DashboardBreadcrumb } from './dashboard-breadcrumb'

// Ruta (Inicio › Dashboard › Grupo) que va dentro de la barra superior (<Header>). No repite el
// nombre de la página, que ya es el título. En móvil se oculta: ahí la barra tiene poco espacio.
export function DashboardHeaderBreadcrumb({ page }: { page: DashboardPageKey }) {
  const info = getDashboardPage(page)
  if (!info) return null
  const group = getDashboardGroup(info.group)

  return (
    <div className='hidden min-w-0 md:block'>
      <DashboardBreadcrumb section='Dashboard' group={{ title: group.title, href: group.url }} />
    </div>
  )
}
