import type { AvailablePeriodsDto } from '../model/available-periods.dto'
import { currentYear, todayIso } from './calendar'

// Reglas PURAS de los periodos con datos (V5 §2). Las usan la barra de filtros, la validación de
// la URL y el hook de cada página. `periods` null = todavía no llegó o falló.

/**
 * Años que se pueden elegir: los que tienen datos + el año actual SIEMPRE (aunque no tenga datos).
 * Orden: del más reciente al más antiguo.
 */
export function getSelectableYears(periods: AvailablePeriodsDto | null, today = todayIso()): number[] {
  const years = new Set<number>([currentYear(today)])
  periods?.years.forEach((item) => years.add(item.year))
  return [...years].sort((a, b) => b - a)
}

/** Meses con datos de un año (1–12, ascendente). [] si el año no tiene datos. */
export function getMonthsWithData(periods: AvailablePeriodsDto | null, year: number): number[] {
  return periods?.years.find((item) => item.year === year)?.months ?? []
}

/** ¿Se puede elegir este año? */
export function isSelectableYear(periods: AvailablePeriodsDto | null, year: number, today = todayIso()): boolean {
  return getSelectableYears(periods, today).includes(year)
}
