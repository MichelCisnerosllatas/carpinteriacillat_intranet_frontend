import { getApiErrorMessage } from '@/shared/lib/api-errors'
import { toastError } from '@/shared/lib/toast'
import type { BillingDocument } from '../../data/billing'
import type { BillingVoid } from '../../data/schema'
import { saleNotesService } from '../../services/sale-notes.service'
import { salesService } from '../../services/sales.service'

type VoidFileKey = keyof BillingVoid['files']

/** Documentos de la anulación, en el orden en que se muestran. */
const VOID_FILES: { key: VoidFileKey; label: string; description: string }[] = [
  { key: 'pdfA4', label: 'PDF anulado', description: 'Ver PDF (hoja A4) con la marca ANULADO' },
  {
    key: 'pdfTicket',
    label: 'Ticket anulado',
    description: 'Ver PDF (ticket) con la marca ANULADO',
  },
  { key: 'xml', label: 'XML de la baja', description: 'Ver XML de la anulación enviado a SUNAT' },
  {
    key: 'cdr',
    label: 'CDR de la baja',
    description: 'Ver CDR de la anulación (respuesta de SUNAT)',
  },
]

/**
 * Los que se pueden abrir. Los PDF salen apenas SUNAT acepta la anulación (si no existen, se crean al
 * abrirlos); el XML y el CDR, solo si ya tienen enlace.
 */
export const getVoidFiles = ({ isAccepted, files }: BillingVoid) =>
  VOID_FILES.filter(({ key }) =>
    key === 'pdfA4' || key === 'pdfTicket' ? isAccepted : files[key] !== null
  )

/** Abre un documento de la anulación en otra pestaña. */
export async function openVoidFile(doc: BillingDocument, key: VoidFileKey): Promise<void> {
  const url = doc.billing.void?.files[key]
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
    return
  }

  // Todavía no existe: se crea ahora. La pestaña se abre ANTES de pedirlo, si no el navegador la
  // bloquea por no venir de un clic.
  const tab = window.open('', '_blank')
  try {
    const service = doc.isNote ? saleNotesService : salesService
    const links = await service.getVoidPdf(doc.id)
    const link = key === 'pdfTicket' ? links.pdf_ticket_80 : links.pdf_a4
    if (!link) throw new Error('Sin enlace')
    if (tab) tab.location.href = link
  } catch (error: any) {
    tab?.close()
    toastError(
      'Documento no disponible',
      getApiErrorMessage(error, `No se pudo crear el PDF anulado de ${doc.code}.`)
    )
  }
}
