import type { ReportKey } from '../model/report.dto'
import {
  CONTACT_STATUS_OPTIONS,
  PROFORMA_STATUS_OPTIONS,
  SALE_STATUS_OPTIONS,
  type ReportOption,
} from './report-options'

// Configuración de cada reporte del backend (contrato Reportes V3 §3 y §5).
// La pantalla se arma leyendo esto: qué filtros muestra, qué parámetros envía y cómo rotula las fechas.

/**
 * Filtros específicos que un reporte ADMITE. Solo estos se muestran, se leen de la URL y se envían:
 * el backend ignora los demás y el spec prohíbe simular que se aplican.
 */
export type ReportFilterKey =
  | 'client'
  | 'seller'
  | 'branches'
  | 'status'
  | 'product'
  | 'category'
  | 'payment_method'
  | 'project_type'
  /** V4: estado de pago ACTUAL (solo Ventas). */
  | 'payment_status'
  /** V4: etapa del embudo / oportunidad (solo Proformas). */
  | 'stage'

/**
 * Cómo se usan las fechas:
 * - range: rango desde/hasta (preset o personalizado).
 * - issued_up_to: Cuentas por cobrar. Es el saldo ACTUAL; solo existe "emitidas hasta" (no hay "desde").
 */
export type ReportDateMode = 'range' | 'issued_up_to'

export type ReportConfig = {
  description: string
  usesCurrency: boolean
  dateMode: ReportDateMode
  filters: ReportFilterKey[]
  /**
   * Permiso con el que el backend respeta `user_id` (sin él usa el usuario autenticado).
   * Solo en los reportes que tienen el filtro 'seller'.
   */
  sellerScopePermission?: 'sales.view_all' | 'proformas.view_all'
  /** Valores válidos de `status` para este reporte (otro valor → 422). */
  statusOptions?: ReportOption[]
  /** Texto para una celda null que NO significa "vacío" (ej. cantidad con unidades mixtas). */
  nullCellLabels?: Record<string, string>
}

export const REPORTS: Record<ReportKey, ReportConfig> = {
  'sales-register': {
    description: 'Ventas del periodo con su comprobante, base imponible, IGV, descuentos y total.',
    usesCurrency: true,
    dateMode: 'range',
    filters: ['client', 'seller', 'branches', 'status', 'payment_status'],
    sellerScopePermission: 'sales.view_all',
    statusOptions: SALE_STATUS_OPTIONS,
  },
  'sales-by-client': {
    description: 'Cuánto compró cada cliente en el periodo, cuánto pagó a hoy y su saldo actual.',
    usesCurrency: true,
    dateMode: 'range',
    filters: ['client', 'seller', 'branches'],
    sellerScopePermission: 'sales.view_all',
  },
  'sales-by-product': {
    description: 'Cantidades y montos de líneas vendidas por producto, servicio o ítem libre.',
    usesCurrency: true,
    dateMode: 'range',
    filters: ['client', 'product', 'category', 'seller', 'branches'],
    sellerScopePermission: 'sales.view_all',
    // quantity null = el producto se vendió en unidades distintas (no se suman m² con unidades).
    nullCellLabels: { quantity: 'Unidades mixtas' },
  },
  receivables: {
    description: 'Ventas con saldo pendiente HOY y los días desde su emisión.',
    usesCurrency: true,
    dateMode: 'issued_up_to',
    filters: ['client', 'seller', 'branches'],
    sellerScopePermission: 'sales.view_all',
  },
  payments: {
    description: 'Pagos registrados en el periodo (por fecha de pago), con su método y la venta asociada.',
    usesCurrency: true,
    dateMode: 'range',
    filters: ['client', 'payment_method', 'seller', 'branches'],
    sellerScopePermission: 'sales.view_all',
  },
  proformas: {
    description: 'Proformas emitidas en el periodo, su estado efectivo y la venta generada (si la hay).',
    usesCurrency: true,
    dateMode: 'range',
    filters: ['client', 'status', 'stage', 'seller', 'branches'],
    // El vendedor de proformas depende de proformas.view_all (independiente de ventas).
    sellerScopePermission: 'proformas.view_all',
    statusOptions: PROFORMA_STATUS_OPTIONS,
    nullCellLabels: { sale_total: 'Sin venta' },
  },
  'contact-messages': {
    description: 'Mensajes recibidos desde el formulario del sitio web.',
    // Los mensajes no tienen moneda, vendedor ni sucursal.
    usesCurrency: false,
    dateMode: 'range',
    filters: ['status', 'project_type'],
    statusOptions: CONTACT_STATUS_OPTIONS,
  },
  'sales-by-seller': {
    description: 'Cuánto vendió cada vendedor, su importe promedio por venta y el avance de su meta.',
    usesCurrency: true,
    dateMode: 'range',
    filters: ['client', 'seller', 'branches'],
    sellerScopePermission: 'sales.view_all',
    // La meta solo se compara con meses completos y sin filtro de sucursales (ver notes).
    nullCellLabels: { goal: 'No comparable', progress_pct: 'No comparable' },
  },
}

export function reportUsesFilter(report: ReportKey, filter: ReportFilterKey): boolean {
  return REPORTS[report].filters.includes(filter)
}
