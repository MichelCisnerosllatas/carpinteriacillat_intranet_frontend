'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import NProgress from 'nprogress'
import { CalendarDays, ClipboardList, ExternalLink, Pencil } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'
import { cn } from '@/shared/lib/utils'
import { formatBytes } from '@/features/images/lib/image-url'
import { useCan } from '@/features/auth/hooks/usePermission'
import { videosService } from '../../services/videos.service'
import { mapVideoFromApi } from '../../stores/useVideoListStore'
import { DRIVE_WARNING, getVideoSourceOption, getVideoStateOption } from '../../data/data'
import type { Video } from '../../data/schema'
import { formatDuration } from '../../lib/video-ref'
import { resolveVideoOpenUrl } from '../../lib/resolve-video-player'
import { VideosError } from '../videos-error'
import { VideoPlayer } from '../player/video-player'
import { VideoSourceBadge } from '../player/video-source-badge'

export function VideoDetail({ id }: { id: string }) {
  const router = useRouter()
  // Botones según permisos (ver ROLES_Y_PERMISOS.md)
  const canEdit = useCan('videos.update')
  const [item, setItem]           = useState<Video | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError]         = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    videosService.getById(Number(id))
      .then((res) => {
        if (cancelled) return
        if (res.success && res.data) setItem(mapVideoFromApi(res.data))
        else setError(res.message || 'No se encontró el video.')
      })
      .catch((e: any) => { if (!cancelled) setError(e?.response?.data?.message ?? 'No se pudo cargar el video.') })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [id, reloadKey])

  if (isLoading) return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Cargando...</div>
  if (error || !item) return <VideosError title="Error al cargar el video" message={error ?? undefined} onRetry={() => { setIsLoading(true); setError(null); setReloadKey((k) => k + 1) }} />

  const stateOpt = getVideoStateOption(item.stateValue)
  const openUrl = resolveVideoOpenUrl(item)
  const isFile = item.source === 'file'

  const facts: Array<[string, ReactNode]> = [
    ['Origen', getVideoSourceOption(item.source).label],
    ['Id del proveedor', item.externalId],
    ['Link', !isFile && item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer" className="break-all text-primary hover:underline">{item.url}</a> : null],
    ['Archivo', isFile ? item.patch : null],
    ['Tipo', item.type],
    ['Tamaño', item.size != null ? formatBytes(item.size) : null],
    ['Duración', formatDuration(item.duration)],
    ['Póster', item.posterName ?? (item.posterId ? `Imagen #${item.posterId}` : null)],
    ['Se usa en', item.usageCount > 0 ? `${item.usageCount} trabajo(s)` : 'Ningún trabajo'],
  ]

  return (
    <div className="grid items-start gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))]">
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex items-start gap-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <h3 className="text-lg font-semibold leading-tight">{item.name}</h3>
              {item.title && <p className="text-sm text-muted-foreground">{item.title}</p>}
              <div className="flex flex-wrap gap-1.5">
                <VideoSourceBadge source={item.source} />
                <Badge variant="outline" className={cn('text-xs', stateOpt.badge)}>{stateOpt.label}</Badge>
              </div>
            </div>
            {canEdit && (
              <Button variant="outline" size="sm" onClick={() => { NProgress.start(); router.push(`/videos/edit/${item.id}`) }}>
                <Pencil className="mr-1 size-4" />Editar
              </Button>
            )}
          </div>
          <VideoPlayer video={item} title={item.title ?? item.name} />
          {item.source === 'drive' && <p className="text-xs text-amber-700 dark:text-amber-300">{DRIVE_WARNING}</p>}
          {openUrl && (
            <a href={openUrl} target="_blank" rel="noopener noreferrer" className="flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <ExternalLink className="size-3.5" />Abrir en otra pestaña
            </a>
          )}
          {item.description && <p className="whitespace-pre-line text-sm text-muted-foreground">{item.description}</p>}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><ClipboardList className="size-4" />Ficha</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {facts.map(([label, value], idx) => (
              <div key={label} className="flex flex-col gap-2">
                {idx > 0 && <Separator />}
                <div className="flex justify-between gap-3"><span className="shrink-0 text-muted-foreground">{label}</span><span className="min-w-0 break-words text-right font-medium">{value || '—'}</span></div>
              </div>
            ))}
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
    </div>
  )
}
