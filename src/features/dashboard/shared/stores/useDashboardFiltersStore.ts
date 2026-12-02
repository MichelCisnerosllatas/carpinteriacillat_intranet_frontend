import { create } from 'zustand'
import type { Currency } from '@/shared/ui/dashboard'
import type { DashboardCalendarRequestDto } from '../model/dashboard-common.dto'
import { registerDashboardReset } from './dashboard-reset-registry'

// Selección GLOBAL de las páginas del Dashboard (contrato V3 §2): año calendario, mes y día
// opcionales, moneda, vendedor y sucursales. Se comparte entre páginas para que el usuario no
// tenga que volver a elegir el periodo al cambiar de página. Es la ÚNICA fuente de verdad de las
// fechas (V5 §5): la barra de filtros y los clics en las barras de los gráficos escriben aquí.
//
// Las preferencias LOCALES de cada gráfico (series visibles, modo de comparación, producto
// seleccionado...) NO van aquí: viven en el propio componente con useState.
export type DashboardCalendarFilters = {
  year: number
  /** null = "Todo el año". */
  month: number | null
  /** null = "Todo el mes" (solo existe si hay mes). */
  day: number | null
  currency: Currency
  /** null = todos. Solo se envía si el usuario tiene view_all de la vista (lo decide el hook). */
  sellerId: number | null
  /** [] = todas las sucursales que puede ver. */
  branchIds: number[]
}

type Actions = {
  /**
   * Cambia el año. `month` = mes a conservar (la barra lo pasa solo si ese mes TIENE datos en el
   * año nuevo); sin él se vuelve a "Todo el año". El día siempre se limpia.
   */
  setYear: (year: number, month?: number | null) => void
  /** Cambiar el mes limpia el día. null = volver a "Todo el año". */
  setMonth: (month: number | null) => void
  setDay: (day: number | null) => void
  setCurrency: (currency: Currency) => void
  setSellerId: (sellerId: number | null) => void
  setBranchIds: (branchIds: number[]) => void
  /** Botón "Quitar selección": vuelve al año completo sin tocar moneda ni alcance. */
  clearSelection: () => void
  reset: () => void
}

const defaultFilters = (): DashboardCalendarFilters => ({
  // Por defecto: año actual + "Todo el año".
  year: new Date().getFullYear(),
  month: null,
  day: null,
  currency: 'PEN',
  sellerId: null,
  branchIds: [],
})

export const useDashboardFiltersStore = create<DashboardCalendarFilters & Actions>((set) => ({
  ...defaultFilters(),
  setYear: (year, month = null) => set({ year, month, day: null }),
  setMonth: (month) => set({ month, day: null }),
  setDay: (day) => set((state) => (state.month === null ? {} : { day })),
  setCurrency: (currency) => set({ currency }),
  setSellerId: (sellerId) => set({ sellerId }),
  setBranchIds: (branchIds) => set({ branchIds }),
  clearSelection: () => set({ month: null, day: null }),
  reset: () => set(defaultFilters()),
}))

registerDashboardReset(() => useDashboardFiltersStore.getState().reset())

type RequestOptions = {
  /** false = no mandar mes ni día. */
  includeMonth?: boolean
  includeDay?: boolean
  includeCurrency?: boolean
  /** Solo con view_all de la vista: sin ese permiso el backend fuerza el usuario autenticado. */
  includeSeller?: boolean
  includeBranches?: boolean
}

// Convierte la selección de la UI al query del API. Los valores "vacíos" no se mandan:
// el backend interpreta su ausencia como "todo el año", "todos" o "todas las sucursales".
export function toCalendarRequest(
  filters: DashboardCalendarFilters,
  {
    includeMonth = true,
    includeDay = true,
    includeCurrency = true,
    includeSeller = false,
    includeBranches = true,
  }: RequestOptions = {}
): DashboardCalendarRequestDto {
  const request: DashboardCalendarRequestDto = { year: filters.year }
  if (includeMonth && filters.month !== null) {
    request.month = filters.month
    if (includeDay && filters.day !== null) request.day = filters.day
  }
  if (includeCurrency) request.currency = filters.currency
  if (includeSeller && filters.sellerId) request.user_id = filters.sellerId
  if (includeBranches && filters.branchIds.length > 0) request.branch_ids = filters.branchIds
  return request
}
