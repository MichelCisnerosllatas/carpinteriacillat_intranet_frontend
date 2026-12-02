'use client'

import { cn } from '@/shared/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import type { Currency } from '@/shared/ui/dashboard'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { describeMonthChange, GROWTH_TEXT_CLASS } from '../../lib/growth'
import type { SalesHighlightsDto } from '../../model/sales.dto'
import { HighlightItem } from './highlight-item'

type Props = {
  view: BlockView<PageBlock<SalesHighlightsDto>>
  onRetry: () => void
  currency: Currency
  /** Año elegido en la barra (para rotular "vs 2025"). */
  year: number
}

// "Lo destacado" (V6 §1.2 y §3): proyección del mes en curso, mejor mes, promedio mensual y el
// acumulado del año vs el año anterior (este último solo si el año anterior tuvo ventas).
// Todos los cálculos vienen del backend; aquí solo se muestran. Sin ventas → una línea corta.
export function SalesHighlightsCard({ view, onRetry, currency, year }: Props) {
  // Sin ventas hasta la fecha de corte el backend manda el bloque "no disponible": una línea corta.
  if (view.state === 'unavailable') {
    return (
      <Card className='min-w-0 gap-2 py-4'>
        <CardHeader>
          <CardTitle className='text-base'>Lo destacado</CardTitle>
        </CardHeader>
        <CardContent className='text-muted-foreground text-sm'>Sin ventas todavía.</CardContent>
      </Card>
    )
  }

  return (
    <DashboardWidgetCard title='Lo destacado' view={view} onRetry={onRetry}>
      {(block) => {
        const projection = block.month_projection
        const ytd = block.year_to_date
        // Interanual solo si el año anterior tuvo ventas (si no, previous es null o 0).
        const ytdChange =
          ytd.previous_has_sales && ytd.difference !== null
            ? describeMonthChange(
                { difference: ytd.difference, growth_pct: ytd.growth_pct, reason: null },
                `el mismo tramo de ${year - 1}`,
                currency
              )
            : null

        return (
          <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
            {projection && (
              <HighlightItem
                title={`Proyección de ${projection.label}`}
                value={formatAmount(projection.projected_total, currency)}
                detail={
                  <>
                    Vas {formatAmount(projection.sold, currency)} en {formatCount(projection.days_elapsed)} de{' '}
                    {formatCount(projection.days_in_month)} días
                    {/* La parte de meta solo si el backend la manda (widget de meta y sin filtro de sucursal). */}
                    {projection.goal !== null && projection.projected_goal_pct !== null && (
                      <>
                        {' '}
                        · {formatPct(projection.projected_goal_pct)} de la meta ({formatAmount(projection.goal, currency)})
                      </>
                    )}
                  </>
                }
                info='Si sigues vendiendo al mismo ritmo: lo vendido ÷ días transcurridos × días del mes.'
              />
            )}
            {block.best_month && (
              <HighlightItem
                title='Mejor mes'
                value={formatAmount(block.best_month.total, currency)}
                detail={block.best_month.label}
              />
            )}
            {block.monthly_average && (
              <HighlightItem
                title='Promedio mensual'
                value={formatAmount(block.monthly_average.total, currency)}
                detail={`En ${formatCount(block.monthly_average.months_count)} meses`}
                info='Lo vendido en el año dividido entre los meses transcurridos (los meses sin ventas también cuentan).'
              />
            )}
            <HighlightItem
              title={`Acumulado ${year}`}
              value={formatAmount(ytd.current, currency)}
              detail={
                ytdChange && <span className={cn('font-semibold', GROWTH_TEXT_CLASS[ytdChange.tone])}>{ytdChange.text}</span>
              }
              info={ytdChange ? 'Desde el 1 de enero hasta hoy, comparado con los mismos días del año anterior.' : undefined}
            />
          </div>
        )
      }}
    </DashboardWidgetCard>
  )
}
