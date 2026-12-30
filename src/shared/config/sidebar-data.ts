// src/shared/config/sidebar-data.ts
import {
  Bot,
  BriefcaseBusiness,
  ChartColumn,
  Clapperboard,
  Handshake,
  Inbox,
  Lightbulb,
  Mail,
  Star,
  Building2,
  CreditCard,
  FileChartColumn,
  FileCog,
  FileCheck,
  FileCheck2,
  FileMinus2,
  FilePlus2,
  FileX2,
  FileStack,
  KeyRound,
  MessageSquareQuote,
  TrendingUp,
  FileText,
  FileType,
  Folder,
  Hammer,
  HandCoins,
  HardDrive,
  ImageIcon,
  LayoutGrid,
  Layers,
  LayoutList,
  Megaphone,
  ListOrdered,
  MessagesSquare,
  MousePointerClick,
  Navigation2,
  Package,
  Palette,
  PanelBottom,
  PenTool,
  Phone,
  Quote,
  Receipt,
  Rows3,
  Settings2,
  Shapes,
  Share2,
  ShieldCheck,
  Smartphone,
  Sofa,
  Tag,
  Target,
  Type,
  UserCog,
  Users2,
  UserRound,
  Wallet,
} from 'lucide-react'
import type { NavItem, SidebarData } from './nav-types'
import { DASHBOARD_GROUPS, type DashboardGroupKey, type DashboardPageKey } from './dashboard-views'

// Íconos del Dashboard V4 (la lista de grupos y páginas vive en dashboard-views.ts).
const DASHBOARD_GROUP_ICONS: Record<DashboardGroupKey, React.ElementType> = {
  commercial: TrendingUp,
  proformas: FileCheck,
  'customer-service': MessageSquareQuote,
}

const DASHBOARD_PAGE_ICONS: Record<DashboardPageKey, React.ElementType> = {
  'commercial.sales': ChartColumn,
  'commercial.goals': Target,
  'commercial.products': Package,
  'commercial.customers': Users2,
  'proformas.summary': FileText,
  'proformas.opportunities': Lightbulb,
  'proformas.conversion': Handshake,
  'customer-service.summary': Inbox,
  'customer-service.contacts': Mail,
  'customer-service.chatbot': Bot,
  'customer-service.satisfaction': Star,
}

// Un acordeón por grupo. El permiso del acordeón es el del GRUPO y el de cada hijo el de la
// PÁGINA: filterNavByPermission oculta el acordeón sin hijos permitidos y route-permissions.ts
// exige los dos permisos (grupo como parentPermission) al entrar directo por URL.
const DASHBOARD_ACCORDIONS: NavItem[] = DASHBOARD_GROUPS.map((group) => ({
  title: group.title,
  icon: DASHBOARD_GROUP_ICONS[group.key],
  permission: group.permission,
  items: group.pages.map((item) => ({
    title: item.title,
    url: item.url,
    permission: item.permission,
    icon: DASHBOARD_PAGE_ICONS[item.key],
  })),
}))

// ─────────────────────────────────────────────────────────────────────────────
// SIDEBAR NAVIGATION DATA
//
// HOW TO MODIFY THE MENU
// ──────────────────────
//
// 1. SIMPLE LINK (no children)
//    {
//      title: 'Dashboard',
//      url: '/dashboard',
//      icon: LayoutDashboard,
//    }
//
// 2. MENU WITH CHILDREN (collapsible)
//    {
//      title: 'Reports',
//      icon: BarChart,
//      items: [
//        { title: 'Monthly', url: '/reports/monthly' },
//        { title: 'Annual',  url: '/reports/annual' },
//      ],
//    }
//
// 3. MENU WITH GRANDCHILDREN (nested collapsible — add inside items[].items)
//    Note: sidebar only renders 2 levels natively. For a 3rd level,
//    add another collapsible manually or use a flat structure.
//    {
//      title: 'Analytics',
//      icon: TrendingUp,
//      items: [
//        {
//          title: 'Sales',
//          url: '/analytics/sales',
//          icon: ShoppingCart,
//        },
//        {
//          title: 'Traffic',
//          url: '/analytics/traffic',
//          icon: Globe,
//        },
//      ],
//    }
//
// 4. VISIBILIDAD POR PERMISOS (ver ROLES_Y_PERMISOS.md)
//    Agrega `permission` con la key '<modulo>.view' del backend (config/permissions.php):
//    { title: 'Clientes', url: '/clients', permission: 'clients.view', icon: Users2 }
//    Páginas solo para el superadmin (demos): superadminOnly: true
//    Sin permission ni superadminOnly → lo ve cualquier usuario logueado.
//
//    El sidebar y el buscador filtran con filterNavByPermission() (nav-types.ts).
//    El guard de rutas también usa este archivo: la url de cada item define qué permiso
//    pide la página ('/x/create' → x.create, '/x/edit/...' → x.update, resto → x.view).
//
// 5. ICONS
//    All icons come from lucide-react (https://lucide.dev/icons).
//    Search any icon name → import it from 'lucide-react'.
//    Example: import { Rocket, Star, Globe } from 'lucide-react'
//
// 6. BADGE
//    Add badge?: string to show a count chip next to the title.
//    { title: 'Mensajes', url: '/contact-messages', icon: MessagesSquare, badge: '3' }
//
// ─────────────────────────────────────────────────────────────────────────────

