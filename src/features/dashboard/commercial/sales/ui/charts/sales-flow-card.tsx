'use client'

import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { InfoPopover } from '@/shared/ui/info-popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import type { Currency } from '@/shared/ui/dashboard'
import type { BlockSlot } from '@/features/dashboard/shared/lib/use-block-view'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { AnnualSalesDto, DailySalesDto, SalesGrowthDto } from '../../model/sales.dto'
import { DailySalesTab } from './daily-sales-tab'
import { MonthlySalesTab } from './monthly-sales-tab'
import { SalesGrowthTab } from './sales-growth-tab'

type Props = {
  annual: BlockSlot<PageBlock<AnnualSalesDto>>
  daily: BlockSlot<PageBlock<DailySalesDto>>
  growth: BlockSlot<PageBlock<SalesGrowthDto>>
  onRetry: () => void
  currency: Currency
  selectedMonth: number | null
  onToggleMonth: (month: number) => void
  onClearMonth: () => void
}

// Tarjeta "Flujo de ventas" (V6 §3): los 3 gráficos de ventas en UNA sola tarjeta con pestañas
// [Por mes | Por día | Crecimiento]. Cada pestaña aparece solo si su bloque está autorizado.
// Las explicaciones van solo dentro de la ⓘ.
export function SalesFlowCard({ annual, daily, growth, onRetry, currency, selectedMonth, onToggleMonth, onClearMonth }: Props) {
  const tabs = [
    { value: 'month', label: 'Por mes', visible: annual.visible },
    { value: 'day', label: 'Por día', visible: daily.visible },
    { value: 'growth', label: 'Crecimiento', visible: growth.visible },
  ].filter((tab) => tab.visible)
  if (tabs.length === 0) return null

  return (
    <Card className='min-w-0 gap-3 py-4'>
      <Tabs defaultValue={tabs[0].value} className='gap-3'>
        <CardHeader>
          <CardTitle className='flex items-center gap-1 text-sm'>
            Flujo de ventas
            <InfoPopover label='Cómo leer este gráfico'>
              <span className='flex flex-col gap-1'>
                <span>
                  <strong>Por mes:</strong> lo vendido cada mes desde la primera venta registrada. Las casillas suman la
                  meta, los cobros o el año anterior.
                </span>
                <span>
                  <strong>Por día:</strong> lo vendido cada día del mes elegido (o del mes actual).
                </span>
                <span>
                  <strong>Crecimiento:</strong> cuánto más (verde ▲) o menos (rojo ▼) se vendió que el mes anterior.
                </span>
                <span>Toca una barra para filtrar ese mes o día; pasa el mouse para ver los montos.</span>
              </span>
            </InfoPopover>
          </CardTitle>
          <CardAction>
            <TabsList className='h-8'>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className='text-xs'>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </CardAction>
        </CardHeader>
        <CardContent>
          {annual.visible && (
            <TabsContent value='month'>
              <MonthlySalesTab
                view={annual.view}
                onRetry={onRetry}
                currency={currency}
                selectedMonth={selectedMonth}
                onToggleMonth={onToggleMonth}
                onClearMonth={onClearMonth}
              />
            </TabsContent>
          )}
          {daily.visible && (
            <TabsContent value='day'>
              <DailySalesTab view={daily.view} onRetry={onRetry} currency={currency} />
            </TabsContent>
          )}
          {growth.visible && (
            <TabsContent value='growth'>
              <SalesGrowthTab view={growth.view} onRetry={onRetry} currency={currency} />
            </TabsContent>
          )}
        </CardContent>
      </Tabs>
    </Card>
  )
}
