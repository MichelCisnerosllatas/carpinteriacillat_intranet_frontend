'use client'

import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { BILLING_BADGE } from '../../data/billing'
import type { SaleBilling } from '../../data/schema'

/** Etiqueta con el estado SUNAT. Al pasar el mouse muestra lo que respondió SUNAT. */
export function BillingLabel({ billing }: { billing: SaleBilling }) {
  const { tone, label, message } = billing
  const badge = (
    <Badge variant="outline" className={cn('text-xs', BILLING_BADGE[tone])}>
      {label}
    </Badge>
  )
  if (!message) return badge

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex cursor-help">{badge}</span>
      </TooltipTrigger>
      <TooltipContent className="max-w-80">{message}</TooltipContent>
    </Tooltip>
  )
}
