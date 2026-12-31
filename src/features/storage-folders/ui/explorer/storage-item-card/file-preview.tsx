'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/utils'
import { serverFilesService } from '@/features/storage-files/services/storage-files.service'
import { FileTypeIcon, fileTypeColor } from '@/features/storage-files/ui/grid/file-type-icon'
import { isImage } from '@/features/storage-files/data/schema'
import type { StorageFile } from '@/features/storage-files/data/schema'

// Sin link directo la miniatura se descarga entera: las imágenes más pesadas muestran su ícono.
const MAX_THUMBNAIL_BYTES = 5 * 1024 * 1024

/** URL para mostrar la imagen: su link o, si es privada, un blob pedido con la sesión. */
function useImageSrc(file: StorageFile): string | null {
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  const needsBlob = !file.url && isImage(file.extension) && file.size <= MAX_THUMBNAIL_BYTES

  useEffect(() => {
    if (!needsBlob) return
    let active = true
    let created: string | null = null

    serverFilesService.downloadBlob(file.path_encoded, true)
      .then((blob) => {
        if (!active) return
        created = URL.createObjectURL(blob)
        setBlobUrl(created)
      })
      .catch(() => { /* queda el ícono */ })

    return () => {
      active = false
      if (created) URL.revokeObjectURL(created)
      setBlobUrl(null)
    }
  }, [needsBlob, file.path_encoded, file.last_modified])

  return file.url || blobUrl
}

// ── File preview ──────────────────────────────────────────────────────────────

export function FilePreview({ file }: { file: StorageFile }) {
  const src = useImageSrc(file)

  if (isImage(file.extension) && src) {
    return (
      <div className="h-28 rounded-t-2xl overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={file.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    )
  }

  return (
    <div className={cn('flex items-center justify-center h-28 rounded-t-2xl', fileTypeColor(file.extension))}>
      <FileTypeIcon extension={file.extension} className="size-10 opacity-90" />
    </div>
  )
}
