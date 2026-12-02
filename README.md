# Intranet Carpintería Cillat

Panel administrativo (intranet) de Carpintería Cillat: ventas, proformas, clientes, catálogo, contenido del
sitio web, chatbot, dashboards de gestión y reportes exportables. Consume la API Laravel
(`carpinteriacillat_backend`) y comparte contrato con la app móvil Flutter.

---

## 1. Stack y versiones

| Tecnología | Versión | Para qué se usa |
|---|---|---|
| Next.js (App Router) | ^16.2 | Rutas, layouts, middleware, SSR |
| React | ^19 | UI |
| TypeScript | ^5 | Tipado estricto (`strict: true`) |
| Tailwind CSS | ^4.2 | Estilos (solo utilidades, sin CSS modules) |
| shadcn/ui + Radix UI | — | Componentes base en `src/shared/ui` |
| Zustand | ^5 | Estado del cliente (un store por caso de uso) |
| TanStack Table | ^8.21 | Tablas con paginación en servidor |
| react-hook-form + Zod | ^7.74 / ^4.3 | Formularios y validación |
| Axios | ^1.15 | Cliente HTTP con interceptores de auth |
| Recharts | ^2.15 | Gráficos de los dashboards (vía `shared/ui/chart.tsx`) |
| Sonner / SweetAlert2 | ^2 / ^11 | Toasts y confirmaciones |
| next-themes | ^0.4 | Modo claro / oscuro sin parpadeo |
| lucide-react | ^1.11 | Íconos |
| Firebase | ^12 | Login con Google |

> **Recharts + React 19:** `package.json` incluye `"overrides": { "react-is": "^19.0.0" }`. Recharts 2.x depende
> de `react-is` y sin ese override npm instala la versión de React 18, lo que rompe los gráficos.

---

## 2. Cómo levantar el proyecto

```bash
# 1. Instalar dependencias (desde cero si cambió package.json)
npm install

# 2. Variables de entorno
cp .env.example .env      # y ajustar NEXT_PUBLIC_API_URL, etc.

# 3. Servidor de desarrollo (Turbopack) en http://localhost:3000
npm run dev
```

El backend Laravel debe estar corriendo (por defecto en `http://localhost:8000`). Al abrir `/` la app verifica la
sesión y redirige a `/dashboard` o a `/sign-in`.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con Turbopack |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint (config flat de `eslint-config-next`) |
| `npm run format` / `npm run format:check` | Prettier (con plugin de Tailwind) |
| `npx tsc --noEmit -p .` | Verificación de tipos sin compilar |

No hay suite de tests configurada.

---

## 3. Variables de entorno

| Variable | Ejemplo | Uso |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api` | Base de la API (si falta, `apiClient` usa `http://localhost:8000/api`) |
| `NEXT_PUBLIC_IMAGE_URL` | `http://localhost:8000/storage/` | Prefijo de imágenes del storage |
| `NEXT_PUBLIC_APP_VERSION` | `1.0.0` | Se envía en la cabecera `X-App-Version` |
| `NEXT_PUBLIC_CLIENT` | `web` | Se envía en la cabecera `X-Client` |
| `NEXT_PUBLIC_WEB_PREVIEW_URL` | `http://localhost:3001` | Sitio público para la vista previa en vivo (`widgets/landing-preview`) |
| `NEXT_PUBLIC_GOOGLE_FONTS_API_KEY` | — | Selector de tipografías |
| `NEXT_PUBLIC_FIREBASE_*` | — | Configuración de Firebase (login con Google) |

Las variables `NEXT_PUBLIC_*` quedan embebidas en el bundle del navegador: **no** pongas ahí secretos del servidor.

---

## 4. Arquitectura: Feature-Sliced Design (FSD)

Dirección de dependencias (solo hacia abajo):

```
app  →  widgets  →  features  →  entities  →  shared
```

- `shared/` **nunca** importa de `features/` ni de `widgets/`.
- Una feature no debería depender de otra; si es inevitable, solo importa lo público de su `index.ts`
  (ej. `ClientSelect` desde `@/features/clients`).
- `app/` solo define rutas y compone componentes: **sin lógica de negocio**.

### Mapa de carpetas

```
src/
├── app/                       # Rutas de Next.js (App Router)
│   ├── (auth)/                # Públicas: /sign-in, /sign-up, /forgot-password
│   ├── (intranet)/            # Protegidas: el layout monta AuthSessionProvider + Sidebar
│   │   ├── dashboard/         # 13 páginas del Dashboard V4 + redirecciones (ver sección 9)
│   │   ├── reports/           # Una página por reporte /reports/<slug> (sección 10)
│   │   └── <modulo>/          # page.tsx, create/, edit/[id]/, [id]/ … por cada CRUD
│   ├── api/download-proxy/    # Route handler para descargar archivos de otro dominio
│   └── page.tsx               # Verifica sesión y redirige
├── features/                  # Un módulo por entidad/caso de uso (sales, proformas, clients, dashboard, reports…)
├── entities/                  # Tipos de dominio compartidos (person/, role/)
├── widgets/                   # Bloques compuestos: sidebar/, header/, command-menu/, landing-preview/
├── middleware.ts              # Protección de rutas por cookie y rol
└── shared/
    ├── api/                   # apiClient.ts, apiError.ts, sessionExpired.ts
    ├── config/                # sidebar-data.ts, nav-types.ts, entity-states.ts, cookie.storage.ts
    ├── device/appInfo.ts      # getClientType / getAppPlatform / getAppVersion (cabeceras X-*)
    ├── hooks/                 # Hooks genéricos (vista previa en vivo)
    ├── lib/                   # cn(), formatDisplayDate(), toast.ts, swal.ts, save-file.ts, api-errors.ts…
    ├── providers/             # Theme, layout y search providers
    ├── stores/                # layout-store, notification-store, search-store, preview-store
    ├── styles/globals.css     # Tokens del tema (claro/oscuro) y paleta de gráficos --chart-1..8
    ├── type/                  # Fragmentos de DTO: paginación (links/meta)
    └── ui/                    # Componentes shadcn/ui + data-table/, chart.tsx, dashboard/
```

