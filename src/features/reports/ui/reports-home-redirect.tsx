'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import { REPORT_PAGES } from '../data/report-pages'
import { reportPermission } from '../lib/report-permission'
import { ReportMessage } from './report-message'

// /reports sin página: abre el PRIMER reporte que el usuario puede ver (orden del sidebar).
// Ver un reporte exige reports.view + report_<slug>.view.
export function ReportsHomeRedirect() {
  const router = useRouter()
  const session = useAuthStore((state) => state.session)
  const accessChecked = useAuthStore((state) => state.accessChecked)

  const firstSlug =
    session && hasPermission(session, 'reports.view')
      ? REPORT_PAGES.find((page) => hasPermission(session, reportPermission(page.report, 'view')))?.slug
      : undefined

  useEffect(() => {
    if (firstSlug) router.replace(`/reports/${firstSlug}`)
  }, [firstSlug, router])

  if (firstSlug || (!session && !accessChecked)) {
    return (
      <div className='text-muted-foreground flex flex-1 items-center justify-center p-10 text-sm'>
        <Loader2 className='mr-2 size-4 animate-spin' /> Abriendo reportes...
      </div>
    )
  }

  return <ReportMessage text='No tienes reportes disponibles.' />
}
