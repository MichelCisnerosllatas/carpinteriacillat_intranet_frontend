'use client'

// Pestaña «Local» de videos (BODY del modal): vacía = un botón centrado (también acepta arrastrar
// archivos); con archivos = la lista con progreso por video. «Subir N» y «Cancelar subidas» van en
// el header (LocalVideosToolbar). Sin scroll propio: el que hace scroll es el body del modal.

import { useState } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'
import type { VideoApiItem } from '../../../../../model/videoget.dto'
import type { LocalVideosUpload } from './use-local-videos-upload'
import { LocalVideoRow } from './local-video-row'

interface LocalVideosTabProps {
  upload: LocalVideosUpload
  selectedIds: Set<number>
  onToggle: (item: VideoApiItem) => void
}

export function LocalVideosTab({ upload, selectedIds, onToggle }: LocalVideosTabProps) {
  const { entries, isUploading, openPicker, addFiles, remove, retry, cancelCurrent } = upload
  const [dragOver, setDragOver] = useState(false)

  const dropHandlers = {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setDragOver(true) },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); setDragOver(false); if (!isUploading) addFiles(Array.from(e.dataTransfer.files)) },
  }

  if (entries.length === 0) {
    return (
      <div
        {...dropHandlers}
        className={cn(
          'flex min-h-[240px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors',
          dragOver ? 'border-primary bg-primary/5' : 'border-transparent',
        )}
      >
        <Button type="button" onClick={openPicker}>
          <Upload className="mr-1 size-4" />Elegir videos
        </Button>
        <span className="text-xs text-muted-foreground">o arrástralos aquí</span>
      </div>
    )
  }

  return (
    <div {...dropHandlers} className={cn('flex flex-col gap-2 rounded-xl transition-colors', dragOver && 'bg-primary/5')}>
      {entries.map((entry) => (
        <LocalVideoRow
          key={entry.id}
          entry={entry}
          selected={entry.uploaded != null && selectedIds.has(entry.uploaded.id_video)}
          onToggle={() => entry.uploaded && onToggle(entry.uploaded)}
          onRemove={() => remove(entry.id)}
          onRetry={() => retry(entry.id)}
          onCancel={() => cancelCurrent(entry.id)}
          busy={isUploading}
        />
      ))}
    </div>
  )
}
