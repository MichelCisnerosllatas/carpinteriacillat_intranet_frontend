'use client'

import { showsBilling } from '../../data/billing'
import type { Sale } from '../../data/schema'
import { BillingLabel } from './billing-label'
import { CancelledByNote } from './cancelled-by-note'

/** Estado SUNAT de una venta en los listados. */
export function BillingBadge({ sale }: { sale: Sale }) {
  // Venta todavía Guardada, o un comprobante que no va a SUNAT.
  if (!showsBilling(sale)) return <span className="text-muted-foreground text-sm">—</span>

  return (
    <div className="flex flex-col items-start gap-1">
      <BillingLabel billing={sale.billing} />
      <CancelledByNote billing={sale.billing} />
    </div>
  )
}
