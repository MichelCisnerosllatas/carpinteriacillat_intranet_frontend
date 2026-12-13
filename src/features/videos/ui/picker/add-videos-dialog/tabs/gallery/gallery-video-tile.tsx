'use client'

import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { VideoApiItem } from '../../../../../model/videoget.dto'
import { getVideoDisplayName, toVideoRef } from '../../../../../lib/video-ref'
import { VideoThumbnail } from '../../../../player/video-thumbnail'
import { VideoSourceBadge } from '../../../../player/video-source-badge'

interface GalleryVideoTileProps {
  item: VideoApiItem
  /** Ya está en la lista de destino (no se puede volver a elegir). */
  alreadyAdded: boolean
  selected: boolean
  onToggle: () => void
}

/** Video del banco en la pestaña «Galería»: clic = marcar / desmarcar. */
export function GalleryVideoTile({ item, alreadyAdded, selected, onToggle }: GalleryVideoTileProps) {
  const name = getVideoDisplayName(item)
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={alreadyAdded}
      aria-pressed={selected}
      title={alreadyAdded ? 'Ya está agregado' : name}
      className={cn(
        'flex flex-col overflow-hidden rounded-md border-2 bg-card text-left transition-all',
        alreadyAdded
          ? 'cursor-not-allowed border-transparent opacity-50'
          : selected
            ? 'border-primary shadow-sm'
            : 'border-border hover:border-primary/50',
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <VideoThumbnail video={toVideoRef(item)} alt={name} />
        <VideoSourceBadge source={item.video_source} className="absolute left-1 top-1 bg-background/90" />
        {selected && (
          <span className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-primary shadow">
            <Check className="size-3 text-primary-foreground" />
          </span>
        )}
        {alreadyAdded && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-medium text-white">
            <Check className="mr-1 size-4" />Ya agregado
          </span>
        )}
      </div>
      <span className="line-clamp-2 p-1.5 text-xs font-medium">{name}</span>
    </button>
  )
}
