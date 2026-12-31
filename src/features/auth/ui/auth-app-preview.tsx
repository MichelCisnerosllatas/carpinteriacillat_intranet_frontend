import { FileText, Hammer, LayoutDashboard, Sofa, Users } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

const MENU = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Proformas', icon: FileText },
  { label: 'Producción', icon: Hammer },
  { label: 'Muebles', icon: Sofa },
  { label: 'Clientes', icon: Users },
]

/** Alturas y retrasos escritos completos para que Tailwind los detecte. */
const BARS = [
  'h-[38%]',
  'h-[55%] [animation-delay:80ms]',
  'h-[46%] [animation-delay:160ms]',
  'h-[70%] [animation-delay:240ms]',
  'h-[60%] [animation-delay:320ms]',
  'h-[82%] [animation-delay:400ms]',
  'h-full [animation-delay:480ms]',
]

const ROWS = [
  { label: 'Aprobada', line: 'w-28', chip: 'bg-emerald-400/15 text-emerald-300' },
  { label: 'Enviada', line: 'w-20', chip: 'bg-sky-400/15 text-sky-300' },
  { label: 'Pendiente', line: 'w-24', chip: 'bg-primary/15 text-primary' },
]

/** Ventana de muestra de la intranet, solo decorativa. */
export function AuthAppPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-neutral-950/70 text-white shadow-2xl shadow-black/60 backdrop-blur-md">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-primary" />
      </div>

      <div className="flex">
        <div className="flex w-34 shrink-0 flex-col gap-1 border-r border-white/10 p-3">
          {MENU.map(({ label, icon: Icon }, i) => (
            <div
              key={label}
              className={cn(
                'flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px]',
                i === 0 ? 'bg-primary/20 font-medium text-primary' : 'text-white/60'
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </div>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] font-medium text-white/70">Ventas del mes</p>
            <div className="mt-3 flex h-24 items-end gap-2">
              {BARS.map((bar) => (
                <div
                  key={bar}
                  className={cn(
                    'flex-1 origin-bottom rounded-t bg-linear-to-t from-primary/40 to-primary motion-safe:animate-bar-grow',
                    bar
                  )}
                />
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 px-3">
            {ROWS.map(({ label, line, chip }) => (
              <div key={label} className="flex items-center justify-between border-b border-white/10 py-2.5 last:border-0">
                <span className={cn('h-1.5 rounded-full bg-white/20', line)} />
                <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', chip)}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
