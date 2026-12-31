// API pública de la feature dashboard (lo que pueden importar las páginas de app/ y otras features).
// Cada página vive en su carpeta (vertical slice): <grupo>/<página>/{model,lib,ui,<página>-dashboard.tsx}.

// ── Comercial (4 páginas) ──
export { SalesDashboard } from './commercial/sales/sales-dashboard'
export { GoalsDashboard } from './commercial/goals/goals-dashboard'
export { ProductsDashboard } from './commercial/products/products-dashboard'
export { CustomersDashboard } from './commercial/customers/customers-dashboard'

// ── Proformas (3 páginas) ──
export { ProformasSummaryDashboard } from './proformas/summary/proformas-summary-dashboard'
export { OpportunitiesDashboard } from './proformas/opportunities/opportunities-dashboard'
export { ConversionDashboard } from './proformas/conversion/conversion-dashboard'

// ── Atención al cliente (4 páginas) ──
export { CustomerServiceSummaryDashboard } from './customer-service/summary/customer-service-summary-dashboard'
export { ContactsDashboard } from './customer-service/contacts/contacts-dashboard'
export { ChatbotDashboard } from './customer-service/chatbot/chatbot-dashboard'
export { SatisfactionDashboard } from './customer-service/satisfaction/satisfaction-dashboard'

// ── Administración ──
export { StaffAccessDashboard } from './staff-access/staff-access-dashboard'

// ── Navegación y utilidades ──
export { DashboardGroupRedirect } from './shared/ui/layout/dashboard-group-redirect'
export { DashboardPageHeader } from './shared/ui/layout/dashboard-page-header'
export { DashboardHeaderBreadcrumb } from './shared/ui/layout/dashboard-header-breadcrumb'
export { DashboardBreadcrumb } from './shared/ui/layout/dashboard-breadcrumb'
export { pickDashboardUrlFilters } from './shared/lib/dashboard-url-filters'
export { resetDashboardState } from './shared/stores/dashboard-reset-registry'
