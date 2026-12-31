import { getDashboardPage, type DashboardPageKey } from '@/shared/config/dashboard-views'

// Encabezado compacto de las páginas del dashboard: título y descripción breve. La ruta va en la
// barra superior (DashboardHeaderBreadcrumb). Los textos salen del catálogo (shared/config/dashboard-views.ts).
export function DashboardPageHeader({ page }: { page: DashboardPageKey }) {
  const info = getDashboardPage(page)
  if (!info) return null

  return (
    <div className='flex flex-col gap-0.5'>
      <h1 className='text-lg font-semibold tracking-tight'>{info.title}</h1>
      <p className='text-muted-foreground text-[13px]'>{info.description}</p>
    </div>
  )
}