export const sidebarData: SidebarData = {
  user: {
    name: 'Admin User',
    email: 'admin@example.com',
    avatar: '',
  },
  navGroups: [
    {
      // Dashboard V4: GRUPO visual (etiqueta) con 3 acordeones independientes y 13 páginas.
      // No hay acordeón padre "Dashboard" ni tabs: cada hijo es una ruta propia.
      title: 'Dashboard',
      items: DASHBOARD_ACCORDIONS,
    },
    // ── Mismo orden, grupos y nombres que config/permissions.php del backend ──────────────
    // Cada título es ÚNICO en todo el menú: así el buscador (Ctrl+K) no muestra opciones repetidas.
    {
      title: 'Reportes',
      items: [
        {
          // Una página por reporte. Para ver un hijo hace falta `reports.view` (permiso del acordeón)
          // Y el permiso del reporte (permiso del hijo). route-permissions.ts exige los dos también
          // al entrar directo por URL.
          title: 'Reportes',
          icon: FileChartColumn,
          permission: 'reports.view',
          items: [
            { title: 'Reporte de ventas',             url: '/reports/ventas',             permission: 'report_sales_register.view', icon: Receipt },
            { title: 'Reporte de clientes',           url: '/reports/clientes',           permission: 'report_sales_by_client.view', icon: Users2 },
            { title: 'Reporte de productos',          url: '/reports/productos',          permission: 'report_sales_by_product.view', icon: Package },
            { title: 'Reporte de pagos',              url: '/reports/pagos',              permission: 'report_payments.view', icon: Wallet },
            { title: 'Reporte de cuentas por cobrar', url: '/reports/cuentas-por-cobrar', permission: 'report_receivables.view', icon: HandCoins },
            { title: 'Reporte de proformas',          url: '/reports/proformas',          permission: 'report_proformas.view', icon: FileStack },
            { title: 'Reporte de mensajes',           url: '/reports/mensajes',           permission: 'report_contact_messages.view', icon: MessagesSquare },
            { title: 'Reporte de vendedores',         url: '/reports/vendedores',         permission: 'report_sales_by_seller.view', icon: UserRound },
          ],
        },
      ],
    },
    {
      title: 'Ventas',
      items: [
        { title: 'Ventas',                  url: '/sales', permission: 'sales.view', icon: Receipt },
        {
          // Facturación electrónica (SUNAT). Tiene su propio permiso: vender no da derecho a facturar.
          title: 'Facturación',
          icon: FileCheck2,
          permission: 'billing.view',
          items: [
            { title: 'Ventas facturadas', url: '/billing/accepted', permission: 'billing.view', icon: FileCheck2 },
            { title: 'Ventas anuladas',   url: '/billing/voided', permission: 'billing.view', icon: FileX2 },
            { title: 'Notas de crédito',  url: '/billing/credit-notes', permission: 'billing.view', icon: FileMinus2 },
            { title: 'Notas de débito',   url: '/billing/debit-notes', permission: 'billing.view', icon: FilePlus2 },
          ],
        },
        { title: 'Clientes',                url: '/clients', permission: 'clients.view', icon: Users2 },
        { title: 'Productos y Servicios',   url: '/products-services', permission: 'products_services.view', icon: Package },
        { title: 'Tipos de Comprobante',    url: '/sale-document-types', permission: 'sale_document_types.view', icon: FileType },
        { title: 'Configurar metas',        url: '/sale-goals', permission: 'sale_goals.view', icon: Target },
        { title: 'Configuración de Ventas', url: '/sale-settings', permission: 'sale_settings.view', icon: Settings2 },
      ],
    },
    {
      title: 'Proformas',
      items: [
        { title: 'Proformas',         url: '/proformas', permission: 'proformas.view', icon: FileStack },
        { title: 'Plantillas',        url: '/proforma-templates', permission: 'proforma_templates.view', icon: FileText },
        { title: 'Tipos de Proforma', url: '/proforma-types', permission: 'proforma_types.view', icon: FileType },
        // Fuentes de letra de las plantillas PDF.
        { title: 'Tipografías',       url: '/typefonts', permission: 'type_fonts.view', icon: Type },
      ],
    },
    {
      // Catálogo interno de muebles (base de los productos y servicios).
      title: 'Catálogo de muebles',
      items: [
        { title: 'Muebles',           url: '/furnitures', permission: 'furnitures.view', icon: Sofa },
        { title: 'Categorías',        url: '/categories', permission: 'categories.view', icon: Tag },
        { title: 'Maderas',           url: '/typewoods', permission: 'type_woods.view', icon: Layers },
        { title: 'Colores',           url: '/typecolors', permission: 'type_colors.view', icon: Palette },
        { title: 'Banco de imágenes', url: '/images', permission: 'images.view', icon: ImageIcon },
        { title: 'Banco de videos',   url: '/videos', permission: 'videos.view', icon: Clapperboard },
      ],
    },
    {
      // Lo que escriben los clientes y visitantes (no es diseño de la web).
      title: 'Atención al cliente',
      items: [
        { title: 'Mensajes de Contacto',       url: '/contact-messages', permission: 'contact_messages.view', icon: MessagesSquare },
        { title: 'Conversaciones del chatbot', url: '/chatbot/conversations', permission: 'chatbot_conversations.view', icon: Bot },
        { title: 'Visitantes del chatbot',     url: '/chatbot/visitors', permission: 'chatbot_visitors.view', icon: UserRound },
        { title: 'Testimonios',                url: '/testimony', permission: 'testimonies.view', icon: Quote },
      ],
    },
    {
      // Solo el diseño y el contenido de la web pública.
      title: 'Sitio Web',
      items: [
        { title: 'Navegaciones',      url: '/navigations', permission: 'navigations.view', icon: Navigation2 },
        { title: 'Footer del Sitio',  url: '/footer', permission: 'footer.view', icon: PanelBottom },
        { title: 'Alertas del sitio', url: '/web-alerts', permission: 'web_alerts.view', icon: Megaphone },
        {
          title: 'Secciones de la web',
          icon: Rows3,
          items: [
            { title: 'Secciones',          url: '/sections', permission: 'sections.view', icon: Rows3 },
            { title: 'Sec. Imágenes',      url: '/section-images', permission: 'section_images.view', icon: ImageIcon },
            { title: 'Botones de Sección', url: '/section-buttons', permission: 'section_buttons.view', icon: MousePointerClick },
            { title: 'Items de Sección',   url: '/section-items', permission: 'section_items.view', icon: LayoutList },
            { title: 'Tipos de Sección',   url: '/typesections', permission: 'type_sections.view', icon: LayoutGrid },
          ],
        },
        {
          // Diseño del chatbot. Sus conversaciones y visitantes están en "Atención al cliente".
          title: 'ChatBot',
          icon: Bot,
          items: [
            { title: 'Configuración del chatbot', url: '/chatbot/settings', permission: 'chatbot_settings.view', icon: Settings2 },
            { title: 'Opciones de inicio',        url: '/chatbot/options', permission: 'chatbot_options.view', icon: ListOrdered },
          ],
        },
        {
          title: 'Galería',
          icon: BriefcaseBusiness,
          items: [
            { title: 'Trabajos',         url: '/web-works', permission: 'web_works.view', icon: Hammer },
            { title: 'Tipos de trabajo', url: '/typeworks', permission: 'type_works.view', icon: Shapes },
          ],
        },
      ],
    },
    {
      title: 'Empresa',
      items: [
        { title: 'Datos generales',    url: '/company-settings', permission: 'company_settings.view', icon: Building2 },
        { title: 'Sucursales',         url: '/company-branches', permission: 'company_branches.view', icon: Building2 },
        { title: 'Cuentas Bancarias',  url: '/company-bank-accounts', permission: 'company_bank_accounts.view', icon: CreditCard },
        { title: 'Firmas',             url: '/company-signatures', permission: 'company_signatures.view', icon: PenTool },
        { title: 'Contactos',          url: '/company-contacts', permission: 'company_contacts.view', icon: Phone },
        { title: 'Redes Sociales',     url: '/company-social-networks', permission: 'company_social_networks.view', icon: Share2 },
        // DNI, RUC...: los usan clientes, personas y usuarios.
        { title: 'Tipos de documento', url: '/typedocs', permission: 'type_docs.view', icon: FileText },
      ],
    },
    {
      title: 'Administración',
      items: [
        {
          title: 'Gestión de Usuarios',
          icon: ShieldCheck,
          items: [
            { title: 'Usuarios',       url: '/users', permission: 'users.view', icon: UserCog },
            { title: 'Roles',          url: '/roles', permission: 'roles.view', icon: ShieldCheck },
            { title: 'Dispositivos',   url: '/user-devices', permission: 'user_devices.view', icon: Smartphone },
            { title: 'Accesos Google', url: '/google-access-requests', permission: 'google_access.view', icon: ShieldCheck },
            // Estadísticas de inicios de sesión: conserva su permiso dashboard_staff.view y sus widgets.
            { title: 'Accesos del personal', url: '/administration/staff-access', permission: 'dashboard_staff.view', icon: KeyRound },
          ],
        },
        {
          title: 'Archivos del servidor',
          icon: HardDrive,
          items: [
            { title: 'Explorador de imágenes', url: '/images/storage', permission: 'storage_images.view', icon: ImageIcon },
            { title: 'Carpetas y archivos',    url: '/storage/folders', permission: 'storage_folders.view', icon: Folder },
            // Límites de subida de videos e imágenes (y los del servidor, solo lectura).
            { title: 'Configuración de archivos', url: '/media-settings', permission: 'media_settings.view', icon: FileCog },
          ],
        },
      ],
    },
    {
      // Herramientas del equipo técnico: solo las ve el superadmin.
      title: 'Otros',
      items: [
        {
          title: 'UI Components',
          url: '/ui-components',
          superadminOnly: true, // página de demo
          icon: Package,
        },
      ],
    },
  ],
}
