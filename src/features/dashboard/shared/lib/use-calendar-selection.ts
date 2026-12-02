'use client'

import { useCallback } from 'react'
import { useDashboardFiltersStore } from '../stores/useDashboardFiltersStore'

// Selección de mes/día desde los gráficos (V5 §5): tocar una barra cambia el MES o el DÍA de la
// barra global de filtros (misma fuente de verdad). Volver a tocar la misma barra, o "Quitar
// selección", lo limpia. KPI y rankings se recalculan para ese periodo.
export function useCalendarSelection() {
  const month = useDashboardFiltersStore((state) => state.month)
  const day = useDashboardFiltersStore((state) => state.day)
  const setMonth = useDashboardFiltersStore((state) => state.setMonth)
  const setDay = useDashboardFiltersStore((state) => state.setDay)
  const clearSelection = useDashboardFiltersStore((state) => state.clearSelection)

  const toggleMonth = useCallback(
    (monthNumber: number) => setMonth(month === monthNumber && day === null ? null : monthNumber),
    [month, day, setMonth]
  )

  const toggleDay = useCallback((dayNumber: number) => setDay(day === dayNumber ? null : dayNumber), [day, setDay])

  return { month, day, toggleMonth, toggleDay, clearMonth: clearSelection, clearDay: () => setDay(null) }
}
