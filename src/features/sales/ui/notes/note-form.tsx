'use client'

import { Plus, Send } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { InfoTooltip } from '@/shared/ui/info-tooltip'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { AlertError } from '@/widgets/alerts_components'
import { CREDIT_NOTE, NOTE_KINDS, type NoteCode } from '../../data/note'
import { useNoteForm } from '../../hooks/useNoteForm'
import { formatMoney } from '../../lib/sale-pos'
import { NoteLinesTable } from './note-lines-table'
import { NoteTotals } from './note-totals'

interface NoteFormProps {
  code: NoteCode
  saleId: number | null
  noteId: number | null
}

/** Formulario de la nota: la venta, el motivo, las líneas que se ajustan y el total. */
export function NoteForm({ code, saleId, noteId }: NoteFormProps) {
  const form = useNoteForm({ code, saleId, noteId })
  const { data, reason, totals } = form

  if (form.loadError)
    return <AlertError title="No se pudo abrir la nota" message={form.loadError} />
  if (!data || !totals) return <Skeleton className="h-96 w-full max-w-5xl rounded-xl" />

  const { sale, note, creditAvailable } = data
  const isCredit = data.code === CREDIT_NOTE

  // Se puede llegar por la dirección: una venta sin aceptar o una nota que ya está en SUNAT.
  const blocked = note
    ? !note.billing.canCorrect && `${note.code} ya está en SUNAT: no se puede corregir.`
    : !sale.billing.canCreateNote && `${sale.code} no está aceptada por SUNAT: no admite notas.`
  if (blocked) return <AlertError title="No se puede continuar" message={blocked} />

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <Card className="gap-3 py-4">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="text-sm">
            {NOTE_KINDS[data.code].label}
            {note && ` ${note.code}`} de {sale.code}
          </CardTitle>
          <p className="text-muted-foreground text-sm">{NOTE_KINDS[data.code].description}</p>
        </CardHeader>
        <CardContent className="grid gap-3 px-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground text-xs">Cliente</p>
            <p className="font-medium">{sale.clientBusinessName ?? 'Cliente varios'}</p>
            <p className="text-muted-foreground text-xs">{sale.clientDocument}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Total de la venta</p>
            <p className="font-medium">{formatMoney(sale.total, sale.currency)}</p>
          </div>
          {isCredit && (
            <div>
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                Disponible para notas de crédito
                <InfoTooltip text="Total de la venta menos las notas de crédito que ya tiene." />
              </p>
              <p className="font-medium">{formatMoney(creditAvailable, sale.currency)}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="gap-3 py-4">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="text-sm">1. ¿Por qué se hace la nota?</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 px-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="note-reason">Motivo (lista de SUNAT)</Label>
            <Select value={reason?.code ?? ''} onValueChange={form.elegirMotivo}>
              <SelectTrigger id="note-reason" className="w-full">
                <SelectValue placeholder="Elige el motivo" />
              </SelectTrigger>
              <SelectContent>
                {data.reasons.map((r) => (
                  <SelectItem key={r.code} value={r.code}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {reason && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="note-description">
                Descripción
                <InfoTooltip text="Sale impresa en la nota. Puedes explicar mejor el motivo." />
              </Label>
              <Input
                id="note-description"
                maxLength={250}
                placeholder={reason.label}
                value={form.reasonDescription}
                onChange={(e) => form.setReasonDescription(e.target.value)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {reason && (
        <Card className="gap-3 py-4">
          <CardHeader className="px-4 pb-0">
            <CardTitle className="text-sm">
              {isCredit ? '2. ¿Qué se devuelve o descuenta?' : '2. ¿Qué se aumenta?'}
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              {reason.full
                ? 'Este motivo es por el total de la venta: los importes no se cambian.'
                : isCredit
                  ? 'Marca los productos y escribe solo lo que se devuelve o descuenta. También puedes agregar una línea.'
                  : 'Escribe solo el aumento, no el precio completo.'}
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-4">
            <NoteLinesTable
              lines={form.lines}
              sale={sale}
              code={data.code}
              locked={reason.full}
              onChange={form.cambiarLinea}
              onRemove={form.quitarLinea}
            />
            <div className="flex flex-wrap items-start justify-between gap-3">
              {!reason.full && (
                <Button type="button" size="sm" variant="outline" onClick={form.agregarLinea}>
                  <Plus className="size-4" />
                  Agregar línea
                </Button>
              )}
              <NoteTotals {...totals} currency={sale.currency} />
            </div>
          </CardContent>
        </Card>
      )}

      <Button
        type="button"
        className="self-end"
        disabled={!reason}
        onClick={() => void form.enviarNota()}
      >
        <Send className="size-4" />
        Guardar y enviar a SUNAT
      </Button>
    </div>
  )
}
