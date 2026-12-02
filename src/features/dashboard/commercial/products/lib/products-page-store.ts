import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { CommercialProductsPageDto } from '../model/products.dto'

// Store (datos + carga) de la página "Productos y servicios". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useProductsPageStore = createPageStore<CommercialProductsPageDto>('commercial', 'products')
