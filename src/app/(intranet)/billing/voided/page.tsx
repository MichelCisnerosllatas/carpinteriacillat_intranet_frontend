import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { BillingTable } from '@/features/sales/ui/billing/billing-table'

export const metadata: Metadata = { title: 'Ventas anuladas' }

export default function BillingVoidedPage() {
  return (
    <>
      <Header fixed title="Ventas anuladas" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Ventas anuladas</h2>
          <p className="text-[13px] text-muted-foreground">
            Facturas y boletas anuladas en SUNAT o con la anulación en proceso
          </p>
        </div>
        <BillingTable view="voided" />
      </main>
    </>
  )
}
