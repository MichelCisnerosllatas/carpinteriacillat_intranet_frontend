import apiClient from '@/shared/api/apiClient'
import type { DashboardGroupKey } from '@/shared/config/dashboard-views'
import { DASHBOARD_ENDPOINTS } from './dashboard.endpoint'
import type { DashboardApiResponse } from '../model/dashboard-common.dto'
import type { DashboardPageRequestDto } from '../model/dashboard-page.dto'
import type { AvailablePeriodsDto, AvailablePeriodsRequestDto } from '../model/available-periods.dto'

// Servicio SOLO HTTP: no transforma montos (llegan como string "0.00" y así se guardan),
// no conoce stores ni JSX. Axios serializa los arreglos como blocks[]=a&blocks[]=b y
// branch_ids[]=1&branch_ids[]=2, que es el formato que exige el backend (un CSV daría 422).
async function getDashboard<T>(url: string, params: object): Promise<DashboardApiResponse<T>> {
  const { data } = await apiClient.get<DashboardApiResponse<T>>(url, { params })
  return data
}

export const dashboardService = {
  /** Página del dashboard (ej. group 'commercial', slug 'sales'). T = DTO de la página. */
  getPage: <T>(group: DashboardGroupKey, slug: string, params: DashboardPageRequestDto) =>
    getDashboard<T>(DASHBOARD_ENDPOINTS.v1.page(group, slug), params),

  /** Años y meses con datos del grupo (V5 §2). */
  getAvailablePeriods: (params: AvailablePeriodsRequestDto) =>
    getDashboard<AvailablePeriodsDto>(DASHBOARD_ENDPOINTS.v1.availablePeriods, params),
}
