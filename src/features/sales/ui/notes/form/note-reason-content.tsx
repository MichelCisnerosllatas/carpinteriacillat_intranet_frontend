import type { NoteCode, NoteReason } from '../../../data/note'
import type { Sale } from '../../../data/schema'
import type { useNoteForm } from '../../../hooks/useNoteForm'
import { NOT_CREDIT_SALE } from '../../../lib/notes'
import { InstallmentsEditor } from '../../installments/installments-editor'
import { NoteAmountFields } from './note-amount-fields'
import { NoteLinesTable } from './note-lines-table'
import { SaleProductsTable } from './sale-products-table'

interface NoteReasonContentProps {
  sale: Sale
  code: NoteCode
  reason: NoteReason
  form: ReturnType<typeof useNoteForm>
}

/** Los campos del motivo elegido. Qué pide cada uno está en ReasonKind (data/note.ts). */
export function NoteReasonContent({ sale, code, reason, form }: NoteReasonContentProps) {
  switch (reason.kind) {
    case 'unavailable':
      return null

    // Por el total de la venta: los productos solo se ven.
    case 'full':
      return <SaleProductsTable sale={sale} />

    case 'installments':
      return form.isCreditSale ? (
        <InstallmentsEditor
          installments={form.installments}
          total={form.creditAvailable}
          currency={sale.currency}
          issueDate={sale.issueDate.slice(0, 10)}
          onChange={form.setInstallments}
        />
      ) : (
        <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm">
          {NOT_CREDIT_SALE}
        </p>
      )

    case 'amount':
    case 'discount':
      return form.lines[0] ? (
        <NoteAmountFields
          sale={sale}
          line={form.lines[0]}
          isDiscount={reason.kind === 'discount'}
          canChooseIgv={form.canChooseIgv}
          withIgv={form.withIgv}
          onChange={(changes) => form.cambiarLinea(form.lines[0].key, changes)}
          onWithIgvChange={form.setChargesIgv}
        />
      ) : null

    default:
      return (
        <NoteLinesTable
          lines={form.lines}
          sale={sale}
          code={code}
          reason={reason}
          showErrors={form.showErrors}
          onChange={form.cambiarLinea}
        />
      )
  }
}
