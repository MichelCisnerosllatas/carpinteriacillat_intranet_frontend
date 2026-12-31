import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { Header } from '@/widgets/header/header'
import { REPORTS } from '@/features/reports/data/reports.config'
import { getLegacyReportSlug, getReportPage } from '@/features/reports/data/report-pages'
import { ReportsBreadcrumb } from '@/features/reports/ui/reports-breadcrumb'
import { ReportPageView } from '@/features/reports/ui/report-page-view'
import { toQueryString, type SearchParamsRecord } from '@/shared/lib/query-string'

type ReportPageProps = {
  // Next.js 16: params y searchParams llegan como Promise.
  // Ej.: /reports/ventas?preset=custom&date_from=2026-11-01&date_to=2026-11-30&currency=PEN&status=ANULADA
  params: Promise<{ slug: string }>
  searchParams: Promise<SearchParamsRecord>
}

export async function generateMetadata({ params }: ReportPageProps): Promise<Metadata> {
  const { slug } = await params
  const page = getReportPage(slug)
  return { title: page ? `Reporte: ${page.title}` : 'Reportes' }
}

// Una página por reporte (hijo del acordeón "Reportes" del sidebar). El permiso lo revisa
// RoutePermissionGuard (reports.view + report_<slug>.view) y otra vez ReportPageView.
export default async function ReportPage({ params, searchParams }: ReportPageProps) {
  const { slug } = await params
  const search = await searchParams

  // Enlace viejo /reports/pagos?vista=saldos|recibidos: la sub-vista ahora es una página propia.
  const vista = Array.isArray(search.vista) ? search.vista[0] : search.vista
  if (slug === 'pagos' && vista) {
    redirect(`/reports/${getLegacyReportSlug('pagos', vista) ?? 'pagos'}${toQueryString(search, ['vista'])}`)
  }

  const page = getReportPage(slug)
  if (!page) notFound()

  return (
    <>
      <Header fixed title={`Reporte: ${page.title}`} />
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <div className='flex flex-col gap-2'>
          <ReportsBreadcrumb currentPage={page.title} group={page.group} />
          <h2 className='text-lg font-semibold tracking-tight'>{page.title}</h2>
          <p className='text-muted-foreground text-[13px]'>{REPORTS[page.report].description}</p>
        </div>
        {/* key: al pasar de un reporte a otro se monta de nuevo y se aplican los filtros de la URL. */}
        <ReportPageView key={page.slug} slug={page.slug} searchParams={search} />
      </main>
    </>
  )
}
