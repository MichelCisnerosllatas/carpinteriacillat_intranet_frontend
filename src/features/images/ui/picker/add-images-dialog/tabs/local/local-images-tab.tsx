'use client'

// Pestaña «Local» (BODY del modal): vacía = un botón centrado (también acepta arrastrar archivos);
// con archivos = la grilla con el estado de cada uno. La carpeta y «Subir N» van en el header
// (LocalImagesToolbar). Sin scroll propio: el que hace scroll es el body del modal.

import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/lib/utils'
import type { ImageApiItem } from '../../../../../model/imageget.dto'
import type { LocalImagesUpload } from './use-local-images-upload'
import { LocalImageTile } from './local-image-tile'

interface LocalImagesTabProps {
  upload: LocalImagesUpload
  selectedIds: Set<number>
  onToggle: (item: ImageApiItem) => void
}

export function LocalImagesTab({ upload, selectedIds, onToggle }: LocalImagesTabProps) {
  const { entries, isUploading, maxMb, openPicker, addFiles, remove, retry } = upload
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
          'flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors',
          dragOver ? 'border-primary bg-primary/5' : 'border-transparent',
        )}
      >
        <Button type="button" onClick={openPicker}>
          <ImagePlus className="mr-1 size-4" />Elegir imágenes
        </Button>
        <span className="text-xs text-muted-foreground">o arrástralas aquí · máx. {maxMb} MB</span>
      </div>
    )
  }

  return (
    <div {...dropHandlers} className={cn('rounded-xl p-0.5 transition-colors', dragOver && 'bg-primary/5')}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {entries.map((entry) => (
          <LocalImageTile
            key={entry.id}
            entry={entry}
            selected={entry.uploaded != null && selectedIds.has(entry.uploaded.id_image)}
            onToggle={() => entry.uploaded && onToggle(entry.uploaded)}
            onRemove={() => remove(entry.id)}
            onRetry={() => retry(entry.id)}
            disabled={isUploading}
          />
        ))}
      </div>
    </div>
  )
}