### Archivos importantes

| Archivo | Qué hace |
|---|---|
| `src/shared/api/apiClient.ts` | Instancia Axios: `baseURL`, cabeceras `X-Client` / `X-Platform` / `X-App-Version`, inyecta `Authorization: Bearer`, y ante un 401 intenta **un** refresh silencioso; si falla llama a `SessionExpired.execute()` (limpia tokens y va a `/sign-in`). |
| `src/middleware.ts` | `PROTECTED_PREFIXES`: rutas que exigen la cookie `access_token`. `ROUTE_ROLES`: rutas restringidas por rol (cookie `auth_role`). `/dashboard` nunca va en `ROUTE_ROLES` porque es el destino de fallback (provocaría un bucle de redirecciones). |
| `src/shared/config/sidebar-data.ts` | Menú lateral: enlaces simples, acordeones (`items`), `roles` y `badge`. |
| `src/shared/ui/chart.tsx` | Componente `chart` oficial de shadcn para Recharts 2.x (`ChartContainer`, `ChartTooltip`, `ChartLegend`…). |
| `src/shared/ui/dashboard/` | Kit de dashboards: `ChartCard`, `KpiCard`, `DashboardFilters`, gráficos genéricos y formateadores. |
| `src/shared/ui/data-table/` | Paginación, opciones de columnas y acciones masivas para TanStack Table. |
| `src/shared/styles/globals.css` | Tokens de color; `--chart-1` … `--chart-8` para claro y oscuro. |

---

## 5. Patrón de una feature

Todas las features CRUD siguen la misma estructura (ejemplo: `roles`):

```
features/roles/
├── model/                 # DTOs = forma EXACTA del API (snake_case)
│   ├── roleget.dto.ts     #   parámetros del listado + respuesta paginada
│   ├── rolepost.dto.ts    #   crear
│   └── roleput.dto.ts     #   actualizar
├── data/
│   ├── schema.ts          # Esquema Zod + tipo normalizado que usa la UI (camelCase)
│   └── data.ts            # Datos estáticos: opciones de filtros, etiquetas, badges
├── services/
│   ├── roles.endpoint.ts  # { v1: { get, post, put(id), patch(id), delete(id) } }
│   └── roles.service.ts   # Wrappers finos de apiClient (filtra params vacíos en GET)
├── stores/
│   ├── useRoleListStore.ts    # listado paginado + filtros + mapRoleFromApi()
│   ├── useRoleFormStore.ts    # crear/actualizar: isSubmitting, error, fieldErrors
│   ├── useRoleDeleteStore.ts  # eliminar / cambiar estado (individual y masivo)
│   └── useRoleSelectStore.ts  # lista liviana para <Select>
├── ui/                    # Componentes 'use client' (tabla, columnas, form, detalle, select…)
└── index.ts               # Barrel: lo único que deberían importar otras capas
```

Ejemplo mínimo de service y store:

```ts
// services/roles.service.ts
export const rolesService = {
  getList: async (param: RoleListRequestDto) => {
    const params = Object.fromEntries(Object.entries(param).filter(([, v]) => v !== undefined && v !== null && v !== ''))
    const { data } = await apiClient.get<RoleListResponseDto>(ROLES_ENDPOINTS.v1.get, { params })
    return data
  },
}

// stores/useRoleListStore.ts
load: async (params = {}) => {
  const nextFilters = { ...get().filters, ...params }
  set({ filters: nextFilters, isFetching: true })
  try {
    const response = await rolesService.getList(nextFilters)
    set({ roles: response.data.map(mapRoleFromApi), meta: response.meta, isFetching: false })
  } catch (error: any) {
    set({ isFetching: false, isError: true, message: error?.response?.data?.message })
  }
}
```

Convenciones del store de formulario: `update()` usa `patch` si algún campo viene vacío; devuelve `boolean` y la UI
aplica los errores del backend con `applyApiErrors(form, fieldErrors)`.

---

## 6. Flujo de datos

```
Página (Server Component, app/)
  └─ Componente 'use client' (features/*/ui)
       └─ Store Zustand (features/*/stores)
            └─ Service (features/*/services)
                 └─ apiClient (shared/api/apiClient.ts)  →  API Laravel
```

Todas las respuestas del API tienen la forma `{ success, status, message, data, links?, meta?, errors? }`.
Los montos pueden llegar como número o string decimal (`"120.50"`): convertirlos con `Number()` / `toNumber()`.

---

## 7. Autenticación

- `access_token` y `refresh_token` se guardan en `localStorage`; `access_token` y `auth_role` también en cookies
  para que el `middleware.ts` (que corre en el servidor) pueda leerlos.
- Tras el login se usa `window.location.replace('/dashboard')` (no `router.replace`) para que la primera petición
  al servidor ya lleve las cookies.
- `AuthSessionProvider` (en el layout de `(intranet)`) llama a `authStore.verify()` al montar para hidratar el store;
  no redirige por su cuenta.

---

## 8. Cómo agregar un módulo nuevo (paso a paso)

1. **Contrato:** revisa el endpoint en el backend (ruta, parámetros, respuesta).
2. **DTOs:** crea `features/<modulo>/model/*.dto.ts` copiando la forma exacta del JSON.
3. **Esquema UI:** en `data/schema.ts` define el esquema Zod y el tipo normalizado; en `data/data.ts` las opciones
   estáticas.
4. **Service:** `services/<modulo>.endpoint.ts` con las URLs y `services/<modulo>.service.ts` con los métodos.
5. **Stores:** copia el patrón de `useRoleListStore` / `useRoleFormStore` / `useRoleDeleteStore` y agrega
   `mapXFromApi()`.
6. **UI:** tabla (`*-table.tsx` + `*-columns.tsx` + `*-row-actions.tsx`), formulario, detalle y breadcrumb, todos
   con `'use client'` y textos en español.
