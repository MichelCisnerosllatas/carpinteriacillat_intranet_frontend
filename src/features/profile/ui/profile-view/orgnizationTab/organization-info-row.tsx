
import type { ReactNode } from 'react'

interface OrganizationInfoRowProps {
  label: string
  value: ReactNode
}

/**
 * Fila informativa adaptativa.
 *
 * @example
 * <OrganizationInfoRow
 *   label="Rol"
 *   value="Superadministrador"
 * />
 *
 * Con espacio suficiente:
 * Rol                  Superadministrador
 *
 * Con espacio reducido:
 * Rol
 * Superadministrador
 */
export function OrganizationInfoRow({
  label,
  value,
}: OrganizationInfoRowProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
      <span className="min-w-0 break-words text-xs text-muted-foreground">
        {label}
      </span>

      <span className="min-w-0 max-w-full break-words text-sm font-medium">
        {value ?? '—'}
      </span>
    </div>
  )
}
