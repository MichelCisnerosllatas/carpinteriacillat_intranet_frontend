'use client'

// Crear un video del banco. Arriba, el selector claro de origen:
//   «Pegar un link» (proveedor detectado en vivo) | «Subir desde mi equipo» (valida y muestra progreso).
// Abajo, los datos (nombre, título, descripción, póster, estado). Un solo POST multipart.

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Clapperboard, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Card, CardContent } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { swalConfirm } from '@/shared/lib/swal'
import { toastSuccess } from '@/shared/lib/toast'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { goBackOrFallback } from '@/shared/lib/navigation-history'
import { AlertError } from '@/widgets/alerts_components/alert-error'
import { INVALID_VIDEO_LINK_MESSAGE } from '../../data/data'
import { videoCreateFormSchema, type VideoCreateFormValues } from '../../data/schema'
import { parseVideoLink } from '../../lib/parse-video-link'
import { useVideoFormStore } from '../../stores/useVideoFormStore'
import { useVideoFileLimits } from '../../hooks/useVideoFileLimits'
import { VideoModeSelector } from './video-mode-selector'
import { VideoLinkPreview } from './video-link-preview'
import { VideoFileField } from './video-file-field'
import { VideoUploadProgress } from './video-upload-progress'
import { VideoMetaFields } from './video-meta-fields'
import { FormSectionTitle } from './form-section-title'

const DEFAULTS: VideoCreateFormValues = {
  video_mode: 'link',
  video_url: '',
  video_name: '',
  video_title: '',
  video_description: '',
  id_image: null,
  video_state: 1,
}

export function VideoCreateForm() {
  const router = useRouter()
  const { isSubmitting, uploadProgress, error, fieldErrors, create, cancelUpload, reset } = useVideoFormStore()
  const { limits } = useVideoFileLimits()
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [posterPreview, setPosterPreview] = useState<string | null>(null)

  const form = useForm<VideoCreateFormValues>({
    resolver: zodResolver(videoCreateFormSchema),
    defaultValues: DEFAULTS,
  })

  // Al salir: se cancela una subida a medias y se limpia el error
  useEffect(() => () => { cancelUpload(); reset() }, [])

  const mode = form.watch('video_mode')
  const link = form.watch('video_url')

  const onSubmit = async (values: VideoCreateFormValues) => {
    if (values.video_mode === 'link') {
      if (!parseVideoLink(values.video_url)) {
        form.setError('video_url', { message: values.video_url.trim() ? INVALID_VIDEO_LINK_MESSAGE : 'Pega el link del video.' })
        return
      }
    } else if (!file) {
      setFileError('Elige el archivo de video.')
      return
    }

    const confirmed = await swalConfirm({
      title: '¿Agregar este video al banco?',
      text: values.video_mode === 'file' ? `Se subirá «${file?.name}».` : undefined,
      confirmText: values.video_mode === 'file' ? 'Sí, subir' : 'Sí, agregar',
      cancelText: 'Cancelar',
    })
    if (!confirmed) return

    const created = await create({
      ...(values.video_mode === 'link' ? { video_url: values.video_url.trim() } : { video_file: file as File }),
      video_name: values.video_name.trim() || undefined,
      video_title: values.video_title.trim() || null,
      video_description: values.video_description.trim() || null,
      id_image: values.id_image,
      video_state: values.video_state,
    })

    if (created) {
      toastSuccess('Video agregado', created.video_name)
      goBackOrFallback(router, '/videos')
    } else {
      // El error general se muestra en el AlertError de abajo; los 422 además en su campo
      applyApiErrors(form, useVideoFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <FormSectionTitle icon={Clapperboard} title="¿De dónde viene el video?" description="Elige una opción. Los links no ocupan espacio en el servidor." />
            <VideoModeSelector
              value={mode}
              onChange={(m) => { form.setValue('video_mode', m); form.clearErrors('video_url'); setFileError(null) }}
              disabled={isSubmitting}
            />

            {mode === 'link' ? (
              <FormField control={form.control} name="video_url" render={({ field }) => (
                <FormItem>
                  <FormLabel>Link del video <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="https://www.youtube.com/watch?v=..." autoComplete="off" disabled={isSubmitting} {...field} />
                  </FormControl>
                  <FormDescription>Cópialo del navegador o del botón «Compartir» de YouTube, Vimeo o Drive.</FormDescription>
                  <FormMessage />
                  <VideoLinkPreview value={link} posterUrl={posterPreview} />
                </FormItem>
              )} />
            ) : (
              <div className="flex flex-col gap-2">
                <VideoFileField file={file} onFileChange={(f) => { setFile(f); setFileError(null) }} limits={limits} disabled={isSubmitting} />
                {fileError && <p className="text-xs text-destructive">{fileError}</p>}
                {uploadProgress != null && <VideoUploadProgress progress={uploadProgress} onCancel={cancelUpload} />}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <FormSectionTitle icon={FileText} title="Datos del video" />
            <VideoMetaFields disabled={isSubmitting} nameOptional onPosterPreviewChange={setPosterPreview} />
          </CardContent>
        </Card>

        <Separator />
        {error && <AlertError title="Error al agregar el video" message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => goBackOrFallback(router, '/videos')} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting} className="min-w-28">
            {isSubmitting
              ? <><Loader2 className="mr-2 size-4 animate-spin" />{mode === 'file' ? 'Subiendo...' : 'Guardando...'}</>
              : mode === 'file' ? 'Subir video' : 'Agregar video'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
