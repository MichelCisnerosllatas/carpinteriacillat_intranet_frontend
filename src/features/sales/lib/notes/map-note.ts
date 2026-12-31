import type { SaleNote } from '../../data/note'
import { installmentsFromDto } from '../installments'
import type { SaleNoteApiItem } from '../../model/salenote.dto'
import { mapBillingFromApi } from '../../stores/useSaleListStore'

export const mapNoteFromApi = (item: SaleNoteApiItem): SaleNote => ({
  isNote: true,
  id: item.id,
  documentCode: item.document_code,
  code: item.code,
  issueDate: item.issue_date,
  reasonCode: item.reason_code,
  reasonDescription: item.reason_description,
  reasonKind: item.reason_kind,
  withIgv: item.with_igv,
  subtotal: Number(item.subtotal),
  tax: Number(item.tax),
  total: Number(item.total),
  userName: item.user_name,
  billing: mapBillingFromApi(item.billing),
  sale: {
    id: item.sale.id,
    code: item.sale.code,
    currency: item.sale.currency,
    clientName: item.sale.client_name,
    clientDocument: item.sale.client_document,
    branchName: item.sale.branch_name,
  },
  details: item.details.map((d) => ({
    id: d.id,
    saleDetailId: d.sale_detail_id,
    description: d.description,
    originalDescription: d.original_description,
    originalQuantity: Number(d.original_quantity ?? 0),
    originalUnitPrice: Number(d.original_unit_price ?? 0),
    originalTotal: Number(d.original_total ?? 0),
    quantity: Number(d.quantity),
    unitPrice: Number(d.unit_price),
    subtotal: Number(d.subtotal),
    tax: Number(d.tax),
    total: Number(d.total),
  })),
  installments: installmentsFromDto(item.installments),
})
