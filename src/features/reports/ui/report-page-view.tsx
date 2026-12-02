'use client'

import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import { getReportPage, type ReportSlug } from '../data/report-pages'
import { reportPermission } from '../lib/report-permission'
import type { ReportSearchParams } from '../lib/report-url'
import { ReportMessage } from './report-message'
import { ReportPageContent } from './report-page-content'

type Props = {
  /** Página fija (/reports/<slug>). La navegación entre reportes es el acordeón del sidebar. */
  slug: ReportSlug
  /** Query de la URL: filtros que manda el dashboard o un enlace compartido. */
  searchParams: ReportSearchParams
}

// Guard de pantalla de un reporte: reports.view + report_<slug>.view. RoutePermissionGuard ya lo
// revisa por la URL; aquí se repite para no montar ni consultar si el permiso se revoca en sesión.
export function ReportPageView({ slug, searchParams }: Props) {
  const session = useAuthStore((s) => s.session)
  const page = getReportPage(slug)

  // Mientras carga la sesión no se muestra nada.
  if (!session || !page) return null

  const canView = hasPermission(session, 'reports.view') && hasPermission(session, reportPermission(page.report, 'view'))
  if (!canView) return <ReportMessage text='No tienes permiso para ver este reporte.' />

  return <ReportPageContent page={page} searchParams={searchParams} />
}
