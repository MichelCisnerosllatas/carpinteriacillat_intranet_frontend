'use client'

import { useEffect } from 'react'
import type { BlockSlot } from '@/features/dashboard/shared/lib/use-block-view'
import { useBlockView } from '@/features/dashboard/shared/lib/use-block-view'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import { useDashboardFiltersStore } from '@/features/dashboard/shared/stores/useDashboardFiltersStore'
import type { CommercialSalesPageDto, DailySalesDto } from '../model/sales.dto'
import { useSalesPageStore } from './sales-page-store'

// Store aparte SOLO para "Ventas por día" cuando no hay mes elegido (V6 §3: la pestaña "Por día"
// muestra el mes actual sin necesidad de un clic previo). Sin mes, el backend responde el bloque
// diario como "no aplica"; entonces aquí se pide solo `daily_sales` con el mes de la fecha de corte.
const useDailyFallbackStore = createPageStore<CommercialSalesPageDto>('commercial', 'sales')

/**
 * Vista del bloque diario para la pestaña "Por día":
 *   - con mes elegido → el bloque normal de la página;
 *   - sin mes elegido → el mismo bloque pedido con el mes de la fecha de corte (mes actual,
 *     o diciembre si el año elegido ya pasó).
 */
export function useDailySalesView(mainSlot: BlockSlot<PageBlock<DailySalesDto>>): BlockSlot<PageBlock<DailySalesDto>> {
  const month = useDashboardFiltersStore((state) => state.month)
  const lastParams = useSalesPageStore((state) => state.lastParams)
  const asOf = useSalesPageStore((state) => state.data?.period.as_of)
  const fallbackSlot = useBlockView(useDailyFallbackStore, 'commercial.sales', 'daily_sales')

  // Solo hace falta si no hay mes y el backend dijo "no aplica" (si algún día manda el mes actual, se usa eso).
  const needsFallback = month === null && mainSlot.visible && mainSlot.view.state === 'unavailable'
  // Mes de la fecha de corte ("2026-12-02" → 12), solo si es del mismo año pedido.
  const fallbackMonth = asOf && lastParams && asOf.startsWith(`${lastParams.year}-`) ? Number(asOf.slice(5, 7)) : null
  // Clave en texto: se vuelve a pedir solo si cambian los filtros o el mes de corte.
  const requestKey =
    needsFallback && lastParams && fallbackMonth !== null
      ? JSON.stringify({ ...lastParams, month: fallbackMonth, day: undefined, blocks: ['daily_sales'] })
      : null

  useEffect(() => {
    if (requestKey) useDailyFallbackStore.getState().loadPage(JSON.parse(requestKey))
  }, [requestKey])

  if (!needsFallback) return mainSlot
  return { visible: true, view: fallbackSlot.view }
}
