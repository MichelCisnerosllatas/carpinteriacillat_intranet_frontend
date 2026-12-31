'use client'

import { useState, type RefObject } from 'react'
import { formatDate } from '@/shared/lib/date'
import { Label } from '@/shared/ui/label'
import type { Sale } from '../../../data/schema'
import { useNoteSaleSearch } from '../../../hooks/useNoteSaleSearch'
import { formatMoney, type PosClient } from '../../../lib/sale-pos'
import { AutocompleteInput } from '../../pos/autocomplete-input'
import { FieldError } from '../../pos/field-error'

interface NoteSaleFieldProps {
  inputRef: RefObject<HTMLInputElement | null>
  client: PosClient | null
  sale: Sale | null
  disabled: boolean
  error: string | null
  onPick: (saleId: number) => void
  onClear: () => void
}

/** Factura o boleta que se modifica. Con un cliente elegido, la lista muestra solo las suyas. */
export function NoteSaleField({
  inputRef,
  client,
  sale,
  disabled,
  error,
  onPick,
  onClear,
}: NoteSaleFieldProps) {
  // Lo que se está escribiendo. Con una venta elegida se muestra su código.
  const [typed, setTyped] = useState('')
  const { sales, isSearching, failed } = useNoteSaleSearch(client?.id ?? null, typed)

  const getEmptyText = () => {
    if (isSearching) return 'Buscando...'
    if (failed) return 'No se pudo buscar. Revisa tu conexión.'
    if (typed.trim()) return 'No se encontró entre las aceptadas por SUNAT.'
    return client
      ? 'Este cliente no tiene ventas aceptadas por SUNAT.'
      : 'Todavía no hay ventas aceptadas por SUNAT.'
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="note-sale">
        Factura o boleta <span className="text-muted-foreground text-xs font-normal">(F2)</span>
      </Label>
      <AutocompleteInput<Sale>
        id="note-sale"
        inputRef={inputRef}
        query={sale?.code ?? typed}
        onQueryChange={(value) => {
          // Volver a escribir suelta la venta elegida.
          if (sale) onClear()
          setTyped(value)
        }}
        items={sales}
        getKey={(option) => option.id}
        renderItem={(option) => (
          <span className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 flex-col">
              <span className="font-medium">{option.code}</span>
              <span className="text-muted-foreground truncate text-xs">
                {formatDate(option.issueDate)} · {option.clientBusinessName ?? 'Cliente varios'}
              </span>
            </span>
            <span className="shrink-0 font-medium tabular-nums">
              {formatMoney(option.total, option.currency)}
            </span>
          </span>
        )}
        onPick={(option) => {
          setTyped('')
          onPick(option.id)
        }}
        placeholder={client ? 'Elige una de sus ventas...' : 'Escribe el código, ej. F001-25'}
        emptyText={getEmptyText()}
        openOnFocus
        disabled={disabled}
        invalid={Boolean(error)}
      />
      <FieldError message={error ?? undefined} />
    </div>
  )
}
