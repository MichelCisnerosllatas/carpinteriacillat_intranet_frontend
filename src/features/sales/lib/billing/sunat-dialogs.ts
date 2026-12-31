import { getApiErrorMessage } from '@/shared/lib/api-errors'
import {
  swalConfirmAction,
  swalError,
  swalInfo,
  swalSuccess,
  swalWarning,
  type ActionHelpers,
} from '@/shared/lib/swal'
import type { BillingDocument } from '../../data/billing'

/**
 * Pregunta, muestra "cargando" y ejecuta una petición. Devuelve su respuesta (casi siempre la venta o
 * nota actualizada), o null si no se hizo.
 */
export async function ejecutarEnSunat<T>(options: {
  title: string
  text: string
  confirmText: string
  loadingTitle: string
  danger?: boolean
  /** `update` cambia el texto de "cargando" si la petición tiene varios pasos. */
  request: (update: ActionHelpers['update']) => Promise<T>
  /** Se llama al terminar, bien o mal. */
  onDone?: () => void
}): Promise<T | null> {
  let updated: T | null = null

  await swalConfirmAction({
    title: options.title,
    text: options.text,
    confirmText: options.confirmText,
    cancelText: 'Cancelar',
    danger: options.danger,
    loading: {
      title: options.loadingTitle,
      text: 'Puede tardar hasta un minuto. No cierres la página.',
    },
    action: async ({ close, showError, update }) => {
      try {
        updated = await options.request(update)
        close()
      } catch (error: any) {
        showError(
          getApiErrorMessage(
            error,
            'No hubo respuesta. Antes de repetir, revisa en el listado cómo quedó.'
          )
        )
      }
      options.onDone?.()
    },
  })

  return updated
}

/** Muestra cómo quedó una anulación. */
export async function mostrarAnulacion(doc: BillingDocument): Promise<void> {
  const { status, message, autoCheck } = doc.billing

  if (status === 'anulado') {
    await swalSuccess(`${doc.code}: Anulado`, message ?? undefined)
  } else if (status === 'anulacion_en_proceso') {
    await swalInfo(
      `${doc.code}: Anulación en proceso`,
      autoCheck
        ? 'SUNAT recibió el pedido y todavía no responde. El sistema seguirá preguntando solo: puedes cerrar esta página.'
        : 'SUNAT recibió el pedido y todavía no responde. En unos minutos, usa "Consultar" para ver el resultado.'
    )
  } else {
    // SUNAT no aceptó la anulación: el comprobante volvió a "Aceptado".
    await swalError(`${doc.code}: No se anuló`, message ?? undefined)
  }
}

/** Muestra lo que respondió SUNAT: verde aceptado, rojo rechazado, ámbar por revisar. */
export async function mostrarResultado(doc: BillingDocument): Promise<void> {
  const { tone, label, message } = doc.billing
  const title = `${doc.code}: ${label}`

  if (tone === 'success') await swalSuccess(title, message ?? undefined)
  else if (tone === 'danger') await swalError(title, message ?? undefined)
  else await swalWarning(title, message ?? undefined)
}
