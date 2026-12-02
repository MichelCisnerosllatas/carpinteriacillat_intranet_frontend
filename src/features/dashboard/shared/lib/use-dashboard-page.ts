'use client'

import { useEffect, useRef } from 'react'
import type { StoreApi, UseBoundStore } from 'zustand'
import { useCan } from '@/features/auth/hooks/usePermission'
import type { DashboardGroupKey, DashboardPageKey } from '@/shared/config/dashboard-views'
import { toCalendarRequest, useDashboardFiltersStore } from '../stores/useDashboardFiltersStore'
import { useAvailablePeriodsStore } from '../stores/useAvailablePeriodsStore'
import type { DashboardPageState } from '../stores/createDashboardPageStore'
import type { AvailablePeriodsRequestDto } from '../model/available-periods.dto'
import type { BlockDependsOn, DashboardPageBaseDto, DashboardPageRequestDto, WithMeta } from '../model/dashboard-page.dto'
import { isSelectableYear } from './available-periods'
import { currentYear } from './calendar'
import { applyDashboardUrlFilters, hasDashboardUrlFilters } from './dashboard-url-filters'
import { useAvailablePeriods, useLoadAvailablePeriods } from './use-available-periods'
import { useDashboardIdentityReset } from './use-dashboard-identity-reset'

export type PageStore<T extends DashboardPageBaseDto> = UseBoundStore<StoreApi<DashboardPageState<T>>>

/**
 * Parámetro extra de una página que solo afecta a algunos bloques. Ej.: en Productos,
 * `category_id` solo filtra `top_products`; al cambiarlo se recarga SOLO ese bloque.
 */
export type PageExtra = {
  params: Partial<DashboardPageRequestDto>
  blocks: string[]
}

type Options<T extends DashboardPageBaseDto> = {
  store: PageStore<T>
  /** Página actual (ej. 'commercial.sales'): de aquí sale el grupo para pedir sus periodos. */
  page: DashboardPageKey
  /**
   * Permiso con el que el backend respeta `user_id`: 'sales.view_all' (Comercial) o
   * 'proformas.view_all' (Proformas). null = fuente global sin moneda, vendedor ni sucursal (Atención).
   */
  sellerPermission: 'sales.view_all' | 'proformas.view_all' | null
  extras?: PageExtra[]
}

/** Bloques de la página que dependen de los `depends_on` indicados (según su `meta`). */
function blocksDependingOn(data: DashboardPageBaseDto, kinds: BlockDependsOn[]): string[] {
  const record = data as unknown as Record<string, WithMeta | undefined>
  return data.page.authorized_blocks.filter((key) => {
    const dependsOn = record[key]?.meta?.depends_on
    return dependsOn !== undefined && kinds.includes(dependsOn)
  })
}

/** 'commercial.sales' → 'commercial'. */
function groupOf(page: DashboardPageKey): DashboardGroupKey {
  return page.split('.')[0] as DashboardGroupKey
}

/**
 * Hook coordinador de UNA página del dashboard: decide QUÉ pedir y CUÁNDO.
 *   - Año, moneda, vendedor, sucursales o identidad cambian → página completa.
 *   - Mes cambia → solo bloques `period` + `month` (el gráfico anual NO se vuelve a pedir).
 *   - Día cambia → solo bloques `period`.
 *   - Un extra cambia (categoría, series) → solo sus bloques.
 * Además pide los años/meses CON DATOS del grupo (V5 §2) y corrige el año si no tiene datos.
 * Nada se pide durante el render: todo ocurre en efectos.
 */
