import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { ProformasSummaryPageDto } from '../model/proformas-summary.dto'

// Store (datos + carga) de la página "Resumen de proformas". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useProformasSummaryPageStore = createPageStore<ProformasSummaryPageDto>('proformas', 'summary')
