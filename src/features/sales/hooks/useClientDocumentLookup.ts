// src/features/sales/hooks/useClientDocumentLookup.ts
'use client'

import { useEffect, useRef, useState } from 'react'
import { clientsService } from '@/features/clients/services/clients.service'
import type { ClientJoinApiItem } from '@/features/clients/model/client-api-item.dto'
import {
  DNI_LENGTH,
  cleanDocumentInput,
  validateClientDocument,
  type PosClient,
} from '../lib/sale-pos'

/**
 * Estado del campo:
 *  - idle:      escribiendo (o vacío)
 *  - searching: buscando en la base de datos
 *  - found:     SÍ existe (ya quedó elegido en la venta)
 *  - notFound:  NO existe (la pantalla ofrece registrarlo)
 *  - error:     número inválido, cliente inactivo o falló la conexión (ver `error`)
 */
export type DocumentLookupStatus = 'idle' | 'searching' | 'found' | 'notFound' | 'error'

type Options = {
  /** Cliente elegido ahora, o null. */
  client: PosClient | null
  /** Se llama al encontrar el cliente, o con null al cambiar el número. */
  onClientChange: (client: PosClient | null) => void
  /** Cuando cambia, el campo se vuelve a llenar con el documento del cliente (ej. otra pestaña). */
  resetKey?: string
  /** true = también sirve un cliente inactivo (notas: su venta ya existe). */
  allowInactive?: boolean
  /** Factura exige RUC (11); Boleta acepta DNI (8) o RUC (11). */
  isInvoice: boolean
  /** Se llama cuando se encontró el cliente (la pantalla pasa el cursor a productos). */
  onFound: () => void
  /** Antes de elegirlo: ¿ya está en otra pestaña? false = no elegirlo (ver useConfirmClientInTabs). */
  confirmClient?: (client: { id: number; name: string }) => Promise<boolean>
}

// Cuánto se espera antes de buscar solo. Con 8 dígitos se espera más: puede ser un DNI completo
// o un RUC (11) que todavía se está escribiendo.
const WAIT_DNI_MS = 800
const WAIT_RUC_MS = 200

/** Busca en la tabla de clientes el que tiene EXACTAMENTE ese documento. null = no existe. */
async function buscarClienteRegistrado(documento: string): Promise<ClientJoinApiItem | null> {
  // `search` del backend busca "parecidos" (LIKE): aquí se queda solo con el exacto.
  const res = await clientsService.getList({ search: documento, per_page: 100 })
  const iguales = res.data.filter((c) => c.document_number?.trim() === documento)
  // Si está repetido, se prefiere el activo.
  return iguales.find((c) => c.status === 1) ?? iguales[0] ?? null
}

/**
 * Campo "DNI / RUC" de "Realizar venta" y de las notas: se escribe el número y se busca
 * solo (o con Enter).
 *
 * EMPIEZA A LEER POR `buscar`: ahí está la condición "si existe / si no existe".
 */
export function useClientDocumentLookup({
  client,
  onClientChange,
  resetKey,
  allowInactive = false,
  isInvoice,
  onFound,
  confirmClient,
}: Options) {
  // El número que se está escribiendo vive aquí: todavía no es dato de la venta.
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<DocumentLookupStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  // true cuando el cliente se soltó porque el usuario está escribiendo aquí: en ese caso el
  // efecto de abajo NO debe borrar lo que escribió.
  const typingRef = useRef(false)
  // Espera antes de buscar solo.
  const timerRef = useRef<number | undefined>(undefined)
  // Número de la última búsqueda: si llega la respuesta de una anterior, se ignora.
  const searchIdRef = useRef(0)

  /** Olvida la búsqueda pendiente o en curso (cambió el número, el cliente o la pestaña). */
  const cancelarBusqueda = () => {
    window.clearTimeout(timerRef.current)
    searchIdRef.current += 1
  }

  // ═════════════════════════════════════════════════════════════════════
  // BUSCAR CLIENTE POR DNI / RUC
  // ═════════════════════════════════════════════════════════════════════

  const buscar = async (documento: string) => {
    cancelarBusqueda()
    const miBusqueda = searchIdRef.current

    // PASO 1: revisar que el número esté completo
    const numeroInvalido = validateClientDocument(documento, isInvoice)
    if (numeroInvalido) return mostrarError(numeroInvalido)

    setStatus('searching')
    setError(null)
    try {
      // PASO 2: buscarlo en la tabla de clientes
      const cliente = await buscarClienteRegistrado(documento)
      if (miBusqueda !== searchIdRef.current) return // el número ya cambió

      // PASO 3: ¿existe?
      if (cliente) await siExiste(cliente)
      else siNoExiste()
    } catch (err: any) {
      if (miBusqueda !== searchIdRef.current) return
      mostrarError(
        err?.response?.data?.message ?? 'No se pudo buscar el cliente. Revisa tu conexión.'
      )
    }
  }

  /** SÍ EXISTE: se elige en la venta y el cursor pasa a productos. */
  const siExiste = async (cliente: ClientJoinApiItem) => {
    if (cliente.status !== 1 && !allowInactive) {
      return mostrarError(
        `"${cliente.business_name}" está registrado pero inactivo. Actívalo en Clientes.`
      )
    }

    // ¿Ya tiene una venta en otra pestaña? Si el usuario prefiere ir a esa, aquí no se elige.
    if (confirmClient && !(await confirmClient({ id: cliente.id, name: cliente.business_name }))) {
      setStatus((actual) => (actual === 'searching' ? 'idle' : actual))
      return
    }

    onClientChange({
      id: cliente.id,
      name: cliente.business_name,
      document: cliente.document_number,
    })
    setStatus('found')
    onFound()
  }

  /**
   * NO EXISTE: ClientField muestra el aviso con el botón "Registrar cliente".
   *
   * TODO(API RUC/DNI): conectar aquí la consulta externa. Con el número (`documento`) se piden
   * el nombre o razón social y se pasan al formulario de registro. Llamarla a través del backend,
   * para que la clave de la API no quede visible en el navegador.
   */
  const siNoExiste = () => setStatus('notFound')

  const mostrarError = (mensaje: string) => {
    setStatus('error')
    setError(mensaje)
  }

  // ═════════════════════════════════════════════════════════════════════

  /** Cada vez que se escribe: guarda el número y, si ya está completo, busca solo. */
  const onChange = (raw: string) => {
    const documento = cleanDocumentInput(raw)
    cancelarBusqueda()
    setValue(documento)
    setStatus('idle')
    setError(null)

    // Cambiar el número = otro cliente: se suelta el que estaba elegido.
    if (client && documento !== client.document) {
      typingRef.current = true
      onClientChange(null)
    }

    const estaCompleto = validateClientDocument(documento, isInvoice) === null
    if (estaCompleto) {
      const espera = documento.length === DNI_LENGTH ? WAIT_DNI_MS : WAIT_RUC_MS
      timerRef.current = window.setTimeout(() => void buscar(documento), espera)
    }
  }

  // Si el cliente cambia por otro lado (por nombre, la lupa, una proforma, otra pestaña), el
  // número se llena solo con su documento.
  useEffect(() => {
    if (typingRef.current) {
      typingRef.current = false
      return
    }
    cancelarBusqueda()
    setValue(client?.document ?? '')
    setStatus(client?.document ? 'found' : 'idle')
    setError(null)
  }, [client?.id, resetKey])

  // Al salir de la pantalla no debe quedar una búsqueda pendiente.
  useEffect(() => () => cancelarBusqueda(), [])

  return { value, status, error, onChange, search: () => buscar(value) }
}
