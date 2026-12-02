import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CustomerServiceContactsPageDto } from '../model/contacts.dto'

// Store (datos + carga) de la página "Mensajes de contacto". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useContactsPageStore = createPageStore<CustomerServiceContactsPageDto>('customer-service', 'contacts')
