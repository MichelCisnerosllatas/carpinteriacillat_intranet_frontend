import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import Link from 'next/link'
import { Button } from '@/shared/ui/button'
import { Can } from '@/features/auth/ui/can'
import { Package } from 'lucide-react'
import { ProductsServicesTable } from '@/features/products-services/ui/list/products-services-table'

export const metadata: Metadata = { title: 'Productos y Servicios' }

export default function ProductsServicesPage() {
  return (
    <>
      <Header fixed title="Productos y Servicios" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Productos y Servicios</h2>
            <p className="text-[13px] text-muted-foreground">Catálogo de ítems facturables para proformas</p>
          </div>
          {/* Solo si tiene permiso de crear (ver ROLES_Y_PERMISOS.md) */}
          <Can permission="products_services.create">
            <Button asChild>
              <Link href="/products-services/create"><Package size={18} /><span>Nuevo Producto/Servicio</span></Link>
            </Button>
          </Can>
        </div>
        <ProductsServicesTable />
      </main>
    </>
  )
}
