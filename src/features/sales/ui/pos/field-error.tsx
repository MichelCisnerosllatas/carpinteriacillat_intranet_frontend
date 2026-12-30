// src/features/sales/ui/pos/field-error.tsx

import { AlertCircle } from 'lucide-react'

/** Mensaje de error debajo de un campo (local o del 422 del servidor). */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="text-destructive flex items-center gap-1.5 text-xs font-medium">
      <AlertCircle className="size-3.5 shrink-0" />
      {message}
    </p>
  )
}
