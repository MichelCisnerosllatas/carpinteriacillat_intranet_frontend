import { z } from 'zod'
import { VIDEO_SOURCE_VALUES } from './data'

export const videoSourceSchema = z.enum(VIDEO_SOURCE_VALUES)

/**
 * Lo mínimo para reproducir/mostrar un video (lo usan VideoPlayer, VideoThumbnail y el formulario
 * de trabajos). `posterUrl` ya resuelta (absoluta); `patch` relativa (VideoPlayer la resuelve).
 */
export const videoRefSchema = z.object({
  source: videoSourceSchema,
  externalId: z.string().nullable(),
  url: z.string().nullable(),
  patch: z.string().nullable(),
  posterUrl: z.string().nullable(),
})
export type VideoRef = z.infer<typeof videoRefSchema>

/** Video del banco normalizado para la UI (ver mapVideoFromApi en useVideoListStore). */
export const videoSchema = videoRefSchema.extend({
  id: z.number(),
  name: z.string(),
  title: z.string().nullable(),
  description: z.string().nullable(),
  type: z.string().nullable(),
  size: z.number().nullable(),
  duration: z.number().nullable(),
  posterId: z.number().nullable(),
  posterName: z.string().nullable(),
  stateValue: z.number(),
  statusLabel: z.string(),
  usageCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type Video = z.infer<typeof videoSchema>

/** Formulario de creación. El archivo (File) vive aparte, en el estado del componente. */
export const videoCreateFormSchema = z.object({
  video_mode: z.enum(['link', 'file']),
  video_url: z.string(),
  video_name: z.string().max(255, 'Máximo 255 caracteres.'),
  video_title: z.string(),
  video_description: z.string(),
  id_image: z.number().nullable(),
  video_state: z.number(),
})
export type VideoCreateFormValues = z.infer<typeof videoCreateFormSchema>

/** Formulario de edición (metadatos; el link solo si el video no es `file`). */
export const videoEditFormSchema = z.object({
  video_url: z.string(),
  video_name: z.string().trim().min(1, 'El nombre es requerido.').max(255, 'Máximo 255 caracteres.'),
  video_title: z.string(),
  video_description: z.string(),
  id_image: z.number().nullable(),
  video_state: z.number(),
})
export type VideoEditFormValues = z.infer<typeof videoEditFormSchema>
