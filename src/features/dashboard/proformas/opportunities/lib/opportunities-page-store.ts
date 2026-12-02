import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { ProformasOpportunitiesPageDto } from '../model/opportunities.dto'

// Store (datos + carga) de la página "Oportunidades comerciales". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useOpportunitiesPageStore = createPageStore<ProformasOpportunitiesPageDto>('proformas', 'opportunities')
