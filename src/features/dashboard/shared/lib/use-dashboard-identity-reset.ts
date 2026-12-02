'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import type { AuthSession } from '@/features/auth/model/session.type'
import { resetDashboardState } from '../stores/dashboard-reset-registry'

// "Huella" de quién está mirando el dashboard: usuario, plataforma, rol, permisos y sucursales
// visibles. Si cualquiera de estas cosas cambia, las cifras guardadas en memoria pueden ser de
// otro alcance y deben borrarse (contrato V3 §4.2, V4 §7–§8: "limpiar estado al cambiar usuario,
// plataforma, rol o scopes").
const NO_SESSION = 'sin-sesion'

function getIdentityKey(session: AuthSession | null): string {
  if (!session) return NO_SESSION
  const role = session.user.role
  const permissions = [...(role?.permissions ?? [])].sort().join(',')
  const branches = session.branch_filter.options.map((option) => option.id).join(',')
  return [
    session.user.id,
    session.platform,
    role?.id_rol ?? 0,
    permissions,
    session.branch_filter.can_view_all ? 'todas' : branches,
    // Sucursal activa de la sesión: al cambiarla se invalidan datos y peticiones (V4 §7).
    session.branch_filter.default_branch_id ?? 0,
  ].join('|')
}

// Vive fuera del componente a propósito: así se recuerda la huella aunque el usuario salga del
// dashboard y vuelva más tarde (por ejemplo, después de cerrar sesión y entrar con otra cuenta).
let lastIdentityKey: string | null = null

/**
 * Borra stores y filtros del dashboard si cambió la identidad o el alcance del usuario.
 * Devuelve la huella: los hooks coordinadores la ponen en las dependencias de sus efectos para
 * volver a pedir los datos después de un reset (aunque los filtros no hayan cambiado).
 */
export function useDashboardIdentityReset(): string {
  const session = useAuthStore((state) => state.session)
  const identityKey = getIdentityKey(session)

  useEffect(() => {
    // "Sin sesión → sesión" es la carga inicial (o un login después de un logout ya limpiado):
    // no hay nada ajeno que borrar. Cualquier otro cambio (otro usuario, rol, permisos,
    // sucursales o cierre de sesión) borra todo.
    const changed = lastIdentityKey !== null && lastIdentityKey !== identityKey && lastIdentityKey !== NO_SESSION
    if (changed) resetDashboardState()
    lastIdentityKey = identityKey
  }, [identityKey])

  return identityKey
}
