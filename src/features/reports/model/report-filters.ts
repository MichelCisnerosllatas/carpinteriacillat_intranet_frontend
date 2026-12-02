import type { DashboardFiltersValue } from '@/shared/ui/dashboard'

// Filtros elegidos en la pantalla de un reporte (estado de UI, no es el DTO del API).
// buildReportParams() los convierte en ReportRequestDto enviando solo los que el reporte admite.
export type ReportFiltersState = {
  /** Periodo (preset + desde/hasta) y moneda. En Cuentas por cobrar solo se usa `dateTo`. */
  period: DashboardFiltersValue
  clientId: number | null
  /** null = todos (o "mis ventas" si el usuario no tiene view_all). */
  sellerId: number | null
  /** [] = todas las sucursales que el usuario puede ver. */
  branchIds: number[]
  status: string | null
  productServiceId: number | null
  categoryId: number | null
  paymentMethod: string | null
  projectType: string | null
  /** Estado de pago ACTUAL (solo Ventas, V4): PENDIENTE | PARCIAL | PAGADO. */
  paymentStatus: string | null
  /** Etapa del embudo / oportunidad (solo Proformas, V4). */
  stage: string | null
}

/** Paginación de la tabla (backend). */
export type ReportPagination = {
  page: number
  perPage: number
}
