'use client'

import { ExternalLink } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import type { BillingDocument } from '../../data/billing'
import { BILLING_FILES, openBillingFile } from '../../lib/billing'

/** Botones PDF, Ticket, XML y CDR. Cada uno se abre en otra pestaña. */
export function BillingFileLinks({ doc }: { doc: BillingDocument }) {
  if (!doc.billing.files) return <span className="text-muted-foreground text-sm">—</span>

  return (
    <div className="flex flex-wrap gap-1">
      {BILLING_FILES.map((file) => (
        <Tooltip key={file.key}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              aria-label={`${file.description} de ${doc.code}`}
              onClick={() => void openBillingFile(doc, file.key)}
            >
              {file.label}
              <ExternalLink className="size-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{file.description}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
