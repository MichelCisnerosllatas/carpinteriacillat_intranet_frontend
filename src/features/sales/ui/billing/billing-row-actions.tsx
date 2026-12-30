'use client'

import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { Eye } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCan } from '@/features/auth/hooks/usePermission'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import type { Sale } from '../../data/schema'
import { useSaleBillingActions } from '../../hooks/useSaleBillingActions'
import { BillingMenuItems } from './billing-menu-items'

/** Menú "..." de una fila de "Ventas facturadas" y "Ventas anuladas". */
export function BillingRowActions({ sale, onDone }: { sale: Sale; onDone: () => void }) {
  const router = useRouter()
  const canView = useCan('sales.view')
  const actions = useSaleBillingActions(sale, onDone)

  if (!canView && !actions.hasActions) return null

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="data-[state=open]:bg-muted flex h-8 w-8 p-0">
          <DotsHorizontalIcon className="h-4 w-4" />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {canView && (
          <DropdownMenuItem onClick={() => router.push(`/sales/${sale.id}`)}>
            Ver detalle
            <DropdownMenuShortcut>
              <Eye size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        )}
        <BillingMenuItems doc={sale} actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
