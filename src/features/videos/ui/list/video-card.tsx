'use client'

import Link from 'next/link'
import { Clock, Link2 } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { Checkbox } from '@/shared/ui/checkbox'
import { cn } from '@/shared/lib/utils'
import { formatDate } from '@/shared/lib/date'
import { getVideoStateOption } from '../../data/data'
import type { Video } from '../../data/schema'
import { formatDuration } from '../../lib/video-ref'
import { VideoThumbnail } from '../player/video-thumbnail'
import { VideoSourceBadge } from '../player/video-source-badge'
import { VideoCardActions } from './video-card-actions'

interface VideoCardProps {
  video: Video
  selectable: boolean
  selected: boolean
  onToggleSelect: () => void
  /** Hay otras tarjetas seleccionadas: las no seleccionadas se atenúan (como en las tablas). */
  dimmed?: boolean
}

/** Tarjeta del banco de videos: miniatura, proveedor, estado, uso y acciones. */
export function VideoCard({ video, selectable, selected, onToggleSelect, dimmed }: VideoCardProps) {
  const stateOpt = getVideoStateOption(video.stateValue)
  const duration = formatDuration(video.duration)

  return (
    <div className={cn(
      'group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-all hover:shadow-md',
      selected && 'border-primary ring-2 ring-primary',
      dimmed && !selected && 'opacity-60',
    )}>
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <Link href={`/videos/${video.id}`} className="block h-full w-full" title="Ver detalle">
          <VideoThumbnail video={video} alt={video.name} />
        </Link>
        <div className="absolute left-2 top-2 flex items-center gap-1.5">
          {selectable && (
            <span className="flex size-6 items-center justify-center rounded bg-background/90 shadow-sm">
              <Checkbox checked={selected} onCheckedChange={onToggleSelect} aria-label="Seleccionar video" />
            </span>
          )}
          <VideoSourceBadge source={video.source} className="bg-background/90" />
        </div>
        <div className="absolute right-2 top-2"><VideoCardActions video={video} /></div>
        {duration && (
          <span className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-0.5 rounded bg-black/75 px-1.5 text-[11px] text-white">
            <Clock className="size-3" />{duration}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Link href={`/videos/${video.id}`} className="line-clamp-2 text-sm font-medium leading-snug hover:underline" title={video.name}>{video.name}</Link>
        {video.title && video.title !== video.name && <span className="line-clamp-1 text-xs text-muted-foreground">{video.title}</span>}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          <Badge variant="outline" className={cn('text-[11px]', stateOpt.badge)}>{stateOpt.label}</Badge>
          <span className={cn('flex items-center gap-0.5 text-[11px]', video.usageCount > 0 ? 'text-foreground' : 'text-muted-foreground')}>
            <Link2 className="size-3" />{video.usageCount > 0 ? `En ${video.usageCount} trabajo(s)` : 'Sin usar'}
          </span>
          <span className="ml-auto text-[11px] text-muted-foreground">{formatDate(video.createdAt)}</span>
        </div>
      </div>
    </div>
  )
}
