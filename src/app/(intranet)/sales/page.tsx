import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/widgets/header/header'
import { Button } from '@/shared/ui/button'
import { ReceiptText } from 'lucide-react'
import { SalesTable } from '@/features/sales/ui/list/sales-table'
import { Can } from '@/features/auth/ui/can'

export const metadata: Metadata = { title: 'Ventas' }

export default function SalesPage() {
  return (
    <>
      <Header fixed title="Ventas" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Ventas</h2>
            <p className="text-[13px] text-muted-foreground">Ventas que todavía no están aceptadas por SUNAT. Las demás están en Facturación.</p>
          </div>
          {/* Solo si tiene permiso de crear ventas (ver ROLES_Y_PERMISOS.md) */}
          <Can permission="sales.create">
            <Button asChild>
              <Link href="/sales/create?new=1">
                <ReceiptText size={18} />
                <span>Nueva Venta</span>
              </Link>
            </Button>
          </Can>
        </div>
        <SalesTable />
      </main>
    </>
  )
}