7. **Barrel:** exporta lo público en `features/<modulo>/index.ts`.
8. **Rutas:** crea `app/(intranet)/<modulo>/page.tsx` (con `<Header fixed title='…' />`), y si aplica
   `create/page.tsx`, `edit/[id]/page.tsx`, `[id]/page.tsx` y `loading.tsx`.
9. **Protección:** agrega `'/<modulo>'` a `PROTECTED_PREFIXES` en `src/middleware.ts` (y a `ROUTE_ROLES` solo si
   debe restringirse por rol).
10. **Menú:** agrega el enlace en `src/shared/config/sidebar-data.ts` con un ícono de `lucide-react`.
11. **Verifica:** `npx tsc --noEmit -p .` y `npm run lint`.

---

## 9. Módulo Dashboard (`features/dashboard`) — contrato V4 + ajustes V5 y V6

Contratos del backend: **Dashboard V4** (`CONTRATO_DASHBOARD_V4.md`) con los ajustes de **V5**
(`CONTRATO_DASHBOARD_V5.md`): se quitaron Cobranzas y Vendedores, la barra usa los periodos con datos reales,
las series empiezan en el primer registro, Resumen de ventas tiene "crecimiento mes a mes" y las fechas solo se
eligen arriba. **V6** (`CONTRATO_DASHBOARD_V6.md`): Resumen de ventas rediseñado (Flujo de ventas con pestañas, Lo
destacado, top 3 productos), regla de clic común en las 11 páginas y se eliminan 4 permisos deprecados.
El dashboard usa **año calendario** con mes y día opcionales (no rangos libres); los rangos
personalizados quedan para Reportes.

### Navegación (sidebar › grupo **Dashboard** › 3 acordeones › 11 páginas)

"Dashboard" es una **etiqueta de grupo** del sidebar (no un acordeón padre). Dentro hay 3 acordeones y cada hijo es
una **ruta propia** (sin tabs). "Reportes" sigue en el grupo **General**. Catálogo único en
`src/shared/config/dashboard-views.ts` (lo usan sidebar, `getHomeUrl()`, redirecciones, breadcrumbs y enlaces →).

| Acordeón (permiso de grupo) | Página | Ruta | Permiso de página | Endpoint `GET /v1/intranet/dashboard/…` |
|---|---|---|---|---|
| Comercial (`dashboard_commercial.view`) | Resumen de ventas | `/dashboard/commercial/sales` | `dashboard_commercial_sales.view` | `commercial/sales` |
| | Metas de ventas | `/dashboard/commercial/goals` | `dashboard_commercial_goals.view` | `commercial/goals` |
| | Productos y servicios | `/dashboard/commercial/products` | `dashboard_commercial_products.view` | `commercial/products` |
| | Clientes | `/dashboard/commercial/customers` | `dashboard_commercial_customers.view` | `commercial/customers` |
| Proformas (`dashboard_proformas.view`) | Resumen de proformas | `/dashboard/proformas/summary` | `dashboard_proformas_summary.view` | `proformas/summary` |
| | Oportunidades comerciales | `/dashboard/proformas/opportunities` | `dashboard_proformas_opportunities.view` | `proformas/opportunities` |
| | Conversión en ventas | `/dashboard/proformas/conversion` | `dashboard_proformas_conversion.view` | `proformas/conversion` |
| Atención al cliente (`dashboard_messages.view`) | Resumen de atención | `/dashboard/customer-service/summary` | `dashboard_messages_summary.view` | `customer-service/summary` |
| | Mensajes de contacto | `/dashboard/customer-service/contacts` | `dashboard_messages_contacts.view` | `customer-service/contacts` |
| | Conversaciones del chatbot | `/dashboard/customer-service/chatbot` | `dashboard_messages_chatbot.view` | `customer-service/chatbot` |
| | Satisfacción del cliente | `/dashboard/customer-service/satisfaction` | `dashboard_messages_satisfaction.view` | `customer-service/satisfaction` |

- Ver una página = **grupo.view Y página.view** (sidebar + `route-permissions.ts` + backend).
- **`/dashboard`** → primera página permitida. Rutas de grupo `/dashboard/commercial`, `/dashboard/proformas`,
  `/dashboard/customer-service` → primera página permitida del grupo (`DashboardGroupRedirect`) con los filtros.
- **Quitadas en V5**: `/dashboard/commercial/collections` (Cobranzas) y `/dashboard/commercial/sellers` (Vendedores)
  redirigen a `/dashboard/commercial/sales` conservando `year`, `month`, `day`, `currency`, `user_id`, `branch_ids`.
  Sus permisos de página se eliminaron en V6 (no se referencian en ningún lado).
  Cobros y saldo siguen en Resumen de ventas; la tabla **Metas por vendedor** sigue en Metas (solo `sales.view_all` o
  superadmin); **Reportes › Vendedores** sigue igual.
- **Legacy**: `/dashboard/sales-performance` → `/dashboard/commercial`; `/dashboard/messages` →
  `/dashboard/customer-service`; `/dashboard/staff-access` → `/administration/staff-access`.

### Estructura (una carpeta por página = "vertical slice")

