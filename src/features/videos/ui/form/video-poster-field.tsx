'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ImageSelect } from '@/features/images/ui/image-select'
import { ImageQuickUploadDialog } from '@/features/images/ui/image-quick-upload-dialog'
import { getImageUrl } from '@/features/images/lib/image-url'
import { Can } from '@/features/auth/ui/can'

interface VideoPosterFieldProps {
  value: number | null
  onChange: (id: number | null) => void
  /** Avisa la URL (absoluta) de la imagen elegida, para la vista previa del reproductor. */
  onPreviewChange?: (url: string | null) => void
  disabled?: boolean
}

/**
 * Póster (miniatura propia) del video: una imagen del banco de imágenes. Reutiliza el mismo
 * selector del banco que usan las fotos de los trabajos (ImageSelect + «Subir imagen nueva»).
 */
export function VideoPosterField({ value, onChange, onPreviewChange, disabled }: VideoPosterFieldProps) {
  const [showUpload, setShowUpload] = useState(false)

  return (
    <div className="flex flex-col gap-1.5">
      <ImageSelect
        value={value}
        onValueChange={onChange}
        onSelectedChange={(item) => onPreviewChange?.(item ? getImageUrl(item.image_patch) : null)}
        placeholder="Sin póster (se usa la miniatura del proveedor)"
        disabled={disabled}
      />
      {/* Solo si tiene permiso de crear imágenes (ver ROLES_Y_PERMISOS.md) */}
      <Can permission="images.create">
        <button
          type="button"
          onClick={() => setShowUpload(true)}
          disabled={disabled}
          className="flex w-fit items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <Plus className="size-3.5" />Subir imagen nueva
        </button>
      </Can>
      <ImageQuickUploadDialog open={showUpload} onOpenChange={setShowUpload} onUploaded={(item) => onChange(item.id_image)} />
    </div>
  )
}
