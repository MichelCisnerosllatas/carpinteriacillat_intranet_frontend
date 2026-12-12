'use client'

import { useEffect } from 'react'
import { FormSkeleton } from '@/shared/ui/form-skeleton'
import { ErrorState } from '@/widgets/error/error-state'
import { useMediaSettingStore } from '../stores/useMediaSettingStore'
import { ServerLimitsCard } from './server-limits-card'
import { MediaSettingsForm } from './media-settings-form'

/** Página «Configuración de archivos»: límites del servidor (solo lectura) + límites de la app. */
export function MediaSettingsView() {
  const { data, isLoading, isError, message, load, setForceReload } = useMediaSettingStore()

  // Al entrar a la página siempre se piden los valores actuales
  useEffect(() => {
    setForceReload(true)
    void load()
  }, [])

  if (isError && !data) {
    return (
      <ErrorState
        isPrimaryLoading={isLoading}
        title="Error al cargar la configuración de archivos"
        message={message ?? undefined}
        primaryLabel="Reintentar"
        onPrimaryAction={() => { setForceReload(true); void load() }}
      />
    )
  }

  if (!data) return <FormSkeleton cards={2} />

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <MediaSettingsForm setting={data} />
      <ServerLimitsCard setting={data} />
    </div>
  )
}
