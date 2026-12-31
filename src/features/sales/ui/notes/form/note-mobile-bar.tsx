import { Send } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { formatMoney } from '../../../lib/sale-pos'

interface NoteMobileBarProps {
  total: number
  currency: string
  disabled: boolean
  onSend: () => void
}

/** Solo en pantallas chicas: el total y el botón de enviar siempre a la vista. */
export function NoteMobileBar({ total, currency, disabled, onSend }: NoteMobileBarProps) {
  return (
    <div className="bg-background fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t px-4 py-3 shadow-lg lg:hidden">
      <div className="flex flex-col">
        <span className="text-muted-foreground text-xs">Total de la nota</span>
        <span className="text-lg font-bold tabular-nums">{formatMoney(total, currency)}</span>
      </div>
      <Button type="button" disabled={disabled} onClick={onSend}>
        <Send className="size-4" />
        Enviar a SUNAT
      </Button>
    </div>
  )
}
