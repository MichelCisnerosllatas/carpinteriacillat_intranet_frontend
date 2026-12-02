import type { DashboardGroupKey } from '@/shared/config/dashboard-views'

// Endpoints del Dashboard (CONTRATO_DASHBOARD_V4 §2 y V5 §2): una página = un endpoint.
//   GET /v1/intranet/dashboard/<grupo>/<página>     (ej. commercial/sales, customer-service/chatbot)
//   GET /v1/intranet/dashboard/available-periods    (años y meses con datos de un grupo)
// "Accesos del personal" tiene su propio endpoint en staff-access/services.
export const DASHBOARD_ENDPOINTS = {
  v1: {
    page: (group: DashboardGroupKey, slug: string) => `/v1/intranet/dashboard/${group}/${slug}`,
    availablePeriods: '/v1/intranet/dashboard/available-periods',
  },
}
