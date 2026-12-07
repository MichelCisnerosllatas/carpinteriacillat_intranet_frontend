// src/features/proformas/proformas/ui/form/quantity-input.tsx
'use client'

import { Minus, Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { NumberInput } from '@/shared/ui/number-input'

interface QuantityInputProps {
  value: number
  disabled?: boolean
  onChange: (value: number) => void
}

/** Cantidad de un producto del carrito — solo enteros. Botones +/- al costado, y el input
 * manual también solo acepta dígitos (sin letras ni decimales). `NumberInput` deja vaciar el
 * campo mientras se escribe sin que salte a "0"; al perder el foco muestra el valor guardado. */
export function QuantityInput({ value, disabled, onChange }: QuantityInputProps) {
  const commit = (next: number) => onChange(Math.max(0, Math.trunc(next)))

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button" variant="outline" size="icon" className="size-8 shrink-0"
        disabled={disabled || value <= 0}
        onClick={() => commit(value - 1)}
      >
        <Minus className="size-3.5" />
      </Button>
      <NumberInput
        decimals={0}
        className="text-center"
        value={value}
        disabled={disabled}
        onValueChange={(n) => onChange(n ?? 0)}
      />
      <Button
        type="button" variant="outline" size="icon" className="size-8 shrink-0"
        disabled={disabled}
        onClick={() => commit(value + 1)}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  )
}
