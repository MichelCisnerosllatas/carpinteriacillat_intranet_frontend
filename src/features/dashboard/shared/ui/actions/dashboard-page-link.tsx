'use client'

import { ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import { canOpenDashboardPage, getDashboardPage, type DashboardPageKey } from '@/shared/config/dashboard-views'
import { TextLink } from '@/shared/ui/text-link'

type Props = {
  /** Página destino del dashboard (ej. 'commercial.goals'). */
  page: DashboardPageKey
  /** Texto del enlace (ej. "Ir a Metas"). */
  label: string
}

// Enlace → a OTRA página del dashboard (ej. KPI de meta → "Ir a Metas →"). Solo se pinta si el
// rol puede abrir esa página (permiso del grupo Y de la página).
export function DashboardPageLink({ page, label }: Props) {
  const session = useAuthStore((state) => state.session)
  const target = getDashboardPage(page)
  if (!target || !canOpenDashboardPage(target, (permission) => hasPermission(session, permission))) return null

  return (
    <TextLink href={target.url} icon={<ArrowRight />}>
      {label}
    </TextLink>
  )
}
