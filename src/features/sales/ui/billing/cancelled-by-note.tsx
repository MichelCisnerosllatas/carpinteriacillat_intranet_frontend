import Link from 'next/link'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { BILLING_BADGE } from '../../data/billing'
import { noteUrl } from '../../data/note'
import type { SaleBilling } from '../../data/schema'

/** "Anulada con nota de crédito FC01-4": la venta ya no vale. El número abre la nota. */
export function CancelledByNote({ billing }: { billing: SaleBilling }) {
  const note = billing.cancelledByNote
  if (!note) return null

  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
      <Badge variant="outline" className={cn('text-xs', BILLING_BADGE.danger)}>
        Anulada con nota de crédito
      </Badge>
      <Link href={noteUrl(note.id)} className="text-primary text-xs font-medium hover:underline">
        {note.code}
      </Link>
    </span>
  )
}
