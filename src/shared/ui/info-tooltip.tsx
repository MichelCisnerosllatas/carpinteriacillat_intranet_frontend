'use client'

import { CircleHelp } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'

interface InfoTooltipProps {
  /** Explicación que aparece al pasar el mouse (o al tocar, en pantallas táctiles). */
  text: string
}

/** Ícono "?" junto a un campo, con una explicación corta. */
export function InfoTooltip({ text }: InfoTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Ayuda: ${text}`}
          className="text-muted-foreground hover:text-foreground inline-flex"
        >
          <CircleHelp className="size-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-72">{text}</TooltipContent>
    </Tooltip>
  )
}
