// src/features/sales/ui/pos/seller-card.tsx
'use client'

import { Card, CardContent } from '@/shared/ui/card'
import { Label } from '@/shared/ui/label'
import { SellerSelect } from '@/features/sellers'
import { useSalePosStore } from '../../stores/useSalePosStore'

interface SellerCardProps {
  /** Vendedor efectivo (el elegido o, por defecto, el usuario de la sesión). */
  sellerId: number | null
}

/**
 * Card del vendedor, a la derecha de la cabecera del comprobante.
 * Solo se muestra a quien ve las ventas de todos (permiso `sales.view_all`): lo decide la página.
 */
export function SellerCard({ sellerId }: SellerCardProps) {
  const setSellerId = useSalePosStore((state) => state.setSellerId)

  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-1.5 px-4">
        <Label>Vendedor</Label>
        <SellerSelect value={sellerId} onValueChange={setSellerId} placeholder="Vendedor" />
      </CardContent>
    </Card>
  )
}
