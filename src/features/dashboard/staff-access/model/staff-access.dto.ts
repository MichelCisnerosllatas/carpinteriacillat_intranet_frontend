// Rango libre (desde/hasta) que usa solo esta pantalla.
export type DashboardRangeRequestDto = {
  date_from: string // Y-m-d
  date_to: string // Y-m-d
}

export type DashboardRangePeriodDto = {
  date_from: string
  date_to: string
}

// GET /v1/intranet/dashboard/staff-access — contrato sin cambios (CONTRATO_DASHBOARD_V3 §10).
// Sigue usando rango libre date_from/date_to. En el menú vive en Administración, no en Dashboard.

export type StaffAccessKpisDto = {
  logins_total: number
  active_devices: number
  users_with_login: number
}

export type StaffDailyLoginsDto = { date: string; label: string; logins: number }
export type StaffByPlatformDto = { platform: string; label: string; count: number }
export type StaffByAppVersionDto = { version: string; count: number }
export type StaffByBrowserDto = { browser: string; count: number }
export type GoogleRequestsByStatusDto = { status: string; label: string; count: number }

export type DashboardStaffAccessDto = {
  period: DashboardRangePeriodDto
  // Bloques (widgets) opcionales: el backend OMITE los que el rol no tiene permitidos.
  kpis?: StaffAccessKpisDto
  daily?: StaffDailyLoginsDto[]
  by_platform?: StaffByPlatformDto[]
  by_app_version?: StaffByAppVersionDto[]
  by_browser?: StaffByBrowserDto[]
  google_requests_by_status?: GoogleRequestsByStatusDto[]
}
