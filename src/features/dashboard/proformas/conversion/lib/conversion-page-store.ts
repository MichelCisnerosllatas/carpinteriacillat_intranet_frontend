import { createPageStore } from '@/features/dashboard/shared/stores/createDashboardPageStore'
import type { ProformasConversionPageDto } from '../model/conversion.dto'

// Store (datos + carga) de la página "Conversión en ventas". Toda la lógica (carga completa, carga por bloques,
// respuestas viejas, reset) está en la fábrica compartida: aquí solo se dice QUÉ endpoint usa.
export const useConversionPageStore = createPageStore<ProformasConversionPageDto>('proformas', 'conversion')
