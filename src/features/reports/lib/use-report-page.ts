'use client'

import { useEffect, useRef } from 'react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { REPORTS } from '../data/reports.config'
import type { ReportPageConfig } from '../data/report-pages'
import { useReportDetailStore } from '../stores/useReportDetailStore'
import { useReportStore } from '../stores/useReportStore'
import { isReportPeriodReady } from './build-report-params'
import { buildReportUrlQuery, parseReportUrl, type ReportSearchParams } from './report-url'

// Espera tras el último cambio de filtro antes de consultar (evita una petición por tecla).
const DEBOUNCE_MS = 400

/** ¿El usuario puede filtrar por vendedor en este reporte? (sales.view_all o proformas.view_all). */
export function useCanFilterSeller(page: ReportPageConfig): boolean {
  const permission = REPORTS[page.report].sellerScopePermission
  // useCan siempre se llama (regla de hooks); sin filtro de vendedor la respuesta no importa.
  const can = useCan(permission ?? 'sales.view_all')
  return Boolean(permission) && can
}

/**
 * Hook coordinador de una página de reporte:
 *  1) al montarse lee los filtros de la URL y los fija en el store (una sola vez);
 *  2) cada vez que cambia un filtro o la página de la tabla, consulta (con debounce),
 *     limpia los detalles abiertos y refleja los filtros en la URL (para compartir o volver atrás);
 *  3) al salir, limpia el store (una respuesta en camino ya no se pinta).
 */
export function useReportPage(page: ReportPageConfig, searchParams: ReportSearchParams) {
  const { report, slug } = page
  const canFilterSeller = useCanFilterSeller(page)

  const storeReport = useReportStore((s) => s.report)
  const filters = useReportStore((s) => s.filters)
  const pagination = useReportStore((s) => s.pagination)
  const load = useReportStore((s) => s.load)
  const clearDetails = useReportDetailStore((s) => s.clear)

  // searchParams cambia de referencia en cada render: se guarda la primera versión.
  const initialSearch = useRef(searchParams)

  // 1) Filtros iniciales desde la URL.
  useEffect(() => {
    const parsed = parseReportUrl(report, initialSearch.current)
    // Sin view_all el backend usa el usuario autenticado: no se envía un user_id que ignoraría.
    if (!canFilterSeller) parsed.filters.sellerId = null
    useReportStore.getState().init(report, parsed.filters, parsed.pagination)
    useReportDetailStore.getState().clear()
    return () => useReportStore.getState().reset()
  }, [report, canFilterSeller])

  // 2) Consulta con debounce + URL sincronizada.
  const isReady = storeReport === report && isReportPeriodReady(report, filters)
  useEffect(() => {
    if (!isReady) return
    const timer = window.setTimeout(() => {
      clearDetails()
      load()
      window.history.replaceState(null, '', `/reports/${slug}?${buildReportUrlQuery(report, filters, pagination)}`)
    }, DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [isReady, report, slug, filters, pagination, load, clearDetails])

  return { canFilterSeller }
}
