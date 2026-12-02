'use client'

import { useCallback } from 'react'
import { useAuthStore } from '@/features/auth/stores/auth.store'
import { hasPermission } from '@/features/auth/hooks/usePermission'
import { useDashboardFiltersStore } from '../stores/useDashboardFiltersStore'
import { getCalendarRange, todayIso } from './calendar'

// Páginas de reportes: /reports/<slug> (deben coincidir con REPORT_PAGES de features/reports).
// Se repiten aquí como texto para no acoplar el dashboard a otra feature.
export type ReportSlug =
  | 'ventas'
  | 'clientes'
  | 'productos'
  | 'pagos'
  | 'cuentas-por-cobrar'
  | 'proformas'
  | 'mensajes'
  | 'vendedores'

// Permiso del reporte que abre cada página (ver ROLES_Y_PERMISOS.md).
const REPORT_VIEW_PERMISSIONS: Record<ReportSlug, string> = {
  ventas: 'report_sales_register.view',
  clientes: 'report_sales_by_client.view',
  productos: 'report_sales_by_product.view',
  pagos: 'report_payments.view',
  'cuentas-por-cobrar': 'report_receivables.view',
  proformas: 'report_proformas.view',
  mensajes: 'report_contact_messages.view',
  vendedores: 'report_sales_by_seller.view',
}

export type ReportUrlFilter =
  | 'client_id'
  | 'status'
  | 'product_service_id'
  | 'category_id'
  | 'payment_method'
  | 'project_type'
  | 'payment_status'
  | 'stage'

/**
 * Filtros específicos que cada página de reportes ADMITE y lee desde la URL (contrato Reportes V3 §3
 * + Dashboard V4 §9: `payment_status` en ventas y `stage` en proformas).
 * Regla del spec (V4 §5): no enviar un filtro que el reporte ignora ni simular que se aplica.
 */
const REPORT_URL_FILTERS: Record<ReportSlug, ReportUrlFilter[]> = {
  ventas: ['client_id', 'status', 'payment_status'],
  clientes: ['client_id'],
  productos: ['client_id', 'product_service_id', 'category_id'],
  pagos: ['client_id', 'payment_method'],
  'cuentas-por-cobrar': ['client_id'],
  proformas: ['client_id', 'status', 'stage'],
  mensajes: ['status', 'project_type'],
  vendedores: ['client_id'],
}

/** Etapas del embudo / oportunidades que acepta el reporte de proformas como `stage` (V4 §9). */
export type ProformaReportStage = 'accepted_or_converted' | 'converted_with_sale' | 'accepted_without_sale'

// Páginas sin moneda / vendedor / sucursal (los mensajes de contacto no los tienen).
const WITHOUT_COMMERCIAL_SCOPE: ReportSlug[] = ['mensajes']

export type ReportLinkOverrides = {
  /** Mes a abrir (del año del filtro). Si se envía, reemplaza al mes/día del filtro. */
  month?: number | null
  day?: number | null
  /** Fechas explícitas. Tienen prioridad sobre mes/día (ej. foto actual: primer registro → hoy). */
  range?: { dateFrom: string; dateTo: string }
  /** Vendedor de la fila (tabla de metas por vendedor). El reporte lo ignora sin view_all. */
  userId?: number | null
  clientId?: number | null
  /** Clave estable del producto: "ps:12" filtra por product_service_id=12; "free:..." (ítem libre) no filtra. */
  productKey?: string | null
  /** null = "Sin categoría": se abre sin filtro. */
  categoryId?: number | null
  status?: string | null
  paymentMethod?: string | null
  projectType?: string | null
  /** Estado de pago ACTUAL (PENDIENTE | PARCIAL | PAGADO) → reporte de ventas. */
  paymentStatus?: string | null
  /** Etapa del embudo u oportunidad → reporte de proformas. */
  stage?: ProformaReportStage | null
}

/** "ps:12" → 12. Las líneas libres ("free:{md5}") no tienen id de producto. */
export function getProductServiceId(productKey: string | null | undefined): number | null {
  if (!productKey?.startsWith('ps:')) return null
  const id = Number(productKey.slice(3))
  return Number.isInteger(id) && id > 0 ? id : null
}

