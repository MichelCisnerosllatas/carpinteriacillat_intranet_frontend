import { DASHBOARD_URL_FILTER_KEYS } from '@/shared/config/dashboard-views'
import type { AvailablePeriodsDto } from '../model/available-periods.dto'
import { useDashboardFiltersStore, type DashboardCalendarFilters } from '../stores/useDashboardFiltersStore'
import { getMonthsWithData, isSelectableYear } from './available-periods'
import { getDaysInMonth, isFutureDay, isFutureMonth, todayIso } from './calendar'

// Filtros del dashboard que llegan en la URL (ej. al redirigir desde /dashboard/commercial?year=2025&month=3
// o al compartir un enlace). Se VALIDAN igual que la barra de filtros (V5 §2): el año debe tener
// datos (o ser el actual) y el mes debe tener datos en ese año. Un valor inválido se ignora. El
// backend vuelve a validar el alcance de vendedor y sucursales: la URL no amplía permisos.

function toPositiveInt(value: string | null): number | null {
  const number = Number(value)
  return value !== null && Number.isInteger(number) && number > 0 ? number : null
}

/** ¿La URL actual trae algún filtro del dashboard? */
export function hasDashboardUrlFilters(): boolean {
  if (typeof window === 'undefined' || !window.location.search) return false
  const params = new URLSearchParams(window.location.search)
  return DASHBOARD_URL_FILTER_KEYS.some((key) => params.has(key))
}

/**
 * Lee y valida los filtros de una query string ("?year=2026&month=11...").
 * `periods` = años/meses con datos del grupo (null = no llegaron: solo se acepta el año actual).
 */
export function parseDashboardUrlFilters(
  search: string,
  periods: AvailablePeriodsDto | null,
  today = todayIso()
): Partial<DashboardCalendarFilters> {
  const params = new URLSearchParams(search)
  const result: Partial<DashboardCalendarFilters> = {}

  const year = toPositiveInt(params.get('year'))
  if (year === null || !isSelectableYear(periods, year, today)) return parseScope(params)
  result.year = year
  result.month = null
  result.day = null

  const month = toPositiveInt(params.get('month'))
  const monthIsValid =
    month !== null && getMonthsWithData(periods, year).includes(month) && !isFutureMonth(year, month, today)
  if (month !== null && monthIsValid) {
    result.month = month
    const day = toPositiveInt(params.get('day'))
    if (day !== null && day <= getDaysInMonth(year, month) && !isFutureDay(year, month, day, today)) result.day = day
  }

  return { ...result, ...parseScope(params) }
}

// Moneda, vendedor y sucursales (no dependen del año).
function parseScope(params: URLSearchParams): Partial<DashboardCalendarFilters> {
  const result: Partial<DashboardCalendarFilters> = {}
  const currency = params.get('currency')
  if (currency === 'PEN' || currency === 'USD') result.currency = currency

  const userId = toPositiveInt(params.get('user_id'))
  if (userId !== null) result.sellerId = userId

  // Acepta "branch_ids=1,2" y "branch_ids[]=1&branch_ids[]=2".
  const branchIds = [...params.getAll('branch_ids'), ...params.getAll('branch_ids[]')]
    .flatMap((value) => value.split(','))
    .map((value) => toPositiveInt(value.trim()))
    .filter((id): id is number => id !== null)
  if (branchIds.length > 0) result.branchIds = [...new Set(branchIds)]

  return result
}

/**
 * Aplica (una vez) los filtros de la URL actual al store compartido y limpia la query de la barra
 * de direcciones (después manda el store: así la URL no queda mostrando un mes que ya cambió).
 * Devuelve true si cambió algún filtro.
 */
export function applyDashboardUrlFilters(periods: AvailablePeriodsDto | null): boolean {
  if (typeof window === 'undefined' || !window.location.search) return false
  const filters = parseDashboardUrlFilters(window.location.search, periods)
  window.history.replaceState(null, '', window.location.pathname)
  if (Object.keys(filters).length === 0) return false
  useDashboardFiltersStore.setState(filters)
  return true
}

/** Query con SOLO los filtros de contexto (para redirigir desde rutas viejas). La página destino los valida. */
export function pickDashboardUrlFilters(search: string): string {
  const source = new URLSearchParams(search)
  const target = new URLSearchParams()
  for (const key of DASHBOARD_URL_FILTER_KEYS) {
    for (const value of source.getAll(key)) target.append(key, value)
  }
  const text = target.toString()
  return text ? `?${text}` : ''
}
