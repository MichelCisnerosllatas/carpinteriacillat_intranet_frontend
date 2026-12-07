'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Building2, CalendarDays, Mail, MapPin, Phone, User } from 'lucide-react'
import NProgress from 'nprogress'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Can } from '@/features/auth/ui/can'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { cn } from '@/shared/lib/utils'
import { getStateOption } from '@/shared/config/entity-states'
import { useClientListStore } from '../../stores/useClientListStore'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'

export function ClientDetail({ id }: { id: string }) {
  const router = useRouter()
  const { currentItem, items, setCurrentItem, loadById } = useClientListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find((i) => String(i.id) === id)
      if (found) setCurrentItem(found)
      else void loadById(Number(id))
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
              <Building2 className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-lg font-semibold">{item.businessName}</h3>
              {item.typedocName && (
                <p className="text-sm text-muted-foreground">
                  {item.typedocName}{item.documentNumber ? ` · ${item.documentNumber}` : ''}
                </p>
              )}
              <Badge variant="outline" className={cn('mt-1 w-fit text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
            </div>
            {/* Solo si tiene permiso de editar */}
            <Can permission="clients.update">
              <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/clients/edit/${item.id}`) }}>
                <Pencil className="size-4 mr-1" />Editar
              </Button>
            </Can>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Contacto</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2"><User className="size-4 text-muted-foreground" /><span>{item.contactPerson || '—'}</span></div>
          <div className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" /><span>{item.phone || '—'}</span></div>
          <div className="flex items-center gap-2"><Mail className="size-4 text-muted-foreground" /><span>{item.email || '—'}</span></div>
          <div className="flex items-center gap-2"><MapPin className="size-4 text-muted-foreground" /><span>{item.address || '—'}</span></div>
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
