import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CommercialCustomersPageDto } from '../model/customers.dto'

// Store (datos + carga) de la página "Clientes". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useCustomersPageStore = createPageStore<CommercialCustomersPageDto>('commercial', 'customers')
