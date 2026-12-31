import * as React from 'react'
import { cn } from '@/shared/lib/utils'

interface FormActionsBarProps {
  /** Error al guardar (`<AlertError />`): sale justo encima de los botones, siempre a la vista. */
  alert?: React.ReactNode
  className?: string
  children: React.ReactNode
}

/** Barra de botones fija abajo mientras se recorre el formulario. Va al final del `<form>`. */
export function FormActionsBar({ alert, className, children }: FormActionsBarProps) {
  return (
    <div className="sticky bottom-4 z-20 flex flex-col gap-2">
      {alert && <div className="max-h-[40svh] overflow-y-auto rounded-lg bg-background shadow-lg shadow-black/5">{alert}</div>}
      <div
        className={cn(
          'flex items-center justify-end gap-2 rounded-xl border bg-background/90 p-3 shadow-lg shadow-black/5 backdrop-blur-md',
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}
