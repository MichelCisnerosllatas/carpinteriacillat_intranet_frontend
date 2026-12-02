'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, ShieldX } from 'lucide-react'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import {
  getDashboardGroup,
  getFirstDashboardUrl,
  getFirstGroupPageUrl,
  type DashboardGroupKey,
} from '@/shared/config/dashboard-views'
import { pickDashboardUrlFilters } from '../../lib/dashboard-url-filters'

type Props = {
  /** Grupo de la ruta V3 (/dashboard/commercial...). Sin grupo = /dashboard (todo el dashboard). */
  group?: DashboardGroupKey
}

// Rutas sin contenido propio (contrato V4 §8.1):
//   /dashboard                  → primera página permitida de todo el dashboard
//   /dashboard/<grupo> (V3)     → primera página permitida de ESE grupo
// Se conservan los filtros válidos de la URL (year, month, day, currency, user_id, branch_ids).
// Si no hay ninguna página permitida se muestra "sin acceso": nunca se concede acceso implícito.
export function DashboardGroupRedirect({ group }: Props) {
  const router = useRouter()
  const session = useAuthStore((state) => state.session)
  const accessChecked = useAuthStore((state) => state.accessChecked)
  const can = (permission: string) => hasPermission(session, permission)
  const targetUrl = session ? (group ? getFirstGroupPageUrl(group, can) : getFirstDashboardUrl(can)) : null

  useEffect(() => {
    // replace: así el botón "Atrás" no vuelve a la ruta vieja (evita un bucle de redirección).
    if (targetUrl) router.replace(targetUrl + pickDashboardUrlFilters(window.location.search))
  }, [targetUrl, router])

  if (targetUrl || (!session && !accessChecked)) {
    return (
      <div className='text-muted-foreground flex flex-1 items-center justify-center p-10 text-sm'>
        <Loader2 className='mr-2 size-4 animate-spin' /> Abriendo el dashboard...
      </div>
    )
  }

  const groupTitle = group ? getDashboardGroup(group).title : null
  return (
    <div className='flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center'>
      <ShieldX className='text-muted-foreground/60 h-8 w-8' />
      <p className='font-medium'>
        {groupTitle ? `No tienes páginas de ${groupTitle} habilitadas` : 'No tienes páginas del dashboard habilitadas'}
      </p>
      <p className='text-muted-foreground max-w-sm text-sm'>
        Pide a un administrador que active el grupo y al menos una de sus páginas en los permisos de tu rol.
      </p>
    </div>
  )
}
