'use client'

// Editar un video del banco: metadatos (nombre, título, descripción, póster, estado). El link se
// puede cambiar solo si el video NO es un archivo subido (el archivo no se reemplaza: se crea otro video).

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Clapperboard, FileText, Info, Loader2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Card, CardContent } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { FormSkeleton } from '@/shared/ui/form-skeleton'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { swalConfirm } from '@/shared/lib/swal'
import { toastSuccess } from '@/shared/lib/toast'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { goBackOrFallback } from '@/shared/lib/navigation-history'
import { AlertError } from '@/widgets/alerts_components/alert-error'
import { formatBytes } from '@/features/images/lib/image-url'
import { INVALID_VIDEO_LINK_MESSAGE } from '../../data/data'
import { videoEditFormSchema, type VideoEditFormValues } from '../../data/schema'
import type { VideoApiItem } from '../../model/videoget.dto'
import { parseVideoLink } from '../../lib/parse-video-link'
import { toVideoRef } from '../../lib/video-ref'
import { videosService } from '../../services/videos.service'
import { useVideoFormStore } from '../../stores/useVideoFormStore'
import { VideosError } from '../videos-error'
import { VideoPlayer } from '../player/video-player'
import { VideoSourceBadge } from '../player/video-source-badge'
import { VideoLinkPreview } from './video-link-preview'
import { VideoMetaFields } from './video-meta-fields'
import { FormSectionTitle } from './form-section-title'

const toFormValues = (item: VideoApiItem): VideoEditFormValues => ({
  video_url: item.video_url ?? '',
  video_name: item.video_name ?? '',
  video_title: item.video_title ?? '',
  video_description: item.video_description ?? '',
  id_image: item.id_image,
  video_state: item.video_state,
})

export function VideoEditForm({ id }: { id: string }) {
  const router = useRouter()
  const { isSubmitting, error, fieldErrors, update, reset } = useVideoFormStore()
  const [video, setVideo] = useState<VideoApiItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  /** undefined = el póster no se tocó (se muestra el guardado). */
  const [posterPreview, setPosterPreview] = useState<string | null | undefined>(undefined)

  const form = useForm<VideoEditFormValues>({
    resolver: zodResolver(videoEditFormSchema),
    defaultValues: { video_url: '', video_name: '', video_title: '', video_description: '', id_image: null, video_state: 1 },
  })

  useEffect(() => () => reset(), [])

  useEffect(() => {
    let cancelled = false
    videosService.getById(Number(id))
      .then((res) => {
        if (cancelled) return
        if (!res.success || !res.data) { setLoadError(res.message || 'No se encontró el video.'); return }
        setVideo(res.data)
        form.reset(toFormValues(res.data))
      })
      .catch((e: any) => { if (!cancelled) setLoadError(e?.response?.data?.message ?? 'No se pudo cargar el video.') })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [id, reloadKey])

  const link = form.watch('video_url')

  if (isLoading) return <FormSkeleton cards={2} />
  if (loadError || !video) {
    return <VideosError title="Error al cargar el video" message={loadError ?? undefined} onRetry={() => { setIsLoading(true); setLoadError(null); setReloadKey((k) => k + 1) }} />
  }

  const isFile = video.video_source === 'file'
  const linkChanged = !isFile && link.trim() !== (video.video_url ?? '')
  const savedRef = toVideoRef(video)
  const currentRef = { ...savedRef, posterUrl: posterPreview !== undefined ? posterPreview : savedRef.posterUrl }

  const onSubmit = async (values: VideoEditFormValues) => {
    if (!isFile && !parseVideoLink(values.video_url)) {
      form.setError('video_url', { message: values.video_url.trim() ? INVALID_VIDEO_LINK_MESSAGE : 'Pega el link del video.' })
      return
    }
    const confirmed = await swalConfirm({ title: '¿Guardar cambios?', text: values.video_name, confirmText: 'Sí, guardar', cancelText: 'Cancelar' })
    if (!confirmed) return

    const updated = await update(video.id_video, {
      video_name: values.video_name.trim(),
      video_title: values.video_title.trim() || null,
      video_description: values.video_description.trim() || null,
      id_image: values.id_image,
      video_state: values.video_state,
      ...(!isFile ? { video_url: values.video_url.trim() } : {}),
    })
    if (updated) {
      toastSuccess('Video actualizado', updated.video_name)
      goBackOrFallback(router, '/videos')
    } else {
      applyApiErrors(form, useVideoFormStore.getState().fieldErrors)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid items-start gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))]">
          <Card>
            <CardContent className="flex flex-col gap-4 pt-6">
              <FormSectionTitle icon={Clapperboard} title="Video" />
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <VideoSourceBadge source={video.video_source} />
                {video.usage_count > 0 && <span>Se usa en {video.usage_count} trabajo(s)</span>}
              </div>

              {isFile ? (
                <>
                  <VideoPlayer video={currentRef} title={video.video_name} />
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Info className="mt-px size-3.5 shrink-0" />
                    Archivo subido{video.video_size != null ? ` (${formatBytes(video.video_size)})` : ''}. El archivo no se puede reemplazar:
                    si necesitas otro, sube un video nuevo.
                  </p>
                </>
              ) : (
                <FormField control={form.control} name="video_url" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Link del video <span className="text-destructive">*</span></FormLabel>
                    <FormControl><Input autoComplete="off" disabled={isSubmitting} {...field} /></FormControl>
                    <FormDescription>Si lo cambias, se vuelve a detectar el proveedor.</FormDescription>
                    <FormMessage />
                    {linkChanged
                      ? <VideoLinkPreview value={link} posterUrl={currentRef.posterUrl} />
                      : <VideoPlayer video={currentRef} title={video.video_name} />}
                  </FormItem>
                )} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-4 pt-6">
              <FormSectionTitle icon={FileText} title="Datos del video" />
              <VideoMetaFields disabled={isSubmitting} onPosterPreviewChange={setPosterPreview} />
            </CardContent>
          </Card>
        </div>

        <Separator />
        {error && <AlertError title="Error al actualizar" message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => goBackOrFallback(router, '/videos')} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting} className="min-w-28">
            {isSubmitting ? <><Loader2 className="mr-2 size-4 animate-spin" />Guardando...</> : 'Guardar'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
