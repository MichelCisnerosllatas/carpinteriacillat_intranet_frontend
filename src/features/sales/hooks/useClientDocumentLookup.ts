// src/features/sales/hooks/useClientDocumentLookup.ts
'use client'

import { useEffect, useRef, useState } from 'react'
import { clientsService } from '@/features/clients/services/clients.service'
import { useSalePosStore } from '../stores/useSalePosStore'
import { cleanDocumentInput, validateClientDocument } from '../lib/sale-pos'

/**
 * Estado del campo:
 *  - idle:      escribiendo (o vacío)
 *  - searching: buscando en la base de datos
 *  - found:     el número es de un cliente existente (ya quedó elegido en la venta)
 *  - error:     número inválido o no existe (ver `error`)
 */
export type DocumentLookupStatus = 'idle' | 'searching' | 'found' | 'error'

type Options = {
  /** Factura exige RUC (11); Boleta acepta DNI (8) o RUC (11). */
  isInvoice: boolean
  /** Se llama cuando se encontró el cliente (la pantalla pasa el cursor a productos). */
  onFound: () => void
  /** Antes de elegirlo: ¿ya está en otra pestaña? false = no elegirlo (ver useConfirmClientInTabs). */
  confirmClient?: (client: { id: number; name: string }) => Promise<boolean>
}

/**
 * Campo "N° documento" de "Realizar venta": se escribe el DNI/RUC, Enter, y se busca SOLO entre
 * los clientes ya registrados. Si existe, se elige en la venta (`useSalePosStore.client`).
 *
 * El número que se está escribiendo vive aquí (useState): todavía no es dato de la venta.
 * Recién cuando se encuentra el cliente pasa al store.
 */
export function useClientDocumentLookup({ isInvoice, onFound, confirmClient }: Options) {
  const client = useSalePosStore((s) => s.client)
  const setClient = useSalePosStore((s) => s.setClient)

  const [value, setValue] = useState('')
  const [status, setStatus] = useState<DocumentLookupStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  // true cuando el cliente se soltó porque el usuario está escribiendo aquí: en ese caso el
  // efecto de abajo NO debe borrar lo que escribió.
  const typingRef = useRef(false)

  // Si el cliente se elige por otro lado (por nombre, la lupa, una proforma, otra pestaña),
  // el número se llena solo con su documento.
  useEffect(() => {
    if (typingRef.current) {
      typingRef.current = false
      return
    }
    setValue(client?.document ?? '')
    setStatus(client?.document ? 'found' : 'idle')
    setError(null)
  }, [client?.id])

  const onChange = (raw: string) => {
    const next = cleanDocumentInput(raw)
    setValue(next)
    setStatus('idle')
    setError(null)
    // Cambiar el número = otro cliente: se suelta el que estaba elegido.
    if (client && next !== client.document) {
      typingRef.current = true
      setClient(null)
    }
  }

  const fail = (message: string) => {
    setStatus('error')
    setError(message)
  }

  /** Enter: valida el número y lo busca en la base de datos. */
  const search = async () => {
    const invalid = validateClientDocument(value, isInvoice)
    if (invalid) return fail(invalid)

    setStatus('searching')
    setError(null)
    try {
      // `search` del backend busca "parecidos" (LIKE): se queda solo con el documento EXACTO.
      const res = await clientsService.getList({ search: value, status: 1, per_page: 10 })
      const match = res.data.find((c) => c.document_number === value)

      if (!match) return fail('No existe un cliente con ese documento.')

      // Ya tiene venta en otra pestaña y eligió "Ir a esa pestaña" (o cerró el aviso).
      if (confirmClient && !(await confirmClient({ id: match.id, name: match.business_name }))) {
        setStatus('idle')
        return
      }

      setClient({ id: match.id, name: match.business_name, document: match.document_number })
      setStatus('found')
      onFound()
    } catch (err: any) {
      fail(err?.response?.data?.message ?? 'No se pudo buscar el cliente. Revisa tu conexión.')
    }
  }

  return { value, status, error, onChange, search }
}