```
features/dashboard/
├── index.ts                         # API pública: las 11 páginas, staff-access, redirect, header, breadcrumb
├── shared/                          # LO COMÚN a todas las páginas
│   ├── model/                       # dashboard-common.dto (montos, periodo, mes), dashboard-page.dto (meta,
│   │                                #   availability, denominators, request), available-periods.dto (V5 §2)
│   ├── services/                    # dashboard.endpoint + dashboard.service (SOLO HTTP: getPage, getAvailablePeriods)
│   ├── stores/                      # createDashboardPageStore (fábrica + createPageStore), useDashboardFiltersStore,
│   │                                #   useAvailablePeriodsStore, dashboard-reset-registry (resetDashboardState)
│   ├── lib/                         # use-dashboard-page (hook coordinador), use-block-view, use-calendar-selection,
│   │                                #   use-available-periods, available-periods, calendar, dashboard-url-filters,
│   │                                #   dashboard-page-blocks, dashboard-mappers, formatters, formula, use-report-href…
│   └── ui/
│       ├── filters/                 # barra global (dashboard-calendar-toolbar), periodo/corte, selects, vendedor
│       ├── layout/                  # page-frame, page-header, breadcrumb, group-redirect, kpi-grid, widget-grid
│       ├── states/                  # dashboard-widget-card (tarjeta con 5 estados), kpi-block-fallback, vacíos
│       ├── hints/                   # formula-hint (ⓘ con la fórmula), availability-hint (⚠ dato parcial)
│       ├── actions/                 # report-link (Ver reporte ↗), dashboard-page-link (Ir a … →),
│       │                            #   row-detail-link (›), related-pages-card
│       ├── charts/                  # monthly-bar-chart, monthly-line-chart, tooltip, leyenda, chart-filter-chip
│       │                            #   (chip "<Mes> ✕" + Ver reporte ↗), ranking-bar-list (filas que navegan),
│       │                            #   selectable-bar-list (filas que filtran), bar-list-row-content,
│       │                            #   selectable-donut-chart, donut-legend-content, chart-item-select
│       └── tables/                  # linked-table-row (fila que navega con ›; sin destino no es clickeable)
├── commercial/
│   ├── commercial-common.dto.ts     # cabecera del grupo + meta del mes (la usan Ventas y Metas)
│   ├── sales/                       # Resumen de ventas
│   │   ├── model/sales.dto.ts       # bloques (sales_growth con difference, sales_highlights, top_products: V6)
│   │   ├── lib/                     # sales-page-store, use-daily-sales-view ("Por día" sin mes = mes actual),
│   │   │                            #   growth ("▲ S/ X (+%) vs <mes>"), daily-sales-rows, status-badges
│   │   ├── ui/charts/               # sales-flow-card (Tabs) + monthly-sales-tab, daily-sales-tab, sales-growth-tab,
│   │   │                            #   series-checkbox (casillas Meta / Cobros / año anterior)
│   │   ├── ui/kpis/                 # sold-kpi (Vendido), collections-kpis (Cobrado, Por cobrar), goal-summary-kpi
│   │   ├── ui/highlights/           # sales-highlights-card (Lo destacado) + highlight-item
│   │   ├── ui/lists/                # top-products-preview (Top 3 productos)
│   │   ├── ui/tables/               # latest-sales-table + badges de estado
│   │   └── sales-dashboard.tsx      # compone la página
│   ├── goals/                       # Metas (incluye ui/tables/sellers-goals-table y lib/seller-row-id)
│   ├── products/
│   └── customers/
├── proformas/
│   ├── proformas-common.dto.ts      # cabecera + bloque kpis (Resumen y Conversión)
│   └── summary/ opportunities/ conversion/   # cada una: model/, lib/, ui/, <página>-dashboard.tsx
├── customer-service/
│   ├── customer-service-common.dto.ts        # cabecera, contadores actuales, estados de mensajes
│   └── summary/ contacts/ chatbot/ satisfaction/
└── staff-access/                    # Administración › Accesos del personal (contrato de rango libre)
    └── model/ services/ lib/ ui/ staff-access-dashboard.tsx
```

**¿Dónde va cada cosa?**

| Quiero… | Archivo |
|---|---|
| Cambiar lo que pinta UNA página | `<grupo>/<página>/<página>-dashboard.tsx` y sus `ui/{kpis,charts,tables}` |
| Agregar un campo que manda el backend en un bloque | `<grupo>/<página>/model/*.dto.ts` (o `<grupo>/<grupo>-common.dto.ts` si lo usan varias páginas) |
| Agregar un bloque nuevo a una página | DTO de la página + `shared/lib/dashboard-page-blocks.ts` (widgets) + componente en `ui/` + `useBlockView` en el dashboard |
| Cambiar cómo se pide/recarga una página | `shared/lib/use-dashboard-page.ts` + `shared/stores/createDashboardPageStore.ts` |
| Cambiar la barra de filtros (año/mes/día, moneda, vendedor) | `shared/ui/filters/dashboard-calendar-toolbar.tsx` + `shared/stores/useDashboardFiltersStore.ts` |
| Cambiar un texto de fórmula ⓘ | `shared/ui/hints/formula-hint.tsx` + `shared/lib/formula.ts` |
| Cambiar un enlace a reportes | `shared/lib/use-report-href.ts` (filtros que admite cada reporte) |
| Una ruta nueva | `shared/config/dashboard-views.ts` + `app/(intranet)/dashboard/<grupo>/<página>/page.tsx` |

Regla de dependencias: una página importa de `shared/` (con `@/features/dashboard/shared/...`) y de su
`<grupo>-common.dto.ts`; `shared/` NUNCA importa una página (por eso cada store se anota solo en
`dashboard-reset-registry`).

### Filtros y periodos con datos (V5 §2)

`useDashboardFiltersStore` guarda la selección **global**: `year`, `month` y `day` opcionales, `currency`,
`sellerId`, `branchIds`. Es la **única fuente de verdad de las fechas**.

- `GET /dashboard/available-periods?group=…` (mismo alcance que la página: moneda, vendedor, sucursales; Atención los
  ignora) → `useAvailablePeriodsStore` (uno por grupo). Lo pide `useDashboardPage` al entrar o al cambiar el alcance.
- **Año**: solo años con datos + el año actual siempre. Si el año guardado no tiene datos en este grupo, se pasa al
  año actual. **Mes**: solo meses con datos del año (si se eligió un mes en cero tocando una barra, también aparece).
  **Día**: opcional, días futuros deshabilitados. Al cambiar el año se conserva el mes solo si tiene datos en el año nuevo.
- La URL (`?year=2025&month=3…`) se valida igual (`shared/lib/dashboard-url-filters.ts`): si trae filtros, la página
  espera a los periodos para validarlos. Sin periodos (error) solo se acepta el año actual.
