import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { SalesBreadcrumb } from '@/features/sales/ui/sales-breadcrumb'
import { SalePosPage } from '@/features/sales/ui/pos/sale-pos-page'

export const metadata: Metadata = { title: 'Ventas' }

// `?proforma={id}` lo usa "Convertir en venta" desde proformas: la pantalla se precarga sola.
// Se lee aquí (Server Component) y se pasa como prop, así el componente cliente no necesita
// useSearchParams ni un Suspense extra.
export default async function SaleCreatePage({searchParams}: {
  searchParams: Promise<{ proforma?: string; new?: string }>
}) {
  const { proforma, new: newParam } = await searchParams
  const proformaId = proforma && Number(proforma) > 0 ? Number(proforma) : null
  
  // `?new=1` lo pone el botón "Nueva venta": arranca en una pestaña vacía.
  const startNew = newParam === '1'
  return (
    <>
      <Header fixed title="Realizar Venta" />
      
      {/* gap-2: la fila del título (con las pestañas) va pegada al breadcrumb. */}
      <main className="flex flex-1 flex-col gap-2 p-4 pt-0">
        {/* showHeader false: el título "← Realizar Venta" lo dibuja SalePosTitleBar junto con las pestañas de clientes. */}
        <SalesBreadcrumb currentPage="Realizar Venta" showHeader={false} />
        <SalePosPage
          key={proformaId ?? 'new'}
          mode="create"
          proformaId={proformaId}
          startNew={startNew}
        />
      </main>
    </>
  )
}
