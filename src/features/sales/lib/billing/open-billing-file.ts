import { toastError } from '@/shared/lib/toast'
import { salesService } from '../../services/sales.service'
import type { BillingDocument } from '../../data/billing'
import { saleNotesService } from '../../services/sale-notes.service'

export type BillingFileKey = 'pdfA4' | 'pdfTicket' | 'xml' | 'cdr'

/** Documentos que se muestran. `apiType` = nombre del archivo en el backend. */
export const BILLING_FILES: {
  key: BillingFileKey
  apiType: string
  label: string
  description: string
}[] = [
  { key: 'pdfA4', apiType: 'pdf_a4', label: 'PDF', description: 'Ver PDF (hoja A4)' },
  { key: 'pdfTicket', apiType: 'pdf_ticket_80', label: 'Ticket', description: 'Ver PDF (ticket)' },
  { key: 'xml', apiType: 'xml', label: 'XML', description: 'Ver XML enviado a SUNAT' },
  { key: 'cdr', apiType: 'cdr_xml', label: 'CDR', description: 'Ver CDR (respuesta de SUNAT)' },
]

/** Abre un documento de SUNAT en otra pestaña (no lo descarga). */
export async function openBillingFile(doc: BillingDocument, key: BillingFileKey): Promise<void> {
  const url = doc.billing.files?.[key]
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
    return
  }

  // Todavía no tiene enlace: se pide el contenido al backend. La pestaña se abre ANTES de pedirlo,
  // si no el navegador la bloquea por no venir de un clic.
  const tab = window.open('', '_blank')
  const file = BILLING_FILES.find((f) => f.key === key)!
  const service = doc.isNote ? saleNotesService : salesService
  try {
    const blob = await service.getBillingFile(doc.id, file.apiType)
    const blobUrl = URL.createObjectURL(blob)
    if (tab) tab.location.href = blobUrl
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000)
  } catch {
    tab?.close()
    toastError('Documento no disponible', `No se pudo abrir el ${file.label} de ${doc.code}.`)
  }
}