- Enlaces de **foto actual** (pendientes, oportunidades): `first_record_date` del grupo → hoy (`useSnapshotRange`).
- **Vendedor**: Comercial con `sales.view_all`; Proformas con `proformas.view_all` (+ `sales.view_all` para el
  selector). Atención: sin moneda, vendedor ni sucursal. **Oportunidades** no muestra año/mes/día (foto actual).
- Extras por página (estado local, recargan SOLO su bloque): `category_id` (→ `top_products`), `product_keys[]`
  (→ `products_trend`).

### Carga por bloques (`shared/lib/use-dashboard-page.ts` + `shared/stores/createDashboardPageStore.ts`)

| Cambio | Petición |
|---|---|
| Entrar, año, moneda, vendedor, sucursal, identidad | Página completa (`loadPage`) |
| Mes | `loadBlocks` con los bloques `depends_on: period` + `month` (el anual **no** se vuelve a pedir) |
| Día | `loadBlocks` con los bloques `period` |
| Extra (categoría, series) | `loadBlocks` solo con sus bloques |

Respuestas viejas se descartan con un número de petición. `useDashboardIdentityReset()` llama a
`resetDashboardState()` (registro de todos los stores) si cambian usuario, rol, permisos o sucursales.

### Estados de cada bloque (`shared/lib/use-block-view.ts`)

`useBlockView(store, página, bloque)` → `{ visible, view }`: `loading` · `error` (+ reintentar) · `unavailable`
(se muestra el **motivo**, nunca ceros) · `ready` (con `partial` trae el aviso). `DashboardWidgetCard` pinta esos
estados + "vacío"; `KpiBlockFallback` hace lo mismo para los KPI. Ej.: `sales_growth` sin ventas llega solo con
`meta.availability = unavailable` y se ve "no disponible" con su motivo.

### Series desde el primer registro (V5 §3)

Cada punto mensual/diario trae `before_start`. `toMonthlyRows`/`dropBeforeStart` (`shared/lib/dashboard-mappers.ts`)
los quitan: el eje empieza en el primer mes con datos. Si no queda ninguno (año anterior al primer registro o
`data_starts_at: null`) la tarjeta muestra el estado vacío (`hasVisiblePoints` + `BEFORE_START_MESSAGE`). Los meses
futuros siguen en null ("No transcurrido").

### Resumen de ventas (V6)

- Orden: filtros → **Flujo de ventas** (Tabs: *Por mes* / *Por día* / *Crecimiento*) → 4 cards (**Vendido**, **Cobrado**,
  **Por cobrar**, **Meta del mes**) → **Lo destacado** → **Top 3 productos** (→ Productos y servicios) → Últimas ventas.
- *Por mes*: barras desde el primer registro + casillas "Meta", "Cobros" y "<año anterior>" (esta solo si ese año vendió).
  *Por día*: mes elegido o, sin mes, el mes de la fecha de corte (`use-daily-sales-view` pide `daily_sales` aparte).
  *Crecimiento*: barras verdes ▲ / rojas ▼ con la diferencia en soles (`difference`) y el % en el tooltip.
- Vendido: monto, "N ventas" y "▲ S/ X (+%) vs <mes anterior>" (% solo si `growth_pct` no es null); "<Mes> sin ventas"
  con base 0 y "Primer mes con ventas" en el primer mes. Nunca frases técnicas; explicaciones solo en la ⓘ.
- Lo destacado: proyección del mes en curso (% de meta solo si viene `goal`), mejor mes, promedio mensual y acumulado
  del año (vs año anterior solo si `previous_has_sales`). Sin ventas → "Sin ventas todavía".
- Sin la línea "Comparado con…" bajo la barra: cada comparación dice sus meses en su card.

### Regla de clic (las 11 páginas, V6 §3)

- El **tooltip** es el único lugar con valores. Clic en barra/punto/segmento = **filtra** (mes/día global o filtro local)
  y solo aparece `ChartFilterChip`: "<Mes> ✕" + "Ver reporte ↗" (si hay reporte y permiso). Sin paneles de detalle.
- Clic en una **fila** de lista/ranking/tabla = **navega** (ficha o reporte) con `RankingBarList` / `LinkedTableRow`.
  Sin destino (sin permiso, ítem libre, "Cliente varios", sin reporte) → la fila no es clickeable (sin cursor ni ›).

### Las 11 páginas (orden de widgets)

| Página | KPI | Gráfico principal | Secundarios / cierre |
|---|---|---|---|
| Resumen de ventas | Vendido, Cobrado, Por cobrar, Meta del mes (Ir a Metas →) | Flujo de ventas (Por mes / Por día / Crecimiento) | Lo destacado, top 3 productos, últimas ventas, análisis relacionados |
| Metas de ventas | Meta, vendido, faltante/excedente, cumplimiento | Vendido vs meta por mes | Avance del mes, meta anual, metas por vendedor (solo `sales.view_all`) |
| Productos y servicios | Importe de líneas, productos, servicios por unidad, categorías | Líneas 2–5 productos | Ranking del periodo + por categoría, top por mes |
| Clientes | Compradores, nuevos, recurrentes, "Cliente varios" | Compradores/nuevos/recurrentes por mes | Ranking de clientes |
| Resumen de proformas | Emitidas, cotizado, pendientes actuales, convertidas | Emitidas por mes | Estados (dona), análisis relacionados |
| Oportunidades | Pendientes vigentes, aceptadas sin venta, importe abierto, por vencer | Importe por estado | Próximas a vencer, vencidas |
| Conversión en ventas | Convertidas, tasa, aceptación, importe vinculado | Cotizado vs ventas por cohorte | Embudo, tasa mensual |
| Resumen de atención | Solicitudes, pendientes, tasa, chats abiertos | Solicitudes por mes | Estados resumidos, análisis relacionados |
| Mensajes de contacto | Recibidos, atendidos, pendientes, tasa | Recibidos vs atendidos por mes | Tipos de proyecto, estados, últimos pendientes |
| Conversaciones del chatbot | Iniciadas, abiertas hoy, cerradas, visitantes con contacto | Iniciadas por mes | Estados, opciones, últimas conversaciones |
| Satisfacción del cliente | Valoración media, opiniones | Distribución 5–1 estrellas | Valoración por mes, testimonios recientes |

