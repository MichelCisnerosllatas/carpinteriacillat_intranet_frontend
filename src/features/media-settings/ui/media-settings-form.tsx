'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Clapperboard, ImageIcon, Loader2, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { Checkbox } from '@/shared/ui/checkbox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { FormActionsBar } from '@/shared/ui/form-actions-bar'
import { NumberInput } from '@/shared/ui/number-input'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'
import { swalConfirm } from '@/shared/lib/swal'
import { toastSuccess } from '@/shared/lib/toast'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { AlertError } from '@/widgets/alerts_components/alert-error'
import { useCan } from '@/features/auth/hooks/usePermission'
import { MEDIA_VIDEO_TYPE_OPTIONS } from '../data/data'
import { mediaSettingFormSchema, type MediaSetting, type MediaSettingFormValues } from '../data/schema'
import { useMediaSettingFormStore } from '../stores/useMediaSettingFormStore'

const toFormValues = (s: MediaSetting): MediaSettingFormValues => ({
  video_max_mb: s.videoMaxMb,
  video_allowed_types: s.videoAllowedTypes,
  image_max_mb: s.imageMaxMb,
})

/** Límites de la APP (lo que el intranet deja subir). Nunca pueden pasar del máximo real del servidor. */
export function MediaSettingsForm({ setting }: { setting: MediaSetting }) {
  // Solo con permiso de editar se puede guardar (ver ROLES_Y_PERMISOS.md)
  const canUpdate = useCan('media_settings.update')
  const { isSubmitting, error, fieldErrors, update, reset } = useMediaSettingFormStore()
  const serverMax = setting.serverEffectiveMaxMb

  const form = useForm<MediaSettingFormValues>({
    resolver: zodResolver(mediaSettingFormSchema),
    defaultValues: toFormValues(setting),
  })

  useEffect(() => { form.reset(toFormValues(setting)) }, [setting])
  useEffect(() => () => reset(), [])

  const videoMax = form.watch('video_max_mb')
  const imageMax = form.watch('image_max_mb')
  // El servidor está por debajo de lo configurado (valores guardados o los que se están escribiendo)
  const serverBelow = serverMax != null && (setting.videoMaxMb > serverMax || setting.imageMaxMb > serverMax)
  const disabled = !canUpdate || isSubmitting

  const onSubmit = async (values: MediaSettingFormValues) => {
    if (serverMax != null) {
      let invalid = false
      if (values.video_max_mb > serverMax) { form.setError('video_max_mb', { message: `No puede pasar de ${serverMax} MB (máximo del servidor).` }); invalid = true }
      if (values.image_max_mb > serverMax) { form.setError('image_max_mb', { message: `No puede pasar de ${serverMax} MB (máximo del servidor).` }); invalid = true }
      if (invalid) return
    }
    const ok = await swalConfirm({ title: '¿Guardar la configuración de archivos?', confirmText: 'Sí, guardar', cancelText: 'Cancelar' })
    if (!ok) return
    const success = await update(values)
    if (success) toastSuccess('Configuración guardada', 'Los nuevos límites ya se aplican al subir archivos.')
    else applyApiErrors(form, useMediaSettingFormStore.getState().fieldErrors)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {serverBelow && (
          <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <TriangleAlert />
            <AlertTitle>El servidor acepta menos de lo configurado</AlertTitle>
            <AlertDescription>
              El servidor solo acepta archivos de hasta {serverMax} MB, pero la app permite videos de {setting.videoMaxMb} MB
              e imágenes de {setting.imageMaxMb} MB. Los archivos más grandes que {serverMax} MB fallarán al subirse:
              baja los límites o pide que se amplíe el servidor.
            </AlertDescription>
          </Alert>
        )}

        <Card className="gap-4 py-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm"><Clapperboard className="size-4" />Videos</CardTitle>
            <CardDescription>Se aplica al botón «Subir desde mi equipo». Los links (YouTube, Vimeo, Drive) no ocupan espacio en el servidor.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <FormField control={form.control} name="video_max_mb" render={({ field }) => (
              <FormItem className="max-w-xs">
                <FormLabel>Tamaño máximo por video (MB)</FormLabel>
                <FormControl>
                  <NumberInput decimals={0} value={field.value} onValueChange={(n) => field.onChange(n ?? 0)} disabled={disabled} />
                </FormControl>
                <FormDescription>{serverMax != null ? `Entre 1 y ${serverMax} MB.` : 'Mínimo 1 MB.'}</FormDescription>
                {serverMax != null && videoMax > serverMax && <p className="text-xs text-amber-600">Pasa del máximo del servidor ({serverMax} MB).</p>}
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="video_allowed_types" render={({ field }) => (
              <FormItem>
                <FormLabel>Tipos de video permitidos</FormLabel>
                <div className="flex flex-col gap-2">
                  {MEDIA_VIDEO_TYPE_OPTIONS.map((opt) => {
                    const checked = field.value.includes(opt.value)
                    return (
                      <label key={opt.value} className="flex cursor-pointer items-start gap-2 rounded-md border p-2 text-sm">
                        <Checkbox
                          checked={checked}
                          disabled={disabled}
                          onCheckedChange={(v) => field.onChange(v === true
                            ? [...field.value, opt.value]
                            : field.value.filter((t) => t !== opt.value))}
                          className="mt-0.5"
                        />
                        <span className="flex flex-col">
                          <span className="font-medium">{opt.label}</span>
                          <span className="text-xs text-muted-foreground">{opt.hint}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <Card className="gap-4 py-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm"><ImageIcon className="size-4" />Imágenes</CardTitle>
            <CardDescription>Se aplica al subir imágenes al banco de imágenes.</CardDescription>
          </CardHeader>
          <CardContent>
            <FormField control={form.control} name="image_max_mb" render={({ field }) => (
              <FormItem className="max-w-xs">
                <FormLabel>Tamaño máximo por imagen (MB)</FormLabel>
                <FormControl>
                  <NumberInput decimals={0} value={field.value} onValueChange={(n) => field.onChange(n ?? 0)} disabled={disabled} />
                </FormControl>
                <FormDescription>{serverMax != null ? `Entre 1 y ${serverMax} MB.` : 'Mínimo 1 MB.'}</FormDescription>
                {serverMax != null && imageMax > serverMax && <p className="text-xs text-amber-600">Pasa del máximo del servidor ({serverMax} MB).</p>}
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <FormActionsBar
          className="flex-wrap justify-between"
          alert={error && <AlertError title="Error al guardar" message={error} apiError={fieldErrors ? { errors: fieldErrors } : undefined} />}
        >
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Última actualización:</span>
            <DateTimeDetail value={setting.updatedAt} align="start" />
          </div>
          {canUpdate && (
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => form.reset(toFormValues(setting))} disabled={isSubmitting}>Descartar</Button>
              <Button type="submit" disabled={isSubmitting} className="min-w-28">
                {isSubmitting ? <><Loader2 className="mr-2 size-4 animate-spin" />Guardando...</> : 'Guardar cambios'}
              </Button>
            </div>
          )}
        </FormActionsBar>
      </form>
    </Form>
  )
}
