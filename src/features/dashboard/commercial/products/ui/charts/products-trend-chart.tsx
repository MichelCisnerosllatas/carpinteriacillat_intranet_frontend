'use client'

import { useState } from 'react'
import { ListFilter } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { chartColor, formatNumber, type Currency } from '@/shared/ui/dashboard'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import {
  BEFORE_START_MESSAGE,
  hasVisiblePoints,
  parseAmount,
  seriesDataKey,
  toMonthlyRows,
} from '@/features/dashboard/shared/lib/dashboard-mappers'
import { formatAmountCompact, formatChartAmount } from '@/features/dashboard/shared/lib/formatters'
import { getProductServiceId, useReportLinkBuilder } from '@/features/dashboard/shared/lib/use-report-href'
import { ChartItemSelect } from '@/features/dashboard/shared/ui/charts/chart-item-select'
import { ChartFilterChip } from '@/features/dashboard/shared/ui/charts/chart-filter-chip'
import { MonthlyLineChart } from '@/features/dashboard/shared/ui/charts/monthly-line-chart'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'
import type { ProductsTrendDto, ProductsTrendMetric } from '../../model/products.dto'
import { ProductsSeriesPicker } from './products-series-picker'

type Props = {
  view: BlockView<PageBlock<ProductsTrendDto>>
  onRetry: () => void
  currency: Currency
  /** Cambia las series pedidas al backend ([] = top 5 anual). Recarga SOLO este bloque. */
  onChangeKeys: (keys: string[]) => void
}

/** Selección local: producto (clave estable) y mes del punto tocado. No cambia los filtros globales. */
type Selection = { monthNumber: number; productKey: string }