### Fechas solo arriba (V5 §5)

- Ningún gráfico ni tarjeta tiene selector de año/mes/día ni texto de periodo propio. El periodo, la fecha de corte,
  la comparación y las sucursales se muestran **una sola vez** bajo la barra (`DashboardPeriodInfo`).
- Tocar una barra mensual/diaria cambia el **mes o día de la barra global** (`useCalendarSelection`); "Quitar
  selección" (en la barra) o el ✕ del chip bajo el gráfico lo limpia.

### Botones, enlaces y ⓘ (Dashboard y Reportes, V5 §5)

| Componente | Uso |
|---|---|
| `shared/ui/info-popover.tsx` → `InfoPopover` | ⓘ gris sin borde ni fondo; se abre al **clic** (Popover Radix), Enter/Espacio, Esc cierra. `tone='warning'` = ⚠ |
| `shared/ui/text-link.tsx` → `TextLink` | Acciones que **navegan** ("Ver reporte ↗", "Ir a Metas →"): texto de marca, subrayado en hover/foco, `<Link>` real |
| `shared/ui/icon-button.tsx` → `IconButton` | Acciones de solo ícono (Actualizar, Exportar, Reintentar): aspecto de botón + etiqueta en hover/foco |
| `shared/ui/icon-link-button.tsx` → `IconLinkButton` | Enlace de solo ícono en filas (›, 👁): estilo de enlace (sin fondo ni borde) + etiqueta en hover/foco |

En el dashboard: `ReportLink` (↗) y `DashboardPageLink` (→) usan `TextLink`; `RowDetailLink` (›) usa
`IconLinkButton`; `FormulaHint` y `AvailabilityHint` usan `InfoPopover`. Los KPI ponen sus enlaces al pie
(`KpiCard.footer`). Color de los enlaces: tono oscuro del amarillo institucional en claro (legible sobre blanco) y
amarillo primario en oscuro.

### Fórmulas (spec V4 §6)

`FormulaHint` lee `meta.denominators[campo]` (`shared/lib/formula.ts`): "40 %: 32 de 80 proformas", la fórmula,
moneda, comparación, vendedor y sucursales (el periodo ya está bajo la barra). `note` agrega una definición
(ej. "cliente nuevo"). Si el backend no manda la entrada, el ⓘ no se monta.

### Enlaces a reportes (`shared/lib/use-report-href.ts`)

`useReportLinkBuilder(slug)` / `useReportHref(slug, overrides?)` arman
`/reports/<slug>?preset=custom&date_from&date_to&currency&user_id&branch_ids` con el periodo del dashboard.
Overrides: `month`, `day`, `range`, `userId`, `clientId`, `productKey`, `categoryId`, `status`, `paymentMethod`,
`projectType`, `paymentStatus`, `stage`. `REPORT_URL_FILTERS` dice qué admite cada reporte (un filtro no admitido
no se agrega). Sin `reports.view` + `report_<slug>.view` no hay enlace. Fotos actuales: `first_record_date` → hoy.

### Pruebas y validación visual

No hay framework de tests en el frontend. Verificado con `npx tsc --noEmit -p .` y `npx eslint` sobre lo tocado.
**No se levantó el servidor ni se tomaron capturas.** Checklist para revisar a mano (`npm run dev`):

- [ ] Sidebar: Comercial con 4 hijos (sin Cobranzas ni Vendedores); `/dashboard/commercial/sellers?year=2025` y
      `/dashboard/commercial/collections` abren Resumen de ventas con los filtros.
- [ ] Barra: el año solo ofrece años con datos + el actual; el mes solo meses con datos; al cambiar de año el mes se
      conserva solo si tiene datos; pasar de un grupo a otro con un año sin datos vuelve al año actual.
- [ ] Gráficos mensuales empiezan en el primer mes con datos; un año anterior al primer registro → estado vacío.
- [ ] Resumen de ventas: Flujo de ventas con 3 pestañas; casillas Meta/Cobros/año anterior; "Por día" sin mes muestra
      el mes actual; Vendido con "▲ S/ X vs <mes>"; Lo destacado; top 3 productos; sin frases técnicas.
- [ ] Clic en barra → solo chip "<Mes> ✕" + "Ver reporte ↗" (sin panel); clic en fila → navega; fila sin destino sin cursor ni ›.
- [ ] Ningún gráfico tiene select de mes/día; tocar una barra cambia la barra global; el ✕ del chip lo limpia.
- [ ] ⓘ se abre al clic y con teclado (Tab + Enter), se cierra con Esc; no se abre con hover.
- [ ] "Ver reporte ↗", "Ir a Metas →", "Ir a Conversiones" se ven como texto enlace; Actualizar/Exportar como botón;
      › y 👁 de las filas sin fondo de botón y con etiqueta al pasar el mouse.
- [ ] Metas por vendedor solo con `sales.view_all` o superadmin.
- [ ] Enlaces de pendientes/oportunidades abren el reporte desde la fecha del primer registro.

---

## 10. Módulo Reportes (`features/reports`)

Contrato: **Reportes V3** (backend Laravel). Una página por reporte, hijos del acordeón **Reportes** (sidebar ›
General); no hay barra de pestañas ni `?tab=`. Cada página tiene su título, breadcrumb, filtros y guard.

