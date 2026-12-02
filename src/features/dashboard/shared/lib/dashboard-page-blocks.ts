import type { DashboardPageKey } from '@/shared/config/dashboard-views'

// Bloques de cada página y los widgets que exige cada uno (CONTRATO_DASHBOARD_V4 §2.1 + V5).
// Un bloque se ve solo con grupo.view + página.view + TODOS sus widgets.
//
// Para qué sirve en el cliente: ANTES de la primera respuesta todavía no llega
// `page.authorized_blocks`; con esta tabla solo se pintan "cargando" los bloques que el rol
// puede ver (así no aparecen y desaparecen esqueletos de bloques prohibidos). Después de la
// respuesta, la fuente de verdad es `authorized_blocks` del backend.

const C = 'dashboard_commercial'
const P = 'dashboard_proformas'
const M = 'dashboard_messages'

export const DASHBOARD_PAGE_BLOCKS: Record<DashboardPageKey, Record<string, string[]>> = {
  'commercial.sales': {
    sales_kpis: [`${C}.sales_kpis`],
    collections_kpis: [`${C}.collections_kpis`],
    goal: [`${C}.goal`],
    annual_sales: [`${C}.annual_sales`],
    // V5 §4: mismo dato que el anual con otra lectura (mismo widget).
    sales_growth: [`${C}.annual_sales`],
    daily_sales: [`${C}.daily_sales`],
    latest_sales: [`${C}.latest_sales`],
    // V6 §1.2: 'Lo destacado' sale del mismo dato que el anual (mismo widget).
    sales_highlights: [`${C}.annual_sales`],
    // V6 §1.3: top 3 productos (mismo widget que en Productos).
    top_products: [`${C}.top_products`],
  },
  'commercial.goals': {
    goal: [`${C}.goal`],
    goals_monthly: [`${C}.goal`, `${C}.annual_sales`],
    goals_annual: [`${C}.goal`, `${C}.annual_sales`],
    by_seller: [`${C}.by_seller`],
  },
  'commercial.products': {
    products_kpis: [`${C}.products_kpis`],
    products_trend: [`${C}.products_trend`],
    top_products: [`${C}.top_products`],
    by_category: [`${C}.by_category`],
    monthly_top: [`${C}.top_products`],
  },
  'commercial.customers': {
    customers_kpis: [`${C}.customers_kpis`],
    customers_monthly: [`${C}.customers_monthly`],
    top_clients: [`${C}.top_clients`],
  },
  'proformas.summary': {
    kpis: [`${P}.kpis`],
    monthly: [`${P}.monthly`],
    by_status: [`${P}.by_status`],
  },
  'proformas.opportunities': {
    opportunities_kpis: [`${P}.opportunities`],
    opportunities_by_state: [`${P}.opportunities`],
    expiring_soon: [`${P}.expiring_soon`],
    expired: [`${P}.expiring_soon`],
  },
  'proformas.conversion': {
    kpis: [`${P}.kpis`],
    conversion_cohorts: [`${P}.kpis`],
    funnel: [`${P}.funnel`],
  },
  'customer-service.summary': {
    kpis: [`${M}.kpis`],
    contact_monthly: [`${M}.contact_monthly`],
    contact_by_status: [`${M}.contact_by_status`],
  },
  'customer-service.contacts': {
    contacts_kpis: [`${M}.kpis`],
    contact_attended_monthly: [`${M}.contact_monthly`, `${M}.contact_by_status`],
    contact_by_project_type: [`${M}.contact_by_project_type`],
    contact_by_status: [`${M}.contact_by_status`],
    latest_pending: [`${M}.contact_latest_pending`],
  },
  'customer-service.chatbot': {
    chatbot_kpis: [`${M}.kpis`],
    chatbot_monthly: [`${M}.kpis`],
    chatbot_by_status: [`${M}.chatbot_by_status`],
    chatbot_top_options: [`${M}.chatbot_by_option`],
    chatbot_latest: [`${M}.chatbot_latest`],
  },
  'customer-service.satisfaction': {
    rating_kpis: [`${M}.kpis`],
    testimonies_by_rating: [`${M}.testimonies_by_rating`],
    ratings_monthly: [`${M}.kpis`],
    testimonies_recent: [`${M}.testimonies_recent`],
  },
}

/** Widgets que exige un bloque (vacío si el bloque no existe en la página). */
export function getBlockWidgets(pageKey: DashboardPageKey, blockKey: string): string[] {
  return DASHBOARD_PAGE_BLOCKS[pageKey][blockKey] ?? []
}
