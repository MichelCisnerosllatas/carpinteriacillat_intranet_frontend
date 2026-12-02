'use client'

import { useEffect } from 'react'
import type { DashboardGroupKey } from '@/shared/config/dashboard-views'
import type { AvailablePeriodsRequestDto } from '../model/available-periods.dto'
import { useAvailablePeriodsStore, type GroupPeriodsState } from '../stores/useAvailablePeriodsStore'
import { getCurrentSnapshotRange } from './calendar'

const EMPTY: GroupPeriodsState = { key: '', isLoaded: false, data: null }

/**
 * Pide los periodos con datos del grupo cuando cambia su alcance (moneda, vendedor, sucursales).
 * Lo llama useDashboardPage (una vez por página); los componentes LEEN con useAvailablePeriods.
 */
export function useLoadAvailablePeriods(request: AvailablePeriodsRequestDto) {
  const key = JSON.stringify(request)
  const loadedKey = useAvailablePeriodsStore((state) => state.byGroup[request.group]?.key)
  const load = useAvailablePeriodsStore((state) => state.load)

  useEffect(() => {
    // Ya se pidió con estos mismos filtros (por ejemplo, al volver a otra página del grupo).
    if (loadedKey === key) return
    load(JSON.parse(key) as AvailablePeriodsRequestDto)
  }, [key, loadedKey, load])
}

/** Periodos con datos del grupo: { isLoaded, data } (data null = sin respuesta todavía o error). */
export function useAvailablePeriods(group: DashboardGroupKey): GroupPeriodsState {
  return useAvailablePeriodsStore((state) => state.byGroup[group]) ?? EMPTY
}

/** Rango "foto actual" del grupo: desde su primer registro hasta hoy (V5 §2). */
export function useSnapshotRange(group: DashboardGroupKey) {
  const firstRecordDate = useAvailablePeriodsStore((state) => state.byGroup[group]?.data?.first_record_date ?? null)
  return getCurrentSnapshotRange(firstRecordDate)
}
