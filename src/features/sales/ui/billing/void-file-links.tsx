'use client'

import { ExternalLink } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import type { BillingDocument } from '../../data/billing'
import { getVoidFiles, openVoidFile } from '../../lib/billing'

/** Botones de los documentos de una anulación. Cada uno se abre en otra pestaña. */
export function VoidFileLinks({ doc }: { doc: BillingDocument }) {
  const files = doc.billing.void ? getVoidFiles(doc.billing.void) : []
  if (files.length === 0) return <span className="text-muted-foreground text-sm">—</span>

  return (
    <div className="flex flex-wrap gap-1">
      {files.map((file) => (
        <Tooltip key={file.key}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 gap-1 px-2 text-xs"
              aria-label={`${file.description} de ${doc.code}`}
              onClick={() => void openVoidFile(doc, file.key)}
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
