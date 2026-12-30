// src/features/sales/hooks/useBillingActions.ts
'use client'

import { useCan } from '@/features/auth/hooks/usePermission'
import { swalInput } from '@/shared/lib/swal'
import { isTooOldForSunat, OLD_DATE_NOTICE, type BillingDocument } from '../data/billing'
import { ejecutarEnSunat, mostrarResultado } from '../lib/billing'

type Options<T extends BillingDocument> = {
  doc: T
  issueDate: string
  clientName: string | null
  /** Peticiones al backend: cada una devuelve la venta o nota ya actualizada. */
  requests: {
    send: () => Promise<T>
    void: (reason: string) => Promise<T>
    check: () => Promise<T>
  }
  /** Se llama al terminar (bien o mal) para volver a cargar los datos de esa pantalla. */
  onDone: () => void
}

/**
 * Lo que comparten las ventas (useSaleBillingActions) y las notas (useNoteActions): enviar a SUNAT,
 * anular y consultar.
 */
export function useBillingActions<T extends BillingDocument>({
  doc,
  issueDate,
  clientName,
  requests,
  onDone,
}: Options<T>) {
  const { billing } = doc

  // Cada botón necesita DOS cosas: que el estado lo permita y que el usuario tenga el permiso.
  const hasSendPermission = useCan('billing.send')
  const hasVoidPermission = useCan('billing.void')
  const canSend = billing.canSend && hasSendPermission
  const canCorrect = billing.canCorrect && hasSendPermission
  const canVoid = billing.canVoid && hasVoidPermission
  const canCheck = billing.canCheck && (hasSendPermission || hasVoidPermission)
  const canCreateNote = billing.canCreateNote && hasSendPermission

  const enviar = async () => {
    const isFirstTime = billing.status === 'no_enviado'
    const notice = isFirstTime && isTooOldForSunat(issueDate) ? ` ${OLD_DATE_NOTICE}` : ''

    const updated = await ejecutarEnSunat({
      title: isFirstTime ? '¿Enviar a SUNAT?' : '¿Volver a enviar a SUNAT?',
      text: `${doc.code} · ${clientName ?? 'Cliente varios'}.${notice}`,
      confirmText: 'Sí, enviar',
      loadingTitle: 'Enviando a SUNAT...',
      request: requests.send,
      onDone,
    })
    if (updated) void mostrarResultado(updated)
  }

  const anular = async () => {
    const { value: reason } = await swalInput({
      title: `Anular ${doc.code} en SUNAT`,
      inputLabel: 'Motivo de la anulación',
      inputPlaceholder: 'Ej.: error en el monto',
      confirmText: 'Continuar',
      minLength: 3,
      maxLength: 100,
    })
    if (!reason) return

    const updated = await ejecutarEnSunat({
      title: '¿Pedir la anulación a SUNAT?',
      text: `${doc.code} · Motivo: ${reason.trim()}. No se puede deshacer.`,
      confirmText: 'Sí, anular',
      loadingTitle: 'Enviando la anulación...',
      danger: true,
      request: () => requests.void(reason.trim()),
      onDone,
    })
    if (updated) void mostrarResultado(updated)
  }

  const consultar = async () => {
    const updated = await ejecutarEnSunat({
      title: '¿Consultar en SUNAT?',
      text: `Se preguntará el resultado de ${doc.code}.`,
      confirmText: 'Sí, consultar',
      loadingTitle: 'Consultando a SUNAT...',
      request: requests.check,
      onDone,
    })
    if (updated) void mostrarResultado(updated)
  }

  return {
    canSend,
    canCorrect,
    canVoid,
    canCheck,
    canCreateNote,
    /** ¿Hay al menos una acción para mostrar? */
    hasActions: canSend || canCorrect || canVoid || canCheck || canCreateNote,
    enviar,
    anular,
    consultar,
  }
}
