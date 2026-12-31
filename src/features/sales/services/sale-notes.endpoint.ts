const BASE = '/v1/intranet/sale-notes'

export const SALE_NOTES_ENDPOINTS = {
  v1: {
    list: BASE,
    reasons: `${BASE}/reasons`,
    byId: (id: number) => `${BASE}/${id}`,
    formData: (saleId: number) => `/v1/intranet/sales/${saleId}/note-form`,
    billingSend: (id: number) => `${BASE}/${id}/billing/send`,
    billingVoid: (id: number) => `${BASE}/${id}/billing/void`,
    billingCheck: (id: number) => `${BASE}/${id}/billing/check`,
    billingRecoverFiles: (id: number) => `${BASE}/${id}/billing/recover-files`,
    billingVoidPdf: (id: number) => `${BASE}/${id}/billing/void-pdf`,
    billingFile: (id: number, type: string) => `${BASE}/${id}/billing/files/${type}`,
  },
}
