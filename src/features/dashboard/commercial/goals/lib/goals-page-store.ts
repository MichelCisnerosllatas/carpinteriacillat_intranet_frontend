import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CommercialGoalsPageDto } from '../model/goals.dto'

// Store (datos + carga) de la página "Metas de ventas". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useGoalsPageStore = createPageStore<CommercialGoalsPageDto>('commercial', 'goals')
