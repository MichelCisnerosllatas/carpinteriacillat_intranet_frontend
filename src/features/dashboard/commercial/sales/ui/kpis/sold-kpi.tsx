'use client'

import { Banknote } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import { formatAmount, formatCount } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { CommercialDefinitionsDto } from '../../../commercial-common.dto'
import { describeMonthChange, GROWTH_TEXT_CLASS } from '../../lib/growth'
import type { CommercialSalesKpisDto, SalesGrowthDto } from '../../model/sales.dto'

type Props = {
  view: BlockView<PageBlock<CommercialSalesKpisDto>>
  /** Bloque sales_growth (null = el rol no lo tiene): da la línea "▲ S/ X vs <mes anterior>". */
  growthView: BlockView<PageBlock<SalesGrowthDto>> | null
  onRetry: () => void
  currency: Currency
  /** true si hay mes (o día) elegido: entonces el mes comparado es el mismo del monto. */
  hasMonth: boolean
  definitions: CommercialDefinitionsDto | undefined
}

// Card "Vendido" (V6 §3): monto del periodo, "N ventas" y "▲ S/ X (+20 %) vs <mes anterior>".
// La comparación sale de sales_growth (`difference` del backend). Sin mes elegido se antepone el mes
// comparado ("Dic 2026: ▲ …") porque el monto es del año. Nunca frases técnicas.
export function SoldKpi({ view, growthView, onRetry, currency, hasMonth, definitions }: Props) {
  const salesHref = useReportHref('ventas')

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={1} title='Vendido' onRetry={onRetry} />
  const { block, notice } = view

  // Línea de comparación con el mes anterior (solo si el bloque de crecimiento está listo).
  const growth = growthView?.state === 'ready' ? growthView.block : null
  const change = growth ? describeMonthChange(growth, growth.previous?.label ?? null, currency) : null

  return (
    <KpiCard
      title='Vendido'
      icon={Banknote}
      value={formatAmount(block.sales_total, currency)}
      action={
        <>
          <AvailabilityHint reason={notice} />
          <InfoPopover label='Qué se cuenta'>
            Suma de las ventas del periodo (no se cuentan las anuladas). {definitions?.sales_universe}.
            {growth && (
              <>
                {' '}
                La comparación es {growth.current.label} contra {growth.previous?.label ?? 'el mes anterior'} (mismos días
                si el mes sigue en curso).
              </>
            )}
          </InfoPopover>
        </>
      }
      description={
        <span className='flex flex-col gap-0.5'>
          <span>{formatCount(block.sales_count)} ventas</span>
          {growth && change && (
            <span className={cn('font-semibold', GROWTH_TEXT_CLASS[change.tone])}>
              {!hasMonth && `${growth.current.label}: `}
              {change.text}
            </span>
          )}
        </span>
      }
      footer={<ReportLink href={salesHref} label='Ver reporte' />}
    />
  )
}
