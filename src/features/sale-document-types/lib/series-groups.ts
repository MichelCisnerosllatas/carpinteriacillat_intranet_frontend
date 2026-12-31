import type { SaleDocumentSeriesDto } from '../model/saledocumentseries.dto'

export type SeriesBranch = { id: number; name: string }

/** Una fila de la tabla: un comprobante y la serie que usa. */
export type SeriesRow = {
  item: SaleDocumentSeriesDto
  /** Serie general de ese mismo comprobante. */
  general: SaleDocumentSeriesDto
}

/** Series generales de los comprobantes activos. */
export function getGeneralRows(items: SaleDocumentSeriesDto[]): SeriesRow[] {
  return items
    .filter((item) => item.is_general && item.sale_document_type_status === 1)
    .map((item) => ({ item, general: item }))
}

/**
 * Filas de una sucursal: por cada comprobante, la serie que usa hoy (la propia o la general) y,
 * debajo, las propias que se desactivaron.
 */
export function getBranchRows(items: SaleDocumentSeriesDto[], branchId: number): SeriesRow[] {
  return getGeneralRows(items).flatMap(({ general }) => {
    const own = items.filter(
      (item) =>
        item.company_branch_id === branchId &&
        item.sale_document_type_id === general.sale_document_type_id,
    )
    const active = own.find((item) => item.status === 1)
    const inactive = own.filter((item) => item.status !== 1)

    return [active ?? general, ...inactive].map((item) => ({ item, general }))
  })
}

/** Número completo del próximo comprobante. Ej: "F002-351". */
export function getNextCode(item: SaleDocumentSeriesDto): string {
  return `${item.series}-${item.next_correlative}`
}

/** Letra con la que SUNAT exige que empiece la serie, o null si no hay una regla. */
export function getSeriesLetter(general: SaleDocumentSeriesDto): string | null {
  if (general.document_code === '01') return 'F'
  if (general.document_code === '03') return 'B'
  // Las notas usan la letra del comprobante que corrigen: FC01 para facturas, BC01 para boletas.
  if (general.document_code === '07' || general.document_code === '08') {
    return /^[FB]/.test(general.series) ? general.series[0] : null
  }
  return null
}
