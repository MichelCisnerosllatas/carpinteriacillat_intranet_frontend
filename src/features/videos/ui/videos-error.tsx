'use client'

import { ErrorState } from '@/widgets/error/error-state'

interface VideosErrorProps {
  title?: string
  message?: string
  isLoading?: boolean
  onRetry?: () => void
}

export function VideosError({ title = 'Error al cargar los videos', message, isLoading = false, onRetry }: VideosErrorProps) {
  return (
    <ErrorState
      isPrimaryLoading={isLoading}
      title={title}
      message={message}
      primaryLabel="Reintentar"
      onPrimaryAction={onRetry}
    />
  )
}
