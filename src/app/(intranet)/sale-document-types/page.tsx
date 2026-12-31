import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { SaleDocumentTypesTabs } from '@/features/sale-document-types/ui/sale-document-types-tabs'

export const metadata: Metadata = { title: 'Tipos de Comprobante de Venta' }

export default function SaleDocumentTypesPage() {
  return (
    <>
      <Header fixed title="Tipos de Comprobante de Venta" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Tipos de Comprobante de Venta</h2>
          <p className="text-[13px] text-muted-foreground">Tipos de comprobante y sus series</p>
        </div>
        <SaleDocumentTypesTabs />
      </main>
    </>
  )
}
