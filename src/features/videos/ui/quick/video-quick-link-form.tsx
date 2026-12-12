'use client'

// «Pegar un link» dentro de otro formulario (ej. Agregar video a un trabajo): crea el video en el
// banco (POST /video) y avisa con `onCreated`. Sin <form> propio: no debe disparar el submit del padre.

import { useEffect, useState } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { toastError } from '@/shared/lib/toast'
import type { VideoApiItem } from '../../model/videoget.dto'
import { parseVideoLink } from '../../lib/parse-video-link'
import { useVideoFormStore } from '../../stores/useVideoFormStore'
import { VideoLinkPreview } from '../form/video-link-preview'

interface VideoQuickLinkFormProps {
  onCreated: (item: VideoApiItem) => void
  submitLabel?: string
}

export function VideoQuickLinkForm({ onCreated, submitLabel = 'Agregar video' }: VideoQuickLinkFormProps) {
  const { isSubmitting, create, reset } = useVideoFormStore()
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')

  useEffect(() => () => reset(), [])

  const parsed = parseVideoLink(url)

  const handleSubmit = async () => {
    if (!parsed || isSubmitting) return
    const created = await create({ video_url: url.trim(), video_name: name.trim() || undefined, video_state: 1 })
    if (created) {
      setUrl('')
      setName('')
      onCreated(created)
    } else {
      toastError('No se pudo agregar el video', useVideoFormStore.getState().error ?? undefined)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="quick-video-url">Link del video</Label>
        <Input
          id="quick-video-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleSubmit() } }}
          placeholder="https://www.youtube.com/watch?v=..."
          autoComplete="off"
          disabled={isSubmitting}
        />
      </div>
      <VideoLinkPreview value={url} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="quick-video-name">Nombre interno (opcional)</Label>
        <Input id="quick-video-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={255} placeholder="Para encontrarlo en el banco" disabled={isSubmitting} />
      </div>
      <Button type="button" onClick={() => void handleSubmit()} disabled={!parsed || isSubmitting} className="w-fit self-end">
        {isSubmitting ? <Loader2 className="mr-1 size-4 animate-spin" /> : <Plus className="mr-1 size-4" />}{submitLabel}
      </Button>
    </div>
  )
}
