import Link from 'next/link'
import {
  MonitorSmartphone,
  ChevronRight,
} from 'lucide-react'

export function SecurityDevicesSection() {
  return (
    <Link
      href="/profile/devices"
      className="group flex min-w-0 items-center gap-3 rounded-lg border bg-card px-3 py-2.5 text-card-foreground transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Icono */}
      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40">
        <MonitorSmartphone
          className="size-5 text-muted-foreground"
          strokeWidth={1.7}
        />
      </div>

      {/* Información */}
      <div className="min-w-0 flex-1 space-y-0.5">
        <h3 className="text-sm font-semibold">Mis dispositivos</h3>

        <p className="break-words text-xs leading-relaxed text-muted-foreground">
          Consulta tus sesiones abiertas y cierra las que
          no reconozcas.
        </p>
      </div>

      {/* Indicador de navegación */}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  )
}
