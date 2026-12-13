'use client'

import { ImagePlus, Loader2, Upload } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { FolderPicker } from '@/shared/ui/folder-picker'
import type { ImageApiItem } from '../../../../../model/imageget.dto'
import type { LocalImagesUpload } from './use-local-images-upload'

interface LocalImagesToolbarProps {
  upload: LocalImagesUpload
  /** Imágenes recién subidas: el diálogo las marca para agregar. */
  onUploaded: (items: ImageApiItem[]) => void
}

/** HEADER de la pestaña «Local»: carpeta destino, elegir más archivos y «Subir N». */
export function LocalImagesToolbar({ upload, onUploaded }: LocalImagesToolbarProps) {
  const { inputRef, openPicker, entries, folder, setFolder, isUploading, pendingCount, addFiles, uploadPending } = upload

  const handleUpload = async () => {
    const uploaded = await uploadPending()
    if (uploaded.length > 0) onUploaded(uploaded)
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <FolderPicker
          value={folder || undefined}
          onChange={setFolder}
          onClear={() => setFolder('')}
          placeholder="Carpeta destino (opcional)"
          disabled={isUploading}
          rootPath="images"
        />
      </div>
      {entries.length > 0 && (
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={openPicker} disabled={isUploading}>
            <ImagePlus className="mr-1 size-4" />Elegir más
          </Button>
          <Button type="button" size="sm" onClick={() => void handleUpload()} disabled={pendingCount === 0 || isUploading}>
            {isUploading ? <Loader2 className="mr-1 size-4 animate-spin" /> : <Upload className="mr-1 size-4" />}
            {isUploading ? 'Subiendo...' : `Subir ${pendingCount}`}
          </Button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files) addFiles(Array.from(e.target.files)); e.target.value = '' }}
      />
    </div>
  )
}
