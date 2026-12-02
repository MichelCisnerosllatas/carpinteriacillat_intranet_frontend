'use client'

import { ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { TextLink } from '@/shared/ui/text-link'
import { getAllowedGroupPages, type DashboardGroupKey, type DashboardPageKey } from '@/shared/config/dashboard-views'

type Props = {
  group: DashboardGroupKey
  /** Página actual (no se lista a sí misma). */
  current: DashboardPageKey
}

// "Análisis relacionados" de las páginas de resumen: enlaces de texto → a las demás páginas del
// grupo que el rol puede abrir. Si no hay ninguna, la tarjeta no se monta.
export function RelatedPagesCard({ group, current }: Props) {
  const session = useAuthStore((state) => state.session)
  const pages = getAllowedGroupPages(group, (permission) => hasPermission(session, permission)).filter(
    (page) => page.key !== current
  )
  if (pages.length === 0) return null

  return (
    <Card className='min-w-0 gap-3 py-4'>
      <CardHeader>
        <CardTitle className='text-base'>Análisis relacionados</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className='flex flex-col gap-3'>
          {pages.map((page) => (
            <li key={page.key} className='flex flex-col gap-0.5'>
              <TextLink href={page.url} icon={<ArrowRight />}>
                {page.title}
              </TextLink>
              <span className='text-muted-foreground text-xs'>{page.description}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
