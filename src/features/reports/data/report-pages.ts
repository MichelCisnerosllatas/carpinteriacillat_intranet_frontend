import type { ReportKey } from '../model/report.dto'

// Páginas de Reportes: una por reporte, hijos del acordeón "Reportes" del sidebar (sin tabs).
// El orden es el del sidebar y el de la redirección de /reports (primer reporte permitido).
// Las URLs se repiten en shared/config/sidebar-data.ts (shared no puede importar features).

export type ReportSlug =
  | 'ventas'
  | 'clientes'
  | 'productos'
  | 'pagos'
  | 'cuentas-por-cobrar'
  | 'proformas'
  | 'mensajes'
  | 'vendedores'

export type ReportPageConfig = {
  slug: ReportSlug
  report: ReportKey
  /** Título de la página (mismo texto que el hijo del sidebar). */
  title: string
  /** Grupo intermedio del breadcrumb (Pagos y cobranzas agrupa dos reportes). */
  group?: string
}

export const REPORT_PAGES: ReportPageConfig[] = [
  { slug: 'ventas', report: 'sales-register', title: 'Ventas' },
  { slug: 'clientes', report: 'sales-by-client', title: 'Clientes' },
  { slug: 'productos', report: 'sales-by-product', title: 'Productos y servicios' },
  { slug: 'pagos', report: 'payments', title: 'Pagos recibidos', group: 'Pagos y cobranzas' },
  { slug: 'cuentas-por-cobrar', report: 'receivables', title: 'Cuentas por cobrar', group: 'Pagos y cobranzas' },
  { slug: 'proformas', report: 'proformas', title: 'Proformas' },
  { slug: 'mensajes', report: 'contact-messages', title: 'Mensajes' },
  { slug: 'vendedores', report: 'sales-by-seller', title: 'Vendedores' },
]

export function getReportPage(slug: string | null | undefined): ReportPageConfig | undefined {
  return REPORT_PAGES.find((page) => page.slug === slug)
}

/**
 * URL vieja → página nueva (se conservan las redirecciones legacy):
 *   /reports?tab=ventas            → /reports/ventas
 *   /reports?tab=pagos&vista=saldos → /reports/cuentas-por-cobrar
 *   /reports/pagos?vista=saldos     → /reports/cuentas-por-cobrar
 *   /reports/pagos?vista=recibidos  → /reports/pagos
 * Devuelve null si el par no corresponde a ninguna página.
 */
export function getLegacyReportSlug(tab: string | undefined, vista: string | undefined): ReportSlug | null {
  if (tab === 'pagos' && vista === 'saldos') return 'cuentas-por-cobrar'
  return getReportPage(tab)?.slug ?? null
}
