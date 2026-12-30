import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { swalConfirmAction, swalError, swalSuccess, swalWarning } from '@/shared/lib/swal'
import type { BillingDocument } from '../../data/billing'

/**
 * Pregunta, muestra "cargando" y ejecuta una petición que habla con SUNAT. Devuelve la venta o nota
 * actualizada, o null si no se hizo.
 */
export async function ejecutarEnSunat<T extends BillingDocument>(options: {
  title: string
  text: string
  confirmText: string
  loadingTitle: string
  danger?: boolean
  request: () => Promise<T>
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
    action: async ({ close, showError }) => {
      try {
        updated = await options.request()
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

/** Muestra lo que respondió SUNAT: verde aceptado, rojo rechazado, ámbar por revisar. */
export async function mostrarResultado(doc: BillingDocument): Promise<void> {
  const { tone, label, message } = doc.billing
  const title = `${doc.code}: ${label}`

  if (tone === 'success') await swalSuccess(title, message ?? undefined)
  else if (tone === 'danger') await swalError(title, message ?? undefined)
  else await swalWarning(title, message ?? undefined)
}
