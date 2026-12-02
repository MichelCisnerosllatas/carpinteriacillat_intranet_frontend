import { formatMoney, formatNumber, formatPercent, type Currency } from '@/shared/ui/dashboard'
import type { BlockDenominatorDto } from '../model/dashboard-page.dto'

// Textos de las fórmulas que manda el backend en `meta.denominators` (contrato V4 §4.1 y spec §6).
// Ejemplo de salida: "40 %: 32 de 80 proformas".

/** "items[].total" o "months[].goal" = referencia a un campo de la lista (no es un número). */
function isFieldReference(value: string | number | null): boolean {
  return typeof value === 'string' && /[a-z_[\]]/i.test(value)
}

/** Un numerador/denominador con su unidad: "S/ 48,000.00", "32 proformas", "12 opiniones". */
export function formatFormulaQuantity(value: string | number | null, unit: string): string | null {
  if (value === null || isFieldReference(value)) return null
  if (unit === 'PEN' || unit === 'USD') return formatMoney(value, unit as Currency)
  const number = Number(value)
  const decimals = Number.isInteger(number) ? 0 : 2
  return `${formatNumber(number, decimals)} ${unit}`
}

/** ¿Es un porcentaje? (las keys de % terminan en "pct"; "rating.average" es un promedio). */
export function isPercentKey(key: string): boolean {
  return /pct$/.test(key)
}

/**
 * Línea principal de la fórmula. Con valor: "40 %: 32 de 80 proformas".
 * Valor null con denominador 0 → "No disponible: el denominador es 0 (sin base)".
 * En listas (value null y referencias de campo) → null: solo se muestra la fórmula.
 */
export function describeDenominator(key: string, denominator: BlockDenominatorDto): string | null {
  const numerator = formatFormulaQuantity(denominator.numerator, denominator.unit)
  const base = formatFormulaQuantity(denominator.denominator, denominator.unit)

  if (denominator.value === null) {
    if (base !== null && Number(denominator.denominator) === 0) return 'No disponible: el denominador es 0 (sin base para calcular).'
    if (base !== null && !isFieldReference(denominator.numerator)) return `Base: ${base}`
    return null
  }

  const value = isPercentKey(key)
    ? formatPercent(denominator.value, { decimals: 1 })
    : formatNumber(denominator.value, 1)
  if (numerator && base) return `${value}: ${numerator} de ${base}`
  if (base) return `${value} sobre ${base}`
  return value
}
