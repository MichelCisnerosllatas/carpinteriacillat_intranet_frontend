'use client'

import { Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import { Input } from '@/shared/ui/input'
import { NumberInput } from '@/shared/ui/number-input'
import { TableCell, TableRow } from '@/shared/ui/table'
import type { NoteCode } from '../../data/note'
import type { Sale } from '../../data/schema'
import { calculateNoteLine, getLineError, type NoteLine } from '../../lib/notes'
import { formatMoney } from '../../lib/sale-pos'

interface NoteLineRowProps {
  line: NoteLine
  sale: Sale
  code: NoteCode
  locked: boolean
  onChange: (changes: Partial<NoteLine>) => void
  onRemove: () => void
}

/** Una línea: los productos se marcan con el check; las escritas a mano se quitan con el tacho. */
export function NoteLineRow({ line, sale, code, locked, onChange, onRemove }: NoteLineRowProps) {
  const isManual = line.saleDetailId === null
  const disabled = locked || !line.included
  const error = getLineError(line, sale, code)
  const name = line.description || 'línea nueva'

  return (
    <TableRow className={cn('align-top', !line.included && 'opacity-60')}>
      <TableCell className="pt-4">
        {isManual ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-mt-2 size-8"
            aria-label={`Quitar ${name}`}
            onClick={onRemove}
          >
            <Trash2 className="size-4" />
          </Button>
        ) : (
          <Checkbox
            checked={line.included}
            disabled={locked}
            aria-label={`Incluir ${name}`}
            onCheckedChange={(checked) => onChange({ included: checked === true })}
          />
        )}
      </TableCell>
      <TableCell>
        <Input
          value={line.description}
          maxLength={255}
          disabled={disabled}
          placeholder="Ej.: Descuento especial"
          aria-label="Descripción"
          onChange={(e) => onChange({ description: e.target.value })}
        />
        {error && <p className="text-destructive mt-1 text-xs whitespace-normal">{error}</p>}
      </TableCell>
      <TableCell>
        <NumberInput
          value={line.quantity}
          disabled={disabled}
          aria-label={`Cantidad de ${name}`}
          onValueChange={(value) => onChange({ quantity: value ?? 0 })}
        />
      </TableCell>
      <TableCell>
        <NumberInput
          value={line.unitPrice}
          decimals={10}
          disabled={disabled}
          aria-label={`Valor unitario sin IGV de ${name}`}
          onValueChange={(value) => onChange({ unitPrice: value ?? 0 })}
        />
      </TableCell>
      <TableCell className="pt-4 text-right text-sm font-medium tabular-nums">
        {line.included ? formatMoney(calculateNoteLine(line, sale).total, sale.currency) : '—'}
      </TableCell>
    </TableRow>
  )
}
