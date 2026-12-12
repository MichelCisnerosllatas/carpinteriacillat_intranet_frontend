// src/shared/config/dashboard-views.ts
//
// Catálogo de navegación del Dashboard V4 (CONTRATO_DASHBOARD_V4 §2 y §8.1).
//
// El Dashboard es un GRUPO del sidebar con 3 acordeones (grupos de negocio) y 11 páginas:
//   Comercial (4) → Proformas (3) → Atención al cliente (4), siempre en este orden.
// (V5: se quitaron Cobranzas y Vendedores; sus permisos quedan en la BD sin uso.)
//
// Para ver una página hacen falta DOS permisos: el del grupo (`dashboard_commercial.view`) Y el
// de la página (`dashboard_commercial_sales.view`). Un acordeón se muestra solo si tiene al menos
// una página permitida.
//
// Se usa en:
//   - sidebar-data.ts            → grupo "Dashboard" con sus 3 acordeones
//   - features/auth/home-url.ts  → pantalla de inicio al iniciar sesión
//   - /dashboard y rutas V3      → redirigen a la primera página permitida
//   - breadcrumbs y enlaces "→" entre páginas del dashboard
//
// "Accesos del personal" (dashboard_staff.view) NO es parte del Dashboard: vive en Administración.

export type DashboardGroupKey = 'commercial' | 'proformas' | 'customer-service'

export type DashboardPageKey =
  | 'commercial.sales'
  | 'commercial.goals'
  | 'commercial.products'
  | 'commercial.customers'
  | 'proformas.summary'
  | 'proformas.opportunities'
  | 'proformas.conversion'
  | 'customer-service.summary'
  | 'customer-service.contacts'
  | 'customer-service.chatbot'
  | 'customer-service.satisfaction'

export type DashboardPage = {
  /** Igual a `data.page.key` del backend. */
  key: DashboardPageKey
  group: DashboardGroupKey
  /** Segmento del endpoint y de la ruta: /dashboard/<grupo>/<slug>. */
  slug: string
  title: string
  /** Descripción breve que se muestra bajo el título de la página. */
  description: string
  url: string
  /** Permiso de la página (además del permiso del grupo). */
  permission: string
}

export type DashboardGroup = {
  key: DashboardGroupKey
  title: string
  /** Ruta V3 del grupo: ahora solo redirige a la primera página permitida. */
  url: string
  /** Permiso del grupo (padre del acordeón). */
  permission: string
  pages: DashboardPage[]
}

// Arma una página con su url y su key a partir del grupo y el slug.
function page(
  group: DashboardGroupKey,
  slug: string,
  title: string,
  description: string,
  permission: string
): DashboardPage {
  return {
    key: `${group}.${slug}` as DashboardPageKey,
    group,
    slug,
    title,
    description,
    url: `/dashboard/${group}/${slug}`,
    permission,
  }
}

export const DASHBOARD_GROUPS: DashboardGroup[] = [
  {
    key: 'commercial',
    // Nombres ÚNICOS en todo el menú (no chocan con los módulos Ventas, Proformas, Clientes...).
    title: 'Indicadores comerciales',
    url: '/dashboard/commercial',
    permission: 'dashboard_commercial.view',
    pages: [
      page('commercial', 'sales', 'Resumen de ventas', 'Total vendido, ventas realizadas y evolución del año', 'dashboard_commercial_sales.view'),
      page('commercial', 'goals', 'Cumplimiento de metas', 'Meta, vendido, faltante y cumplimiento por mes y vendedor', 'dashboard_commercial_goals.view'),
      page('commercial', 'products', 'Análisis de productos', 'Qué se vende, cuánto y en qué categorías', 'dashboard_commercial_products.view'),
      page('commercial', 'customers', 'Análisis de clientes', 'Compradores distintos, nuevos, recurrentes y principales clientes', 'dashboard_commercial_customers.view'),
    ],
  },
  {
    key: 'proformas',
    title: 'Indicadores de proformas',
    url: '/dashboard/proformas',
    permission: 'dashboard_proformas.view',
    pages: [
      page('proformas', 'summary', 'Resumen de proformas', 'Proformas emitidas, importe cotizado y estados', 'dashboard_proformas_summary.view'),
      page('proformas', 'opportunities', 'Oportunidades comerciales', 'Proformas abiertas hoy: vigentes, por vencer, vencidas y aceptadas sin venta', 'dashboard_proformas_opportunities.view'),
      page('proformas', 'conversion', 'Conversión en ventas', 'Cuántas proformas de cada mes terminaron en una venta', 'dashboard_proformas_conversion.view'),
    ],
  },
  {
    key: 'customer-service',
    title: 'Indicadores de atención',
    url: '/dashboard/customer-service',
    // La key se conserva del módulo anterior "Mensajes y opiniones" para no perder asignaciones.
    permission: 'dashboard_messages.view',
    pages: [
      page('customer-service', 'summary', 'Resumen de atención', 'Solicitudes recibidas, pendientes y tasa de atención', 'dashboard_messages_summary.view'),
      page('customer-service', 'contacts', 'Análisis de mensajes', 'Mensajes del sitio web: recibidos, atendidos y pendientes', 'dashboard_messages_contacts.view'),
      page('customer-service', 'chatbot', 'Análisis del chatbot', 'Conversaciones iniciadas, estados y opciones consultadas', 'dashboard_messages_chatbot.view'),
      page('customer-service', 'satisfaction', 'Satisfacción del cliente', 'Valoración media, distribución de estrellas y testimonios', 'dashboard_messages_satisfaction.view'),
    ],
  },
]

type Can = (permission: string) => boolean

export function getDashboardGroup(key: DashboardGroupKey): DashboardGroup {
  return DASHBOARD_GROUPS.find((group) => group.key === key) ?? DASHBOARD_GROUPS[0]
}

export function getDashboardPage(key: DashboardPageKey): DashboardPage | undefined {
  return DASHBOARD_GROUPS.flatMap((group) => group.pages).find((item) => item.key === key)
}

/** ¿Puede abrir esta página? Grupo.view Y página.view (contrato §8.1). `can` lo pasa quien llama. */
export function canOpenDashboardPage(page: DashboardPage, can: Can): boolean {
  return can(getDashboardGroup(page.group).permission) && can(page.permission)
}

/** Páginas permitidas de un grupo, en orden. [] si no tiene el permiso del grupo. */
export function getAllowedGroupPages(groupKey: DashboardGroupKey, can: Can): DashboardPage[] {
  const group = getDashboardGroup(groupKey)
  if (!can(group.permission)) return []
  return group.pages.filter((item) => can(item.permission))
}

/** URL de la primera página permitida del grupo, o null (→ estado "sin acceso"). */
export function getFirstGroupPageUrl(groupKey: DashboardGroupKey, can: Can): string | null {
  return getAllowedGroupPages(groupKey, can)[0]?.url ?? null
}

/** URL de la primera página permitida de todo el dashboard (Comercial → Proformas → Atención), o null. */
export function getFirstDashboardUrl(can: Can): string | null {
  for (const group of DASHBOARD_GROUPS) {
    const url = getFirstGroupPageUrl(group.key, can)
    if (url) return url
  }
  return null
}

/** Filtros de contexto que se conservan al redirigir desde una ruta vieja (contrato §8.1). */
export const DASHBOARD_URL_FILTER_KEYS = ['year', 'month', 'day', 'currency', 'user_id', 'branch_ids', 'branch_ids[]']
