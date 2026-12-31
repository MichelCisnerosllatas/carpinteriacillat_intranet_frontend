'use client'

import type { ReactNode } from 'react'
import { ShieldX } from 'lucide-react'
import type { DashboardGroupKey, DashboardPageKey } from '@/shared/config/dashboard-views'
import { ChartCard } from '@/shared/ui/dashboard'
import type { DashboardPageBaseDto } from '../../model/dashboard-page.dto'
import type { DashboardComparisonDto } from '../../model/dashboard-common.dto'
import type { PageStore } from '../../lib/use-dashboard-page'
import { formatDate } from '../../lib/formatters'
import { useDashboardFiltersStore } from '../../stores/useDashboardFiltersStore'
import { DashboardCalendarToolbar } from '../filters/dashboard-calendar-toolbar'
import { DashboardPeriodInfo } from '../filters/dashboard-period-info'
import { SellerScopeLabel } from '../filters/seller-scope-label'
import { DashboardNoWidgets } from '../states/dashboard-no-widgets'

type Props<T extends DashboardPageBaseDto> = {
  store: PageStore<T>
  /** Página actual (ej. 'commercial.sales'): de aquí sale el grupo para los periodos con datos. */
  page: DashboardPageKey
  /** Comparación del grupo Comercial (se muestra con sus fechas reales). */
  comparison?: DashboardComparisonDto
  /** Opciones de la barra de filtros (moneda, sucursales, vendedor, calendario). */
  toolbar?: {
    showCurrency?: boolean
    showBranches?: boolean
    showCalendar?: boolean
    seller?: { canFilter: boolean; ownLabel: string }
  }
  /** true si el rol no tiene NINGÚN bloque de la página (antes de la respuesta, por permisos). */
  expectsNoBlocks: boolean
  children: ReactNode
}

// Marco común de las páginas: barra de filtros → periodo y fecha de corte (UNA sola vez, V5 §5)
// → contenido. Resuelve los estados de PÁGINA (los de cada widget los resuelve DashboardWidgetCard):
//   403 → sin acceso · error sin datos → error + reintentar · 0 bloques autorizados → aviso.
export function DashboardPageFrame<T extends DashboardPageBaseDto>({
  store,
  page,
  comparison,
  toolbar = {},
  expectsNoBlocks,
  children,
}: Props<T>) {
  const data = store((state) => state.data)
  const isFetching = store((state) => state.isFetching)
  const isError = store((state) => state.isError)
  const isForbidden = store((state) => state.isForbidden)
  const message = store((state) => state.message)
  const reload = store((state) => state.reload)
  const sellerId = useDashboardFiltersStore((state) => state.sellerId)

  const failed = isError && !data
  const noBlocks = data ? data.page.authorized_blocks.length === 0 : expectsNoBlocks
  const group = page.split('.')[0] as DashboardGroupKey

  return (
    <div className='flex min-w-0 flex-col gap-4'>
      <DashboardCalendarToolbar
        group={group}
        isFetching={isFetching}
        onRefresh={reload}
        errorMessage={isError && data ? `${message} Se muestran los últimos datos cargados.` : null}
        showCurrency={toolbar.showCurrency}
        showBranches={toolbar.showBranches}
        showCalendar={toolbar.showCalendar}
        showSeller={toolbar.seller?.canFilter}
      />
      {/* Línea de contexto: qué periodo y de quién son las cifras */}
      <div className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs empty:hidden'>
        {toolbar.showCalendar === false ? (
          // Página de fotos ACTUALES: no hay periodo que mostrar, solo la fecha de hoy.
          data && (
            <span>
              Foto actual al <strong className='text-foreground'>{formatDate(data.period.today)}</strong>
              {data.period.branch_names ? ` · Sucursales: ${data.period.branch_names}` : ''}
            </span>
          )
        ) : (
          <DashboardPeriodInfo period={data?.period} comparison={comparison} />
        )}
        {toolbar.seller && (
          <SellerScopeLabel
            canViewAll={toolbar.seller.canFilter}
            sellerId={sellerId}
            sellerName={data?.period.seller_name}
            ownLabel={toolbar.seller.ownLabel}
          />
        )}
      </div>

      {isForbidden ? (
        <div className='flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center'>
          <ShieldX className='text-muted-foreground/60 h-8 w-8' />
          <p className='font-medium'>Sin acceso a esta página</p>
          <p className='text-muted-foreground max-w-sm text-sm'>{message}</p>
        </div>
      ) : failed ? (
        <ChartCard title='No se pudo cargar la página' isError errorMessage={message} onRetry={reload} />
      ) : noBlocks ? (
        <DashboardNoWidgets />
      ) : (
        children
      )}
    </div>
  )
}
