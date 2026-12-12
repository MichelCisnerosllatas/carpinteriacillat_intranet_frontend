'use client'

import { CheckCircle2, TriangleAlert, XCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { DRIVE_WARNING, INVALID_VIDEO_LINK_MESSAGE, getVideoSourceOption } from '../../data/data'
import { parseVideoLink } from '../../lib/parse-video-link'
import { VideoPlayer } from '../player/video-player'

interface VideoLinkPreviewProps {
  /** Lo que el usuario escribió/pegó. */
  value: string
  /** Póster elegido (absoluto) para la vista previa, si lo hay. */
  posterUrl?: string | null
}

/** Detección en vivo del link: «Detectado: YouTube ✓», vista previa y aviso de Drive. */
export function VideoLinkPreview({ value, posterUrl = null }: VideoLinkPreviewProps) {
  if (!value.trim()) return null
  const parsed = parseVideoLink(value)

  if (!parsed) {
    return (
      <p className="flex items-start gap-1.5 text-xs text-destructive">
        <XCircle className="mt-px size-3.5 shrink-0" />{INVALID_VIDEO_LINK_MESSAGE}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
        <CheckCircle2 className="size-3.5" />Detectado: {getVideoSourceOption(parsed.source).label} ✓
      </span>

      {parsed.source === 'drive' && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <TriangleAlert />
          <AlertDescription className="text-amber-900 dark:text-amber-200">{DRIVE_WARNING}</AlertDescription>
        </Alert>
      )}

      <div className="w-full max-w-xl">
        <VideoPlayer
          key={parsed.url}
          title="Vista previa"
          video={{ source: parsed.source, externalId: parsed.externalId, url: parsed.url, patch: null, posterUrl }}
        />
      </div>
    </div>
  )
}
