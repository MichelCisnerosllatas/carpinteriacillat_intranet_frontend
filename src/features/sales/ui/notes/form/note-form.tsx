'use client'

import { useRef, useState } from 'react'
import { Card, CardContent } from '@/shared/ui/card'
import { AlertError } from '@/widgets/alerts_components'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import type { NoteCode } from '../../../data/note'
import { useNoteForm } from '../../../hooks/useNoteForm'
import { useSalePosShortcuts } from '../../../hooks/useSalePosShortcuts'
import { Key } from '../../pos/key'
import { NoteClientField } from './note-client-field'
import { NoteDescriptionField } from './note-description-field'
import { NoteMobileBar } from './note-mobile-bar'
import { NoteReasonContent } from './note-reason-content'
import { NoteReasonFields } from './note-reason-fields'
import { NoteSaleCard } from './note-sale-card'
import { NoteSaleField } from './note-sale-field'
import { NoteSummary } from './note-summary'

interface NoteFormProps {
  code: NoteCode
  saleId: number | null
  noteId: number | null
}

/**
 * Formulario de la nota:
 *   arriba     → tipo, motivo y factura o boleta; debajo, cliente y descripción
 *   abajo      → datos y productos de la venta elegida
 *   a la derecha → resumen con el botón de enviar (en pantallas chicas, en una barra abajo)
 */
export function NoteForm({ code: initialCode, saleId, noteId }: NoteFormProps) {
  const form = useNoteForm({ initialCode, saleId, noteId })
  const { code, sale, note, reason } = form

  const clientInputRef = useRef<HTMLInputElement | null>(null)
  const saleInputRef = useRef<HTMLInputElement | null>(null)
  const [clientModalOpen, setClientModalOpen] = useState(false)

  const isCorrecting = noteId !== null
  const send = () => void form.enviarNota()

  // Mismas teclas que "Realizar venta": aquí F2 va a la factura o boleta en vez de al producto.
  useSalePosShortcuts({
    enabled: form.isReady && !clientModalOpen && !form.isSending,
    onProduct: () => saleInputRef.current?.focus(),
    onClient: () => clientInputRef.current?.focus(),
    onSubmit: send,
  })

  if (form.loadError)
    return <AlertError title="No se pudo abrir la nota" message={form.loadError} />
  if (!form.isReady) return <CircleProgressIndicatorPage />
  // Se puede llegar por la dirección a una nota que ya está en SUNAT.
  if (note && !note.billing.canCorrect) {
    return (
      <AlertError
        title="No se puede continuar"
        message={`${note.code} ya está en SUNAT: no se puede corregir.`}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 pb-24 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:pb-0">
      <div className="flex min-w-0 flex-col gap-4">
        <Card className="py-4">
          <CardContent className="flex flex-col gap-4 px-4">
            <NoteReasonFields
              code={code}
              reasons={form.reasons}
              reason={reason}
              error={form.errors.reason}
              // Al corregir, el tipo y la venta no cambian.
              typeLocked={isCorrecting}
              disabled={form.isLoadingSale}
              onTypeChange={form.cambiarTipo}
              onReasonChange={form.elegirMotivo}
              saleField={
                <NoteSaleField
                  inputRef={saleInputRef}
                  client={form.client}
                  sale={sale}
                  disabled={isCorrecting}
                  error={form.errors.sale}
                  onPick={(id) => void form.elegirVenta(id)}
                  onClear={form.quitarVenta}
                />
              }
            />
            <NoteClientField
              inputRef={clientInputRef}
              client={form.client}
              disabled={isCorrecting}
              modalOpen={clientModalOpen}
              onModalOpenChange={setClientModalOpen}
              onChange={form.elegirCliente}
              onPicked={() => saleInputRef.current?.focus()}
            />
            <NoteDescriptionField
              reason={reason}
              value={form.reasonDescription}
              onChange={form.setReasonDescription}
            />
          </CardContent>
        </Card>

        <NoteSaleCard
          sale={sale}
          isLoading={form.isLoadingSale}
          reason={reason}
          error={form.errors.lines}
        >
          {sale && reason && (
            <NoteReasonContent
              // Al cambiar de motivo, sus campos empiezan de cero.
              key={`${code}-${reason.code}-${sale.id}`}
              sale={sale}
              code={code}
              reason={reason}
              form={form}
            />
          )}
        </NoteSaleCard>

        <p className="text-muted-foreground hidden flex-wrap gap-x-3 text-xs lg:flex">
          <span>
            <Key>F3</Key> cliente
          </span>
          <span>
            <Key>F2</Key> factura o boleta
          </span>
          <span>
            <Key>Ctrl</Key>+<Key>Enter</Key> enviar
          </span>
        </p>
      </div>

      <NoteSummary
        code={code}
        sale={sale}
        reason={reason}
        noteNumber={form.noteNumber}
        totals={form.totals}
        creditAvailable={form.creditAvailable}
        disabled={form.isSending || form.isLoadingSale}
        onSend={send}
      />
      <NoteMobileBar
        total={form.totals.total}
        currency={sale?.currency ?? 'PEN'}
        disabled={form.isSending || form.isLoadingSale}
        onSend={send}
      />
    </div>
  )
}
