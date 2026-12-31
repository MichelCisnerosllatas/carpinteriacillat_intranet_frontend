const BASE = '/v1/intranet/sales'

export const SALES_ENDPOINTS = {
  v1: {
    get: BASE,
    getJoin: `${BASE}-join`,
    post: BASE,
    put: (id: number) => `${BASE}/${id}`,
    patch: (id: number) => `${BASE}/${id}`,
    delete: (id: number) => `${BASE}/${id}`,
    // Pantalla "Realizar venta" (contrato §3 y §4).
    formData: `${BASE}/form-data`,
    postFull: `${BASE}/full`,
    putFull: (id: number) => `${BASE}/${id}/full`,
    // Facturación electrónica (SUNAT).
    billingSend: (id: number) => `${BASE}/${id}/billing/send`,
    billingCorrect: (id: number) => `${BASE}/${id}/billing/correct`,
    billingVoid: (id: number) => `${BASE}/${id}/billing/void`,
    billingVoidBatch: `${BASE}/billing/void-batch`,
    billingCheck: (id: number) => `${BASE}/${id}/billing/check`,
    billingRecoverFiles: (id: number) => `${BASE}/${id}/billing/recover-files`,
    billingVoidPdf: (id: number) => `${BASE}/${id}/billing/void-pdf`,
    billingFile: (id: number, type: string) => `${BASE}/${id}/billing/files/${type}`,
  },
}
