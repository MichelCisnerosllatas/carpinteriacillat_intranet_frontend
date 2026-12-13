'use client'

import { Ban, Plus, Upload } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { VideoApiItem } from '../../../../../model/videoget.dto'
import { getEffectiveVideoMaxMb, getVideoAccept } from '../../../../../lib/validate-video-file'
import type { LocalVideosUpload } from './use-local-videos-upload'

interface LocalVideosToolbarProps {
  upload: LocalVideosUpload
  /** Videos recién subidos: el diálogo los marca para agregar. */
  onUploaded: (items: VideoApiItem[]) => void
}

/** HEADER de la pestaña «Local» de videos: límites, elegir más y «Subir N» / «Cancelar subidas». */
export function LocalVideosToolbar({ upload, onUploaded }: LocalVideosToolbarProps) {
  const { inputRef, openPicker, entries, limits, isUploading, pendingCount, addFiles, uploadPending, cancelAll } = upload

  const handleUpload = async () => {
    const uploaded = await uploadPending()
    if (uploaded.length > 0) onUploaded(uploaded)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs text-muted-foreground">
        Máx. {getEffectiveVideoMaxMb(limits)} MB · {limits.allowedTypes.map((t) => t.toUpperCase()).join(', ')}
      </span>
      {entries.length > 0 && (
        <div className="flex gap-2">
          {isUploading ? (
            <Button type="button" variant="outline" size="sm" onClick={cancelAll}>
              <Ban className="mr-1 size-4" />Cancelar subidas
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" size="sm" onClick={openPicker}>
                <Plus className="mr-1 size-4" />Elegir más
              </Button>
              <Button type="button" size="sm" onClick={() => void handleUpload()} disabled={pendingCount === 0}>
                <Upload className="mr-1 size-4" />Subir {pendingCount}
              </Button>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={getVideoAccept(limits.allowedTypes)}
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files) addFiles(Array.from(e.target.files)); e.target.value = '' }}
      />
    </div>
  )
}
