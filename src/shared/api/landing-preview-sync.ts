// src/shared/api/landing-preview-sync.ts
import type { InternalAxiosRequestConfig } from 'axios'
import { usePreviewStore } from '@/shared/stores/preview-store'

// Mantiene al día el panel de vista previa del sitio (widgets/landing-preview) sin que cada
// store tenga que acordarse: el apiClient llama a esto en CADA respuesta exitosa, y si fue una
// escritura (POST/PUT/PATCH/DELETE) sobre un endpoint de Sitio Web, se le pide al iframe que
// vuelva a cargar el sitio de la API. Así guardar, eliminar, reordenar o cambiar el estado
// (también en lote) se ve en el preview sin tener que recargarlo a mano.
//
// Solo mira la URL y el método; los permisos no se tocan (si el backend rechazó la petición,
// nunca llega acá porque no fue exitosa).

const MUTATION_METHODS = new Set(['post', 'put', 'patch', 'delete'])

// Recursos de /v1/intranet que aparecen en GET /v1/public/site. Al sumar un módulo nuevo
// al grupo "Sitio Web", agregarlo acá. La alternancia con `(\/|\?|$)` al final evita que
// "section" atrape a "section-button" (y que "testimony" atrape a "testimony-web-setting").
const SITE_ENDPOINT_PATTERN =
  /\/v1\/intranet\/(navigation|footer-setting|web-alert|section|section-button|section-image|section-item|section-item-detail|testimony|testimony-web-setting|typesection|chatbot-setting|chatbot-options|web-work)(\/|\?|$)/

// Un borrado o un cambio de estado en lote dispara varias peticiones seguidas: se juntan en un
// solo "refresh".
const DEBOUNCE_MS = 300

let timer: ReturnType<typeof setTimeout> | undefined

export function notifyLandingPreviewIfSiteChanged(config?: InternalAxiosRequestConfig): void {
  if (typeof window === 'undefined' || !config?.url) return
  if (!MUTATION_METHODS.has((config.method ?? 'get').toLowerCase())) return
  if (!SITE_ENDPOINT_PATTERN.test(config.url)) return

  if (timer) clearTimeout(timer)
  timer = setTimeout(() => usePreviewStore.getState().requestRefresh(), DEBOUNCE_MS)
}
