// src/features/sales/ui/pos/client-document-field.tsx
'use client'

import { AlertCircle, CheckCircle2, CornerDownLeft, Loader2 } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import { cn } from '@/shared/lib/utils'
import type { DocumentLookupStatus } from '../../hooks/useClientDocumentLookup'
import { RUC_LENGTH, getDocumentKind } from '../../lib/sale-pos'

interface ClientDocumentFieldProps {
  value: string
  status: DocumentLookupStatus
  isInvoice: boolean
  /** true = falta el cliente o su documento no sirve para el comprobante. */
  invalid?: boolean
  disabled?: boolean
  onChange: (value: string) => void
  /** Enter: buscar el cliente. */
  onSearch: () => void
}

/**
 * Input "DNI / RUC" al lado del nombre del cliente. Solo dibuja: la lógica (validar y buscar)
 * está en `useClientDocumentLookup`. El ícono de la derecha cuenta en qué va la búsqueda:
 *   ⏎ escribiendo · ⟳ buscando · ✓ encontrado · ⚠ no existe o error
 */
export function ClientDocumentField({
  value,
  status,
  isInvoice,
  invalid = false,
  disabled,
  onChange,
  onSearch,
}: ClientDocumentFieldProps) {
  const kind = getDocumentKind(value)
  const hasError = status === 'error' || status === 'notFound' || invalid

  return (
    // sm:w-52: entran los 11 dígitos del RUC + la etiqueta "RUC" y el ícono de la derecha.
    <div className="relative w-full shrink-0 sm:w-52">
      <Input
        id="pos-client-document"
        inputMode="numeric"
        autoComplete="off"
        maxLength={RUC_LENGTH}
        placeholder={isInvoice ? 'RUC ⏎' : 'DNI / RUC ⏎'}
        value={value}
        disabled={disabled}
        aria-label="Número de documento del cliente (se busca al completarlo)"
        aria-invalid={hasError || undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          // preventDefault: que el Enter no dispare otros atajos de la pantalla.
          e.preventDefault()
          onSearch()
        }}
        className={cn(
          'pr-14 tabular-nums',
          status === 'found' && !hasError && 'border-emerald-500 focus-visible:ring-emerald-500/30',
          hasError && 'bg-destructive/5'
        )}
      />

      {/* Derecha del input: "DNI"/"RUC" según los dígitos + ícono del estado. */}
      <div className="text-muted-foreground pointer-events-none absolute inset-y-0 right-2 flex items-center gap-1">
        {kind && <span className="text-[10px] font-semibold">{kind}</span>}
        {status === 'searching' && <Loader2 className="size-4 animate-spin" />}
        {status === 'found' && !hasError && <CheckCircle2 className="size-4 text-emerald-600" />}
        {hasError && status !== 'searching' && <AlertCircle className="text-destructive size-4" />}
        {status === 'idle' && !hasError && value && <CornerDownLeft className="size-3.5" />}
      </div>
    </div>
  )
}
