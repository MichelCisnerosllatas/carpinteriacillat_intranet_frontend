'use client'

// «Subir desde mi equipo» dentro de otro formulario: sube el archivo al banco (POST /video con
// progreso) y avisa con `onCreated`. Sin <form> propio: no debe disparar el submit del padre.

import { useEffect, useState } from 'react'
import { Loader2, Upload } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { toastError } from '@/shared/lib/toast'
import type { VideoApiItem } from '../../model/videoget.dto'
import { useVideoFormStore } from '../../stores/useVideoFormStore'
import { useVideoFileLimits } from '../../hooks/useVideoFileLimits'
import { VideoFileField } from '../form/video-file-field'
import { VideoUploadProgress } from '../form/video-upload-progress'

interface VideoQuickUploadFormProps {
  onCreated: (item: VideoApiItem) => void
  submitLabel?: string
  /** Avisa si hay una subida en curso (para no cerrar el diálogo a mitad). */
  onBusyChange?: (busy: boolean) => void
}

export function VideoQuickUploadForm({ onCreated, submitLabel = 'Subir y agregar', onBusyChange }: VideoQuickUploadFormProps) {
  const { isSubmitting, uploadProgress, create, cancelUpload, reset } = useVideoFormStore()
  const { limits } = useVideoFileLimits()
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('')

  useEffect(() => { onBusyChange?.(isSubmitting) }, [isSubmitting])
  // Al desmontar (se cerró el diálogo) se cancela una subida a medias
  useEffect(() => () => { cancelUpload(); reset() }, [])

  const handleSubmit = async () => {
    if (!file || isSubmitting) return
    const created = await create({ video_file: file, video_name: name.trim() || undefined, video_state: 1 })
    if (created) {
      setFile(null)
      setName('')
      onCreated(created)
    } else {
      toastError('No se pudo subir el video', useVideoFormStore.getState().error ?? undefined)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <VideoFileField file={file} onFileChange={setFile} limits={limits} disabled={isSubmitting} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="quick-video-file-name">Nombre interno (opcional)</Label>
        <Input id="quick-video-file-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={255} placeholder="Si lo dejas vacío se usa el nombre del archivo" disabled={isSubmitting} />
      </div>
      {uploadProgress != null && <VideoUploadProgress progress={uploadProgress} onCancel={cancelUpload} />}
      <Button type="button" onClick={() => void handleSubmit()} disabled={!file || isSubmitting} className="w-fit self-end">
        {isSubmitting ? <Loader2 className="mr-1 size-4 animate-spin" /> : <Upload className="mr-1 size-4" />}{submitLabel}
      </Button>
    </div>
  )
}