| Página (`/reports/<slug>`) | Sidebar | Reporte del backend | Filtros específicos (además de periodo y moneda) |
|---|---|---|---|
| `ventas` | Ventas | `sales-register` | cliente, estado (`GUARDADA` / `EMITIDA` / `ANULADA`), **estado de pago** (`payment_status`, V4), vendedor, sucursales |
| `clientes` | Clientes | `sales-by-client` | cliente, vendedor, sucursales |
| `productos` | Productos y servicios | `sales-by-product` | cliente, producto (`product_service_id`), categoría, vendedor, sucursales |
| `pagos` | Pagos recibidos | `payments` | cliente, método de pago, vendedor, sucursales |
| `cuentas-por-cobrar` | Cuentas por cobrar | `receivables` | cliente, vendedor, sucursales (**sin "desde"**: solo "Ventas emitidas hasta") |
| `proformas` | Proformas | `proformas` | cliente, estado efectivo (incluye `VENCIDA`), **etapa** (`stage`, V4), vendedor de proformas, sucursales |
| `mensajes` | Mensajes | `contact-messages` | estado, tipo de proyecto (sin moneda / vendedor / sucursal) |
| `vendedores` | Vendedores | `sales-by-seller` | cliente, vendedor, sucursales |

"Pagos recibidos" y "Cuentas por cobrar" forman el grupo **Pagos y cobranzas**: el sidebar solo tiene 2 niveles,
así que son dos hijos seguidos del acordeón y el breadcrumb muestra el grupo
(`Inicio › Reportes › Pagos y cobranzas › Cuentas por cobrar`).

**Permisos**: cada página exige `reports.view` (acordeón) **y** `report_<slug>.view` (route-permissions usa el
permiso del acordeón como `parentPermission`; `ReportPageView` lo vuelve a revisar). El filtro de vendedor solo
aparece con `sales.view_all` (proformas: `proformas.view_all` + `sales.view_all` para el selector); sin él no se
envía `user_id`. Exportar pide `report_<slug>.export` (ver `ROLES_Y_PERMISOS.md` §7).

**Redirecciones legacy** (conservan la query): `/reports?tab=x&…` → `/reports/x?…`;
`/reports?tab=pagos&vista=saldos` y `/reports/pagos?vista=saldos` → `/reports/cuentas-por-cobrar`;
`/reports/pagos?vista=recibidos` → `/reports/pagos`. `/reports` sin pestaña abre el primer reporte permitido.

### URL de la página

Mismos nombres que la API (contrato §8): `date_from`, `date_to`, `currency`, `user_id`, `branch_ids` (CSV `1,2` o
`branch_ids[]`), `client_id`, `status`, `product_service_id`, `category_id`, `payment_method`, `project_type`,
`payment_status` (ventas, V4), `stage` (proformas, V4), `page`, `per_page`, más `preset` (UI; con fechas explícitas va `preset=custom` para que no se recalculen).
`lib/report-url.ts` → `parseReportUrl()` lee **solo los filtros que el reporte admite** (el resto se ignora) y
`buildReportUrlQuery()` vuelve a escribir la URL (`history.replaceState`) en cada consulta: se puede compartir.

### Estructura

```
features/reports/
├── model/report.dto.ts         # Contrato V3: universe, notes, totals, page_totals, table_meta, receivable_*, ReportFileDto
├── model/report-filters.ts     # Estado de filtros de la UI (period + específicos) y paginación
├── data/reports.config.ts      # Por reporte: descripción, moneda, dateMode, filters[], statusOptions, nullCellLabels
├── data/report-pages.ts        # REPORT_PAGES (slug → reporte, título, grupo) y getLegacyReportSlug()
├── data/report-options.ts      # Estados, estados de pago, etapas, métodos de pago y tipos de proyecto que acepta el backend
├── lib/build-report-params.ts  # Filtros → ReportRequestDto (solo lo que el reporte admite)
├── lib/report-url.ts           # URL ↔ filtros
├── lib/use-report-page.ts      # Hook coordinador: URL → store, consulta con debounce, URL sincronizada
├── lib/use-report-blocks.ts    # useCan de kpis / charts / table / detail / export
├── lib/chart-filter.ts         # Qué dona sirve de filtro (by_status / by_method / by_project_type)
├── services/reports.service.ts # get / getDetail / download (lee headers X-Report-*)
├── stores/useReportStore.ts    # report, filters, pagination, data; init / setPeriod / setFilter / load / exportFile / reset
└── ui/
    ├── report-page-view.tsx    # Guard de pantalla → report-page-content.tsx (composición)
    ├── report-filters.tsx      # Periodo (o "emitidas hasta") + filters/report-specific-filter.tsx por cada filtro
    ├── report-panel.tsx        # universo y avisos → alcance → KPIs → gráficos → tabla paginada
    ├── report-universe.tsx, report-scope.tsx, report-kpis.tsx, report-charts.tsx, report-chart-filter-chips.tsx
    ├── report-table.tsx + table/ (acciones de fila, totales, subtotal de página, paginación, resumen)
    └── report-export-buttons.tsx
```

### Reglas del contrato V3 en pantalla

- **`universe` y `notes`** siempre visibles (texto informativo arriba del resultado). En Cuentas por cobrar se rotula
  **"Saldo actual al {receivable_as_of}"** y "ventas emitidas hasta {issued_up_to}"; no existe selector "desde"
  (`date_from` no se envía).
- **Alcance aplicado** (`report-scope.tsx`): vendedor y sucursales salen de `data.filters` (lo que aplicó el servidor),
  no de lo pedido. `branch_ids: []` = sucursal fuera del alcance → sin datos (las `notes` lo explican).
- **Totales**: la fila **TOTALES** usa `totals` (globales de toda la consulta). "Subtotal de la página" usa
  `page_totals` y solo aparece con varias páginas o si `table_meta.truncated`.
- **Paginación backend**: la pantalla siempre pide `page` / `per_page` (25 / 50 / 100 / 200; defecto 50).
  "Mostrando X–Y de N registros" sale de `table_meta`. Si `truncated` se muestra el aviso "Se muestran X de N…".
  Una `page` mayor que `last_page` (URL vieja) salta a la última.
