// Mappers PUROS: convierten los DTO en filas para Recharts. No hacen cálculos de negocio (los
// montos, metas y porcentajes ya vienen calculados del backend): solo pasan los montos string a
// número PARA DIBUJAR y respetan null (mes futuro, sin meta) sin volverlo 0.

import type { MoneyDto } from '../model/dashboard-common.dto'

/** "48000.00" → 48000. null/undefined/no numérico → null (NUNCA 0). */
export function parseAmount(value: MoneyDto | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

/** Ancho visual de una barra de avance: la cifra puede pasar de 100 %, la barra no. */
export function clampPercent(value: number | null | undefined): number {
  if (value === null || value === undefined) return 0
  return Math.max(0, Math.min(100, value))
}

// ── Series desde el primer registro (V5 §3) ─────────────────────────────────

/** Punto de una serie mensual o diaria. `before_start` = antes del primer registro del grupo. */
type SeriesPoint = { before_start?: boolean }

/** Quita los puntos ANTERIORES al primer registro: el gráfico empieza en el primer mes con datos. */
export function dropBeforeStart<P extends SeriesPoint>(points: P[]): P[] {
  return points.filter((point) => point.before_start !== true)
}

/** ¿Queda algún punto para dibujar? Si el año es anterior al primer registro, no: estado vacío. */
export function hasVisiblePoints(points: SeriesPoint[]): boolean {
  return dropBeforeStart(points).length > 0
}

/** Mensaje del estado vacío cuando el año elegido es anterior al primer registro. */
export const BEFORE_START_MESSAGE = 'Sin registros en este año: los datos empiezan después.'

// ── Filas mensuales genéricas (MonthlyBarChart / MonthlyLineChart) ─────────

type MonthPoint = SeriesPoint & { month_number: number; label: string; is_future: boolean }

/**
 * Convierte los meses de cualquier bloque en filas del gráfico mensual (ya SIN los meses
 * anteriores al primer registro). `pick` devuelve los valores de cada serie YA como número (o
 * null): usar parseAmount para montos.
 */
export function toMonthlyRows<M extends MonthPoint>(
  months: M[],
  pick: (month: M) => Record<string, number | null>
): { monthNumber: number; label: string; isFuture: boolean; values: Record<string, number | null> }[] {
  return dropBeforeStart(months).map((month) => ({
    monthNumber: month.month_number,
    label: month.label,
    isFuture: month.is_future,
    values: pick(month),
  }))
}

/**
 * Clave de la serie N en un gráfico de líneas: "s0..s4". No se usa la key del producto ("ps:12")
 * porque la clave termina como variable CSS (--color-s0) y ":" no es válido ahí.
 */
export function seriesDataKey(index: number): string {
  return `s${index}`
}
