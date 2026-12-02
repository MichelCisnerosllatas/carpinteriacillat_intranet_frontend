// Formateadores del Dashboard V3. Envuelven los de shared/ui/dashboard (es-PE) y agregan la
// regla de negocio del contrato: `null` NO es cero. Cada null se muestra con su texto
// ("Sin meta", "Sin base comparable", "No transcurrido"...), nunca como "S/ 0.00" ni "0 %".

import { formatMoney, formatNumber, formatPercent, formatShortDate, type Currency } from '@/shared/ui/dashboard'
import type { MoneyDto, PercentDto } from '../model/dashboard-common.dto'

export const EMPTY_VALUE = '—'

/** Monto string del backend ("48000.00") → "S/ 48,000.00". null/undefined → texto de vacío. */
export function formatAmount(
  value: MoneyDto | null | undefined,
  currency: Currency,
  emptyText = EMPTY_VALUE
): string {
  if (value === null || value === undefined || value === '') return emptyText
  return formatMoney(value, currency)
}

/** Igual que formatAmount pero para valores ya pasados a número por los mappers (filas de gráficos). */
export function formatChartAmount(value: number | null | undefined, currency: Currency, emptyText = EMPTY_VALUE): string {
  if (value === null || value === undefined) return emptyText
  return formatMoney(value, currency)
}

/** Monto corto para ejes ("S/ 12 mil"). */
export function formatAmountCompact(value: number, currency: Currency): string {
  return formatMoney(value, currency, { compact: true })
}

/** Porcentaje ya multiplicado por 100 por el backend. null → texto de vacío (no "0 %"). */
export function formatPct(value: PercentDto | undefined, emptyText = EMPTY_VALUE, signed = false): string {
  if (value === null || value === undefined) return emptyText
  return formatPercent(value, { decimals: 1, signed })
}

/** Conteo entero. null → texto de vacío. */
export function formatCount(value: number | null | undefined, emptyText = EMPTY_VALUE): string {
  if (value === null || value === undefined) return emptyText
  return formatNumber(value)
}

/** Cantidad de producto ("12.50"). null = unidades mezcladas. */
export function formatQuantity(value: MoneyDto | null | undefined, unit: string | null, emptyText = 'Unidades mixtas'): string {
  if (value === null || value === undefined) return emptyText
  return `${formatNumber(value, 2)}${unit ? ` ${unit}` : ''}`
}

export function formatDate(value: string | null | undefined): string {
  return formatShortDate(value)
}

/** "01/11/2026 – 30/11/2026" (o una sola fecha si el rango es de un día). */
export function formatDateRange(from: string, to: string): string {
  return from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`
}
