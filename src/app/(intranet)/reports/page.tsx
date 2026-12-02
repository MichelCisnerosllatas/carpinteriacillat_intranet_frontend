import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Header } from '@/widgets/header/header'
import { getLegacyReportSlug } from '@/features/reports/data/report-pages'
import { ReportsHomeRedirect } from '@/features/reports/ui/reports-home-redirect'
import { toQueryString, type SearchParamsRecord } from '@/shared/lib/query-string'

export const metadata: Metadata = { title: 'Reportes' }

type ReportsPageProps = {
  // Next.js 16: los searchParams llegan como Promise.
  searchParams: Promise<SearchParamsRecord>
}

// Ruta antigua con pestañas (se conserva la redirección):
//   /reports?tab=ventas&date_from=...            → /reports/ventas?date_from=...
//   /reports?tab=pagos&vista=saldos&date_to=...   → /reports/cuentas-por-cobrar?date_to=...
// Se conservan los demás parámetros (menos "tab" y "vista", que ahora son parte de la ruta).
// Sin pestaña válida se abre el primer reporte permitido.
export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)
  const slug = getLegacyReportSlug(first(params.tab), first(params.vista))
  if (slug) redirect(`/reports/${slug}${toQueryString(params, ['tab', 'vista'])}`)

  return (
    <>
      <Header fixed title='Reportes' />
      <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6'>
        <ReportsHomeRedirect />
      </main>
    </>
  )
}
