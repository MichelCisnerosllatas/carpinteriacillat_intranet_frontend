'use client'

import { cn } from '@/shared/lib/utils'
import { Checkbox } from '@/shared/ui/checkbox'
import { Input } from '@/shared/ui/input'
import { NumberInput } from '@/shared/ui/number-input'
import { TableCell, TableRow } from '@/shared/ui/table'
import type { NoteCode, NoteReason } from '../../../data/note'
import type { Sale } from '../../../data/schema'
import {
  calculateNoteLine,
  getCorrectPrice,
  getLineError,
  getPriceDifference,
  type NoteLine,
} from '../../../lib/notes'
import { formatMoney } from '../../../lib/sale-pos'

interface NoteLineRowProps {
  line: NoteLine
  sale: Sale
  code: NoteCode
  reason: NoteReason
  showErrors: boolean
  onChange: (changes: Partial<NoteLine>) => void
}

/** Un producto de la venta: se marca con el check y se llena solo lo que pide el motivo. */
export function NoteLineRow({ line, sale, code, reason, showErrors, onChange }: NoteLineRowProps) {
  const { kind } = reason
  const { sold } = line
  const disabled = !line.included
  const checkboxId = `note-line-${line.key}`
  const error = showErrors ? getLineError(line, sale, code, reason) : null

  return (
    <TableRow className="[&>td]:align-top">
      {/* Más grande y con borde oscuro: aquí marcar el producto es el primer paso. */}
      <TableCell className="pt-3.5 text-center">
        <Checkbox
          id={checkboxId}
          className="border-foreground/60 size-5 rounded-[4px] border-2"
          checked={line.included}
          aria-label={`Incluir ${sold.description}`}
          onCheckedChange={(checked) => onChange({ included: checked === true })}
        />
      </TableCell>

      {/* Cómo está en la venta, para comparar con lo que se escribe. */}
      <TableCell className="whitespace-normal">
        <label
          htmlFor={checkboxId}
          className={cn('flex cursor-pointer flex-col', disabled && 'opacity-70')}
        >
          <span className="font-medium">{sold.description}</span>
          {kind !== 'description' && (
            <span className="text-muted-foreground text-xs tabular-nums">
              Vendido: {sold.quantity} × {formatMoney(sold.price, sale.currency)} sin IGV
            </span>
          )}
        </label>
        {error && <p className="text-destructive mt-1 text-xs">{error}</p>}
      </TableCell>

      {kind === 'description' ? (
        <TableCell>
          <Input
            value={line.description}
            maxLength={255}
            disabled={disabled}
            aria-label={`Debe decir, en lugar de ${sold.description}`}
            aria-invalid={Boolean(error) || undefined}
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </TableCell>
      ) : (
        <>
          <TableCell>
            <NumberInput
              value={line.quantity}
              disabled={disabled}
              aria-label={`Cantidad de ${sold.description}`}
              onValueChange={(value) => onChange({ quantity: value ?? 0 })}
            />
          </TableCell>
          {kind === 'item' && (
            <TableCell>
              <NumberInput
                value={line.unitPrice}
                disabled={disabled}
                aria-label={`Descuento por unidad de ${sold.description}`}
                onValueChange={(value) => onChange({ unitPrice: value ?? 0 })}
              />
            </TableCell>
          )}
          {kind === 'price' && (
            <TableCell>
              <NumberInput
                value={getCorrectPrice(line, code)}
                decimals={10}
                disabled={disabled}
                aria-label={`Precio correcto de ${sold.description}`}
                onValueChange={(value) =>
                  onChange({ unitPrice: getPriceDifference(line, code, value ?? 0) })
                }
              />
            </TableCell>
          )}
          <TableCell className="pt-4 text-right text-sm font-medium tabular-nums">
            {line.included
              ? formatMoney(calculateNoteLine(line, sale, true).total, sale.currency)
              : '—'}
          </TableCell>
        </>
      )}
    </TableRow>
  )
}
