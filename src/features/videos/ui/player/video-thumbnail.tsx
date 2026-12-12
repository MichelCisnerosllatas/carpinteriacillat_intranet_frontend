'use client'

import { useState } from 'react'
import { Film } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { VideoRef } from '../../data/schema'
import { resolveVideoPlayer, resolveVideoThumbnail } from '../../lib/resolve-video-player'
import { getVideoSourceOption } from '../../data/data'

interface VideoThumbnailProps {
  video: VideoRef
  alt: string
  className?: string
}

/**
 * Miniatura de un video (contrato §3): póster propio > miniatura de YouTube > primer frame
 * (url/file) > placeholder con ícono. Ocupa todo su contenedor (el padre define el aspecto).
 */
export function VideoThumbnail({ video, alt, className }: VideoThumbnailProps) {
  const [failed, setFailed] = useState(false)
  const thumb = resolveVideoThumbnail(video)

  if (thumb && !failed) {
    return <img src={thumb} alt={alt} loading="lazy" draggable={false} onError={() => setFailed(true)} className={cn('h-full w-full object-cover', className)} />
  }

  // url/file sin póster: el primer frame del propio video (solo se piden los metadatos)
  const player = resolveVideoPlayer(video)
  if (!failed && player?.kind === 'video') {
    return (
      <video
        src={`${player.src}#t=0.1`}
        preload="metadata"
        muted
        playsInline
        aria-label={alt}
        onError={() => setFailed(true)}
        className={cn('pointer-events-none h-full w-full object-cover', className)}
      />
    )
  }

  return (
    <div className={cn('flex h-full w-full flex-col items-center justify-center gap-1 bg-muted text-muted-foreground', className)}>
      <Film className="size-7" />
      <span className="text-[11px]">{getVideoSourceOption(video.source).label}</span>
    </div>
  )
}