- **null ≠ 0**: KPI null → "—" con "Sin registros" / "Sin base para calcular"; celdas null → "—" o el texto de
  `nullCellLabels` (`quantity` null en productos = **"Unidades mixtas"**; meta no comparable en vendedores).
- **Gráficos**: los mismos genéricos (`line`/`bar` → `SeriesChart`, `bar_horizontal` → `BarListChart`, `donut` →
  `DonutChart`, `funnel` → barras con % sobre la primera etapa). Las donas cuyos puntos traen `key` (estado, método,
  tipo de proyecto) muestran chips "Filtrar:" que aplican ese filtro al mismo reporte (solo valores válidos).
- **Tabla**: ▸/▾ carga el detalle al expandir (`useReportDetailStore`, por `reporte:id`, con los mismos filtros) y
  👁 abre el registro según `row.link` (`lib/report-links.ts`). En el celular, tarjetas apiladas.
- **Exportar Excel / PDF** (solo ícono, con tooltip): con `report_<slug>.export` **y** `kpis` o `table` (si no, el
  backend responde 403 "No hay nada que exportar"). Usa los mismos filtros de la pantalla sin `page` / `per_page`.
  Lee `X-Report-Rows-Total`, `X-Report-Rows-Exported` y `X-Report-Truncated`: si el archivo es parcial muestra un
  aviso "Archivo PARCIAL: se exportaron X de N filas…". El nombre sale de `Content-Disposition`.
- Consulta automática al cambiar un filtro (debounce 400 ms; un filtro nuevo vuelve a la página 1); ↻ fuerza la
  recarga. Las respuestas viejas se descartan (`lastRequestId`) y al salir de la página el store se limpia.

### Agregar un filtro o un reporte

1. Backend: que el reporte lo admita (contrato §3).
2. `data/reports.config.ts`: agregar la key en `filters` (o una entrada nueva en `REPORTS` + `REPORT_PAGES`).
3. Si es un filtro nuevo: campo en `model/report-filters.ts`, lectura/escritura en `lib/report-url.ts`, envío en
   `lib/build-report-params.ts` y su control en `ui/filters/report-specific-filter.tsx`.
4. Si el dashboard debe enlazarlo: agregarlo en `REPORT_URL_FILTERS` de `features/dashboard/shared/lib/use-report-href.ts`.

**Filtros V4 para los enlaces del dashboard**: `payment_status` (`PENDIENTE` | `PARCIAL` | `PAGADO`, estado de pago
ACTUAL) en Ventas y `stage` (`accepted_or_converted` | `converted_with_sale` | `accepted_without_sale`) en Proformas.
Se leen de la URL, se muestran como filtro (Estado de pago / Etapa) y se envían al API; un valor inválido se ignora.

---

## 11. Ventas, vendedores y metas

### Realizar venta (`/sales/create`, `/sales/edit/[id]`)

Pantalla tipo caja (`features/sales/ui/pos/*`). Todo el borrador vive en **un solo store**
(`stores/useSalePosStore.ts`) y se envía en **una sola petición**: `POST /v1/intranet/sales/full`
(crear y emitir) o `PUT /v1/intranet/sales/{id}/full` (editar una venta GUARDADA). Los cálculos (descuento por
línea, IGV, redondeo a 2 decimales por línea) están en `lib/sale-pos/calculate.ts` y replican al backend.

- Atajos: **F2** producto, **F3** cliente, **F4** importar proforma, **Ctrl+Enter** emitir, **Supr** quitar línea.
- "Emitir venta" siempre pide confirmación (resumen de cliente, comprobante, total y pago) y al terminar muestra un
  toast con la acción "Ver" y deja la pantalla limpia para la siguiente venta.
- Proforma → venta: desde la proforma ACEPTADA ("Convertir en venta") se abre `/sales/create?proforma={id}`, que usa
  `GET /v1/intranet/proformas/{id}/sale-draft`.
- Métodos de pago: lista fija `SALE_PAYMENT_METHODS` en `features/sale-payments/data/data.ts`.

### Vendedores (`features/sellers`)

Cada venta y proforma guarda su vendedor (`user_id`, y el API devuelve `seller_name`).

| Permiso | Qué habilita |
|---|---|
| `sales.view_all` | Ver ventas de todos, columna + filtro "Vendedor" en el listado, y en el POS el selector "Vendedor" (por defecto el usuario de la sesión; se envía `user_id`) |
| `proformas.view_all` | Igual para proformas (filtro por vendedor) |

Sin `*.view_all` el backend solo devuelve los registros propios. El selector reutilizable es
`<SellerSelect value onValueChange showAll? />` de `@/features/sellers` (datos: `GET /v1/intranet/sellers`, cacheados
en `useSellerSelectStore`). Muéstralo solo con `useCan('sales.view_all')`, porque ese endpoint exige el permiso.

### Metas de venta (`/sale-goals`, `features/sale-goals`)

Página propia en el grupo **Ventas** del sidebar (ya no está dentro de Configuración de Ventas). Se elige año y
moneda; la card **Meta general del negocio** edita los 12 meses de `user_id = null` y **Metas por vendedor** permite
elegir un vendedor y editar su grilla. Cada card guarda con `PUT /v1/intranet/sale-goals` (`user_id` null o el del
vendedor); un mes vacío o en 0 borra la meta de ese mes. Se cargan todas con
`GET /v1/intranet/sale-goals?year=&currency=&user_id=all`.

Permisos: `sale_goals.view` (entrar; lo pide el guard por la URL del sidebar) y `sale_goals.update` (guardar; sin él
la página queda en solo lectura). Las metas por vendedor además necesitan `sales.view_all` (lista de vendedores).

---

## 12. Convenciones

- Componentes de feature con `'use client'`; páginas de `app/` como Server Components.
- Textos de UI en español; identificadores de código en inglés.
- Solo utilidades de Tailwind; alias `@/*` → `src/*`.
- Sin `any`, salvo en `catch (error: any)` y en el acceso a errores de Axios.
- Comentarios en español explicando el **por qué** de las decisiones.
