'use client'

import { Send } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { Sale } from '../../data/schema'
import { useSendMany } from '../../hooks/useSendMany'

interface SendManyButtonProps {
  sales: Sale[]
  /** Cambia las ventas marcadas en la tabla. */
  onSelect: (sales: Sale[]) => void
}

/** "Enviar a SUNAT" en la barra de abajo de "Ventas", cuando hay ventas marcadas. */
export function SendManyButton({ sales, onSelect }: SendManyButtonProps) {
  const { enviarVarias } = useSendMany({ onSelect })

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => void enviarVarias(sales)}
      className="h-7 gap-1.5 px-2 text-teal-400 hover:bg-teal-950 hover:text-teal-300 dark:text-teal-700 dark:hover:bg-teal-50 dark:hover:text-teal-800 pointer-coarse:h-9 pointer-coarse:px-3"
    >
      <Send className="size-3.5" />
      Enviar a SUNAT
    </Button>
  )
}
