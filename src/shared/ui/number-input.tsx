'use client'

import * as React from 'react'
import { Input } from '@/shared/ui/input'

type NumberInputProps = Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> & {
  /** Valor actual. Vacío = `null`/`undefined`/`''`. Acepta string para formularios que guardan texto. */
  value: number | string | null | undefined
  /** Se llama con cada tecla válida. Campo vacío (o a medio escribir, ej. "-") = `null`. */
  onValueChange: (value: number | null) => void
  /** Decimales permitidos. 0 = solo enteros. Por defecto 2. */
  decimals?: number
  /** Permite el signo "-" (ej. latitud/longitud). */
  allowNegative?: boolean
  /** Selecciona todo al enfocar, para que lo que se escriba reemplace el valor. Por defecto true. */
  selectOnFocus?: boolean
}

const toText = (value: NumberInputProps['value']) =>
  value === null || value === undefined ? '' : String(value)

const parseText = (text: string): number | null => {
  if (text === '' || text === '-' || text === '.' || text === '-.') return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}

/**
 * Input numérico con buffer de texto propio. Soluciona dos problemas de `<input type="number"
 * value={n}>` controlado:
 * - No se podía borrar el 0: al vaciar, el formulario guardaba 0 y el campo volvía a mostrar "0".
 * - Quedaban ceros a la izquierda ("05") al escribir detrás del 0.
 *
 * Mientras el campo tiene el foco se respeta lo que el usuario escribe (vacío, "12.", "-"); el
 * valor que viene de afuera solo se muestra si difiere numéricamente de lo escrito (ej. botones
 * +/- o autocompletado). Al perder el foco se normaliza al valor guardado.
 */
function NumberInput({
  value,
  onValueChange,
  decimals = 2,
  allowNegative = false,
  selectOnFocus = true,
  inputMode,
  onFocus,
  onBlur,
  ...props
}: NumberInputProps) {
  const [raw, setRaw] = React.useState(() => toText(value))
  const [focused, setFocused] = React.useState(false)

  const externalNumber = typeof value === 'number' ? value : parseText(toText(value))
  const rawNumber = parseText(raw)
  // Lo escrito sigue siendo válido si representa el mismo número, o si está vacío/a medias
  // mientras se edita (el formulario pudo convertir ese vacío en 0 u otro valor por defecto).
  const keepRaw = rawNumber === externalNumber || (focused && rawNumber === null)
  const display = keepRaw ? raw : toText(value)

  const pattern = React.useMemo(
    () =>
      new RegExp(
        `^${allowNegative ? '-?' : ''}\\d*${decimals > 0 ? `(\\.\\d{0,${decimals}})?` : ''}$`
      ),
    [allowNegative, decimals]
  )

  return (
    <Input
      {...props}
      type="text"
      inputMode={inputMode ?? (decimals > 0 ? 'decimal' : 'numeric')}
      autoComplete="off"
      value={display}
      onFocus={(e) => {
        setFocused(true)
        if (selectOnFocus) e.target.select()
        onFocus?.(e)
      }}
      onChange={(e) => {
        let next = e.target.value.replace(',', '.')
        if (!pattern.test(next)) return
        // Quita ceros a la izquierda: "05" → "5", "-007" → "-7" ("0.5" se mantiene).
        next = next.replace(/^(-?)0+(?=\d)/, '$1')
        setRaw(next)
        onValueChange(parseText(next))
      }}
      onBlur={(e) => {
        setFocused(false)
        setRaw(toText(value))
        onBlur?.(e)
      }}
    />
  )
}

export { NumberInput }
export type { NumberInputProps }
