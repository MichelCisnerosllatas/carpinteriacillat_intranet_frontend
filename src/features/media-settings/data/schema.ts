import { z } from 'zod'

export const mediaVideoTypeSchema = z.enum(['mp4', 'webm', 'mov'])

/** Configuración de archivos normalizada para la UI (ver mapMediaSettingFromApi). */
export const mediaSettingSchema = z.object({
  videoMaxMb: z.number(),
  videoAllowedTypes: z.array(mediaVideoTypeSchema),
  imageMaxMb: z.number(),
  serverUploadMaxMb: z.number().nullable(),
  serverPostMaxMb: z.number().nullable(),
  /** null = el servidor no pone límite. */
  serverEffectiveMaxMb: z.number().nullable(),
  updatedAt: z.string().nullable(),
})

export type MediaSetting = z.infer<typeof mediaSettingSchema>

/** Formulario de la página de configuración. El tope (effective_max_mb) se valida en el componente. */
export const mediaSettingFormSchema = z.object({
  video_max_mb: z.number({ message: 'Ingresa un número.' }).int('Debe ser un número entero.').min(1, 'Mínimo 1 MB.'),
  video_allowed_types: z.array(mediaVideoTypeSchema).min(1, 'Elige al menos un tipo.'),
  image_max_mb: z.number({ message: 'Ingresa un número.' }).int('Debe ser un número entero.').min(1, 'Mínimo 1 MB.'),
})

export type MediaSettingFormValues = z.infer<typeof mediaSettingFormSchema>
