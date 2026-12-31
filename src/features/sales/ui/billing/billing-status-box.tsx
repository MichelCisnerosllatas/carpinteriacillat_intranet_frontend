'use client'

import type { ReactNode } from 'react'
import {
  Ban,
  CheckCircle2,
  CircleAlert,
  FolderSync,
  PencilLine,
  SearchCheck,
  Send,
  XCircle,
} from 'lucide-react'
import { formatDateTime } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  BILLING_BOX,
  getVoidDeadlineText,
  isTooOldForSunat,
  OLD_DATE_NOTICE,
  type BillingDocument,
} from '../../data/billing'
import type { SaleBilling } from '../../data/schema'
import type { useBillingActions } from '../../hooks/useBillingActions'
import { BillingFileLinks } from './billing-file-links'
import { BillingVoidCard } from './billing-void-card'
import { CancelledByNote } from './cancelled-by-note'

const TONE_ICON: Record<SaleBilling['tone'], { Icon: typeof CheckCircle2; color: string }> = {
  success: { Icon: CheckCircle2, color: 'text-green-600' },
  danger: { Icon: XCircle, color: 'text-red-600' },
  warning: { Icon: CircleAlert, color: 'text-amber-600' },
  neutral: { Icon: Send, color: 'text-muted-foreground' },
}

interface BillingStatusBoxProps {
  doc: BillingDocument
  issueDate: string
  actions: ReturnType<typeof useBillingActions> & { corregir: () => void }
  /** Botones propios de quien lo usa (ej. crear una nota). */
  children?: ReactNode
}

/**
 * Recuadro SUNAT de una venta o una nota: verde = aceptado, rojo = rechazado, ámbar = por revisar,
 * gris = todavía no enviado. Si se anuló, debajo sale la tarjeta de la anulación.
 */
export function BillingStatusBox({ doc, issueDate, actions, children }: BillingStatusBoxProps) {
  const { billing } = doc
  const { Icon, color } = TONE_ICON[billing.tone]
  const willChangeDate =
    billing.canSend && billing.status === 'no_enviado' && isTooOldForSunat(issueDate)
  const voidDeadline = getVoidDeadlineText(doc)

  return (
    <>
      <section
        className={cn('flex flex-col gap-3 rounded-xl border p-4', BILLING_BOX[billing.tone])}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 gap-3">
            <Icon className={cn('mt-0.5 size-5 shrink-0', color)} />
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h4 className="text-sm font-semibold">SUNAT: {billing.label}</h4>
                <CancelledByNote billing={billing} />
              </div>
              {billing.message && <p className="text-sm break-words">{billing.message}</p>}
              {billing.observations.length > 0 && (
                <ul className="list-disc pl-4 text-sm">
                  {billing.observations.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              )}
              {willChangeDate && <p className="text-sm">{OLD_DATE_NOTICE}</p>}
              {voidDeadline && <p className="text-sm font-medium">{voidDeadline}</p>}
              {billing.sentAt && (
                <p className="text-muted-foreground text-xs">
                  Enviado el {formatDateTime(billing.sentAt)}
                  {billing.sunatCode && <> · Código SUNAT: {billing.sunatCode}</>}
                </p>
              )}
            </div>
          </div>

          {(actions.hasActions || actions.canRecover) && (
            <div className="flex flex-wrap gap-2">
              {actions.canSend && (
                <Button size="sm" onClick={() => void actions.enviar()}>
                  <Send className="size-4" />
                  {billing.status === 'no_enviado' ? 'Enviar a SUNAT' : 'Reenviar a SUNAT'}
                </Button>
              )}
              {actions.canCorrect && (
                <Button size="sm" variant="outline" onClick={() => actions.corregir()}>
                  <PencilLine className="size-4" />
                  Corregir
                </Button>
              )}
              {actions.canCheck && (
                <Button size="sm" variant="outline" onClick={() => void actions.consultar()}>
                  <SearchCheck className="size-4" />
                  Consultar
                </Button>
              )}
              {children}
              {actions.canRecover && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void actions.recuperarArchivos()}
                >
                  <FolderSync className="size-4" />
                  Recuperar archivos
                </Button>
              )}
              {actions.canVoid && (
                <Button size="sm" variant="outline" onClick={() => void actions.anular()}>
                  <Ban className="size-4" />
                  Anular en SUNAT
                </Button>
              )}
            </div>
          )}
        </div>

        {billing.files && <BillingFileLinks doc={doc} />}
      </section>

      <BillingVoidCard doc={doc} />
    </>
  )
}
