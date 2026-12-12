'use client'

import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { VideoApiItem } from '../../model/videoget.dto'
import { getVideoDisplayName, toVideoRef } from '../../lib/video-ref'
import { VideoThumbnail } from '../player/video-thumbnail'
import { VideoSourceBadge } from '../player/video-source-badge'

interface VideoBankPickerItemProps {
  item: VideoApiItem
  alreadyAdded: boolean
  onPick: () => void
}

export function VideoBankPickerItem({ item, alreadyAdded, onPick }: VideoBankPickerItemProps) {
  const name = getVideoDisplayName(item)
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={alreadyAdded}
      title={alreadyAdded ? 'Ya está en el trabajo' : `Agregar «${name}»`}
      className={cn(
        'flex flex-col overflow-hidden rounded-md border bg-card text-left transition-all',
        alreadyAdded ? 'cursor-not-allowed opacity-50' : 'hover:border-primary hover:shadow-sm',
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <VideoThumbnail video={toVideoRef(item)} alt={name} />
        <VideoSourceBadge source={item.video_source} className="absolute left-1 top-1 bg-background/90" />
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
