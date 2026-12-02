import { registerDashboardReset } from '@/features/dashboard/shared/stores/dashboard-reset-registry'
import type { DashboardRangeRequestDto, DashboardStaffAccessDto } from '../model/staff-access.dto'
import { staffAccessService } from '../services/staff-access.service'
import { createDashboardStore } from './createDashboardStore'

// Store (datos + carga) de "Accesos del personal". La lógica está en la fábrica createDashboardStore.
export const useStaffAccessDashboardStore = createDashboardStore<DashboardRangeRequestDto, DashboardStaffAccessDto>(
  staffAccessService.get
)

// Se anota para que resetDashboardState() también limpie esta pantalla.
registerDashboardReset(() => useStaffAccessDashboardStore.getState().reset())
