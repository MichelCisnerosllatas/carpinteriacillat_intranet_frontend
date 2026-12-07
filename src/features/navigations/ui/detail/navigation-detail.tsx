'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Navigation2, CalendarDays, Hash, Link2 } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { cn } from '@/shared/lib/utils'
import { getVisibilityStateOption } from '@/shared/config/entity-states'
import { usePreviewOnView } from '@/shared/hooks/use-preview-on-view'
import type { PreviewPayload } from '@/widgets/landing-preview/landing-preview.types'
import { useNavigationListStore } from '../../stores/useNavigationListStore'
import NProgress from 'nprogress'
import { useCan } from '@/features/auth/hooks/usePermission'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'

export function NavigationDetail({ id }: { id: string }) {
  const router = useRouter()
  // Botones según permisos (ver ROLES_Y_PERMISOS.md)
  const canEdit = useCan('navigations.update')
  const { currentItem, items, setCurrentItem } = useNavigationListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find((i) => String(i.id) === id)
      if (found) setCurrentItem(found)
      else router.replace('/navigations')
    }
  }, [id, currentItem, items])

  const item = currentItem && String(currentItem.id) === id ? currentItem : null

  usePreviewOnView(item?.id, (): PreviewPayload => ({
    entity: 'navigation',
    id: item!.id,
    fields: {
      navigation_name: item!.name,
      navigation_url: item!.url ?? '',
      navigation_order: item!.order ?? 9999,
      navigation_state: item!.stateValue === 1,
    },
  }))

  if (!item) return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Cargando...</div>

  const stateOpt = getVisibilityStateOption(item.stateValue)

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
              <Navigation2 className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              {item.url && <p className="text-sm text-muted-foreground">{item.url}</p>}
              <Badge variant="outline" className={cn('mt-1 w-fit text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
            </div>
            {canEdit && (
              <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/navigations/edit/${item.id}`) }}>
                <Pencil className="size-4 mr-1" />Editar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Hash className="size-4" />Detalles</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          {item.url && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Link2 className="size-3.5" />URL</span>
                <span className="font-mono text-xs font-medium">{item.url}</span>
              </div>
              <Separator />
            </>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Orden</span>
            <span className="font-medium tabular-nums">{item.order ?? '—'}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><CalendarDays className="size-4" />Registro</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Creado el</span><DateTimeDetail value={item.createdAt} /></div>
          <Separator />
          <div className="flex justify-between"><span className="text-muted-foreground">Actualizado</span><DateTimeDetail value={item.updatedAt} /></div>
        </CardContent>
      </Card>
    </div>
  )
}
