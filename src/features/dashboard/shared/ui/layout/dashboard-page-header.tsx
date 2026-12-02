import { getDashboardGroup, getDashboardPage, type DashboardPageKey } from '@/shared/config/dashboard-views'
import { DashboardBreadcrumb } from './dashboard-breadcrumb'

// Encabezado compacto de las 13 páginas: breadcrumb (Inicio › Dashboard › Grupo › Página),
// título y descripción breve. Los textos salen del catálogo (shared/config/dashboard-views.ts).
export function DashboardPageHeader({ page }: { page: DashboardPageKey }) {
  const info = getDashboardPage(page)
  if (!info) return null
  const group = getDashboardGroup(info.group)

  return (
    <div className='flex flex-col gap-1.5'>
      <DashboardBreadcrumb section='Dashboard' group={{ title: group.title, href: group.url }} currentPage={info.title} />
      <h2 className='text-2xl font-bold tracking-tight'>{info.title}</h2>
      <p className='text-muted-foreground text-sm'>{info.description}</p>
    </div>
  )
}
