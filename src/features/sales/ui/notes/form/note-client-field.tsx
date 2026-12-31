'use client'

import { useEffect, useState, type RefObject } from 'react'
import { Search } from 'lucide-react'
import { ClientPickerModal, useClientSelectStore } from '@/features/clients'
import { IconButton } from '@/shared/ui/icon-button'
import { Label } from '@/shared/ui/label'
import { useClientDocumentLookup } from '../../../hooks/useClientDocumentLookup'
import type { PosClient } from '../../../lib/sale-pos'
import { AutocompleteInput } from '../../pos/autocomplete-input'
import { ClientDocumentField } from '../../pos/client-document-field'
import { FieldError } from '../../pos/field-error'

const MAX_RESULTS = 8

/** Lo que se usa de un cliente, venga de la lista o de la lupa. */
type ClientOption = { id: number; business_name: string; document_number: string | null }

interface NoteClientFieldProps {
  inputRef: RefObject<HTMLInputElement | null>
  client: PosClient | null
  disabled: boolean
  modalOpen: boolean
  onModalOpenChange: (open: boolean) => void
  onChange: (client: PosClient | null) => void
  /** Después de elegir un cliente: el cursor pasa a la factura o boleta. */
  onPicked: () => void
}

/**
 * Cliente de la venta: [DNI / RUC ⏎] [Nombre...] [🔍], igual que en "Realizar venta". Es opcional:
 * sirve para que en "Factura o boleta" salgan solo sus ventas.
 */
export function NoteClientField({
  inputRef,
  client,
  disabled,
  modalOpen,
  onModalOpenChange,
  onChange,
  onPicked,
}: NoteClientFieldProps) {
  const { options, load } = useClientSelectStore()
  // Lo que se está escribiendo. Con un cliente elegido se muestra su nombre.
  const [typed, setTyped] = useState('')

  const handleChange = (newClient: PosClient | null) => {
    setTyped('')
    onChange(newClient)
  }

  const documentLookup = useClientDocumentLookup({
    client,
    onClientChange: handleChange,
    onFound: onPicked,
    // Sirven DNI y RUC, y también un cliente inactivo: su venta ya existe.
    isInvoice: false,
    allowInactive: true,
  })

  useEffect(() => {
    void load()
  }, [load])

  const term = typed.trim().toLowerCase()
  const matches = options
    .filter(
      (c) =>
        client !== null ||
        c.business_name.toLowerCase().includes(term) ||
        (c.document_number ?? '').includes(term)
    )
    .slice(0, MAX_RESULTS)

  const pick = (option: ClientOption) => {
    handleChange({ id: option.id, name: option.business_name, document: option.document_number })
    onPicked()
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="note-client">
        Cliente <span className="text-muted-foreground text-xs font-normal">(F3, opcional)</span>
      </Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <ClientDocumentField
          value={documentLookup.value}
          status={documentLookup.status}
          isInvoice={false}
          disabled={disabled}
          onChange={documentLookup.onChange}
          onSearch={() => void documentLookup.search()}
        />
        <div className="flex min-w-0 flex-1 gap-2">
          <AutocompleteInput<ClientOption>
            id="note-client"
            inputRef={inputRef}
            query={client?.name ?? typed}
            onQueryChange={(value) => {
              // Volver a escribir suelta el cliente elegido.
              if (client) onChange(null)
              setTyped(value)
            }}
            items={matches}
            getKey={(option) => option.id}
            renderItem={(option) => (
              <span className="flex flex-col">
                <span className="font-medium">{option.business_name}</span>
                <span className="text-muted-foreground text-xs">
                  {option.document_number ?? 'Sin documento'}
                </span>
              </span>
            )}
            onPick={pick}
            placeholder="Nombre o RUC/DNI del cliente..."
            emptyText="No se encontró. Prueba con su DNI/RUC o con la lupa."
            openOnFocus
            disabled={disabled}
          />
          <IconButton
            label="Buscar cliente"
            className="shrink-0"
            disabled={disabled}
            onClick={() => onModalOpenChange(true)}
            icon={<Search />}
          />
        </div>
      </div>
      <FieldError
        message={
          documentLookup.status === 'notFound'
            ? `No hay un cliente registrado con el documento ${documentLookup.value}.`
            : (documentLookup.error ?? undefined)
        }
      />

      <ClientPickerModal
        open={modalOpen}
        onOpenChange={onModalOpenChange}
        initialSearch={typed}
        onSelect={pick}
      />
    </div>
  )
}