/**
 * Devuelve una función que arma enlaces a un reporte con el MISMO periodo, moneda, vendedor y
 * sucursales del dashboard, más los overrides de la selección (mes, día, cliente, producto...).
 * Devuelve undefined si el usuario no tiene `reports.view` + el permiso del reporte: así no se
 * pinta ningún enlace (tener el widget NO da acceso al reporte).
 * Se usa como builder porque las tablas necesitan un enlace por fila (no se puede llamar un hook en un bucle).
 */
export function useReportLinkBuilder(slug: ReportSlug) {
  const session = useAuthStore((state) => state.session)
  const year = useDashboardFiltersStore((state) => state.year)
  const month = useDashboardFiltersStore((state) => state.month)
  const day = useDashboardFiltersStore((state) => state.day)
  const currency = useDashboardFiltersStore((state) => state.currency)
  const sellerId = useDashboardFiltersStore((state) => state.sellerId)
  const branchIds = useDashboardFiltersStore((state) => state.branchIds)

  const canOpen = hasPermission(session, 'reports.view') && hasPermission(session, REPORT_VIEW_PERMISSIONS[slug])

  return useCallback(
    (overrides: ReportLinkOverrides = {}): string | undefined => {
      if (!canOpen) return undefined

      const params = new URLSearchParams()

      if (slug === 'cuentas-por-cobrar') {
        // Saldo ACTUAL: no hay "desde" ni año histórico; solo "emitidas hasta" (por defecto hoy).
        params.set('date_to', overrides.range?.dateTo ?? todayIso())
      } else {
        // Un override de mes ignora el día del filtro (se abre el mes completo).
        const selectedMonth = overrides.month !== undefined ? overrides.month : month
        const selectedDay = overrides.month !== undefined ? (overrides.day ?? null) : (overrides.day ?? day)
        const range = overrides.range ?? getCalendarRange(year, selectedMonth, selectedDay, todayIso())
        // 'custom': la pantalla de reportes respeta estas fechas exactas (no las recalcula con un preset).
        params.set('preset', 'custom')
        params.set('date_from', range.dateFrom)
        params.set('date_to', range.dateTo)
      }

      if (!WITHOUT_COMMERCIAL_SCOPE.includes(slug)) {
        params.set('currency', currency)
        const userId = overrides.userId !== undefined ? overrides.userId : sellerId
        if (userId) params.set('user_id', String(userId))
        // Sucursales como lista separada por comas (la pantalla de reportes la vuelve a separar).
        if (branchIds.length) params.set('branch_ids', branchIds.join(','))
      }

      // Filtros específicos: solo los que el reporte destino admite.
      const accepts = (filter: ReportUrlFilter) => REPORT_URL_FILTERS[slug].includes(filter)
      const productServiceId = getProductServiceId(overrides.productKey)
      if (accepts('client_id') && overrides.clientId) params.set('client_id', String(overrides.clientId))
      if (accepts('product_service_id') && productServiceId) params.set('product_service_id', String(productServiceId))
      if (accepts('category_id') && overrides.categoryId) params.set('category_id', String(overrides.categoryId))
      if (accepts('status') && overrides.status) params.set('status', overrides.status)
      if (accepts('payment_method') && overrides.paymentMethod) params.set('payment_method', overrides.paymentMethod)
      if (accepts('project_type') && overrides.projectType) params.set('project_type', overrides.projectType)
      if (accepts('payment_status') && overrides.paymentStatus) params.set('payment_status', overrides.paymentStatus)
      if (accepts('stage') && overrides.stage) params.set('stage', overrides.stage)

      return `/reports/${slug}?${params.toString()}`
    },
    [canOpen, slug, year, month, day, currency, sellerId, branchIds]
  )
}

/** Atajo para un solo enlace (pie de un gráfico o de un KPI). */
export function useReportHref(slug: ReportSlug, overrides?: ReportLinkOverrides) {
  const buildLink = useReportLinkBuilder(slug)
  return buildLink(overrides)
}
