'use client'

import { showsBilling } from '../../data/billing'
import type { Sale } from '../../data/schema'
import { BillingLabel } from './billing-label'

/** Estado SUNAT de una venta en los listados. */
export function BillingBadge({ sale }: { sale: Sale }) {
  // Venta todavía Guardada, o un comprobante que no va a SUNAT.
  if (!showsBilling(sale)) return <span className="text-muted-foreground text-sm">—</span>

  return <BillingLabel billing={sale.billing} />
}
