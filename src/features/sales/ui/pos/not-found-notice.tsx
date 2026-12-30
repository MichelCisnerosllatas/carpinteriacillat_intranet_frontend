// src/features/sales/ui/pos/not-found-notice.tsx

import type { ReactNode } from 'react'
import { SearchX } from 'lucide-react'
import { Button } from '@/shared/ui/button'

interface NotFoundNoticeProps {
  message: string
  /** Botón para resolverlo (registrar cliente, ítem libre). Sin él solo se muestra el mensaje. */
  actionLabel?: string
  actionIcon?: ReactNode
  onAction?: () => void
}

/** Recuadro "no existe" debajo de un buscador: qué no se encontró y qué se puede hacer. */
export function NotFoundNotice({
  message,
  actionLabel,
  actionIcon,
  onAction,
}: NotFoundNoticeProps) {
  return (
    <div
      role="status"
      className="border-destructive/40 bg-destructive/5 flex flex-col gap-2 rounded-md border px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-destructive flex min-w-0 items-center gap-2 text-sm font-medium">
        <SearchX className="size-4 shrink-0" />
        <span className="min-w-0 break-words">{message}</span>
      </p>
      {actionLabel && onAction && (
        <Button type="button" size="sm" variant="outline" className="shrink-0" onClick={onAction}>
          {actionIcon}
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
