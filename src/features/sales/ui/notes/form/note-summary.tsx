import { FileDiff, Info, Send } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { CREDIT_NOTE, NOTE_KINDS, type NoteCode, type NoteReason } from '../../../data/note'
import type { Sale } from '../../../data/schema'
import { formatMoney } from '../../../lib/sale-pos'
import { NoteTotals } from '../note-totals'

interface NoteSummaryProps {
  code: NoteCode
  /** null = todavía no se eligió. */
  sale: Sale | null
  reason: NoteReason | null
  /** "FC01-00000012". null = todavía no se eligió la venta. */
  noteNumber: string | null
  totals: { subtotal: number; tax: number; total: number }
  /** Lo que queda de la venta después de sus otras notas de crédito. */
  creditAvailable: number
  disabled: boolean
  onSend: () => void
}

/** Columna derecha: lo que se va a enviar, los totales y el botón principal. */
export function NoteSummary({
  code,
  sale,
  reason,
  noteNumber,
  totals,
  creditAvailable,
  disabled,
  onSend,
}: NoteSummaryProps) {
  return (
    <Card className="gap-4 p-4 lg:sticky lg:top-20">
      <div className="bg-muted/40 flex flex-col gap-2 rounded-lg p-3 text-sm">
        <div className="flex items-center gap-2 font-medium">
          <FileDiff className="text-muted-foreground size-4 shrink-0" />
          {NOTE_KINDS[code].label}
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted-foreground flex items-center gap-1">
            Serie - N°
            <InfoTooltip text="Depende de la factura o boleta. El número definitivo se asigna al guardar." />
          </span>
          <span className="font-mono tabular-nums">{noteNumber ?? '—'}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted-foreground">Venta</span>
          <span>{sale?.code ?? 'Sin elegir'}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted-foreground">Motivo</span>
          <span className="text-right">{reason?.label ?? 'Sin elegir'}</span>
        </div>
        {sale && code === CREDIT_NOTE && (
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground flex items-center gap-1">
              Máximo
              <InfoTooltip text="Total de la venta menos las notas de crédito que ya tiene." />
            </span>
            <span className="tabular-nums">{formatMoney(creditAvailable, sale.currency)}</span>
          </div>
        )}
      </div>

      <NoteTotals {...totals} currency={sale?.currency ?? 'PEN'} />

      <p className="text-muted-foreground flex gap-2 text-xs">
        <Info className="size-4 shrink-0" />
        Al guardar, la nota se envía a SUNAT en ese momento.
      </p>

      {/* En pantallas chicas el botón está en la barra de abajo (note-mobile-bar). */}
      <Button type="button" className="hidden lg:flex" disabled={disabled} onClick={onSend}>
        <Send className="size-4" />
        Guardar y enviar a SUNAT
      </Button>
    </Card>
  )
}
