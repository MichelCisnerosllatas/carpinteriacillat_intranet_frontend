// src/features/sales/ui/pos/cart-row.tsx
'use client'

import { Minus, Pencil, Plus, X } from 'lucide-react'
import { IconButton } from '@/shared/ui/icon-button'
import { Input } from '@/shared/ui/input'
import { AutoTextarea } from '@/shared/ui/auto-textarea'
import { NumberInput } from '@/shared/ui/number-input'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { cn } from '@/shared/lib/utils'
import { calculateLine, formatMoney, type CartLine, type TaxConfig } from '../../lib/sale-pos'
import { FieldError } from './field-error'
import { MobileLabel } from './mobile-label'

/**
 * Columnas del carrito en modo tabla (contenedor ≥ @xl). La cabecera usa las mismas.
 * El producto ocupa todo lo que sobra; con espacio (≥ @4xl) los números también son más anchos.
 */
export const CART_GRID_COLS =
  '@xl:grid-cols-[minmax(0,1fr)_116px_96px_88px_96px_32px] @4xl:grid-cols-[minmax(0,1fr)_140px_120px_112px_120px_32px] @xl:items-start'

interface CartRowProps {
  line: CartLine
  index: number
  currency: string
  taxConfig: TaxConfig
  onChange: (patch: Partial<Omit<CartLine, 'key'>>) => void
  onRemove: () => void
  /** Enter en una celda numérica: vuelve al buscador para seguir agregando. */
  onDone: () => void
  errorFor: (key: string) => string | undefined
}

/**
 * Una línea del carrito. Tab recorre Cant → Precio → Desc.; Supr quita la línea; Enter vuelve
 * al buscador de productos.
 * Modo tarjeta (columna angosta): descripción + X arriba, Cant/Precio/Desc en 3 columnas e
 * importe abajo. Modo tabla (≥ @xl): `@xl:contents` "aplana" los bloques internos para que cada
 * campo caiga en su columna del grid, y `@xl:order-last` manda la X al final.
 */
