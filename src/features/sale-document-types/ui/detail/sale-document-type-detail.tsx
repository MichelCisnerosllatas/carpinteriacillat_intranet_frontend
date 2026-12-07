'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Tags, CalendarDays } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { cn } from '@/shared/lib/utils'
import { getStateOption } from '@/shared/config/entity-states'
import { useSaleDocumentTypeListStore } from '../../stores/useSaleDocumentTypeListStore'
import NProgress from 'nprogress'
import { useCan } from '@/features/auth/hooks/usePermission'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'

export function SaleDocumentTypeDetail({ id }: { id: string }) {
  const router = useRouter()
  // Solo si tiene permiso de editar (ver ROLES_Y_PERMISOS.md)
  const canEdit = useCan('sale_document_types.update')
  const { currentItem, items, setCurrentItem } = useSaleDocumentTypeListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find((i) => String(i.id) === id)
      if (found) setCurrentItem(found)
      else router.replace('/sale-document-types')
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
              <Tags className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <div className="flex flex-wrap items-center gap-2">
                {item.code && <p className="text-sm text-muted-foreground">{item.code}</p>}
                <Badge variant="outline" className="text-xs font-mono">{item.series}</Badge>
              </div>
              {item.description && <p className="text-sm text-muted-foreground whitespace-pre-line">{item.description}</p>}
              <Badge variant="outline" className={cn('mt-1 w-fit text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
            </div>
            {canEdit && (
              <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/sale-document-types/edit/${item.id}`) }}>
                <Pencil className="size-4 mr-1" />Editar
              </Button>
            )}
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
