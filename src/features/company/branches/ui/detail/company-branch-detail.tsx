'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Building2, CalendarDays, Clock, MapPin } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Can } from '@/features/auth/ui/can'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { cn } from '@/shared/lib/utils'
import { getStateOption } from '@/shared/config/entity-states'
import { useCompanyBranchListStore } from '../../stores/useCompanyBranchListStore'
import NProgress from 'nprogress'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'

export function CompanyBranchDetail({ id }: { id: string }) {
  const router = useRouter()
  const { currentItem, items, setCurrentItem } = useCompanyBranchListStore()

  useEffect(() => {
    if (!currentItem || String(currentItem.id) !== id) {
      const found = items.find((i) => String(i.id) === id)
      if (found) setCurrentItem(found)
      else router.replace('/company-branches')
    }
  }, [id, currentItem, items])

  const item = currentItem && String(currentItem.id) === id ? currentItem : null
  if (!item) return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Cargando...</div>

  const stateOpt = getStateOption(item.statusValue)

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
              <Building2 className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              {item.address && <p className="text-sm text-muted-foreground">{item.address}</p>}
              <p className="text-sm text-muted-foreground">Código SUNAT: {item.sunatCode}</p>
              <Badge variant="outline" className={cn('mt-1 w-fit text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
            </div>
            {/* Solo si tiene permiso de editar */}
            <Can permission="company_branches.update">
              <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/company-branches/edit/${item.id}`) }}>
                <Pencil className="size-4 mr-1" />Editar
              </Button>
            </Can>
          </div>
        </CardContent>
      </Card>

      {(item.schedule || item.latitude !== null || item.longitude !== null) && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><MapPin className="size-4" />Ubicación</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {item.schedule && (
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>{item.schedule}</span>
              </div>
            )}
            {item.latitude !== null && item.longitude !== null && (
              <>
                {item.schedule && <Separator />}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Coordenadas</span>
                  <span className="font-medium">{item.latitude}, {item.longitude}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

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
