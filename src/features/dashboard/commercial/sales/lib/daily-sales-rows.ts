import { dropBeforeStart, parseAmount } from '@/features/dashboard/shared/lib/dashboard-mappers'
import type { DailySalesDayDto } from '../model/sales.dto'

// Filas del gráfico "Ventas por día" (ya sin los días anteriores al primer registro, V5 §3).

export type DailySalesRow = {
  day: number
  date: string
  label: string
  isFuture: boolean
  sales: number | null
  salesCount: number | null
}

export function mapDailySalesRows(days: DailySalesDayDto[]): DailySalesRow[] {
  return dropBeforeStart(days).map((day) => ({
    day: day.day,
    date: day.date,
    label: day.label,
    isFuture: day.is_future,
    sales: parseAmount(day.sales_total),
    salesCount: day.sales_count,
  }))
}
