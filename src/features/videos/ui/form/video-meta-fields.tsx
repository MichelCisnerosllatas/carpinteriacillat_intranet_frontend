'use client'

import { useFormContext } from 'react-hook-form'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { Switch } from '@/shared/ui/switch'
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { VideoPosterField } from './video-poster-field'

/** Campos comunes de los formularios de crear y editar (mismos nombres que la API). */
type VideoMetaValues = {
  video_name: string
  video_title: string
  video_description: string
  id_image: number | null
  video_state: number
}

interface VideoMetaFieldsProps {
  disabled?: boolean
  /** true = el nombre interno es opcional (al crear el backend pone uno por defecto). */
  nameOptional?: boolean
  onPosterPreviewChange?: (url: string | null) => void
}

export function VideoMetaFields({ disabled, nameOptional, onPosterPreviewChange }: VideoMetaFieldsProps) {
  const form = useFormContext<VideoMetaValues>()

  return (
    <div className="flex flex-col gap-4">
      <FormField control={form.control} name="video_name" render={({ field }) => (
        <FormItem>
          <FormLabel>Nombre interno {!nameOptional && <span className="text-destructive">*</span>}</FormLabel>
          <FormControl><Input placeholder="Ej: Cocina Miraflores - recorrido" maxLength={255} disabled={disabled} {...field} /></FormControl>
          <FormDescription>
            Para encontrarlo en el banco. {nameOptional && 'Si lo dejas vacío se usa el nombre del archivo o «Video de YouTube …».'}
          </FormDescription>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={form.control} name="video_title" render={({ field }) => (
        <FormItem>
          <FormLabel>Título</FormLabel>
          <FormControl><Input placeholder="Opcional: el que se muestra en la web" disabled={disabled} {...field} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={form.control} name="video_description" render={({ field }) => (
        <FormItem>
          <FormLabel>Descripción</FormLabel>
          <FormControl><Textarea placeholder="Opcional" className="resize-none" rows={3} disabled={disabled} {...field} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={form.control} name="id_image" render={({ field }) => (
        <FormItem>
          <FormLabel>Póster (miniatura)</FormLabel>
          <FormControl>
            <VideoPosterField value={field.value} onChange={field.onChange} onPreviewChange={onPosterPreviewChange} disabled={disabled} />
          </FormControl>
          <FormDescription>Opcional. Tiene prioridad sobre la miniatura de YouTube. Recomendado para Vimeo, Drive y videos subidos.</FormDescription>
          <FormMessage />
        </FormItem>
      )} />

      <FormField control={form.control} name="video_state" render={({ field }) => (
        <FormItem className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
          <div className="flex flex-col gap-0.5">
            <FormLabel>Activo</FormLabel>
            <FormDescription>Inactivo = queda en el banco pero no se muestra en la web.</FormDescription>
          </div>
          <FormControl>
            <Switch checked={field.value === 1} onCheckedChange={(v) => field.onChange(v ? 1 : 0)} disabled={disabled} />
          </FormControl>
        </FormItem>
      )} />
    </div>
  )
}
