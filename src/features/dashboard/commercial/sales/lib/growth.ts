import type { Currency } from '@/shared/ui/dashboard'
import { formatAmount, formatPct } from '@/features/dashboard/shared/lib/formatters'
import type { MoneyDto, PercentDto } from '@/features/dashboard/shared/model/dashboard-common.dto'
import type { SalesGrowthReason } from '../model/sales.dto'

// Textos y colores de "cuánto cambió frente al mes anterior" (V6 §3). Siempre con números claros:
// "▲ S/ 1,829.60 (+20.0 %) vs Nov 2026". Nunca frases técnicas. El color no es la única señal:
// siempre va la flecha ▲ / ▼.

export type GrowthTone = 'up' | 'down' | 'flat' | 'none'

/** Color del texto por tono (verde sube, rojo baja, gris igual o sin comparación). */
export const GROWTH_TEXT_CLASS: Record<GrowthTone, string> = {
  up: 'text-emerald-700 dark:text-emerald-400',
  down: 'text-red-700 dark:text-red-400',
  flat: 'text-muted-foreground',
  none: 'text-muted-foreground',
}

/** Datos de un mes que manda el backend (no se recalcula nada aquí). */
export type MonthChangeInput = {
  difference: MoneyDto | null
  growth_pct: PercentDto
  reason: SalesGrowthReason | null
}

export type MonthChange = {
  tone: GrowthTone
  /** Texto listo para mostrar. */
  text: string
}

/** "-1829.60" → "1829.60" (el signo lo da la flecha). */
function withoutSign(value: MoneyDto): MoneyDto {
  return value.startsWith('-') ? value.slice(1) : value
}

/**
 * Arma el texto del cambio frente al mes anterior.
 *   - primer mes (no hay mes anterior)  → "Primer mes con ventas"
 *   - el mes anterior vendió 0          → "<Mes anterior> sin ventas"
 *   - mismo monto                       → "Igual que <Mes anterior>"
 *   - sube / baja                       → "▲ S/ 1,829.60 (+20.0 %) vs <Mes anterior>"
 * El % solo se muestra si el backend lo manda (growth_pct no null).
 */
export function describeMonthChange(input: MonthChangeInput, previousLabel: string | null, currency: Currency): MonthChange {
  const previous = previousLabel ?? 'el mes anterior'
  if (input.reason === 'first_month' || input.difference === null) {
    return { tone: 'none', text: 'Primer mes con ventas' }
  }
  if (input.reason === 'no_base') {
    return { tone: 'none', text: `${previousLabel ?? 'Mes anterior'} sin ventas` }
  }

  const difference = Number(input.difference)
  if (difference === 0) return { tone: 'flat', text: `Igual que ${previous}` }

  const tone: GrowthTone = difference > 0 ? 'up' : 'down'
  const arrow = tone === 'up' ? '▲' : '▼'
  const pct = input.growth_pct === null ? '' : ` (${formatPct(input.growth_pct, '', true)})`
  return { tone, text: `${arrow} ${formatAmount(withoutSign(input.difference), currency)}${pct} vs ${previous}` }
}
