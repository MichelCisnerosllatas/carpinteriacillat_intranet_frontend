import type { ElementType } from 'react'

interface FormSectionTitleProps {
  icon: ElementType
  title: string
  description?: string
}

/** Título de una tarjeta del formulario de video (ícono + título + ayuda). */
export function FormSectionTitle({ icon: Icon, title, description }: FormSectionTitleProps) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}
