'use client'

import type { Currency } from '@/shared/ui/dashboard'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { BEFORE_START_MESSAGE, dropBeforeStart, hasVisiblePoints } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { LinkedTableRow } from '@/features/dashboard/shared/ui/tables/linked-table-row'
import type { MonthlyTopDto } from '../../model/products.dto'

type Props = {
  view: BlockView<PageBlock<MonthlyTopDto>>
  onRetry: () => void
  currency: Currency
  /** Mes elegido en la barra global (se resalta su fila). */
  selectedMonth: number | null
}

// "Top por mes": el ranking se RECALCULA en cada mes (no es la evolución de un top anual fijo).
// Una fila por mes transcurrido (desde el primer registro) con su top y la participación sobre el
// total de líneas de ESE mes. Regla de clic V6 §3: la fila abre el reporte de productos de ese mes
// (sin permiso del reporte la fila no es clickeable).
export function MonthlyTopTable({ view, onRetry, currency, selectedMonth }: Props) {
  const buildProductsLink = useReportLinkBuilder('productos')

  return (
    <DashboardWidgetCard
      title='Top por mes'
      description={(block) => block.basis}
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='share_pct' />}
      isEmpty={(block) => !hasVisiblePoints(block.months)}
      emptyMessage={BEFORE_START_MESSAGE}
    >
      {(block) => {
        // Si el usuario puede abrir el reporte, todas las filas tienen destino.
        const hasLinkColumn = buildProductsLink({ month: null }) !== undefined
        return (
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mes</TableHead>
                  <TableHead className='text-right'>Total de líneas</TableHead>
                  <TableHead>Más vendidos del mes</TableHead>
                  {hasLinkColumn && (
                    <TableHead className='w-10'>
                      <span className='sr-only'>Abrir</span>
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {dropBeforeStart(block.months)
                  .filter((month) => !month.is_future)
                  .map((month) => (
                    <LinkedTableRow
                      key={month.month}
                      href={buildProductsLink({ month: month.month_number })}
                      label={`Ver reporte de ${month.label}`}
                      hasLinkColumn={hasLinkColumn}
                      selected={month.month_number === selectedMonth}
                      className='align-top'
                    >
                      <TableCell className='font-medium'>{month.label}</TableCell>
                      <TableCell className='text-right tabular-nums'>{formatAmount(month.lines_total, currency)}</TableCell>
                      <TableCell>
                        {month.items && month.items.length > 0 ? (
                          <ol className='flex flex-col gap-0.5 text-xs'>
                            {month.items.map((item) => (
                              <li key={item.key} className='flex gap-2'>
                                <span className='text-muted-foreground w-4 shrink-0 tabular-nums'>{item.rank}.</span>
                                <span className='min-w-0 flex-1 truncate' title={item.name}>
                                  {item.name}
                                </span>
                                <span className='shrink-0 tabular-nums'>
                                  {formatAmount(item.amount, currency)} · {formatPct(item.share_pct)}
                                </span>
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <span className='text-muted-foreground text-xs'>Sin ventas</span>
                        )}
                      </TableCell>
                    </LinkedTableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        )
      }}
    </DashboardWidgetCard>
  )
}
