import { create } from 'zustand'
import type { DashboardGroupKey } from '@/shared/config/dashboard-views'
import type { AvailablePeriodsDto, AvailablePeriodsRequestDto } from '../model/available-periods.dto'
import { dashboardService } from '../services/dashboard.service'
import { registerDashboardReset } from './dashboard-reset-registry'

// Años y meses CON DATOS de cada grupo (V5 §2). Uno por grupo porque cada grupo tiene su propia
// fuente (ventas, proformas o mensajes). `key` = filtros con los que se pidió: si cambian la
// moneda, el vendedor o las sucursales, se vuelve a pedir.
export type GroupPeriodsState = {
  key: string
  /** true cuando ya respondió (bien o mal). */
  isLoaded: boolean
  /** null = todavía no llega o falló (entonces solo se ofrece el año actual). */
  data: AvailablePeriodsDto | null
}

type State = {
  byGroup: Partial<Record<DashboardGroupKey, GroupPeriodsState>>
  load: (request: AvailablePeriodsRequestDto) => Promise<void>
  reset: () => void
}

// Número de la última petición de cada grupo: una respuesta vieja no pisa a la nueva.
const lastRequestIds: Partial<Record<DashboardGroupKey, number>> = {}
let requestCounter = 0

export const useAvailablePeriodsStore = create<State>((set) => ({
  byGroup: {},

  load: async (request) => {
    const group = request.group
    const key = JSON.stringify(request)
    const requestId = ++requestCounter
    lastRequestIds[group] = requestId
    set((state) => ({ byGroup: { ...state.byGroup, [group]: { key, isLoaded: false, data: null } } }))

    let data: AvailablePeriodsDto | null = null
    try {
      const response = await dashboardService.getAvailablePeriods(request)
      if (response.success) data = response.data
    } catch {
      // Si falla, la barra ofrece solo el año actual (nunca un año inventado).
      data = null
    }
    if (lastRequestIds[group] !== requestId) return
    set((state) => ({ byGroup: { ...state.byGroup, [group]: { key, isLoaded: true, data } } }))
  },

  reset: () => {
    // Sube el contador: cualquier respuesta en camino queda descartada.
    requestCounter++
    Object.keys(lastRequestIds).forEach((group) => {
      lastRequestIds[group as DashboardGroupKey] = -1
    })
    set({ byGroup: {} })
  },
}))

registerDashboardReset(() => useAvailablePeriodsStore.getState().reset())