// Gráfico PRINCIPAL de Productos: líneas de evolución mensual de 2–5 productos/servicios (top 5
// anual o los elegidos con el buscador), desde el primer mes con datos (V5 §3). Las cantidades solo
// se grafican si todas las series tienen la misma unidad.
// Clic en un PUNTO → filtra producto y mes: chip "<Producto · Mes> ✕" + "Ver reporte ↗" (por
// product_service_id; solo productos del catálogo "ps:", nunca ítems libres). Valores solo en el tooltip.
// Sin selector de mes propio (V5 §5): el select "Producto" es la alternativa por teclado y usa el
// último mes con datos.
export function ProductsTrendChart({ view, onRetry, currency, onChangeKeys }: Props) {
  const [metric, setMetric] = useState<ProductsTrendMetric>('amount')
  const [selection, setSelection] = useState<Selection | null>(null)
  const [showPicker, setShowPicker] = useState(false)
  const buildProductsLink = useReportLinkBuilder('productos')

  return (
    <DashboardWidgetCard
      title='Evolución de productos y servicios'
      description={(block) => block.basis}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => block.series.length === 0 || !hasVisiblePoints(block.series[0]?.points ?? [])}
      emptyMessage={BEFORE_START_MESSAGE}
      action={(block) => (
        <div className='flex flex-wrap items-center gap-1'>
          <div className='flex gap-1' role='group' aria-label='Métrica'>
            <Button
              type='button'
              size='sm'
              variant={metric === 'amount' || !block.quantity_comparable ? 'secondary' : 'ghost'}
              aria-pressed={metric === 'amount' || !block.quantity_comparable}
              onClick={() => setMetric('amount')}
            >
              Importe
            </Button>
            {block.quantity_comparable && (
              <Button
                type='button'
                size='sm'
                variant={metric === 'quantity' ? 'secondary' : 'ghost'}
                aria-pressed={metric === 'quantity'}
                onClick={() => setMetric('quantity')}
              >
                Cantidad ({block.series[0]?.unit ?? ''})
              </Button>
            )}
          </div>
          <Button type='button' size='sm' variant='outline' aria-expanded={showPicker} onClick={() => setShowPicker((v) => !v)}>
            <ListFilter className='h-4 w-4' /> Elegir productos
          </Button>
        </div>
      )}
      footer='Los ítems libres se agrupan por descripción: no son productos del catálogo y no tienen enlace filtrado.'
    >
      {(block) => {
        // Sin unidad común no se dibujan cantidades (no se suman m² con unidades).
        const effectiveMetric: ProductsTrendMetric = metric === 'quantity' && block.quantity_comparable ? 'quantity' : 'amount'
        const unit = block.series[0]?.unit ?? ''
        const months = block.series[0]?.points ?? []
        const rows = toMonthlyRows(months, (point) =>
          Object.fromEntries(
            block.series.map((item, index) => {
              const current = item.points.find((p) => p.month_number === point.month_number)
              return [seriesDataKey(index), parseAmount(effectiveMetric === 'amount' ? current?.amount : current?.quantity)]
            })
          )
        )
        // El color sigue al PRODUCTO (orden de la serie), no a su posición en un ranking.
        // Claves "s0..s4" (no "ps:12"): la clave se usa como variable CSS y ":" no es válido ahí.
        const series = block.series.map((item, index) => ({ key: seriesDataKey(index), label: item.name, color: chartColor(index) }))
        const selectedIndex = block.series.findIndex((item) => item.key === selection?.productKey)
        const formatValue = (value: number | null) =>
          effectiveMetric === 'amount'
            ? formatChartAmount(value, currency, 'No transcurrido')
            : value === null
              ? 'No transcurrido'
              : `${formatNumber(value, 2)} ${unit}`
        const selectedProduct = block.series.find((item) => item.key === selection?.productKey)
        const selectedPoint = selectedProduct?.points.find((point) => point.month_number === selection?.monthNumber)
        // Último mes transcurrido (para elegir un producto con el teclado sin selector de mes).
        const lastMonth = rows.filter((row) => !row.isFuture).at(-1)?.monthNumber ?? rows[0]?.monthNumber ?? 1

        return (
          <>
            {showPicker && (
              <div className='mb-3'>
                <ProductsSeriesPicker
                  options={block.top_annual}
                  selectedKeys={block.selected_keys}
                  maxSeries={block.max_series}
                  currency={currency}
                  onChange={onChangeKeys}
                />
              </div>
            )}
            {!block.quantity_comparable && (
              <p className='text-muted-foreground mb-2 text-xs'>
                Los productos elegidos tienen unidades distintas: solo se compara el importe.
              </p>
            )}
            <MonthlyLineChart
              rows={rows}
              series={series}
              selectedKey={selectedIndex >= 0 ? seriesDataKey(selectedIndex) : null}
              selectedMonth={selection?.monthNumber ?? null}
              onSelectPoint={(monthNumber, dataKey) => {
                const productKey = block.series[series.findIndex((item) => item.key === dataKey)]?.key
                if (!productKey) return
                setSelection((current) =>
                  current?.monthNumber === monthNumber && current.productKey === productKey ? null : { monthNumber, productKey }
                )
              }}
              formatValue={(value) => formatValue(value)}
              formatAxis={(value) => (effectiveMetric === 'amount' ? formatAmountCompact(value, currency) : formatNumber(value))}
            />
            {/* Alternativa por teclado al clic en un punto (elige el producto; el mes es el último con datos). */}
            <div className='mt-2'>
              <ChartItemSelect
                id='products-trend-product'
                label='Producto'
                value={selection?.productKey ?? null}
                options={block.series.map((item) => ({ value: item.key, label: item.name }))}
                onChange={(value) =>
                  setSelection(
                    value === null ? null : { productKey: value, monthNumber: selection?.monthNumber ?? lastMonth }
                  )
                }
              />
            </div>
            {selectedProduct && selectedPoint && (
              <ChartFilterChip
                label={`${selectedProduct.name} · ${selectedPoint.label}`}
                onClear={() => setSelection(null)}
                reportHref={
                  getProductServiceId(selectedProduct.key) === null
                    ? undefined
                    : buildProductsLink({ month: selectedPoint.month_number, productKey: selectedProduct.key })
                }
              />
            )}
          </>
        )
      }}
    </DashboardWidgetCard>
  )
}
