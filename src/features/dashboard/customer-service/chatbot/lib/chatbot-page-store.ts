import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CustomerServiceChatbotPageDto } from '../model/chatbot.dto'

// Store (datos + carga) de la página "Conversaciones del chatbot". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useChatbotPageStore = createPageStore<CustomerServiceChatbotPageDto>('customer-service', 'chatbot')
