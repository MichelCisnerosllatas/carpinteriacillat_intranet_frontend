import { create } from 'zustand'
import { getPresetRange, isValidRange, type DashboardFiltersValue } from '@/shared/ui/dashboard'
import type { DashboardRangeRequestDto } from '../model/staff-access.dto'
import { registerDashboardReset } from '@/features/dashboard/shared/stores/dashboard-reset-registry'

// Filtros de "Accesos del personal". Esta pantalla administrativa conserva el contrato de rango
// libre (desde/hasta), distinto del año/mes/día de las vistas de negocio del Dashboard.
type State = { filters: DashboardFiltersValue }

type Actions = {
  setFilters: (filters: DashboardFiltersValue) => void
  reset: () => void
}

const defaultFilters = (): DashboardFiltersValue => ({
  preset: 'this_month',
  currency: 'PEN',
  ...getPresetRange('this_month'),
})

export const useStaffAccessFiltersStore = create<State & Actions>((set) => ({
  filters: defaultFilters(),
  setFilters: (filters) => set({ filters }),
  reset: () => set({ filters: defaultFilters() }),
}))

// Devuelve null si el rango personalizado aún está incompleto (no se consulta a medio escribir).
export function toRangeRequest(filters: DashboardFiltersValue): DashboardRangeRequestDto | null {
  if (!isValidRange(filters)) return null
  return { date_from: filters.dateFrom, date_to: filters.dateTo }
}

registerDashboardReset(() => useStaffAccessFiltersStore.getState().reset())
