'use client'

import { useState } from 'react'
import { Play, VideoOff } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { VideoRef } from '../../data/schema'
import { resolveVideoPlayer } from '../../lib/resolve-video-player'
import { VideoThumbnail } from './video-thumbnail'

interface VideoPlayerProps {
  video: VideoRef
  title: string
  className?: string
}

/**
 * Reproductor con fachada: primero solo la miniatura + botón play; el iframe (YouTube, Vimeo,
 * Drive) o el <video> (url, file) se monta al hacer clic. Así la página no carga reproductores
 * de terceros hasta que alguien de verdad quiere ver el video. Aspecto 16:9.
 */
export function VideoPlayer({ video, title, className }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const config = resolveVideoPlayer(video)

  return (
    <div className={cn('relative aspect-video w-full overflow-hidden rounded-md border bg-black', className)}>
      {!config ? (
        <div className="flex h-full flex-col items-center justify-center gap-1 bg-muted text-xs text-muted-foreground">
          <VideoOff className="size-6" />No se puede reproducir este video (faltan datos).
        </div>
      ) : playing ? (
        config.kind === 'iframe' ? (
          <iframe
            src={config.src}
            title={title}
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <video src={config.src} controls autoPlay preload="metadata" playsInline className="h-full w-full bg-black object-contain" />
        )
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group relative block h-full w-full" aria-label={`Reproducir: ${title}`} title="Reproducir">
          <VideoThumbnail video={video} alt={title} />
          <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
            <span className="flex size-14 items-center justify-center rounded-full bg-black/70 text-white shadow-lg transition-transform group-hover:scale-105">
              <Play className="ml-1 size-7 fill-current" />
            </span>
          </span>
        </button>
      )}
    </div>
  )
}
