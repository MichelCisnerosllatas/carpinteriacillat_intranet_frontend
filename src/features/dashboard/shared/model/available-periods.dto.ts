import type { Currency } from '@/shared/ui/dashboard'
import type { DashboardGroupKey } from '@/shared/config/dashboard-views'
import type { DateDto } from './dashboard-common.dto'

// GET /v1/intranet/dashboard/available-periods (CONTRATO_DASHBOARD_V5 §2).
// Dice qué años y meses TIENEN datos en el grupo, con el mismo alcance que sus páginas
// (vendedor, sucursales y moneda; Atención al cliente los ignora).

export type AvailablePeriodsRequestDto = {
  group: DashboardGroupKey
  currency?: Currency
  user_id?: number
  branch_ids?: number[]
}

export type AvailableYearDto = {
  year: number
  /** Meses con datos (1–12), en orden ascendente. */
  months: number[]
}

export type AvailablePeriodsDto = {
  group: DashboardGroupKey
  /** Primer registro del grupo. null = el grupo todavía no tiene registros. */
  first_record_date: DateDto | null
  last_record_date: DateDto | null
  /** Años con datos, del más reciente al más antiguo. [] = sin registros. */
  years: AvailableYearDto[]
}
