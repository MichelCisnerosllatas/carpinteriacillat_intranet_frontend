import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { BillingTable } from '@/features/sales/ui/billing/billing-table'

export const metadata: Metadata = { title: 'Ventas facturadas' }

export default function BillingAcceptedPage() {
  return (
    <>
      <Header fixed title="Ventas facturadas" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Ventas facturadas</h2>
          <p className="text-[13px] text-muted-foreground">
            Facturas y boletas aceptadas por SUNAT, con su PDF, XML y CDR
          </p>
        </div>
        <BillingTable view="accepted" />
      </main>
    </>
  )
}
