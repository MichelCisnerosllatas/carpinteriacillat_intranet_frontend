'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { ProgressBar, type Currency } from '@/shared/ui/dashboard'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmount, formatCount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import { useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { FormulaHint } from '@/features/dashboard/shared/ui/hints/formula-hint'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import { LinkedTableRow } from '@/features/dashboard/shared/ui/tables/linked-table-row'
import { sellerRowId, sortSellers, type SellerSortMode } from '../../lib/seller-row-id'
import type { CommercialBySellerDto } from '../../model/goals.dto'

type Props = {
  view: BlockView<PageBlock<CommercialBySellerDto>>
  onRetry: () => void
  currency: Currency
}

// Metas por vendedor (solo con sales.view_all o superadmin, V5 §1): lo vendido en el periodo y el
// avance de la meta MENSUAL (ventas del mismo mes hasta el corte / meta del mes). Nunca compara un
// importe anual con una meta mensual. Regla de clic V6 §3: la fila abre el reporte de ventas por
// vendedor del mes de la meta; "Sin vendedor" (o sin permiso del reporte) no es clickeable.
export function SellersGoalsTable({ view, onRetry, currency }: Props) {
  const [sortMode, setSortMode] = useState<SellerSortMode>('progress')
  const buildSellersLink = useReportLinkBuilder('vendedores')

  return (
    <DashboardWidgetCard
      title='Metas por vendedor'
      view={view}
      onRetry={onRetry}
      action={(block) => <FormulaHint meta={block.meta} field='progress_pct' />}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin vendedores con ventas o metas en el periodo.'
      footer={(block) =>
        !block.goal_comparable ? 'Con filtro de sucursal las metas no son comparables (la meta no tiene sucursal).' : undefined
      }
    >
      {(block) => {
        const items = sortSellers(block.items, sortMode)
        const goalMonth = block.goal_month
        // Reporte del MES completo de la meta + el vendedor (contrato V4 §7).
        const sellerHref = (userId: number | null) =>
          userId === null
            ? undefined
            : buildSellersLink({ range: { dateFrom: goalMonth.date_from, dateTo: goalMonth.date_to }, userId })
        const hasLinkColumn = items.some((seller) => sellerHref(seller.user_id) !== undefined)
        return (
          <>
            <div className='mb-2 flex gap-1' role='group' aria-label='Ordenar por'>
              {(['progress', 'amount'] as const).map((mode) => (
                <Button
                  key={mode}
                  type='button'
                  size='sm'
                  variant={sortMode === mode ? 'secondary' : 'ghost'}
                  aria-pressed={sortMode === mode}
                  onClick={() => setSortMode(mode)}
                >
                  {mode === 'amount' ? 'Por importe' : 'Por avance de meta'}
                </Button>
              ))}
            </div>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendedor</TableHead>
                    <TableHead className='text-right'>Vendido</TableHead>
                    <TableHead className='text-right'>Operaciones</TableHead>
                    <TableHead className='text-right'>Meta {goalMonth.label}</TableHead>
                    <TableHead className='min-w-[140px]'>Avance</TableHead>
                    <TableHead className='text-right'>Faltante / excedente</TableHead>
                    {hasLinkColumn && (
                      <TableHead className='w-10'>
                        <span className='sr-only'>Abrir</span>
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((seller) => {
                    const excess = parseAmount(seller.excess) ?? 0
                    return (
                      <LinkedTableRow
                        key={sellerRowId(seller)}
                        href={sellerHref(seller.user_id)}
                        label={`Ver reporte de ${seller.seller_name}`}
                        hasLinkColumn={hasLinkColumn}
                      >
                        <TableCell className='font-medium'>{seller.seller_name}</TableCell>
                        <TableCell className='text-right tabular-nums'>{formatAmount(seller.sales_total, currency)}</TableCell>
                        <TableCell className='text-right tabular-nums'>{formatCount(seller.sales_count)}</TableCell>
                        <TableCell className='text-right tabular-nums'>{formatAmount(seller.goal, currency, 'Sin meta')}</TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            {seller.progress_pct !== null && <ProgressBar value={seller.progress_pct} className='w-16' />}
                            <span className='text-xs tabular-nums'>{formatPct(seller.progress_pct, 'Sin meta')}</span>
                          </div>
                        </TableCell>
                        <TableCell className='text-right tabular-nums'>
                          {seller.goal === null
                            ? '—'
                            : excess > 0
                              ? `+${formatAmount(seller.excess, currency)}`
                              : formatAmount(seller.remaining, currency)}
                        </TableCell>
                      </LinkedTableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
