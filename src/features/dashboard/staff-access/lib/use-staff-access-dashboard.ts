'use client'

import { useEffect } from 'react'
import { toRangeRequest, useStaffAccessFiltersStore } from './useStaffAccessFiltersStore'
import { useStaffAccessDashboardStore } from './staff-access-store'
import { useDashboardIdentityReset } from '@/features/dashboard/shared/lib/use-dashboard-identity-reset'

// Hook de "Accesos del personal" (Administración). Conserva el contrato de rango libre.
export function useStaffAccessDashboard() {
  // La huella entra en las dependencias: tras un reset por cambio de usuario/permisos se vuelve a pedir.
  const identityKey = useDashboardIdentityReset()
  const filters = useStaffAccessFiltersStore((state) => state.filters)
  const load = useStaffAccessDashboardStore((state) => state.load)
  const request = toRangeRequest(filters)
  const requestKey = request ? JSON.stringify(request) : null

  useEffect(() => {
    if (requestKey === null) return
    // Pequeña espera (debounce) para no pedir datos en cada tecla al escribir fechas a mano.
    const timer = window.setTimeout(() => load(JSON.parse(requestKey)), 400)
    return () => window.clearTimeout(timer)
  }, [requestKey, load, identityKey])
}
