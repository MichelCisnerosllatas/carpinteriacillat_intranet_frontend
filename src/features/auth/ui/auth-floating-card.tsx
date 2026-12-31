import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface AuthFloatingCardProps {
  icon: LucideIcon
  title: string
  subtitle: string
  /** Posición sobre la ventana (ej: `-left-6 bottom-10`). */
  className?: string
}

/** Tarjeta de vidrio que flota sobre la ventana de muestra. */
export function AuthFloatingCard({ icon: Icon, title, subtitle, className }: AuthFloatingCardProps) {
  return (
    <div
      className={cn(
        'absolute flex items-center gap-3 rounded-xl border border-white/15 bg-neutral-900/80 py-2.5 pl-2.5 pr-4 shadow-2xl shadow-black/50 backdrop-blur-xl motion-safe:animate-float',
        className
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Icon className="size-4.5" />
      </span>
      <div>
        <p className="text-[13px] font-semibold text-white">{title}</p>
        <p className="text-[11px] text-white/60">{subtitle}</p>
      </div>
    </div>
  )
}
