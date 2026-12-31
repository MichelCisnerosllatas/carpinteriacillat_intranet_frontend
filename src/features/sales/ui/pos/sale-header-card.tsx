// src/features/sales/ui/pos/sale-header-card.tsx
'use client'

import type { ReactNode } from 'react'
import { Loader2, RotateCw } from 'lucide-react'
import { Card, CardContent } from '@/shared/ui/card'
import { IconButton } from '@/shared/ui/icon-button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import type { FormDataStatus } from '../../hooks/useSalePos'
import { useSalePosStore } from '../../stores/useSalePosStore'
import type { SaleFormDataDocumentTypeDto, SaleFormDataOptionDto } from '../../model/saleformdata.dto'
import { DocumentNumber } from './document-number'
import { FieldError } from './field-error'

/** "Cargando..." discreto, dentro de un campo. */
const LoadingText = () => (
  <span role="status" className="text-muted-foreground flex items-center gap-1.5 text-xs">
    <Loader2 className="size-3 animate-spin" />
    Cargando...
  </span>
)

interface SaleHeaderCardProps {
  /** Carga de los comprobantes, la serie y las monedas. */
  status: FormDataStatus
  /** Por qué falló la carga. */
  statusMessage: string | null
  onRetry: () => void
  documentTypes: SaleFormDataDocumentTypeDto[]
  currencies: SaleFormDataOptionDto[]
  onSelectDocumentType: (id: number) => void
  documentNumber: { series: string | null; number: string | null }
  errorFor: (key: string, prefix?: boolean) => string | undefined
  /** Campo cliente (con su lupa y el botón de proforma) — lo arma la página. */
  clientSlot: ReactNode
  /** Chip "Desde proforma ..." cuando aplica. */
  proformaSlot?: ReactNode
}

/**
 * Cabecera del comprobante: tipo, serie-N°, fecha, moneda y cliente. Va ANTES del carrito porque
 * son los datos que definen la venta; así el resumen de la derecha queda solo para números y pago.
 */
export function SaleHeaderCard({
  status,
  statusMessage,
  onRetry,
  documentTypes,
  currencies,
  onSelectDocumentType,
  documentNumber,
  errorFor,
  clientSlot,
  proformaSlot,
}: SaleHeaderCardProps) {
  const { documentTypeId, issueDate, currency, setIssueDate, setCurrency } = useSalePosStore()

  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-4 px-4 sm:px-6">
        {/* Móvil: 2 columnas (comprobante + N°, fecha + moneda). Desde md: todo en una fila. */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label>Comprobante</Label>
            <div className="flex gap-2">
              <Select
                value={documentTypeId ? String(documentTypeId) : ''}
                disabled={status !== 'ready'}
                onValueChange={(v) => onSelectDocumentType(Number(v))}
              >
                <SelectTrigger
                  className="w-full min-w-0 flex-1"
                  aria-label="Comprobante"
                  aria-invalid={
                    status === 'error' || Boolean(errorFor('sale_document_type_id')) || undefined
                  }
                >
                  {status === 'loading' && <LoadingText />}
                  {status === 'error' && (
                    <span className="text-destructive truncate text-xs">No se pudo cargar</span>
                  )}
                  {status === 'ready' && <SelectValue placeholder="Elegir..." />}
                </SelectTrigger>
                <SelectContent>
                  {documentTypes.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {status === 'error' && (
                <IconButton
                  label={`Reintentar. ${statusMessage ?? ''}`.trim()}
                  icon={<RotateCw />}
                  className="border-destructive text-destructive hover:text-destructive shrink-0"
                  onClick={onRetry}
                />
              )}
            </div>
            <FieldError message={errorFor('sale_document_type_id')} />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label>Serie - N°</Label>
            <div className="bg-muted/50 flex h-9 items-center rounded-md border px-3 text-sm">
              {/* Al editar, el número ya viene con la venta: no hay que esperar. */}
              {status === 'loading' && !documentNumber.series ? (
                <LoadingText />
              ) : (
                <DocumentNumber {...documentNumber} />
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="pos-date">Fecha</Label>
            <Input
              id="pos-date"
              type="date"
              value={issueDate}
              aria-invalid={Boolean(errorFor('issue_date')) || undefined}
              onChange={(e) => setIssueDate(e.target.value)}
            />
            <FieldError message={errorFor('issue_date')} />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label>Moneda</Label>
            <Select value={currency} disabled={status !== 'ready'} onValueChange={setCurrency}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errorFor('currency')} />
          </div>
        </div>

        {clientSlot}
        {proformaSlot}
      </CardContent>
    </Card>
  )
}
