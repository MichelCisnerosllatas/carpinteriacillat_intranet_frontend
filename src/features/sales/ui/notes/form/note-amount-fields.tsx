'use client'

import { useState } from 'react'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { NumberInput } from '@/shared/ui/number-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Switch } from '@/shared/ui/switch'
import type { Sale } from '../../../data/schema'
import type { NoteLine } from '../../../lib/notes'
import { formatMoney, round2 } from '../../../lib/sale-pos'

type DiscountMode = 'percent' | 'amount'

interface NoteAmountFieldsProps {
  sale: Sale
  line: NoteLine
  /** true = descuento sobre toda la venta: también se puede escribir en %. */
  isDiscount: boolean
  /** true = cobro adicional: se elige si lleva IGV. */
  canChooseIgv: boolean
  withIgv: boolean
  onChange: (changes: Partial<NoteLine>) => void
  onWithIgvChange: (withIgv: boolean) => void
}

/** Motivos con un solo importe: concepto y monto, sin productos. */
export function NoteAmountFields({
  sale,
  line,
  isDiscount,
  canChooseIgv,
  withIgv,
  onChange,
  onWithIgvChange,
}: NoteAmountFieldsProps) {
  // Al corregir una nota ya hay un monto guardado: se empieza por él.
  const [mode, setMode] = useState<DiscountMode>(line.unitPrice > 0 ? 'amount' : 'percent')
  const [percent, setPercent] = useState<number | null>(null)

  const byPercent = isDiscount && mode === 'percent'
  const amountLabel = sale.isTaxed && withIgv ? 'Monto sin IGV' : 'Monto'

  const changePercent = (value: number | null) => {
    const newPercent = value === null ? null : Math.min(value, 100)
    setPercent(newPercent)
    onChange({ unitPrice: round2((sale.subtotal * (newPercent ?? 0)) / 100) })
  }

  const changeMode = (newMode: DiscountMode) => {
    setMode(newMode)
    setPercent(null)
    onChange({ unitPrice: 0 })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="note-concept">Concepto</Label>
          <Input
            id="note-concept"
            maxLength={255}
            value={line.description}
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </div>

        <div className="flex gap-3">
          {isDiscount && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note-discount-mode">Descuento en</Label>
              <Select value={mode} onValueChange={(value) => changeMode(value as DiscountMode)}>
                <SelectTrigger id="note-discount-mode" className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Porcentaje</SelectItem>
                  <SelectItem value="amount">Monto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:w-36">
            <Label htmlFor="note-amount">{byPercent ? 'Porcentaje (%)' : amountLabel}</Label>
            <NumberInput
              id="note-amount"
              className="tabular-nums"
              value={byPercent ? percent : line.unitPrice}
              onValueChange={(value) =>
                byPercent ? changePercent(value) : onChange({ unitPrice: value ?? 0 })
              }
            />
          </div>
        </div>
      </div>

      {byPercent && (
        <p className="text-muted-foreground text-xs tabular-nums">
          {percent ?? 0}% de {formatMoney(sale.subtotal, sale.currency)}
          {sale.isTaxed && ' (sin IGV)'} = {formatMoney(line.unitPrice, sale.currency)}
        </p>
      )}

      {canChooseIgv && (
        <div className="flex items-center gap-2">
          <Switch id="note-with-igv" checked={withIgv} onCheckedChange={onWithIgvChange} />
          <Label htmlFor="note-with-igv" className="font-normal">
            Lleva IGV
          </Label>
          <InfoTooltip text="Los intereses y penalidades normalmente no llevan IGV. Consulta con tu contador antes de activarlo." />
        </div>
      )}
    </div>
  )
}