export function useDashboardPage<T extends DashboardPageBaseDto>({ store, page, sellerPermission, extras = [] }: Options<T>) {
  // La huella entra en las dependencias: tras un reset por cambio de usuario/rol/sucursal se vuelve a pedir.
  const identityKey = useDashboardIdentityReset()
  const canViewAll = useCan(sellerPermission ?? 'sales.view_all')
  const isGlobalSource = sellerPermission === null
  const group = groupOf(page)

  const year = useDashboardFiltersStore((state) => state.year)
  const month = useDashboardFiltersStore((state) => state.month)
  const day = useDashboardFiltersStore((state) => state.day)
  const currency = useDashboardFiltersStore((state) => state.currency)
  const sellerId = useDashboardFiltersStore((state) => state.sellerId)
  const branchIds = useDashboardFiltersStore((state) => state.branchIds)
  const setYear = useDashboardFiltersStore((state) => state.setYear)

  const request = toCalendarRequest(
    { year, month, day, currency, sellerId, branchIds },
    {
      includeCurrency: !isGlobalSource,
      includeBranches: !isGlobalSource,
      includeSeller: !isGlobalSource && canViewAll,
    }
  )

  // 1) Periodos con datos del grupo, con el MISMO alcance que la página (sin año/mes/día).
  const periodsRequest: AvailablePeriodsRequestDto = { group }
  if (request.currency) periodsRequest.currency = request.currency
  if (request.user_id) periodsRequest.user_id = request.user_id
  if (request.branch_ids) periodsRequest.branch_ids = request.branch_ids
  useLoadAvailablePeriods(periodsRequest)
  const periods = useAvailablePeriods(group)

  // El año es compartido entre grupos: si este grupo no tiene datos en ese año, se pasa al actual.
  useEffect(() => {
    if (periods.isLoaded && !isSelectableYear(periods.data, year)) setYear(currentYear())
  }, [periods.isLoaded, periods.data, year, setYear])

  const extraParams = Object.assign({}, ...extras.map((extra) => extra.params)) as Partial<DashboardPageRequestDto>
  // Claves en texto: evitan recargas por objetos nuevos en cada render.
  const paramsKey = JSON.stringify({ ...request, ...extraParams })
  const baseKey = JSON.stringify({ ...request, month: undefined, day: undefined })
  const monthKey = String(month)
  const dayKey = String(day)
  const extrasKey = JSON.stringify(extras)

  const previous = useRef<{ base: string; month: string; day: string; extras: PageExtra[] } | null>(null)
  const urlApplied = useRef(false)

  useEffect(() => {
    // 2) La primera vez se aplican los filtros de la URL (si hay). Para validarlos hacen falta los
    //    periodos con datos: si la URL trae filtros, se espera a que lleguen.
    if (!urlApplied.current) {
      if (hasDashboardUrlFilters() && !periods.isLoaded) return
      urlApplied.current = true
      const periodsData = useAvailablePeriodsStore.getState().byGroup[group]?.data ?? null
      // Si cambió algún filtro, este efecto vuelve a correr con los filtros nuevos.
      if (applyDashboardUrlFilters(periodsData)) return
    }

    const params = JSON.parse(paramsKey) as DashboardPageRequestDto
    const currentExtras = JSON.parse(extrasKey) as PageExtra[]
    const before = previous.current
    previous.current = { base: baseKey, month: monthKey, day: dayKey, extras: currentExtras }

    const { data, isError, loadPage, loadBlocks } = store.getState()
    const sameBase = before !== null && before.base === baseKey && data !== null && !isError
    if (!sameBase) {
      loadPage(params)
      return
    }

    // 3) Misma base: solo se recargan los bloques afectados.
    const blocks: string[] = []
    if (before.month !== monthKey) blocks.push(...blocksDependingOn(data, ['period', 'month']))
    else if (before.day !== dayKey) blocks.push(...blocksDependingOn(data, ['period']))
    currentExtras.forEach((extra, index) => {
      if (JSON.stringify(extra.params) !== JSON.stringify(before.extras[index]?.params)) blocks.push(...extra.blocks)
    })
    if (blocks.length > 0) loadBlocks(params, blocks)
  }, [store, group, paramsKey, baseKey, monthKey, dayKey, extrasKey, identityKey, periods.isLoaded])

  return { canViewAll }
}
