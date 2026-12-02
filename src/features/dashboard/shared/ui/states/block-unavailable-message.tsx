import { CircleSlash } from 'lucide-react'

type Props = {
  /** Motivo del backend (availability.reason). */
  reason: string
  /** not_applicable = "no aplica" (ej. sin mes elegido); unavailable = no se puede calcular. */
  status: string
}

// Bloque "no disponible" (contrato V4 §6): se muestra el MOTIVO, nunca ceros inventados.
// Es distinto de "vacío" (sí hay datos y son cero) y de "error" (falló la petición).
export function BlockUnavailableMessage({ reason, status }: Props) {
  return (
    <div className='flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center'>
      <CircleSlash className='text-muted-foreground/70 h-7 w-7' />
      <p className='text-sm font-medium'>{status === 'not_applicable' ? 'No aplica' : 'No disponible'}</p>
      <p className='text-muted-foreground max-w-sm text-xs'>{reason}</p>
    </div>
  )
}
