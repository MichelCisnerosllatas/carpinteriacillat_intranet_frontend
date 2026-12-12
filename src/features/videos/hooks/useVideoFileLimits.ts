'use client'

import { useEffect } from 'react'
import { MEDIA_SETTING_DEFAULTS, useMediaSettingStore } from '@/features/media-settings'
import type { VideoFileLimits } from '../lib/validate-video-file'

/**
 * Límites para subir un video (GET media-setting). Mientras carga (o si falla) usa los valores
 * por defecto del contrato; el backend vuelve a validar de todos modos.
 */
export function useVideoFileLimits(): { limits: VideoFileLimits; isLoading: boolean; isFallback: boolean } {
  const { data, isLoading, load } = useMediaSettingStore()

  useEffect(() => { void load() }, [])

  return {
    limits: {
      maxMb: data?.videoMaxMb ?? MEDIA_SETTING_DEFAULTS.videoMaxMb,
      allowedTypes: data && data.videoAllowedTypes.length > 0 ? data.videoAllowedTypes : MEDIA_SETTING_DEFAULTS.videoAllowedTypes,
      serverMaxMb: data?.serverEffectiveMaxMb ?? null,
    },
    isLoading,
    isFallback: !data,
  }
}
