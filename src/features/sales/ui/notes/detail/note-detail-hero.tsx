'use client'

import { useState } from 'react'
import { FileDiff, RefreshCw } from 'lucide-react'
import { formatDateLong } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'
import { Card, CardContent } from '@/shared/ui/card'
import { IconButton } from '@/shared/ui/icon-button'
import { NOTE_KINDS, type SaleNote } from '../../../data/note'
import type { SaleBilling } from '../../../data/schema'
import { BillingLabel } from '../../billing/billing-label'
import { NoteTypeBadge } from '../note-type-badge'

/** Color de la barra de arriba, según lo que respondió SUNAT. */
const TONE_BAR: Record<SaleBilling['tone'], string> = {
  success: 'bg-green-500',
  danger: 'bg-red-500',
  warning: 'bg-amber-400',
  neutral: 'bg-neutral-400',
}

interface NoteDetailHeroProps {
  note: SaleNote
  onReload: () => Promise<void>
}

/** Cabecera del detalle: número, tipo, estado en SUNAT y botón para actualizar. */
export function NoteDetailHero({ note, onReload }: NoteDetailHeroProps) {
  const [isReloading, setIsReloading] = useState(false)

  const handleReload = () => {
    setIsReloading(true)
    void onReload().finally(() => setIsReloading(false))
  }

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className={cn('h-1.5 w-full', TONE_BAR[note.billing.tone])} />
      <CardContent className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg">
            <FileDiff className="text-muted-foreground size-4" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold tracking-tight">{note.code}</h3>
              <NoteTypeBadge code={note.documentCode} />
              <BillingLabel billing={note.billing} />
            </div>
            <p className="text-muted-foreground text-xs">
              {NOTE_KINDS[note.documentCode].label} · Emitida el {formatDateLong(note.issueDate)}
              {note.userName && <> · Registrada por {note.userName}</>}
            </p>
          </div>
        </div>
        <IconButton
          label="Actualizar datos"
          icon={<RefreshCw className={cn(isReloading && 'animate-spin')} />}
          variant="ghost"
          disabled={isReloading}
          onClick={handleReload}
        />
      </CardContent>
    </Card>
  )
}
