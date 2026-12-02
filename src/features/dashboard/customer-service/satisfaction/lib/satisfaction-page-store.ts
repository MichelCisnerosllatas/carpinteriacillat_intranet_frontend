import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CustomerServiceSatisfactionPageDto } from '../model/satisfaction.dto'

// Store (datos + carga) de la página "Satisfacción del cliente". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useSatisfactionPageStore = createPageStore<CustomerServiceSatisfactionPageDto>('customer-service', 'satisfaction')
