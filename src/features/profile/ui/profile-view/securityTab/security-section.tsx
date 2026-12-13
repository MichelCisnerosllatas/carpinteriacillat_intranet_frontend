import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

interface SecuritySectionProps {
  title: string
  icon: LucideIcon
  children: ReactNode
  isEditing?: boolean
  className?: string
}

export function SecuritySection({
  title,
  icon: Icon,
  children,
  isEditing = false,
  className,
}: SecuritySectionProps) {
  return (
    <section
      className={cn(
        'min-w-0 overflow-hidden rounded-lg border bg-card text-card-foreground',
        isEditing && 'border-primary/30',
        className,
      )}
    >
      <header className="flex min-w-0 items-center gap-2 border-b px-3 py-2">

        <Icon className="size-4 shrink-0 text-muted-foreground" />

        <h3 className="break-words text-sm font-semibold">
          {title}
        </h3>

      </header>

      <div className="min-w-0 px-3 py-2">
        {children}
      </div>
    </section>
  )
}