export function CartRow({
  line,
  index,
  currency,
  taxConfig,
  onChange,
  onRemove,
  onDone,
  errorFor,
}: CartRowProps) {
  const amounts = calculateLine(line, taxConfig)
  const isFreeLine = line.productServiceId === null
  const prefix = `details.${index}`
  const rowErrors = [
    errorFor(`${prefix}.description`),
    errorFor(`${prefix}.quantity`),
    errorFor(`${prefix}.unit_price`),
    errorFor(`${prefix}.discount`),
    errorFor(`${prefix}.unit`),
  ].filter(Boolean) as string[]

  // Atajos dentro de las celdas numéricas. En la descripción NO se usa Supr (ahí sirve para
  // borrar texto normalmente).
  const handleNumberKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey) return // Ctrl+Enter = emitir (atajo global)
    if (e.key === 'Delete') {
      e.preventDefault()
      onRemove()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      onDone()
    }
  }

  // En la descripción: Enter vuelve al buscador; Shift+Enter inserta un salto de línea.
  const handleDescriptionKeys = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key === 'Enter') {
      e.preventDefault()
      onDone()
    }
  }

  // NumberInput selecciona todo al enfocar (escribir reemplaza el valor) y deja vaciar el campo
  // mientras se escribe; vacío se guarda como 0.
  const numberInputProps = {
    className: 'h-8 text-right tabular-nums',
    onKeyDown: handleNumberKeys,
  }

  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 p-3 @xl:gap-y-0 @xl:px-3 @xl:py-2',
        CART_GRID_COLS,
        rowErrors.length > 0 && 'bg-destructive/5'
      )}
    >
      {/* Descripción + unidad */}
      <div className="flex min-w-0 items-start gap-1">
        <AutoTextarea
          maxRows={4}
          value={line.description}
          data-line={line.key}
          data-field="description"
          placeholder={isFreeLine ? 'Describe el ítem libre...' : ''}
          // Solo el ítem libre entra en el recorrido con Tab (hay que escribirle descripción);
          // en los del catálogo Tab va directo a Cant. Igual se puede editar con el mouse.
          tabIndex={isFreeLine ? 0 : -1}
          className="min-h-8"
          aria-invalid={Boolean(errorFor(`${prefix}.description`)) || undefined}
          onKeyDown={handleDescriptionKeys}
          onChange={(e) => onChange({ description: e.target.value })}
        />
        <Popover>
          <PopoverTrigger asChild>
            {/* Solo ícono ✎: la unidad actual va en el tooltip para no ocupar espacio. */}
            <IconButton
              label={`Unidad: ${line.unit || 'sin unidad'} (editar)`}
              variant="ghost"
              tabIndex={-1}
              className="text-muted-foreground size-8 shrink-0"
              icon={<Pencil className="size-3.5" />}
            />
          </PopoverTrigger>
          <PopoverContent className="w-48 p-3" align="end">
            <label className="text-xs font-medium" htmlFor={`unit-${line.key}`}>
              Unidad de medida
            </label>
            <Input
              id={`unit-${line.key}`}
              value={line.unit}
              maxLength={10}
              placeholder="Ej: NIU, ZZ, M2"
              className="mt-1 h-8"
              onChange={(e) => onChange({ unit: e.target.value.toUpperCase() })}
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Quitar: arriba a la derecha en tarjeta, última columna en tabla. */}
      <IconButton
        label="Quitar línea (Supr)"
        variant="ghost"
        tabIndex={-1}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive size-8 @xl:order-last @xl:size-7"
        onClick={onRemove}
        icon={<X />}
      />

      {/* Cant / Precio / Desc: 3 columnas en tarjeta; en tabla cada uno en su columna. */}
      <div className="col-span-2 grid grid-cols-3 gap-2 @xl:contents">
        <div className="flex flex-col gap-0.5">
          <MobileLabel>Cantidad</MobileLabel>
          <div className="flex items-center gap-0.5">
            <IconButton
              label="Restar 1"
              variant="ghost"
              tabIndex={-1}
              className="size-7 shrink-0"
              disabled={line.quantity <= 1}
              onClick={() => onChange({ quantity: Math.max(1, line.quantity - 1) })}
              icon={<Minus className="size-3" />}
            />
            <NumberInput
              {...numberInputProps}
              className="h-8 px-1 text-center tabular-nums"
              data-line={line.key}
              data-field="quantity"
              value={line.quantity}
              aria-label="Cantidad"
              aria-invalid={Boolean(errorFor(`${prefix}.quantity`)) || undefined}
              onValueChange={(n) => onChange({ quantity: n ?? 0 })}
            />
            <IconButton
              label="Sumar 1"
              variant="ghost"
              tabIndex={-1}
              className="size-7 shrink-0"
              onClick={() => onChange({ quantity: line.quantity + 1 })}
              icon={<Plus className="size-3" />}
            />
          </div>
        </div>

        <div className="flex flex-col gap-0.5">
          <MobileLabel>P. Unit.</MobileLabel>
          <NumberInput
            {...numberInputProps}
            value={line.unitPrice}
            aria-label="Precio unitario"
            aria-invalid={Boolean(errorFor(`${prefix}.unit_price`)) || undefined}
            onValueChange={(n) => onChange({ unitPrice: n ?? 0 })}
          />
        </div>

        <div className="flex flex-col gap-0.5">
          <MobileLabel>Desc.</MobileLabel>
          <NumberInput
            {...numberInputProps}
            value={line.discount}
            aria-label="Descuento (monto)"
            aria-invalid={Boolean(errorFor(`${prefix}.discount`)) || undefined}
            onValueChange={(n) => onChange({ discount: n ?? 0 })}
          />
        </div>
      </div>

      {/* Importe */}
      <div className="col-span-2 flex items-center justify-between text-sm @xl:col-span-1 @xl:min-h-8 @xl:justify-end">
        <MobileLabel>Importe</MobileLabel>
        <span className="font-semibold tabular-nums">{formatMoney(amounts.subtotal, currency)}</span>
      </div>

      {rowErrors.length > 0 && (
        // order-last también aquí: así en tabla queda DESPUÉS de la X (que también es order-last).
        <div className="col-span-full @xl:order-last @xl:pt-1">
          <FieldError message={rowErrors[0]} />
        </div>
      )}
    </div>
  )
}
