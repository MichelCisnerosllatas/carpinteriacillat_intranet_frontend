import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CustomerServiceSummaryPageDto } from '../model/customer-service-summary.dto'

// Store (datos + carga) de la página "Resumen de atención". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useAttentionSummaryPageStore = createPageStore<CustomerServiceSummaryPageDto>('customer-service', 'summary')
