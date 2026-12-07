// src/features/proformas/proformas/ui/form/unit-price-input.tsx
'use client'

import { NumberInput } from '@/shared/ui/number-input'

interface UnitPriceInputProps {
  value: number
  disabled?: boolean
  onChange: (value: number) => void
}

/**
 * Input de precio unitario (hasta 2 decimales). Usa `NumberInput`, que permite dejar el campo
 * vacío o a medio escribir ("12.") sin que salte a "0"; vacío se guarda como 0 y al perder el
 * foco se vuelve a mostrar el valor guardado.
 */
export function UnitPriceInput({ value, disabled, onChange }: UnitPriceInputProps) {
  return (
    <NumberInput
      value={value}
      disabled={disabled}
      onValueChange={(n) => onChange(n ?? 0)}
    />
  )
}
