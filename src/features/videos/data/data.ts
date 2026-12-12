import type { EntityStateOption } from '@/shared/config/entity-states'
import type { VideoSource } from '../model/videoget.dto'

export const VIDEO_SOURCE_VALUES = ['youtube', 'vimeo', 'drive', 'url', 'file'] as const

export type VideoSourceOption = { value: VideoSource; label: string; badge: string }

/** Etiqueta y color del badge por proveedor. */
export const VIDEO_SOURCES: VideoSourceOption[] = [
  { value: 'youtube', label: 'YouTube',      badge: 'bg-red-100/50 text-red-900 dark:text-red-200 border-red-200' },
  { value: 'vimeo',   label: 'Vimeo',        badge: 'bg-sky-100/50 text-sky-900 dark:text-sky-200 border-sky-200' },
  { value: 'drive',   label: 'Google Drive', badge: 'bg-amber-100/50 text-amber-900 dark:text-amber-200 border-amber-200' },
  { value: 'url',     label: 'Enlace directo', badge: 'bg-violet-100/50 text-violet-900 dark:text-violet-200 border-violet-200' },
  { value: 'file',    label: 'Subido',       badge: 'bg-emerald-100/50 text-emerald-900 dark:text-emerald-200 border-emerald-200' },
]

export const getVideoSourceOption = (value: string | null | undefined): VideoSourceOption =>
  VIDEO_SOURCES.find((s) => s.value === value) ?? VIDEO_SOURCES[3]

/** Estado del video en el banco: 1 = activo, 0 = inactivo (inactivo = no se muestra en la web). */
export const VIDEO_STATES: EntityStateOption[] = [
  { value: 1, label: 'Activo',   badge: 'bg-teal-100/30 text-teal-900 dark:text-teal-200 border-teal-200' },
  { value: 0, label: 'Inactivo', badge: 'bg-neutral-300/40 text-neutral-700 dark:text-neutral-300 border-neutral-300' },
]

export const getVideoStateOption = (value: number): EntityStateOption =>
  VIDEO_STATES.find((s) => s.value === value) ?? VIDEO_STATES[0]

/** Aviso del contrato (§3) cuando la fuente es Google Drive. */
export const DRIVE_WARNING =
  'El archivo debe estar compartido como "Cualquier persona con el enlace"; Google limita reproducciones y calidad. Para videos públicos se recomienda YouTube.'

/** Mensaje del contrato (§2) cuando el link no se reconoce. */
export const INVALID_VIDEO_LINK_MESSAGE =
  'No reconocemos este enlace. Usa un link de YouTube, Vimeo, Google Drive o un enlace directo a un archivo .mp4 o .webm.'
