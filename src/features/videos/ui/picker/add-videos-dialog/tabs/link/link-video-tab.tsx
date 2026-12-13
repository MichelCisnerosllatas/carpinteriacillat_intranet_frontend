'use client'

// Pestaña «Link»: pega un link (YouTube, Vimeo, Drive, .mp4...), lo crea en el banco y lo deja
// marcado para agregar. Se pueden pegar varios, uno tras otro, sin cerrar el diálogo.

import { toastSuccess } from '@/shared/lib/toast'
import type { VideoApiItem } from '../../../../../model/videoget.dto'
import { getVideoDisplayName } from '../../../../../lib/video-ref'
import { VideoQuickLinkForm } from '../../../../quick/video-quick-link-form'

interface LinkVideoTabProps {
  /** Video creado con el link: el diálogo lo marca para agregar. */
  onCreated: (item: VideoApiItem) => void
}

export function LinkVideoTab({ onCreated }: LinkVideoTabProps) {
  const handleCreated = (item: VideoApiItem) => {
    onCreated(item)
    toastSuccess('Link listo', `«${getVideoDisplayName(item)}» quedó marcado para agregar. Puedes pegar otro.`)
  }

  return (
    <div className="flex flex-col gap-2">
      <VideoQuickLinkForm onCreated={handleCreated} submitLabel="Crear y marcar" />
    </div>
  )
}
