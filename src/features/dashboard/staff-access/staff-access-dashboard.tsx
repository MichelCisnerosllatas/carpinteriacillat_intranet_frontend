'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import { cn } from '@/shared/lib/utils'
import { ChartCard } from '@/shared/ui/dashboard'
import { hasBlock } from './lib/has-block'
import { useStaffAccessDashboard } from './lib/use-staff-access-dashboard'
import { useStaffAccessDashboardStore } from './lib/staff-access-store'
import { DashboardNoWidgets } from '@/features/dashboard/shared/ui/states/dashboard-no-widgets'
import { AppVersionChart } from './ui/app-version-chart'
import { BrowserChart } from './ui/browser-chart'
import { GoogleRequestsDonut } from './ui/google-requests-donut'
import { LoginsDailyLineChart } from './ui/logins-daily-line-chart'
import { PlatformDonut } from './ui/platform-donut'
import { StaffAccessKpis } from './ui/staff-access-kpis'
import { StaffAccessToolbar } from './ui/staff-access-toolbar'

// Página "Accesos del personal" (Administración): quién entra, desde dónde y con qué versión.
// Inicios de sesión = del periodo; dispositivos activos y solicitudes Google = estado ACTUAL.
export function StaffAccessDashboard() {
  useStaffAccessDashboard()
  const data = useStaffAccessDashboardStore((state) => state.data)
  const isFetching = useStaffAccessDashboardStore((state) => state.isFetching)
  const isError = useStaffAccessDashboardStore((state) => state.isError)
  const message = useStaffAccessDashboardStore((state) => state.message)
  const reload = useStaffAccessDashboardStore((state) => state.reload)

  // Widgets que el rol puede ver: permiso 'dashboard_staff.<widget>' (ver ROLES_Y_PERMISOS.md).
  // hasBlock: además el backend debe haber mandado el bloque.
  const show = {
    kpis: useCan('dashboard_staff.kpis') && hasBlock(data, 'kpis'),
    daily: useCan('dashboard_staff.daily') && hasBlock(data, 'daily'),
    byPlatform: useCan('dashboard_staff.by_platform') && hasBlock(data, 'by_platform'),
    byAppVersion: useCan('dashboard_staff.by_app_version') && hasBlock(data, 'by_app_version'),
    byBrowser: useCan('dashboard_staff.by_browser') && hasBlock(data, 'by_browser'),
    googleRequests:
      useCan('dashboard_staff.google_requests_by_status') && hasBlock(data, 'google_requests_by_status'),
  }
  const hasAnyWidget = Object.values(show).some(Boolean)
  const dailyRowFull = show.daily && show.byPlatform
  // Cuántos widgets quedan en la fila de 3 (para no dejar huecos en la grilla).
  const bottomCount = [show.byAppVersion, show.byBrowser, show.googleRequests].filter(Boolean).length

  return (
    <div className='flex flex-col gap-4'>
      <StaffAccessToolbar isFetching={isFetching} onRefresh={reload} errorMessage={isError && data ? message : null} />

      {isError && !data ? (
        <ChartCard title='Accesos del personal' isError errorMessage={message} onRetry={reload} />
      ) : !hasAnyWidget ? (
        <DashboardNoWidgets />
      ) : (
        <>
          {show.kpis && <StaffAccessKpis kpis={data?.kpis} />}

          {(show.daily || show.byPlatform) && (
            <div className={cn('grid grid-cols-1 gap-4', dailyRowFull && 'lg:grid-cols-3')}>
              {show.daily && (
                <div className={cn('min-w-0', dailyRowFull && 'lg:col-span-2')}>
                  <LoginsDailyLineChart data={data?.daily} />
                </div>
              )}
              {show.byPlatform && <PlatformDonut data={data?.by_platform} />}
            </div>
          )}

          {bottomCount > 0 && (
            <div
              className={cn(
                'grid grid-cols-1 gap-4',
                bottomCount >= 2 && 'md:grid-cols-2',
                bottomCount === 3 && 'xl:grid-cols-3'
              )}
            >
              {show.byAppVersion && <AppVersionChart data={data?.by_app_version} />}
              {show.byBrowser && <BrowserChart data={data?.by_browser} />}
              {show.googleRequests && <GoogleRequestsDonut data={data?.google_requests_by_status} />}
            </div>
          )}
        </>
      )}
    </div>
  )
}
