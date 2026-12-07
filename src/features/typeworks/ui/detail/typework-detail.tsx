'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Pencil, Shapes, CalendarDays, KeyRound, Hammer } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { cn } from '@/shared/lib/utils'
import { getStateOption } from '@/shared/config/entity-states'
import { useTypeWorkListStore } from '../../stores/useTypeWorkListStore'
import NProgress from 'nprogress'
import { useCan } from '@/features/auth/hooks/usePermission'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'

export function TypeWorkDetail({ id }: { id: string }) {
  const router = useRouter()
  // Solo si tiene permiso de editar (ver ROLES_Y_PERMISOS.md)
  const canEdit = useCan('type_works.update')
  const { currentItem, items, setCurrentItem } = useTypeWorkListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find((i) => String(i.id) === id)
      if (found) setCurrentItem(found)
      else router.replace('/typeworks')
    }
  }, [id, currentItem, items])

  const item = currentItem && String(currentItem.id) === id ? currentItem : null
  if (!item) return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Cargando...</div>

  const stateOpt = getStateOption(item.stateValue)

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
              <Shapes className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <span className="inline-flex w-fit items-center gap-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                <KeyRound className="size-3" />{item.key}
              </span>
              {item.description && <p className="whitespace-pre-line text-sm text-muted-foreground">{item.description}</p>}
              <Badge variant="outline" className={cn('mt-1 w-fit text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
            </div>
            {canEdit && (
              <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/typeworks/edit/${item.id}`) }}>
                <Pencil className="size-4 mr-1" />Editar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Hammer className="size-4" />Galería</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">Trabajos con este tipo</span>
          <Link href={`/web-works?typework_key=${encodeURIComponent(item.key)}`}className="font-medium text-primary hover:underline">{item.webWorksCount}</Link>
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
