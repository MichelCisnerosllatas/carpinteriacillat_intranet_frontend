import type { SaleNote } from '../../data/note'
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
    quantity: Number(d.quantity),
    unitPrice: Number(d.unit_price),
    subtotal: Number(d.subtotal),
    tax: Number(d.tax),
    total: Number(d.total),
  })),
})
