import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CommercialSalesPageDto } from '../model/sales.dto'

// Store (datos + carga) de la página "Resumen de ventas". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useSalesPageStore = createPageStore<CommercialSalesPageDto>('commercial', 'sales')
