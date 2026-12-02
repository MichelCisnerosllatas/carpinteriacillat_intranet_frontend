import type { ReactNode } from 'react'
import { InfoPopover } from '@/shared/ui/info-popover'

type Props = {
  title: string
  /** Número principal ya formateado. */
  value: string
  /** Línea corta bajo el número (también con números, nunca frases técnicas). */
  detail?: ReactNode
  /** Explicación (solo dentro de la ⓘ). */
  info?: ReactNode
}

// Un dato de "Lo destacado": título, número grande y una línea corta.
export function HighlightItem({ title, value, detail, info }: Props) {
  return (
    <div className='flex min-w-0 flex-col gap-1 rounded-lg border p-3'>
      <p className='text-muted-foreground flex items-center gap-1 text-sm font-medium'>
        {title}
        {info && <InfoPopover label={`Qué es: ${title}`}>{info}</InfoPopover>}
      </p>
      <p className='text-xl font-bold tracking-tight break-words tabular-nums'>{value}</p>
      {detail && <p className='text-muted-foreground text-xs'>{detail}</p>}
    </div>
  )
}
