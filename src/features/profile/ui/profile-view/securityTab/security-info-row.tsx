
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface SecurityInfoRowProps {
  label: string
  value: ReactNode
  icon?: LucideIcon
  className?: string
}

/**
 * Fila informativa responsive.
 *
 * @example
 * <SecurityInfoRow
 *   label="Correo actual"
 *   value="admin@gmail.com"
 *   icon={Mail}
 * />
 *
 * Contenedor amplio:
 * Correo actual       admin@gmail.com
 *
 * Contenedor estrecho:
 * Correo actual
 * admin@gmail.com
 */
export function SecurityInfoRow({
  label,
  value,
  icon: Icon,
  className,
}: SecurityInfoRowProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5',
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
        {Icon && (
          <Icon className="size-3.5 shrink-0" />
        )}

        <span className="break-words">
          {label}
        </span>
      </span>

      <span className="min-w-0 max-w-full break-words text-sm font-medium">
        {value ?? '—'}
      </span>
    </div>
  )
}
