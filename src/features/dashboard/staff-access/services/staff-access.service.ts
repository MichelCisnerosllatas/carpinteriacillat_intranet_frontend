import apiClient from '@/shared/api/apiClient'
import type { DashboardApiResponse } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { DashboardRangeRequestDto, DashboardStaffAccessDto } from '../model/staff-access.dto'

// GET /v1/intranet/dashboard/staff-access — Accesos del personal (Administración).
// Contrato legacy de rango libre (date_from/date_to), sin cambios. Servicio SOLO HTTP.
export const STAFF_ACCESS_ENDPOINT = '/v1/intranet/dashboard/staff-access'

export const staffAccessService = {
  get: async (params: DashboardRangeRequestDto): Promise<DashboardApiResponse<DashboardStaffAccessDto>> => {
    const { data } = await apiClient.get<DashboardApiResponse<DashboardStaffAccessDto>>(STAFF_ACCESS_ENDPOINT, { params })
    return data
  },
}
