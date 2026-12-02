'use client'

import { Boxes, Layers, Package, Wrench } from 'lucide-react'
import { InfoPopover } from '@/shared/ui/info-popover'
import { KpiCard, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatAmount, formatCount, formatQuantity } from '@/features/dashboard/shared/lib/formatters'
import { useReportHref } from '@/features/dashboard/shared/lib/use-report-href'
import { ReportLink } from '@/features/dashboard/shared/ui/actions/report-link'
import { AvailabilityHint } from '@/features/dashboard/shared/ui/hints/availability-hint'
import { KpiBlockFallback } from '@/features/dashboard/shared/ui/states/kpi-block-fallback'
import type { ProductsKpisDto } from '../../model/products.dto'

type Props = {
  view: BlockView<PageBlock<ProductsKpisDto>>
  onRetry: () => void
  currency: Currency
}

// 4 KPI de Productos y servicios: importe de líneas vendidas, productos distintos, servicios
// (cantidades agrupadas POR UNIDAD: nunca se suman horas con m²) y categorías con ventas.
export function ProductsKpis({ view, onRetry, currency }: Props) {
  const productsHref = useReportHref('productos')

  if (view.state !== 'ready') return <KpiBlockFallback view={view} count={4} title='Indicadores de productos' onRetry={onRetry} />
  const { block, notice } = view
  const units = block.services_by_unit
    .map((item) => `${formatQuantity(item.quantity, item.unit ?? 'sin unidad')} (${formatAmount(item.total, currency)})`)
    .join(' · ')

  return (
    <>
      <KpiCard
        title='Importe de líneas vendidas'
        icon={Boxes}
        value={formatAmount(block.lines_total, currency)}
        action={
          <>
            <AvailabilityHint reason={notice} />
            <InfoPopover label='Qué se suma'>
              {block.basis}. Puede diferir del total vendido por descuentos globales o redondeos.
            </InfoPopover>
          </>
        }
        description='Suma del total de cada línea de venta'
        footer={<ReportLink href={productsHref} label='Ver reporte' />}
      />
      <KpiCard
        title='Productos distintos'
        icon={Package}
        value={formatCount(block.products_count)}
        description={`Del catálogo · Ítems libres: ${formatCount(block.free_items_count)}`}
      />
      <KpiCard
        title='Servicios vendidos'
        icon={Wrench}
        value={formatCount(block.services_count)}
        action={<InfoPopover label='Cómo se cuentan'>Las cantidades se agrupan por unidad: no se suman unidades distintas.</InfoPopover>}
        description={units || 'Sin servicios en el periodo'}
      />
      <KpiCard title='Categorías con ventas' icon={Layers} value={formatCount(block.categories_count)} />
    </>
  )
}
