# Guía de pantallas de la intranet

Una consulta rápida para cuando haya que crear una pantalla y no recuerdes cómo: **página nueva,
conectarla al sidebar, listado (tabla), formulario, detalle, modales y alertas**.

Cada componente se explica primero **con datos fijos (hardcodeados)** y después **con datos de la
API**. Todas las rutas son links: haz clic (o Ctrl+clic en VS Code) para abrir el archivo real.

El módulo de referencia es **roles** ([src/features/roles/](src/features/roles/)). Para formularios
con carga desde la API se usa **web-alerts** ([src/features/web-alerts/](src/features/web-alerts/)).

> Para proteger páginas con permisos: [ROLES_Y_PERMISOS.md](ROLES_Y_PERMISOS.md).
> Reglas generales del proyecto: [CLAUDE.md](CLAUDE.md).

---

## Índice

0. [Archivos de referencia](#0-archivos-de-referencia)
1. [Crear una página nueva](#1-crear-una-página-nueva)
2. [Conectar una página al sidebar](#2-conectar-una-página-al-sidebar)
3. [Listado (tabla)](#3-listado-tabla)
4. [Formulario (crear y editar)](#4-formulario-crear-y-editar)
5. [Detalle](#5-detalle)
6. [Modales de shadcn (Dialog y Sheet)](#6-modales-de-shadcn-dialog-y-sheet)
7. [Modal con tabla (ModalSelect)](#7-modal-con-tabla-modalselect)
8. [SweetAlert2 y toasts](#8-sweetalert2-y-toasts)
9. [Checklist de un módulo completo](#9-checklist-de-un-módulo-completo)

---

## 0. Archivos de referencia

| Si buscas… | Mira este archivo |
|---|---|
| Página de listado | [roles/page.tsx](<src/app/(intranet)/roles/page.tsx>) |
| Página de crear | [roles/create/page.tsx](<src/app/(intranet)/roles/create/page.tsx>) |
| Página de editar | [roles/edit/\[id\]/page.tsx](<src/app/(intranet)/roles/edit/[id]/page.tsx>) |
| Página de detalle | [roles/\[id\]/page.tsx](<src/app/(intranet)/roles/[id]/page.tsx>) |
| Esqueleto de carga de una ruta | [roles/loading.tsx](<src/app/(intranet)/roles/loading.tsx>) |
| Tabla con filtros y paginación | [roles-table.tsx](src/features/roles/ui/list/roles-table.tsx) · [web-alerts-table.tsx](src/features/web-alerts/ui/list/web-alerts-table.tsx) |
| Columnas | [roles-columns.tsx](src/features/roles/ui/list/roles-columns.tsx) · [web-alerts-columns.tsx](src/features/web-alerts/ui/list/web-alerts-columns.tsx) |
| Menú ⋯ de cada fila | [roles-row-actions.tsx](src/features/roles/ui/list/roles-row-actions.tsx) |
| Tabla sin paginación | [sections-group-table.tsx](src/features/sections/ui/list/sections-group-table.tsx) |
| Formulario simple | [role-form.tsx](src/features/roles/ui/form/role-form.tsx) |
| Formulario que carga desde la API al editar | [web-alert-form.tsx](src/features/web-alerts/ui/form/web-alert-form/web-alert-form.tsx) |
| Formulario con select de la API | [client-form.tsx](src/features/clients/ui/form/client-form.tsx) |
| Detalle | [role-detail.tsx](src/features/roles/ui/detail/role-detail.tsx) |
| Breadcrumb + botón volver | [roles-breadcrumb.tsx](src/features/roles/ui/roles-breadcrumb.tsx) |
| Botón "Nuevo" del listado | [roles-primary-buttons.tsx](src/features/roles/ui/roles-primary-buttons.tsx) |
| Modal con formulario | [category-quick-create-dialog.tsx](src/features/categories/ui/category-quick-create-dialog.tsx) |
| Modal con tabla | [role-modal-select-example.tsx](src/features/roles/ui/role-modal-select-example.tsx) · [client-picker-modal.tsx](src/features/clients/ui/client-picker-modal.tsx) |
| Panel lateral (Sheet) | [images-grid.tsx:367](src/features/images/ui/list/images-grid.tsx#L367) |
| DTOs | [roleget.dto.ts](src/features/roles/model/roleget.dto.ts) · [rolepost.dto.ts](src/features/roles/model/rolepost.dto.ts) · [roleput.dto.ts](src/features/roles/model/roleput.dto.ts) |
| Schema Zod + datos fijos | [schema.ts](src/features/roles/data/schema.ts) · [data.ts](src/features/roles/data/data.ts) |
| Endpoints y service | [roles.endpoint.ts](src/features/roles/services/roles.endpoint.ts) · [roles.service.ts](src/features/roles/services/roles.service.ts) |
| Stores | [useRoleListStore.ts](src/features/roles/stores/useRoleListStore.ts) · [useRoleFormStore.ts](src/features/roles/stores/useRoleFormStore.ts) · [useRoleDeleteStore.ts](src/features/roles/stores/useRoleDeleteStore.ts) · [useRoleSelectStore.ts](src/features/roles/stores/useRoleSelectStore.ts) · [useRoleModalSelectStore.ts](src/features/roles/stores/useRoleModalSelectStore.ts) |
| Menú lateral | [sidebar-data.ts](src/shared/config/sidebar-data.ts) · [nav-types.ts](src/shared/config/nav-types.ts) |
| Rutas que exigen sesión | [middleware.ts](src/middleware.ts#L11) |
| Permiso de cada ruta | [route-permissions.ts](src/shared/config/route-permissions.ts) |
| SweetAlert2 | [swal.ts](src/shared/lib/swal.ts) |
| Toasts | [toast.ts](src/shared/lib/toast.ts) |
| Errores 422 → campos | [api-errors.ts](src/shared/lib/api-errors.ts) |
| Componentes shadcn | [src/shared/ui/](src/shared/ui/) |
| Componentes de tabla | [src/shared/ui/data-table/](src/shared/ui/data-table/) |

---

## 1. Crear una página nueva

### 1.1 Las dos carpetas

| Carpeta | Qué va | Regla |
|---|---|---|
| [src/app/(intranet)/](<src/app/(intranet)/>) | **Las rutas.** Cada carpeta es una URL. Solo colocan piezas | Sin lógica, sin `'use client'` |
| [src/features/](src/features/) | **Todo lo demás**: componentes, stores, services, tipos | Los componentes llevan `'use client'` |

Las rutas dentro de `(intranet)` ya tienen el sidebar, el header y la verificación de sesión (lo pone
[layout-client.tsx](<src/app/(intranet)/layout-client.tsx>)). El `(intranet)` entre paréntesis **no**
aparece en la URL.

### 1.2 Las rutas de un módulo

```
src/app/(intranet)/products/
├── page.tsx                 → /products            (listado)
├── loading.tsx              → esqueleto mientras carga la ruta (opcional)
├── create/
│   └── page.tsx             → /products/create     (formulario nuevo)
├── edit/
│   └── [id]/
│       └── page.tsx         → /products/edit/5     (formulario editar)
└── [id]/
    └── page.tsx             → /products/5          (detalle)
```

`[id]` es un segmento dinámico: lo que venga en esa parte de la URL llega como `params.id` (string).

### 1.3 La página base

Ejemplo real: [roles/page.tsx](<src/app/(intranet)/roles/page.tsx>).

```tsx
import type { Metadata } from 'next'
import { Header } from '@/widgets/header/header'
import { ProductsPrimaryButtons } from '@/features/products/ui/products-primary-buttons'
import { ProductsTable } from '@/features/products/ui/list/products-table'

export const metadata: Metadata = { title: 'Productos' }   // título de la pestaña del navegador

export default function ProductsPage() {
  return (
    <>
      <Header fixed title="Productos" />                     {/* barra superior */}
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Productos</h2>
            <p className="text-[13px] text-muted-foreground">Gestión de productos</p>
          </div>
          <ProductsPrimaryButtons />                          {/* botón "Nuevo producto" */}
        </div>
        <ProductsTable />                                     {/* el contenido */}
      </main>
    </>
  )
}
```

### 1.4 Página con `[id]` (editar o detalle)

En Next 16 `params` es una **promesa**: hay que hacer la función `async` y usar `await`.

```tsx
export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <Header fixed title="Editar producto" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <ProductsBreadcrumb currentPage="Editar producto" />
        <ProductForm mode="edit" id={id} />
      </main>
    </>
  )
}
```

Ejemplos: [edit/\[id\]/page.tsx](<src/app/(intranet)/roles/edit/[id]/page.tsx>) ·
[\[id\]/page.tsx](<src/app/(intranet)/roles/[id]/page.tsx>).

### 1.5 Piezas que acompañan a la página

| Pieza | Para qué | Ejemplo |
|---|---|---|
| `Header` | Barra superior con título, buscador y usuario | [header.tsx](src/widgets/header/header.tsx) |
| `XxxPrimaryButtons` | Botón "Nuevo" (se oculta sin permiso `create`) | [roles-primary-buttons.tsx](src/features/roles/ui/roles-primary-buttons.tsx) |
| `XxxBreadcrumb` | "Inicio / Roles / Editar" + botón volver | [roles-breadcrumb.tsx](src/features/roles/ui/roles-breadcrumb.tsx) |
| `loading.tsx` | Esqueleto mientras Next carga la ruta | [roles/loading.tsx](<src/app/(intranet)/roles/loading.tsx>) |

---

## 2. Conectar una página al sidebar

Todo el menú está en **un solo archivo**: [sidebar-data.ts](src/shared/config/sidebar-data.ts) (los
grupos empiezan en [la línea 167](src/shared/config/sidebar-data.ts#L167)). Los tipos están en
[nav-types.ts](src/shared/config/nav-types.ts).

### 2.1 Estructura del menú

```
navGroups                       ← grupos con título ("Empresa", "Administración"…)
└── items                       ← cada entrada del grupo
    ├── link simple             { title, url, icon }
    └── acordeón                { title, icon, items: [ sub-items ] }
        └── sub-item            { title, url, icon }
```

### 2.2 Página SIN roles ni permisos (la ve cualquier usuario logueado)

Son **dos pasos**, y el segundo es fácil de olvidar.

**Paso 1 — el item del menú, sin `permission`:**

```ts
// src/shared/config/sidebar-data.ts
import { Package } from 'lucide-react'

{
  title: 'Empresa',
  items: [
    // …
    { title: 'Productos', url: '/products', icon: Package },   // ← sin "permission"
  ],
},
```

Sin `permission`, el item se muestra a todos y la página queda **libre**
([route-permissions.ts:115](src/shared/config/route-permissions.ts#L115)): `RoutePermissionGuard`
no bloquea nada.

**Paso 2 — exigir sesión iniciada:** agrega la ruta a `PROTECTED_PREFIXES` en
[middleware.ts](src/middleware.ts#L11):

```ts
const PROTECTED_PREFIXES = [
  '/dashboard',
  // …
  '/products',     // ← cubre /products, /products/create, /products/edit/5, /products/5
]
```

> ⚠️ **Si no haces el paso 2**, la página se puede abrir sin haber iniciado sesión.

> Excepción: si pones el item **dentro de un acordeón que tiene `permission`**, el permiso del
> acordeón se sigue exigiendo.

### 2.3 Página CON permisos

Igual que arriba, pero el item lleva `permission`:

```ts
{ title: 'Productos', url: '/products', permission: 'products.view', icon: Package },
```

Con eso, automáticamente:
- el item solo se ve si el usuario tiene `products.view`;
- `/products/create` exige `products.create`, `/products/edit/5` exige `products.update`, y
  `/products` o `/products/5` exigen `products.view`.

La key la define el backend. Detalle completo: [ROLES_Y_PERMISOS.md](ROLES_Y_PERMISOS.md).

### 2.4 Link dentro de un acordeón

Ejemplo real: "Gestión de Usuarios" ([sidebar-data.ts:293](src/shared/config/sidebar-data.ts#L293)).

```ts
{
  title: 'Catálogo',          // texto del acordeón
  icon: Package,
  items: [
    { title: 'Productos',  url: '/products',   icon: Package },
    { title: 'Categorías', url: '/categories', icon: Tag },
  ],
},
```

### 2.5 Grupo nuevo

```ts
navGroups: [
  // …
  {
    title: 'Inventario',      // título gris del bloque
    items: [
      { title: 'Productos', url: '/products', icon: Package },
    ],
  },
],
```

### 2.6 Opciones de un item

| Propiedad | Para qué |
|---|---|
| `title` | Texto del menú |
| `url` | Ruta (solo links y sub-items; los acordeones no llevan) |
| `icon` | Icono de [lucide.dev/icons](https://lucide.dev/icons): `import { Package } from 'lucide-react'` |
| `permission` | `'xxx.view'` o `['a.view', 'b.view']` (basta con uno) |
| `superadminOnly` | `true` = solo el superadmin |
| `badge` | Etiqueta al lado del texto, ej. `'Nuevo'` |

### 2.7 Página que NO aparece en el menú

Si la página no va en el sidebar **pero necesita permiso**, agrégala en `EXTRA_ROUTES`
([route-permissions.ts:47](src/shared/config/route-permissions.ts#L47)):

```ts
const EXTRA_ROUTES: RouteRule[] = [
  { url: '/furniture-images', permission: 'furnitures.view' },
  { url: '/products-history', permission: 'products.view' },   // ← nueva
]
```

Si no necesita permiso, no la agregues ahí: solo crea la página y súmala a `PROTECTED_PREFIXES`.

---

## 3. Listado (tabla)

### 3.1 Las dos piezas: shadcn y TanStack Table

| Pieza | Qué hace | Dónde está |
|---|---|---|
| **shadcn/ui** | Solo **estilo**. Son etiquetas HTML (`<table>`, `<tr>`, `<td>`, `<input>`) con clases de Tailwind. No sabe nada de tus datos. | [src/shared/ui/](src/shared/ui/) (el código está copiado en el proyecto) |
| **TanStack Table** (`@tanstack/react-table`) | La **lógica**: qué columnas hay, qué filas, qué va en cada celda, la selección, el orden y la paginación. **No dibuja nada.** | Paquete npm. Lo usas en `-columns.tsx` y `-table.tsx` |

shadcn **no es una librería que se instala**: su código se copia dentro del proyecto. Por ejemplo,
`TableCell` en [table.tsx](src/shared/ui/table.tsx) es solo un `<td>` con clases:

```tsx
function TableCell({ className, ...props }) {
  return <td className={cn('p-2 align-middle whitespace-nowrap', className)} {...props} />
}
```

Los nombres de las columnas y los valores **no están ahí**: están en `-columns.tsx`.

**Componentes de shadcn más usados:**

| Componente | Archivo | Equivale a |
|---|---|---|
| `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` | [table.tsx](src/shared/ui/table.tsx) | `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` |
| `Input` | [input.tsx](src/shared/ui/input.tsx) | `<input>` |
| `Textarea` | [textarea.tsx](src/shared/ui/textarea.tsx) | `<textarea>` |
| `Select` y sus partes | [select.tsx](src/shared/ui/select.tsx) | `<select>` + `<option>` (hecho con Radix) |
| `Button` | [button.tsx](src/shared/ui/button.tsx) | `<button>` con variantes (`default`, `outline`, `ghost`, `destructive`) |
| `Badge` | [badge.tsx](src/shared/ui/badge.tsx) | Etiqueta pequeña de color |
| `Checkbox`, `Switch` | [checkbox.tsx](src/shared/ui/checkbox.tsx) · [switch.tsx](src/shared/ui/switch.tsx) | Casilla / interruptor |
| `Card`, `CardHeader`, `CardTitle`, `CardContent` | [card.tsx](src/shared/ui/card.tsx) | Caja con borde |
| `Tooltip` | [tooltip.tsx](src/shared/ui/tooltip.tsx) | Texto al pasar el mouse |
| `Dialog`, `Sheet` | [dialog.tsx](src/shared/ui/dialog.tsx) · [sheet.tsx](src/shared/ui/sheet.tsx) | Modal centrado / panel lateral |

### 3.2 Archivos del listado

```
features/products/
├── model/productget.dto.ts          ← forma EXACTA de la API (GET)
├── data/schema.ts                   ← forma limpia que usa la pantalla (tipo Product)
├── data/data.ts                     ← opciones fijas de selects, colores de badges
├── services/products.endpoint.ts    ← URLs
├── services/products.service.ts     ← funciones axios
├── stores/useProductListStore.ts    ← lista + filtros + paginación (Zustand)
└── ui/list/
    ├── products-table.tsx           ← filtros + tabla + paginación
    ├── products-columns.tsx         ← LAS COLUMNAS: títulos y valores
    └── products-row-actions.tsx     ← menú ⋯ de cada fila
```

**Recorrido de los datos:**

```
API ─► service ─► store (mapProductFromApi) ─► items[]
                                                   │
                 products-columns.tsx ─────────────┤
                                                   ▼
                              useReactTable({ columns, data: items })
                                                   │
                                                   ▼
                       <Table>/<TableRow>/<TableCell> (shadcn, solo estilo)
```

| Si quieres… | Tocas… |
|---|---|
| Agregar, quitar o cambiar una columna | `-columns.tsx` |
| Agregar un filtro | `-table.tsx` + `model/*get.dto.ts` + backend |
| Cambiar cómo se traduce un campo de la API | store (`mapXFromApi`) + `data/schema.ts` |
| Cambiar la URL de la API | `services/*.endpoint.ts` |

### 3.3 Tabla mínima con datos fijos

Sin API, sin store, sin paginación. Sirve para entender la mecánica.

**Columnas — `products-columns.tsx`:**

```tsx
'use client'

import { type ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/badge'

// La forma de UNA fila (con API, este tipo va en data/schema.ts)
export type Product = {
  id: number
  name: string
  price: number
  stateValue: number // 1 = activo, 0 = inactivo
}

// Cada objeto del arreglo es UNA columna
export const productsColumns: ColumnDef<Product>[] = [
  {
    id: 'name',
    header: 'Nombre',                          // ← título de la columna
    cell: ({ row }) => row.original.name,      // ← valor de cada celda
  },
  {
    id: 'price',
    header: () => <span className="text-xs">Precio</span>, // el título también puede ser JSX
    cell: ({ row }) => `S/ ${row.original.price.toFixed(2)}`,
  },
  {
    id: 'state',
    header: 'Estado',
    cell: ({ row }) =>
      row.original.stateValue === 1
        ? <Badge variant="outline">Activo</Badge>
        : <Badge variant="secondary">Inactivo</Badge>,
  },
]
```

- `header` es lo que se ve en el encabezado.
- `cell` se ejecuta **una vez por cada fila**. `row.original` es el objeto de esa fila.

**Tabla — `products-table.tsx`:**

```tsx
'use client'

import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { productsColumns, type Product } from './products-columns'

const PRODUCTS: Product[] = [
  { id: 1, name: 'Mesa de roble',    price: 850,  stateValue: 1 },
  { id: 2, name: 'Silla tallada',    price: 220,  stateValue: 1 },
  { id: 3, name: 'Ropero 3 puertas', price: 1450, stateValue: 0 },
]

export function ProductsTable() {
  // TanStack junta datos + columnas. Todavía no dibuja nada.
  const table = useReactTable({
    data: PRODUCTS,
    columns: productsColumns,
    getCoreRowModel: getCoreRowModel(), // obligatorio siempre
  })

  // shadcn dibuja lo que TanStack calculó
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((h) => (
                <TableHead key={h.id}>
                  {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={productsColumns.length} className="h-20 text-center text-muted-foreground">
                No hay productos.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
```

**Clave:** el bloque `<Table>…</Table>` es **siempre el mismo** en todos los módulos y no se toca
para agregar o quitar columnas. `flexRender(algo, contexto)` muestra `algo` si es texto, o lo ejecuta
si es una función y muestra lo que devuelve.

### 3.4 Tabla con datos de la API

Para pasar de `PRODUCTS` (fijo) a datos reales se agregan 5 archivos.

**DTO — `model/productget.dto.ts`** (copia exacta de la API). Ejemplo:
[roleget.dto.ts](src/features/roles/model/roleget.dto.ts).

```ts
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'

/** Lo que se manda en el GET (los filtros). */
export type ProductListRequestDto = {
  search?: string
  state?: number
  per_page?: number
  page?: number
}

/** Un producto tal como lo manda la API. */
export type ProductApiItem = {
  id_product: number
  product_name: string
  product_price: number
  product_state: number
}

export type ProductListResponseDto = {
  success: boolean
  status: number
  message: string
  data: ProductApiItem[]
  links: LinksPaginationType
  meta: MetaPaginationType // current_page, last_page, per_page, total, from, to
}
```

**Schema — `data/schema.ts`** (forma limpia de la pantalla). Ejemplo:
[web-alerts schema.ts](src/features/web-alerts/data/schema.ts).

```ts
import { z } from 'zod'

export const productSchema = z.object({
  id: z.number(),
  name: z.string(),
  price: z.number(),
  stateValue: z.number(),
})

export type Product = z.infer<typeof productSchema>
```

Luego en `products-columns.tsx` borra el `type Product` y usa
`import type { Product } from '../../data/schema'`.

**Endpoint y service — `services/`.** Ejemplo:
[roles.endpoint.ts](src/features/roles/services/roles.endpoint.ts) ·
[roles.service.ts](src/features/roles/services/roles.service.ts).

```ts
// products.endpoint.ts
export const PRODUCTS_ENDPOINTS = {
  v1: {
    get:     '/v1/intranet/product',
    getById: (id: number) => `/v1/intranet/product/${id}`,
    post:    '/v1/intranet/product',
    put:     (id: number) => `/v1/intranet/product/${id}`,
    patch:   (id: number) => `/v1/intranet/product/${id}`,
    delete:  (id: number) => `/v1/intranet/product/${id}`,
  },
}
```

```ts
// products.service.ts
import apiClient from '@/shared/api/apiClient'
import { PRODUCTS_ENDPOINTS } from './products.endpoint'
import type { ProductListRequestDto, ProductListResponseDto } from '../model/productget.dto'

export const productsService = {
  getList: async (param: ProductListRequestDto): Promise<ProductListResponseDto> => {
    // No manda los filtros vacíos (undefined, null o '')
    const params = Object.fromEntries(
      Object.entries(param).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    )
    const { data } = await apiClient.get<ProductListResponseDto>(PRODUCTS_ENDPOINTS.v1.get, { params })
    return data
  },
}
```

[apiClient.ts](src/shared/api/apiClient.ts) ya agrega el token y la URL base.

**Store — `stores/useProductListStore.ts`.** Ejemplo:
[useWebAlertListStore.ts](src/features/web-alerts/stores/useWebAlertListStore.ts).

```ts
import { create } from 'zustand'
import { productsService } from '../services/products.service'
import type { ProductListRequestDto, ProductApiItem } from '../model/productget.dto'
import type { LinksPaginationType } from '@/shared/type/linksPagination.type'
import type { MetaPaginationType } from '@/shared/type/metaPagination.type'
import type { Product } from '../data/schema'

type State = {
  hasLoaded: boolean
  isInitialLoading: boolean
  isFetching: boolean
  isError: boolean
  message: string | null
  items: Product[]
  links: LinksPaginationType | null
  meta: MetaPaginationType | null
  filters: ProductListRequestDto
}

type Action = {
  load: (params?: ProductListRequestDto) => Promise<boolean>
  reset: () => void
}

const defaultFilters: ProductListRequestDto = { page: 1, per_page: 10, search: '', state: undefined }

/** Traduce un producto de la API a la forma de la pantalla. */
export const mapProductFromApi = (item: ProductApiItem): Product => ({
  id: item.id_product,
  name: item.product_name,
  price: item.product_price,
  stateValue: item.product_state,
})

export const useProductListStore = create<State & Action>((set, get) => ({
  hasLoaded: false, isInitialLoading: false, isFetching: false,
  isError: false, message: null, items: [], links: null, meta: null,
  filters: defaultFilters,

  // load({ search: 'mesa' }) → junta con los filtros que ya había y pide la lista
  // load()                   → vuelve a pedir con los mismos filtros (refrescar)
  load: async (params = {}) => {
    if (get().isFetching) return false
    const nextFilters = { ...get().filters, ...params }
    set({ filters: nextFilters, isFetching: true })
    try {
      const response = await productsService.getList(nextFilters)
      if (!response.success) throw new Error(response.message)
      set({
        hasLoaded: true, isInitialLoading: false, isFetching: false, isError: false,
        message: response.message,
        items: response.data.map(mapProductFromApi),
        links: response.links, meta: response.meta,
      })
      return true
    } catch (error: any) {
      set({
        hasLoaded: true, isInitialLoading: false, isFetching: false, isError: true,
        message: error?.response?.data?.message ?? error?.message ?? 'Error al cargar.',
      })
      return false
    }
  },

  reset: () => set({ hasLoaded: false, isFetching: false, isError: false, message: null, items: [], meta: null, filters: defaultFilters }),
}))
```

**La tabla, ahora con la API:**

```tsx
'use client'

import { useEffect } from 'react'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ErrorState } from '@/widgets/error/error-state'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import { useProductListStore } from '../../stores/useProductListStore'
import { productsColumns } from './products-columns'

export function ProductsTable() {
  const { items, hasLoaded, isInitialLoading, isFetching, isError, message, load, reset } = useProductListStore()

  useEffect(() => { void load() }, [])      // al entrar, se pide la lista

  const table = useReactTable({
    data: items,                            // ← antes era PRODUCTS
    columns: productsColumns,
    getCoreRowModel: getCoreRowModel(),
  })

  // Primera carga: spinner de página completa
  if (!hasLoaded && !isInitialLoading) return <CircleProgressIndicatorPage />

  // Falló la API
  if (isError) {
    return (
      <ErrorState
        isPrimaryLoading={isFetching}
        title="Error al cargar los productos"
        message={message?.toString()}
        primaryLabel="Reintentar"
        onPrimaryAction={() => { reset(); void load() }}
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>{/* … el mismo bloque de 3.3 … */}</Table>
    </div>
  )
}
```

### 3.5 Columnas: agregar, quitar, editar, condicionar

Todo en `-columns.tsx`. Ejemplos: [roles-columns.tsx](src/features/roles/ui/list/roles-columns.tsx) ·
[web-alerts-columns.tsx](src/features/web-alerts/ui/list/web-alerts-columns.tsx).

**Propiedades de una columna:**

```tsx
{
  id: 'price',                        // identificador único (obligatorio si no usas accessorKey)
  accessorKey: 'price',               // opcional: campo del objeto; permite ordenar
  accessorFn: (row) => row.price,     // opcional: igual, pero calculado
  header: 'Precio',                   // título: texto o función que devuelve JSX
  cell: ({ row }) => row.original.price,
  enableSorting: true,                // se puede ordenar
  enableHiding: true,                 // aparece en el menú "Col"
  meta: {
    className: 'w-[120px]',           // clases para <th> y <td>
    label: 'Precio',                  // nombre en el menú "Col"
  },
}
```

> `meta` es una convención del proyecto (no de TanStack). La tabla lee
> `(cell.column.columnDef.meta as any)?.className`, y
> [view-options.tsx](src/shared/ui/data-table/view-options.tsx) usa `meta.label`.

| Quieres… | Haz… |
|---|---|
| **Agregar** | Un objeto más en el arreglo, en la posición deseada. Si el dato no existe, agrégalo al DTO, al schema y a `mapXFromApi` |
| **Quitar** | Borra su objeto del arreglo |
| **Cambiar título** | Cambia `header` |
| **Cambiar el valor mostrado** | Cambia lo que devuelve `cell` |
| **Cambiar el ancho** | `meta.className` (`'w-[200px]'`, `'min-w-[280px]'`) |
| **Moverla** | Mueve el objeto dentro del arreglo |

**Condicionar el valor según el dato:**

```tsx
cell: ({ row }) => {
  const p = row.original
  if (p.stock === 0) return <Badge variant="destructive">Agotado</Badge>
  if (p.stock < 5)  return <span className="text-amber-600">Quedan {p.stock}</span>
  return p.stock
},
```

**Condicionar el estilo de toda la fila** (en `-table.tsx`):

```tsx
<TableRow key={row.id} className={cn(row.original.stateValue === 0 && 'bg-muted/30')}>
```

**Mostrar u ocultar una columna según permisos** (en `-table.tsx`). Ejemplo real:
[web-alerts-table.tsx](src/features/web-alerts/ui/list/web-alerts-table.tsx).

```tsx
const canDelete = useCan('products.delete')
const columns = useMemo(
  () => (canDelete ? productsColumns : productsColumns.filter((c) => c.id !== 'select')),
  [canDelete],
)
const table = useReactTable({ data: items, columns, /* … */ })
```

**Celda que usa hooks** (store, permisos): las funciones `cell` no pueden usar hooks; crea un
componente y úsalo en la celda. Ejemplo real: `StateCell` en
[web-alerts-columns.tsx](src/features/web-alerts/ui/list/web-alerts-columns.tsx).

```tsx
function StateCell({ product }: { product: Product }) {
  const { toggleState, loadingId } = useProductDeleteStore()   // ← hook permitido aquí
  return <Switch checked={product.stateValue === 1} disabled={loadingId === product.id}
                 onCheckedChange={(on) => void toggleState(product.id, on ? 1 : 0)} />
}

{ id: 'state', header: 'Activo', cell: ({ row }) => <StateCell product={row.original} /> },
```

**Columna ordenable** con [column-header.tsx](src/shared/ui/data-table/column-header.tsx):

```tsx
{
  accessorKey: 'name',
  header: ({ column }) => <DataTableColumnHeader column={column} title="Nombre" />,
  cell: ({ row }) => row.original.name,
  enableSorting: true,
},

// en la tabla:
const [sorting, setSorting] = useState<SortingState>([])
const table = useReactTable({
  // …
  state: { sorting },
  onSortingChange: setSorting,
  getSortedRowModel: getSortedRowModel(),
})
```

> Ordena **solo la página actual** (en el navegador). Para ordenar todo, manda el orden al backend
> como un filtro más.

**Columna de acciones (⋯):**

```tsx
{ id: 'actions', cell: ProductsRowActions, meta: { className: 'w-[48px]', label: 'Acciones' } },
```

`ProductsRowActions` recibe `{ row }`. Ejemplo completo:
[roles-row-actions.tsx](src/features/roles/ui/list/roles-row-actions.tsx) (menú con
`DropdownMenu`, permisos, `swalConfirmAction` y `swalDeleteConfirm`).

### 3.6 Filtros: buscador, selects, fechas

Todos siguen la misma idea:

```
estado local (useState) ─► al cambiar: load({ filtro: valor, page: 1 }) ─► el store pide a la API
```

Siempre `page: 1`, porque con otro filtro la página 5 puede no existir.

**Para agregar un filtro nuevo** se tocan 3 lugares:
1. `model/*get.dto.ts` → el campo en `ListRequestDto` (ej. `id_category?: number`).
2. `-table.tsx` → `useState`, el control, su `handle…Change`, `resetFilters` y `hasActiveFilters`.
3. **Backend** → que el endpoint entienda ese parámetro.

#### Buscador (Input)

Con debounce de medio segundo. Ejemplo:
[roles-table.tsx](src/features/roles/ui/list/roles-table.tsx).

```tsx
const [search, setSearch] = useState(filters.search ?? '')
const appliedSearch = useRef(search)

useEffect(() => {
  if (appliedSearch.current === search) return
  appliedSearch.current = search
  const t = window.setTimeout(() => {
    setIsUserFetching(true)
    void load({ search, page: 1 }).finally(() => setIsUserFetching(false))
  }, 500)
  return () => window.clearTimeout(t)      // si sigue escribiendo, cancela el anterior
}, [search])

<div className="flex flex-col gap-1">
  <span className="text-xs text-muted-foreground">Buscar</span>
  <Input placeholder="Nombre..." value={search} disabled={isFetching}
         onChange={(e) => setSearch(e.target.value)} className="h-8 w-full sm:w-[220px]" />
</div>
```

**Con datos fijos** se filtra el arreglo directamente, sin debounce:

```tsx
const [search, setSearch] = useState('')
const visibles = PRODUCTS.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
const table = useReactTable({ data: visibles, columns: productsColumns, getCoreRowModel: getCoreRowModel() })
```

#### Select con opciones fijas

Las opciones van en `data/data.ts`, o en [entity-states.ts](src/shared/config/entity-states.ts) si
las usan varios módulos (`ENTITY_STATES`, `VISIBILITY_STATES`).

```ts
// data/data.ts
export const PRODUCT_STATES = [
  { value: 1, label: 'Activo' },
  { value: 0, label: 'Inactivo' },
]
```

```tsx
// El Select de shadcn trabaja con STRINGS. 'all' = sin filtro.
const [state, setState] = useState<string>(filters.state !== undefined ? String(filters.state) : 'all')

const handleStateChange = (value: string) => {
  setState(value)
  setIsUserFetching(true)
  void load({ state: value === 'all' ? undefined : Number(value), page: 1 })
    .finally(() => setIsUserFetching(false))
}

<Select value={state} disabled={isFetching} onValueChange={handleStateChange}>
  <SelectTrigger className="h-8 w-full sm:w-[155px]"><SelectValue placeholder="Estado" /></SelectTrigger>
  <SelectContent>
    <SelectItem value="all">Todos los estados</SelectItem>
    {PRODUCT_STATES.map((s) => (
      <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>
    ))}
  </SelectContent>
</Select>
```

| Pieza del `Select` | Qué es |
|---|---|
| `<Select value onValueChange>` | Contenedor; guarda el valor elegido (string) |
| `<SelectTrigger>` | La caja que se ve cerrada |
| `<SelectValue placeholder>` | El texto dentro de la caja |
| `<SelectContent>` | La lista desplegable |
| `<SelectItem value>` | Cada opción |

> `SelectItem` **no acepta** `value=""`. Por eso se usa `'all'` para "sin filtro".

#### Select con opciones de la API

**Forma A — reutilizar un select que ya existe.** Ejemplo real: el filtro "Tipo de documento" en
[clients-table.tsx](src/features/clients/ui/list/clients-table.tsx) usa
[typedoc-select.tsx](src/features/typedocs/ui/typedoc-select.tsx):

```tsx
import { TypeDocSelect } from '@/features/typedocs'

const [idTypedoc, setIdTypedoc] = useState<number | null>(filters.id_typedoc ?? null)

const handleIdTypedocChange = (value: number | null) => {
  setIdTypedoc(value)
  setIsUserFetching(true)
  void load({ id_typedoc: value ?? undefined, page: 1 }).finally(() => setIsUserFetching(false))
}

<TypeDocSelect value={idTypedoc} onValueChange={handleIdTypedocChange} placeholder="Todos" showAll disabled={isFetching} />
```

**Forma B — crear el select desde cero.** Se hace en el módulo **dueño** de los datos (ej.
`categories`), para que cualquier pantalla lo reutilice. Son 3 piezas:

1. **Service** — trae todas las opciones (ejemplo: `getForSelect` en
   [roles.service.ts](src/features/roles/services/roles.service.ts)):

```ts
getForSelect: async (): Promise<CategoryListResponseDto> => {
  // per_page alto: el select necesita TODAS, no solo la primera página
  const { data } = await apiClient.get<CategoryListResponseDto>(CATEGORIES_ENDPOINTS.v1.get, { params: { per_page: 100, state: 1 } })
  return data
},
```

2. **Store del select** — carga una sola vez (ejemplo:
   [useRoleSelectStore.ts](src/features/roles/stores/useRoleSelectStore.ts)):

```ts
import { create } from 'zustand'
import { categoriesService } from '../services/categories.service'

type Option = { value: number; label: string }
type State = { options: Option[]; isLoading: boolean; isError: boolean }
type Action = { load: () => Promise<void> }

export const useCategorySelectStore = create<State & Action>((set, get) => ({
  options: [], isLoading: false, isError: false,

  load: async () => {
    if (get().isLoading || get().options.length > 0) return   // ya cargó: no vuelve a pedir
    set({ isLoading: true, isError: false })
    try {
      const res = await categoriesService.getForSelect()
      if (!res.success) throw new Error(res.message)
      set({ options: res.data.map((c) => ({ value: c.id_category, label: c.category_name })), isLoading: false })
    } catch {
      set({ isError: true, isLoading: false })
    }
  },
}))
```

3. **Componente** — igual que el select fijo, pero las opciones salen del store:

```tsx
// ui/category-select.tsx
'use client'

import { useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { useCategorySelectStore } from '../stores/useCategorySelectStore'

interface CategorySelectProps {
  value: number | null
  onValueChange: (value: number | null) => void
  disabled?: boolean
  showAll?: boolean   // true en filtros ("Todas"), false en formularios
}

export function CategorySelect({ value, onValueChange, disabled, showAll }: CategorySelectProps) {
  const { options, isLoading, isError, load } = useCategorySelectStore()

  useEffect(() => { void load() }, [load])

  return (
    <Select
      value={value === null ? (showAll ? 'all' : '') : String(value)}
      onValueChange={(v) => onValueChange(v === 'all' ? null : Number(v))}
      disabled={disabled || isLoading}
    >
      <SelectTrigger className="h-8 w-full sm:w-[180px]">
        <SelectValue placeholder={isLoading ? 'Cargando...' : isError ? 'Error al cargar' : 'Categoría'} />
      </SelectTrigger>
      <SelectContent>
        {showAll && <SelectItem value="all">Todas las categorías</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
```

Expórtalo en el `index.ts` del módulo y úsalo como en la Forma A.

> **Caso pendiente en el proyecto:** el filtro **Rol** de usuarios tiene las opciones escritas a
> mano ([users-table.tsx:49](src/features/users/ui/list/users-table.tsx#L49)). Para que salgan de la
> API habría que usar `useRoleSelectStore`, que ya existe, siguiendo la Forma B.

#### Fechas

`Input type="date"` devuelve `'YYYY-MM-DD'` o `''`.

```tsx
const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')

const handleDateFromChange = (value: string) => {
  setDateFrom(value)
  setIsUserFetching(true)
  void load({ date_from: value, page: 1 }).finally(() => setIsUserFetching(false))
}

// Los dos campos de fecha ya vienen en <DataTableFilterPanel /> (ver "Panel Filtros")
```

#### Varios filtros a la vez

Con muchos filtros conviene `applyFilters`, que manda todos juntos. Ejemplo:
[roles-table.tsx](src/features/roles/ui/list/roles-table.tsx).

```tsx
const applyFilters = (overrides: { state?: string; dateFrom?: string }) => {
  const nextState = overrides.state ?? state
  const nextDateFrom = overrides.dateFrom ?? dateFrom
  setIsUserFetching(true)
  void load({
    search,
    state: nextState === 'all' ? undefined : Number(nextState),
    date_from: nextDateFrom,
    page: 1,
  }).finally(() => setIsUserFetching(false))
}

const handleStateChange = (value: string) => { setState(value); applyFilters({ state: value }) }
```

Se usa `overrides` porque `setState(value)` no actualiza `state` hasta el siguiente render.

#### Limpiar y refrescar

Con [filter-actions.tsx](src/shared/ui/data-table/filter-actions.tsx):

```tsx
// Deja TODOS los filtros como al inicio y vuelve a la página 1
const resetFilters = () => {
  appliedSearch.current = ''           // para que el debounce del buscador no dispare otra vez
  setSearch(''); setState('all'); setDateFrom('')
  setIsUserFetching(true)
  void load({ search: '', state: undefined, date_from: '', page: 1 }).finally(() => setIsUserFetching(false))
}

// Vuelve a pedir la lista con los filtros y la página actuales
const handleRefresh = () => {
  setIsUserFetching(true)
  void load().finally(() => setIsUserFetching(false))
}

const hasActiveFilters = search !== '' || state !== 'all' || dateFrom !== ''

<DataTableFilterActions onClear={resetFilters} onRefresh={handleRefresh}
                        hasActiveFilters={hasActiveFilters} isFetching={isFetching} />
```

**Regla:** cada filtro nuevo va en `resetFilters`, en el `load` de `resetFilters` y en
`hasActiveFilters`.

#### Layout de la fila de filtros

```tsx
<div className="flex items-end justify-between gap-2">
  <div className="flex flex-1 flex-wrap items-end gap-2">
    {/* Buscar */} {/* Estado */}
    <DataTableFilterPanel … />               {/* botón "Filtros": fechas y filtros secundarios */}
    <DataTableFilterActions … />
  </div>
  <DataTableViewOptions table={table} />     {/* botón "Col", a la derecha */}
</div>

<DataTableFilterChips chips={filterChips} disabled={isFetching} />   {/* filtros del panel puestos */}
```

#### Panel "Filtros" (fechas y filtros secundarios)

**Regla:** a la vista solo van Buscar, Estado y, como mucho, un filtro más de uso diario. Las fechas
y el resto van en el panel. Ejemplos: [roles-table.tsx](src/features/roles/ui/list/roles-table.tsx)
(solo fechas) · [sales-table.tsx](src/features/sales/ui/list/sales-table.tsx) (varios filtros).

```tsx
// Quita las dos fechas con una sola petición
const handleDatesClear = () => { setDateFrom(''); setDateTo(''); applyFilters({ dateFrom: '', dateTo: '' }) }

// Una etiqueta por cada filtro del panel que esté puesto
const filterChips: FilterChip[] = [
  ...(role !== 'all'
    ? [{ label: 'Rol', value: roleLabel, onRemove: () => handleRoleChange('all') }]
    : []),
  ...getDateChips(dateFrom, dateTo, handleDatesClear),
]

<DataTableFilterPanel
  activeCount={filterChips.length}
  dateFrom={dateFrom} dateTo={dateTo}
  onDateFromChange={handleDateFromChange} onDateToChange={handleDateToChange}
  disabled={isFetching}
>
  {/* Opcional: otros filtros, con `w-full` en su trigger */}
</DataTableFilterPanel>
```

Los filtros del panel también van en `resetFilters` y en `hasActiveFilters`.

### 3.7 Paginación

**a) Paginación de servidor** (la que usan todos los listados). La API devuelve una página y en
`meta` dice cuántas hay.

```tsx
// TanStack cuenta las páginas desde 0; la API desde 1
const pagination = useMemo<PaginationState>(() => ({
  pageIndex: Math.max((filters.page ?? 1) - 1, 0),
  pageSize: filters.per_page ?? 10,
}), [filters.page, filters.per_page])

const table = useReactTable({
  data: items,
  columns: productsColumns,
  pageCount: meta?.last_page ?? 1,   // cuántas páginas hay
  manualPagination: true,            // "la paginación la hace el backend"
  state: { pagination },
  onPaginationChange: (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater
    setIsUserFetching(true)
    void load({ page: next.pageIndex + 1, per_page: next.pageSize }).finally(() => setIsUserFetching(false))
  },
  getCoreRowModel: getCoreRowModel(),
})

<DataTablePagination table={table} className="mt-auto"
  summary={meta ? `Mostrando ${meta.from ?? 0} - ${meta.to ?? 0} de ${meta.total ?? 0} productos` : 'Sin registros'} />
```

Recorrido: clic en "página 2" → `DataTablePagination` llama `table.setPageIndex(1)` → TanStack llama
`onPaginationChange` → `load({ page: 2 })` → la API devuelve la página 2 → el store actualiza `items`
y `filters.page` → la tabla se redibuja.

**b) Paginación en el navegador** (datos fijos, o pocos datos traídos de una vez):

```tsx
const table = useReactTable({
  data: PRODUCTS,
  columns: productsColumns,
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),           // ← pagina en el navegador
  initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
})

<DataTablePagination table={table} />
```

**c) Sin paginación.** Ejemplo real:
[sections-group-table.tsx:42](src/features/sections/ui/list/sections-group-table.tsx#L42). Se quitan
`manualPagination`, `pageCount` y `pagination`, y no se pone `<DataTablePagination>`. Si los datos
vienen de la API, pide todos: `load({ per_page: 100 })`.

| Caso | Qué usar |
|---|---|
| Muchos registros en la BD | a) servidor |
| Pocos registros, quieres páginas | b) navegador |
| Pocos registros (decenas), todo en una vista | c) sin paginación |

### 3.8 Componentes de `shared/ui/data-table/`

| Componente | Archivo | Qué hace | Props |
|---|---|---|---|
| `DataTablePagination` | [pagination.tsx](src/shared/ui/data-table/pagination.tsx) | Filas por página, "Pag X de Y", botones de página | `table`, `summary?`, `className?` |
| `DataTableFilterActions` | [filter-actions.tsx](src/shared/ui/data-table/filter-actions.tsx) | Iconos Limpiar y Refrescar | `onClear`, `onRefresh`, `hasActiveFilters`, `isFetching?` |
| `DataTableFilterPanel` | [filter-panel.tsx](src/shared/ui/data-table/filter-panel.tsx) | Botón "Filtros": panel con las fechas y los filtros secundarios | `activeCount`, `dateFrom`, `dateTo`, `onDateFromChange`, `onDateToChange`, `disabled?`, `children?` |
| `DataTableFilterChips` | [filter-chips.tsx](src/shared/ui/data-table/filter-chips.tsx) | Etiquetas de los filtros del panel que están puestos | `chips`, `disabled?` |
| `DataTableViewOptions` | [view-options.tsx](src/shared/ui/data-table/view-options.tsx) | Botón "Col" para ocultar/mostrar columnas (solo pantallas grandes) | `table` |
| `DataTableColumnHeader` | [column-header.tsx](src/shared/ui/data-table/column-header.tsx) | Título con menú Asc/Desc/Ocultar | `column`, `title` |
| `DataTableBulkActions` | [bulk-actions.tsx](src/shared/ui/data-table/bulk-actions.tsx) | Barra flotante al marcar filas | ver 3.9 |
| `TableLoadingBar` | [table-loading-bar.tsx](src/shared/ui/data-table/table-loading-bar.tsx) | Barrita animada mientras se piden datos | `active` |
| `toolbar.tsx`, `faceted-filter.tsx` | — | **No usar**: plantilla vieja que filtra en el navegador | — |

`DataTableViewOptions` necesita este estado en la tabla:

```tsx
const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
const table = useReactTable({ /* … */ state: { columnVisibility }, onColumnVisibilityChange: setColumnVisibility })
```

`TableLoadingBar` necesita un padre `relative` y el estado `isUserFetching`:

```tsx
const [isUserFetching, setIsUserFetching] = useState(false)

<div className="relative flex flex-1 flex-col gap-4">
  <TableLoadingBar active={isUserFetching} />
  …
</div>
```

### 3.9 Selección y acciones masivas

**Columna de checkbox** (primera de `-columns.tsx`):

```tsx
{
  id: 'select',
  header: ({ table }) => (
    <Checkbox
      checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
      onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
      aria-label="Seleccionar todos"
    />
  ),
  cell: ({ row }) => (
    <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} aria-label="Seleccionar fila" />
  ),
  enableSorting: false,
  enableHiding: false,
  meta: { className: 'w-[40px]' },
},
```

**En la tabla:**

```tsx
const [rowSelection, setRowSelection] = useState({})

const table = useReactTable({
  // …
  state: { pagination, rowSelection },
  enableRowSelection: true,                    // o (row) => !row.original.isSystem
  onRowSelectionChange: setRowSelection,
})

const selectedIds = table.getSelectedRowModel().rows.map((r) => r.original.id)

<DataTableBulkActions
  selectedCount={selectedIds.length}
  onActivate={canState ? () => handleBulkToggle(1) : undefined}
  onDeactivate={canState ? () => handleBulkToggle(0) : undefined}
  onDelete={canDelete ? handleBulkDelete : undefined}
  onClear={() => table.resetRowSelection()}
/>
```

| Prop de `DataTableBulkActions` | Para qué |
|---|---|
| `selectedCount` | Cuántas filas hay marcadas (0 = no se muestra) |
| `onActivate` / `onDeactivate` / `onDelete` / `onDownload` | Botones; el que no pases (o `undefined`) no aparece |
| `onClear` | Desmarcar todo (obligatorio) |
| `isLoading` | Deshabilita mientras se ejecuta |
| `statusActions` + `onChangeStatus` | Menú con varios estados (ver [proformas-table.tsx](src/features/proformas/proformas/ui/list/proformas-table.tsx)) |

`bulkDeleteItems` y `bulkToggleState` viven en el delete store:
[useRoleDeleteStore.ts](src/features/roles/stores/useRoleDeleteStore.ts). La confirmación se hace con
`swalDeleteConfirm` (ver sección 8).

---

## 4. Formulario (crear y editar)

Ejemplos: [role-form.tsx](src/features/roles/ui/form/role-form.tsx) (simple) y
[web-alert-form.tsx](src/features/web-alerts/ui/form/web-alert-form/web-alert-form.tsx) (carga desde
la API al editar; **es la forma recomendada**).

### 4.1 Las piezas

| Pieza | Para qué |
|---|---|
| **react-hook-form** (`useForm`) | Guarda los valores de los campos, sabe si se tocaron y maneja el submit |
| **Zod** (`z.object`) | Las reglas: obligatorio, máximo de caracteres, formato… y sus mensajes |
| `zodResolver` | Conecta Zod con react-hook-form |
| **shadcn `Form`** ([form.tsx](src/shared/ui/form.tsx)) | Envuelve cada campo con label, input y mensaje de error ya conectados |
| **Form store** | Llama a la API (crear/editar), guarda `isSubmitting` y los errores del backend |

### 4.2 Archivos

```
app/(intranet)/products/create/page.tsx       → <ProductForm mode="create" />
app/(intranet)/products/edit/[id]/page.tsx    → <ProductForm mode="edit" id={id} />

features/products/
├── model/productpost.dto.ts     ← lo que se manda al crear (+ respuesta)
├── model/productput.dto.ts      ← lo que se manda al editar (+ respuesta)
├── data/schema.ts               ← productFormSchema (Zod) + valores por defecto
├── services/products.service.ts ← getById, post, put/patch
├── stores/useProductFormStore.ts← create, update, isSubmitting, fieldErrors
└── ui/form/product-form.tsx     ← el formulario
```

Ejemplos: [rolepost.dto.ts](src/features/roles/model/rolepost.dto.ts) ·
[roleput.dto.ts](src/features/roles/model/roleput.dto.ts) ·
[useRoleFormStore.ts](src/features/roles/stores/useRoleFormStore.ts).

### 4.3 Cómo funcionan los componentes `Form` de shadcn

Cada campo tiene siempre la misma forma:

```tsx
<FormField
  control={form.control}           // conecta con useForm
  name="product_name"              // el campo del schema
  render={({ field }) => (         // field = { value, onChange, onBlur, name, ref }
    <FormItem>                     // contenedor (espaciado)
      <FormLabel>Nombre</FormLabel>          // <label>, se pone rojo si hay error
      <FormControl>                          // conecta el input con el label y el error
        <Input {...field} />                 // ← el input recibe value + onChange
      </FormControl>
      <FormDescription>Texto de ayuda</FormDescription>   // opcional
      <FormMessage />                        // muestra el error del campo
    </FormItem>
  )}
/>
```

| Componente | Qué hace |
|---|---|
| `<Form {...form}>` | Envuelve todo el `<form>` y comparte el estado con los campos |
| `<FormField>` | Conecta un campo del schema (`name`) con lo que dibujas en `render` |
| `<FormItem>` | Contenedor de un campo |
| `<FormLabel>` | El label |
| `<FormControl>` | Envuelve el input para conectarlo con el label y el error |
| `<FormDescription>` | Texto de ayuda gris (opcional) |
| `<FormMessage>` | El mensaje de error (de Zod o del backend) |

`{...field}` funciona directo con `Input` y `Textarea`. Con `Select`, `Switch` y `Checkbox` se pasa
`value`/`checked` y `onChange` a mano (ver 4.5).

### 4.4 El schema (reglas)

Va en `data/schema.ts`. Ejemplo real con reglas condicionales:
[web-alerts schema.ts:40](src/features/web-alerts/data/schema.ts#L40).

```ts
import { z } from 'zod'

// Los nombres de los campos = los nombres que espera la API.
// Así los errores 422 del backend caen solos en el campo correcto.
export const productFormSchema = z.object({
  product_name:        z.string().min(1, 'El nombre es requerido.').max(120, 'Máximo 120 caracteres.'),
  product_description: z.string().max(500, 'Máximo 500 caracteres.'),
  product_price:       z.number({ message: 'Ingrese un precio.' }).min(0, 'No puede ser negativo.'),
  id_category:         z.number({ message: 'Seleccione una categoría.' }).nullable(),
  product_date:        z.string(),        // 'YYYY-MM-DD' o ''
  product_is_featured: z.boolean(),
  product_state:       z.number(),        // 1 activo, 0 inactivo
}).superRefine((v, ctx) => {
  // Regla que depende de otro campo
  if (v.product_is_featured && v.product_description.trim() === '') {
    ctx.addIssue({ code: 'custom', path: ['product_description'], message: 'Los destacados necesitan descripción.' })
  }
})

export type ProductFormValues = z.infer<typeof productFormSchema>

export const PRODUCT_FORM_DEFAULTS: ProductFormValues = {
  product_name: '',
  product_description: '',
  product_price: 0,
  id_category: null,
  product_date: '',
  product_is_featured: false,
  product_state: 1,
}
```

| Regla | Zod |
|---|---|
| Obligatorio (texto) | `z.string().min(1, 'Requerido.')` |
| Opcional (texto) | `z.string()` con default `''` |
| Máximo | `.max(120, 'Máximo 120 caracteres.')` |
| Email | `z.string().email('Correo inválido.')` |
| Número | `z.number()` (el input devuelve string: convierte con `Number(...)`) |
| Puede ser vacío | `.nullable()` y default `null` |
| Depende de otro campo | `.superRefine((v, ctx) => …)` |

### 4.5 Cada input: con datos fijos y con datos de la API

#### Input de texto

```tsx
<FormField control={form.control} name="product_name" render={({ field }) => (
  <FormItem>
    <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
    <FormControl><Input placeholder="Ej: Mesa de roble" {...field} /></FormControl>
    <FormMessage />
  </FormItem>
)} />
```

Ejemplo real: [role-form.tsx:165](src/features/roles/ui/form/role-form.tsx#L165).

#### Input numérico

El `<input>` siempre devuelve texto; hay que convertirlo:

```tsx
<FormField control={form.control} name="product_price" render={({ field }) => (
  <FormItem>
    <FormLabel>Precio</FormLabel>
    <FormControl>
      <Input type="number" step="0.01" value={field.value}
             onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))} />
    </FormControl>
    <FormMessage />
  </FormItem>
)} />
```

También existe [number-input.tsx](src/shared/ui/number-input.tsx).

#### Textarea

```tsx
<FormField control={form.control} name="product_description" render={({ field }) => (
  <FormItem>
    <FormLabel>Descripción</FormLabel>
    <FormControl><Textarea rows={3} {...field} /></FormControl>
    <FormMessage />
  </FormItem>
)} />
```

Ejemplo real: [role-form.tsx:209](src/features/roles/ui/form/role-form.tsx#L209). También existe
[auto-textarea.tsx](src/shared/ui/auto-textarea.tsx), que crece sola.

#### Select con opciones fijas

```tsx
<FormField control={form.control} name="product_state" render={({ field }) => (
  <FormItem>
    <FormLabel>Estado</FormLabel>
    <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
      <FormControl>
        <SelectTrigger className="w-full"><SelectValue placeholder="Seleccione" /></SelectTrigger>
      </FormControl>
      <SelectContent>
        {ENTITY_STATES.map((s) => (
          <SelectItem key={s.value} value={String(s.value)}>{s.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
    <FormMessage />
  </FormItem>
)} />
```

Ojo: `<FormControl>` envuelve al `SelectTrigger`, **no** al `Select`. Ejemplo real: campo
`role_state` en [role-form.tsx](src/features/roles/ui/form/role-form.tsx).

#### Select con opciones de la API

Se reutiliza el componente select del módulo dueño (ver la Forma B en 3.6). Ejemplo real:
`id_typedoc` en [client-form.tsx](src/features/clients/ui/form/client-form.tsx).

```tsx
<FormField control={form.control} name="id_category" render={({ field }) => (
  <FormItem>
    <FormLabel>Categoría</FormLabel>
    <FormControl>
      <CategorySelect value={field.value ?? null} onValueChange={(v) => field.onChange(v)} />
    </FormControl>
    <FormMessage />
  </FormItem>
)} />
```

Si la lista es larga o necesita buscador, usa un **modal con tabla** (sección 7).

#### Switch (sí/no)

```tsx
<FormField control={form.control} name="product_is_featured" render={({ field }) => (
  <FormItem className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
    <FormLabel>Destacado</FormLabel>
    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
  </FormItem>
)} />
```

Ejemplo real: [company-contact-form.tsx:171](src/features/company/contacts/ui/form/company-contact-form.tsx#L171).
Para "Mostrado/Oculto" del sitio web hay uno listo:
[visibility-toggle.tsx](src/shared/ui/visibility-toggle.tsx).

Si el campo es número (1/0) en vez de boolean:
`checked={field.value === 1}` y `onCheckedChange={(on) => field.onChange(on ? 1 : 0)}`.

#### Checkbox

```tsx
<FormField control={form.control} name="accept_terms" render={({ field }) => (
  <FormItem className="flex items-center gap-2">
    <FormControl><Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(!!v)} /></FormControl>
    <FormLabel className="!mt-0">Acepto los términos</FormLabel>
  </FormItem>
)} />
```

#### Fecha y fecha con hora

```tsx
<FormControl><Input type="date" {...field} /></FormControl>             // 'YYYY-MM-DD'
<FormControl><Input type="datetime-local" {...field} /></FormControl>   // 'YYYY-MM-DDTHH:mm'
```

El backend espera `'YYYY-MM-DD HH:mm:ss'`. Para "ahora" usa `formatDatetime()` de
[utils.ts](src/shared/lib/utils.ts). Para convertir valores de un `datetime-local` mira `toApiDate` en
[web-alert-form.tsx](src/features/web-alerts/ui/form/web-alert-form/web-alert-form.tsx).

#### Otros inputs ya hechos en `shared/ui`

| Componente | Archivo |
|---|---|
| Contraseña con ojito | [password-input.tsx](src/shared/ui/password-input.tsx) |
| Opción única (radio) | [radio-group.tsx](src/shared/ui/radio-group.tsx) |
| Calificación con estrellas | [star-rating-input.tsx](src/shared/ui/star-rating-input.tsx) |
| Icono | [icon-picker/](src/shared/ui/icon-picker/) |
| Ubicación en mapa | [location-picker/](src/shared/ui/location-picker/) |
| Logo / imagen | [logo-field.tsx](src/shared/ui/logo-field.tsx) |
| Ayuda junto al label | [field-tip.tsx](src/shared/ui/field-tip.tsx) · [info-popover.tsx](src/shared/ui/info-popover.tsx) |

### 4.6 El formulario completo (crear y editar)

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Input } from '@/shared/ui/input'
import { Card, CardContent } from '@/shared/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { FormActions } from '@/shared/ui/form-actions'
import { FormSkeleton } from '@/shared/ui/form-skeleton'
import { AlertError } from '@/widgets/alerts_components'
import { ErrorState } from '@/widgets/error/error-state'
import { applyApiErrors } from '@/shared/lib/api-errors'
import { toastSuccess } from '@/shared/lib/toast'
import { formatDatetime } from '@/shared/lib/utils'
import { productsService } from '../../services/products.service'
import { useProductFormStore } from '../../stores/useProductFormStore'
import { productFormSchema, PRODUCT_FORM_DEFAULTS, type ProductFormValues } from '../../data/schema'

export function ProductForm({ mode, id }: { mode: 'create' | 'edit'; id?: string }) {
  const router = useRouter()
  const isEdit = mode === 'edit'
  const { isSubmitting, error, create, update, reset } = useProductFormStore()

  const [isLoading, setIsLoading] = useState(isEdit)       // solo carga al editar
  const [loadError, setLoadError] = useState<string | null>(null)

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: PRODUCT_FORM_DEFAULTS,
  })

  // Al salir de la pantalla se limpian los errores del store
  useEffect(() => () => reset(), [])

  // ── EDITAR: pedir el registro a la API y rellenar el formulario ──
  useEffect(() => {
    if (!isEdit || !id) return
    let cancelled = false
    productsService.getById(Number(id))
      .then((res) => {
        if (cancelled) return
        if (!res.success || !res.data) { setLoadError(res.message || 'No se encontró el producto.'); return }
        form.reset({                                  // ← llena todos los campos
          product_name: res.data.product_name,
          product_description: res.data.product_description ?? '',
          product_price: res.data.product_price,
          id_category: res.data.id_category,
          product_date: res.data.product_date ?? '',
          product_is_featured: Boolean(res.data.product_is_featured),
          product_state: res.data.product_state,
        })
      })
      .catch((e: any) => { if (!cancelled) setLoadError(e?.response?.data?.message ?? 'No se pudo cargar.') })
      .finally(() => { if (!cancelled) setIsLoading(false) })
    return () => { cancelled = true }
  }, [isEdit, id])

  // ── GUARDAR ──
  const onSubmit = async (v: ProductFormValues) => {
    const ok = isEdit
      ? await update(Number(id), { ...v, product_updated_at: formatDatetime() })
      : await create({ ...v, product_created_at: formatDatetime() })

    if (ok) {
      toastSuccess(isEdit ? 'Producto guardado' : 'Producto creado', v.product_name)
      router.push('/products')
    } else {
      // 422 del backend → cada mensaje aparece debajo de su campo
      applyApiErrors(form, useProductFormStore.getState().fieldErrors)
    }
  }

  if (isLoading) return <FormSkeleton cards={1} />
  if (loadError) return <ErrorState title="Error al cargar" message={loadError} />

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex max-w-2xl flex-col gap-4">
        <Card className="gap-4 py-4">
          <CardContent className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="product_name" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre <span className="text-destructive">*</span></FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            {/* … más campos (ver 4.5) … */}
          </CardContent>
        </Card>

        {/* Cancelar / Guardar, fijos abajo */}
        <FormActions
          isSubmitting={isSubmitting}
          isEdit={isEdit}
          onCancel={() => router.push('/products')}
          alert={error && <AlertError title={isEdit ? 'Error al actualizar' : 'Error al crear'} message={error} />}
        />
      </form>
    </Form>
  )
}
```

**Puntos clave:**

| Qué | Cómo |
|---|---|
| Valores iniciales al crear | `defaultValues: PRODUCT_FORM_DEFAULTS` |
| Rellenar al editar | `getById` + `form.reset({...})` |
| Esqueleto mientras carga | `<FormSkeleton cards={n} />` ([form-skeleton.tsx](src/shared/ui/form-skeleton.tsx)) |
| Validar | Lo hace `form.handleSubmit` con Zod antes de llamar `onSubmit` |
| Errores del backend (422) | `applyApiErrors(form, useProductFormStore.getState().fieldErrors)` ([api-errors.ts](src/shared/lib/api-errors.ts)). **No** uses el `fieldErrors` que sacas del hook: dentro de `onSubmit` todavía tiene los errores del intento anterior |
| Si el nombre del backend no coincide con el del form | `applyApiErrors(form, errors, { id_typedoc: 'id_tipodoc' })` |
| Volver atrás | `router.push('/products')`, o `goBackOrFallback(router, '/products')` de [navigation-history.ts](src/shared/lib/navigation-history.ts) |
| Leer valores en vivo (mostrar/ocultar campos) | `const values = form.watch()` |
| Confirmar antes de guardar | `swalConfirm` (sección 8). Ejemplo: [role-form.tsx:90](src/features/roles/ui/form/role-form.tsx#L90) |

**Estilo (igual en todos los formularios):**

| Qué | Cómo |
|---|---|
| Ancho de un formulario simple | `max-w-2xl` en el `<form>` |
| Tarjeta | `<Card className="gap-4 py-4">`, **sin** `pt-6` en `CardContent` (duplica el espacio de arriba) |
| Título de sección | `<CardTitle className="text-sm">` |
| Campos cortos (nombre, estado, orden) | De a dos: `grid grid-cols-1 items-start gap-4 sm:grid-cols-2` |
| Campos largos (descripción, URL) | `<FormItem className="sm:col-span-2">` |
| Select | `<SelectTrigger className="w-full">` |
| Switch | Recuadro `flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5` |
| Botones | `<FormActions>` ([form-actions.tsx](src/shared/ui/form-actions.tsx)): "Crear" o "Guardar cambios". Va al final del `<form>` |
| Usuario sin permiso de guardar | `canSubmit={false}` en `FormActions` |
| Otra acción (ej: subir) | `submitLabel` y `submittingLabel`, o `<FormActionsBar>` ([form-actions-bar.tsx](src/shared/ui/form-actions-bar.tsx)) con tus propios botones |

> **Evitar:** [role-form.tsx](src/features/roles/ui/form/role-form.tsx) toma los datos de la lista
> que ya está en memoria en vez de pedirlos a la API. Si recargas en "Editar", el formulario queda
> vacío. Usa `getById` como en
> [web-alert-form.tsx:92](src/features/web-alerts/ui/form/web-alert-form/web-alert-form.tsx#L92).

### 4.7 El form store

Ejemplo: [useWebAlertFormStore.ts](src/features/web-alerts/stores/useWebAlertFormStore.ts) ·
[useRoleFormStore.ts](src/features/roles/stores/useRoleFormStore.ts).

```ts
import { create } from 'zustand'
import { productsService } from '../services/products.service'
import { useProductListStore } from './useProductListStore'
import type { ProductPostRequestDto } from '../model/productpost.dto'
import type { ProductPutRequestDto } from '../model/productput.dto'

type State = {
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]> | null   // { product_name: ['Ya existe.'] }
}

type Action = {
  create: (data: ProductPostRequestDto) => Promise<boolean>
  update: (id: number, data: ProductPutRequestDto) => Promise<boolean>
  reset: () => void
}

export const useProductFormStore = create<State & Action>((set) => ({
  isSubmitting: false, error: null, fieldErrors: null,

  create: async (data) => {
    set({ isSubmitting: true, error: null, fieldErrors: null })
    try {
      const res = await productsService.post(data)
      if (!res.success) {
        set({ isSubmitting: false, error: res.message, fieldErrors: res.errors ?? null })
        return false
      }
      await useProductListStore.getState().load()   // refresca el listado
      set({ isSubmitting: false })
      return true
    } catch (error: any) {
      set({
        isSubmitting: false,
        error: error?.response?.data?.message ?? 'Error al crear.',
        fieldErrors: error?.response?.data?.errors ?? null,   // ← errores 422
      })
      return false
    }
  },

  update: async (id, data) => { /* igual, con productsService.put(id, data) */ return true },

  reset: () => set({ isSubmitting: false, error: null, fieldErrors: null }),
}))
```

Para mostrar el error general (no de un campo) arriba del formulario: `AlertError` de
[alerts_components](src/widgets/alerts_components/) con `error` del store.

---

## 5. Detalle

Página de solo lectura de un registro: `/products/5`.

Ejemplo: [roles/\[id\]/page.tsx](<src/app/(intranet)/roles/[id]/page.tsx>) +
[role-detail.tsx](src/features/roles/ui/detail/role-detail.tsx).

### 5.1 La página

```tsx
// app/(intranet)/products/[id]/page.tsx
export const metadata: Metadata = { title: 'Detalle de producto' }

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <Header fixed title="Detalle de producto" />
      <main className="flex flex-1 flex-col gap-4 p-4 pt-0 sm:gap-6">
        <ProductsBreadcrumb currentPage="Detalle de producto" />
        <ProductDetail id={id} />
      </main>
    </>
  )
}
```

### 5.2 El componente

Con datos de la API (mismo patrón de carga que el formulario):

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { FormSkeleton } from '@/shared/ui/form-skeleton'
import { DateTimeDetail } from '@/shared/ui/date-time-detail'
import { ErrorState } from '@/widgets/error/error-state'
import { getStateOption } from '@/shared/config/entity-states'
import { productsService } from '../../services/products.service'
import { DetailRow } from './detail-row'
import type { ProductApiItem } from '../../model/productget.dto'

export function ProductDetail({ id }: { id: string }) {
  const router = useRouter()
  const [item, setItem] = useState<ProductApiItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    productsService.getById(Number(id))
      .then((res) => (res.success ? setItem(res.data) : setError(res.message)))
      .catch((e: any) => setError(e?.response?.data?.message ?? 'No se pudo cargar.'))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) return <FormSkeleton cards={2} />
  if (error || !item) return <ErrorState title="No se encontró el producto" message={error ?? ''} />

  const state = getStateOption(item.product_state)

  return (
    <div className="flex flex-col gap-6">
      {/* Cabecera: nombre, estado y acciones */}
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-1 flex-col gap-1">
            <h3 className="text-lg font-semibold">{item.product_name}</h3>
            <Badge variant="outline" className={state.badge}>{state.label}</Badge>
          </div>
          <Button variant="outline" size="sm" onClick={() => router.push(`/products/edit/${item.id_product}`)}>
            <Pencil className="mr-2 size-4" /> Editar
          </Button>
        </CardContent>
      </Card>

      {/* Datos */}
      <Card>
        <CardHeader><CardTitle className="text-base">Datos</CardTitle></CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <DetailRow label="Precio" value={`S/ ${item.product_price.toFixed(2)}`} />
          <DetailRow label="Creado el" value={<DateTimeDetail value={item.product_created_at} />} />
        </CardContent>
      </Card>
    </div>
  )
}
```

**Con datos fijos**, cambia el `useEffect` por un objeto constante:
`const item = { product_name: 'Mesa', product_price: 850, … }` y quita `isLoading`/`error`.

### 5.3 Piezas del detalle

| Pieza | Archivo | Uso |
|---|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardContent` | [card.tsx](src/shared/ui/card.tsx) | Agrupar datos en bloques |
| `DetailRow` (label + valor) | Ver `DetailRow` en [role-detail.tsx:131](src/features/roles/ui/detail/role-detail.tsx#L131) | Cada dato. Por la regla "un componente por archivo", créalo en su propio archivo (`detail-row.tsx`) |
| `DateTimeDetail` | [date-time-detail.tsx](src/shared/ui/date-time-detail.tsx) | Mostrar fecha y hora formateadas |
| `RegisteredAt` | [registered-at.tsx](src/shared/ui/registered-at.tsx) | Fecha de negocio + fecha de registro |
| `LongText` | [long-text.tsx](src/shared/ui/long-text.tsx) | Textos largos que se cortan |
| `BackButton` | [back-button.tsx](src/shared/ui/back-button.tsx) | Botón "Volver" (vuelve atrás o a `fallbackHref`) |
| `ImageLightbox` | [image-lightbox.tsx](src/shared/ui/image-lightbox.tsx) | Ver una imagen en grande |
| Badge de estado | `getStateOption(n)` de [entity-states.ts](src/shared/config/entity-states.ts) | `.label` y `.badge` (clases de color) |

---

## 6. Modales de shadcn (Dialog y Sheet)

### 6.1 Cuál usar

| Necesitas… | Usa |
|---|---|
| Confirmar, avisar o pedir **un** dato rápido | **SweetAlert2** (sección 8) |
| Un formulario corto o contenido propio en una ventana | **`Dialog`** ([dialog.tsx](src/shared/ui/dialog.tsx)) |
| Elegir un registro de una lista con buscador | **`ModalSelect`** (sección 7) |
| Un panel que sale de un costado (filtros, menú móvil) | **`Sheet`** ([sheet.tsx](src/shared/ui/sheet.tsx)) |

### 6.2 Dialog básico

Un modal de shadcn se controla con un estado `open`:

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/shared/ui/dialog'

export function ProductInfoDialog() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Ver información</Button>

      <Dialog open={open} onOpenChange={setOpen}>          {/* onOpenChange: X, Esc o clic afuera */}
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Información</DialogTitle>
            <DialogDescription>Texto debajo del título.</DialogDescription>
          </DialogHeader>

          <div className="text-sm">Cualquier contenido: texto, tabla, imagen…</div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
```

| Pieza | Qué es |
|---|---|
| `<Dialog open onOpenChange>` | Contenedor; `open` dice si se ve |
| `<DialogContent>` | La ventana (fondo oscuro + X para cerrar incluidos). El ancho va con `sm:max-w-md`, `sm:max-w-2xl`… |
| `<DialogHeader>`, `<DialogTitle>`, `<DialogDescription>` | Título y subtítulo |
| `<DialogFooter>` | Fila de botones abajo |

**Abrir desde fuera** (por ejemplo desde el menú ⋯ de una fila): el padre guarda el `open` y se lo
pasa al modal por props:

```tsx
interface ProductInfoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}
```

Ejemplo real: [google-access-requests-row-actions.tsx](src/features/google-access-requests/ui/list/google-access-requests-row-actions.tsx).

### 6.3 Dialog con formulario (crear rápido)

Ejemplo real: [category-quick-create-dialog.tsx](src/features/categories/ui/category-quick-create-dialog.tsx).
Sirve para crear algo sin salir de la pantalla (por ejemplo, una categoría nueva desde el formulario
de producto).

```tsx
interface CategoryQuickCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (item: CategoryApiItem) => void   // avisa al padre qué se creó
}

export function CategoryQuickCreateDialog({ open, onOpenChange, onCreated }: CategoryQuickCreateDialogProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { category_name: '' } })

  // Cada vez que se abre, el formulario empieza limpio
  useEffect(() => { if (open) form.reset({ category_name: '' }) }, [open])

  const onSubmit = async (v: FormValues) => {
    const res = await categoriesService.post({ ...v, category_created_at: formatDatetime() })
    if (res.success) {
      onOpenChange(false)        // cierra
      onCreated(res.data)        // el padre selecciona lo recién creado
    } else {
      applyApiErrors(form, res.errors)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
        <DialogHeader><DialogTitle>Nueva categoría</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* FormField… (sección 4.5) */}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>Crear</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
```

Otros ejemplos: [client-quick-create-dialog.tsx](src/features/clients/ui/client-quick-create-dialog.tsx) ·
[sale-payment-form-dialog.tsx](src/features/sale-payments/ui/sale-payment-form-dialog.tsx).

> **Regla del proyecto:** nunca dos modales abiertos a la vez. Si desde un modal hay que abrir otro,
> cierra el primero y abre el segundo.

### 6.4 Sheet (panel lateral)

Mismo manejo que `Dialog`, pero sale de un costado. Ejemplo real:
[images-grid.tsx:367](src/features/images/ui/list/images-grid.tsx#L367).

```tsx
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'

const [open, setOpen] = useState(false)

<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="left" className="w-64 p-4">     {/* side: left | right | top | bottom */}
    <SheetHeader><SheetTitle>Carpetas</SheetTitle></SheetHeader>
    {/* contenido */}
  </SheetContent>
</Sheet>
```

### 6.5 AlertDialog

[alert-dialog.tsx](src/shared/ui/alert-dialog.tsx) existe, pero **para confirmar se usa SweetAlert2**
(sección 8), que ya tiene estado de carga y errores.

---

## 7. Modal con tabla (ModalSelect)

Un modal con **buscador + tabla** para elegir un registro (cliente, rol, producto…). Se maneja con el
teclado (flechas y Enter).

| Archivo | Qué es |
|---|---|
| [modal-select/](src/shared/ui/modal-select/) | El componente genérico (no sabe de ninguna entidad) |
| [modal-select.types.ts](src/shared/ui/modal-select/modal-select.types.ts) | Todas sus props, comentadas |
| [role-modal-select-example.tsx](src/features/roles/ui/role-modal-select-example.tsx) | Ejemplo mínimo |
| [useRoleModalSelectStore.ts](src/features/roles/stores/useRoleModalSelectStore.ts) | Su store |
| [client-picker-modal.tsx](src/features/clients/ui/client-picker-modal.tsx) | Uso real con botón "Nuevo" |
| [client-name-picker-field.tsx:59](src/features/clients/ui/client-name-picker-field.tsx#L59) | Uso real dentro de un formulario |

**El modal no llama a la API**: recibe los datos ya cargados (`data`) y las columnas por props.
El buscador filtra en el navegador.

### 7.1 Con datos fijos

```tsx
'use client'

import { useState } from 'react'
import { ModalSelect } from '@/shared/ui/modal-select'
import { Button } from '@/shared/ui/button'

type Wood = { id: number; name: string; origin: string }

const WOODS: Wood[] = [
  { id: 1, name: 'Roble',  origin: 'Importado' },
  { id: 2, name: 'Cedro',  origin: 'Nacional' },
  { id: 3, name: 'Caoba',  origin: 'Nacional' },
]

export function WoodPicker({ value, onValueChange }: { value: Wood | null; onValueChange: (w: Wood) => void }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        {value ? value.name : 'Seleccionar madera...'}
      </Button>

      <ModalSelect<Wood>
        open={open}
        onOpenChange={setOpen}
        title="Seleccionar madera"
        data={WOODS}
        getId={(w) => w.id}
        columns={[                                   // ← columnas: título + cómo mostrar el valor
          { header: 'Nombre', cell: (w) => w.name },
          { header: 'Origen', cell: (w) => w.origin },
        ]}
        searchPlaceholder="Buscar madera..."
        emptyMessage="No se encontraron maderas."
        onSelect={onValueChange}                     // recibe el objeto completo; el modal se cierra solo
      />
    </>
  )
}
```

> Las columnas del `ModalSelect` son **más simples** que las de TanStack: solo `header` (texto) y
> `cell: (item) => …`. Pon 2 a 4 columnas, no toda la entidad.

### 7.2 Con datos de la API

Se agrega un store que carga **al abrir** el modal. Ejemplo:
[useRoleModalSelectStore.ts](src/features/roles/stores/useRoleModalSelectStore.ts).

```ts
// stores/useWoodModalSelectStore.ts
type State = { options: WoodApiItem[]; isLoading: boolean; isError: boolean; forceReload: boolean }
type Action = { setForceReload: (v: boolean) => void; load: () => Promise<void> }

export const useWoodModalSelectStore = create<State & Action>((set, get) => ({
  options: [], isLoading: false, isError: false, forceReload: false,
  setForceReload: (value) => set({ forceReload: value }),

  load: async () => {
    if (!get().forceReload && (get().isLoading || get().options.length > 0)) return
    set({ isLoading: true, isError: false })
    try {
      const res = await woodsService.getForModalSelect()
      if (res.success) set({ options: res.data, isLoading: false, forceReload: false })
      else set({ isError: true, isLoading: false })
    } catch {
      set({ isError: true, isLoading: false })
    }
  },
}))
```

```tsx
const [open, setOpen] = useState(false)
const { options, isLoading, isError, load, setForceReload } = useWoodModalSelectStore()

useEffect(() => { if (open) void load() }, [open])   // carga solo al abrir

<ModalSelect<WoodApiItem>
  open={open}
  onOpenChange={setOpen}
  title="Seleccionar madera"
  data={options}
  isLoading={isLoading}
  isError={isError}
  onRetry={() => { setForceReload(true); void load() }}
  getId={(w) => w.id_wood}
  columns={[
    { header: 'Nombre', cell: (w) => w.wood_name },
    { header: 'Estado', cell: (w) => getStateOption(w.wood_state).label },
  ]}
  onSelect={(w) => onValueChange(w)}
/>
```

### 7.3 Props principales

| Prop | Para qué |
|---|---|
| `open`, `onOpenChange` | Abrir/cerrar (igual que `Dialog`) |
| `title`, `description` | Encabezado |
| `data` | Los registros ya cargados |
| `isLoading`, `isError`, `errorMessage`, `onRetry` | Estados de carga y error |
| `getId` | Id único de cada fila |
| `columns` | `[{ header, cell, className? }]` |
| `searchPlaceholder`, `filterFn` | Buscador (por defecto busca en el texto de todas las columnas) |
| `onSelect` | Recibe el objeto elegido; el modal se cierra solo |
| `emptyMessage`, `emptyAction` | Qué mostrar si no hay resultados |
| `onCreateNew`, `createLabel` | Botón "Nuevo" junto al buscador (ver [client-picker-modal.tsx](src/features/clients/ui/client-picker-modal.tsx)) |
| `toolbar` | Contenido entre el buscador y la tabla (pestañas, filtros) |
| `footer` | Botones abajo (opcional) |

### 7.4 Dentro de un formulario

```tsx
<FormField control={form.control} name="id_wood" render={({ field }) => (
  <FormItem>
    <FormLabel>Madera</FormLabel>
    <FormControl>
      <WoodPicker
        value={selectedWood}
        onValueChange={(w) => { setSelectedWood(w); field.onChange(w.id_wood) }}
      />
    </FormControl>
    <FormMessage />
  </FormItem>
)} />
```

En el formulario se guarda solo el **id**; el objeto completo se guarda aparte (`selectedWood`) para
mostrar el nombre en el botón.

---

## 8. SweetAlert2 y toasts

### 8.1 Cuándo usar cada uno

| Situación | Usa |
|---|---|
| Confirmar algo antes de hacerlo (guardar, eliminar, cambiar estado) | **swal** |
| Avisar un resultado importante que el usuario debe leer | **swal** (`swalSuccess`, `swalError`) |
| Avisar un resultado rápido sin interrumpir ("Guardado") | **toast** |
| Pedir un texto rápido (ej. motivo de rechazo) | **swal** (`swalInput`) |

### 8.2 SweetAlert2 — [swal.ts](src/shared/lib/swal.ts)

**Nunca** importes `sweetalert2` directamente: usa estos helpers, que ya aplican el tema claro/oscuro
y bloquean el scroll.

```ts
import {
  swalConfirm, swalConfirmAction, swalDeleteConfirm,
  swalSuccess, swalError, swalWarning, swalInfo, swalInput,
} from '@/shared/lib/swal'
```

#### `swalConfirm` — pregunta sí/no ([swal.ts:201](src/shared/lib/swal.ts#L201))

Devuelve `true` si confirmó. La acción la haces **después**, fuera del modal.

```ts
const ok = await swalConfirm({
  title: '¿Guardar cambios?',
  text: 'Mesa de roble',
  confirmText: 'Sí, guardar',
  cancelText: 'Cancelar',
  // danger: true,   ← botón rojo e icono de advertencia
})
if (!ok) return
await update(…)
```

Ejemplo real: [role-form.tsx:90](src/features/roles/ui/form/role-form.tsx#L90).

#### `swalConfirmAction` — pregunta + ejecuta dentro del modal ([swal.ts:239](src/shared/lib/swal.ts#L239))

El modal se queda abierto con un spinner mientras corre la acción. Si falla, muestra el error en
rojo **dentro del modal** y no se cierra. **Es la forma recomendada** para acciones sobre registros.

```ts
await swalConfirmAction({
  title: '¿Desactivar producto?',
  text: 'Dejará de mostrarse.',
  confirmText: 'Sí, desactivar',
  loading: { title: 'Desactivando...' },              // texto mientras carga
  action: async ({ close, showError, update }) => {
    const ok = await toggleState(id, 0)
    if (ok) {
      toastSuccess('Producto desactivado')
      close()                                           // ← cierra el modal
    } else {
      showError('No se pudo desactivar.')               // ← error rojo, el modal sigue abierto
    }
  },
})
```

| Helper dentro de `action` | Qué hace |
|---|---|
| `close()` | Cierra el modal. Llámalo si salió bien |
| `showError(msg)` | Muestra el error en rojo y deja el modal abierto |
| `update({ title, text, icon })` | Cambia el contenido del modal en vivo |

> Hay que llamar **siempre** a `close()` o a `showError()`; si no, el modal queda cargando.

Ejemplo real: [roles-row-actions.tsx:65](src/features/roles/ui/list/roles-row-actions.tsx#L65).

#### `swalDeleteConfirm` — atajo para eliminar ([swal.ts:309](src/shared/lib/swal.ts#L309))

Igual que `swalConfirmAction`, con botón rojo y textos de eliminar. Recibe parámetros en orden:

```ts
await swalDeleteConfirm(
  '¿Eliminar producto?',                         // título
  'Esta acción no se puede deshacer.',           // texto
  async ({ close, showError }) => {              // acción (opcional)
    const ok = await deleteItem(id)
    if (ok) { toastSuccess('Producto eliminado'); close() }
    else showError(useProductDeleteStore.getState().error ?? 'No se pudo eliminar.')
  },
  { title: 'Eliminando...' },                    // texto de carga (opcional)
)
```

Sin el tercer parámetro, se comporta como `swalConfirm` y devuelve `true/false`. Ejemplos reales:
[roles-row-actions.tsx:84](src/features/roles/ui/list/roles-row-actions.tsx#L84) y las acciones
masivas de [web-alerts-table.tsx](src/features/web-alerts/ui/list/web-alerts-table.tsx).

#### Avisos simples ([swal.ts:330](src/shared/lib/swal.ts#L330))

```ts
await swalSuccess('Rol actualizado', 'Administrador')
await swalError('Error', 'No se encontraron los datos.')
await swalWarning('Atención', 'Revisa los datos.')
await swalInfo('Información', 'Texto.')
```

#### `swalInput` — pedir un texto ([swal.ts:347](src/shared/lib/swal.ts#L347))

```ts
const res = await swalInput({ title: 'Motivo del rechazo', inputPlaceholder: 'Escribe el motivo...' })
if (res.isConfirmed) await reject(id, res.value)   // res.value es el texto
```

#### Casos especiales

`baseSwal(options)` acepta cualquier opción de
[SweetAlert2](https://sweetalert2.github.io/#configuration) manteniendo el tema del proyecto.

### 8.3 Toasts — [toast.ts](src/shared/lib/toast.ts)

Notificaciones arriba a la derecha que se cierran solas (Sonner, montado en
[layout.tsx:50](src/app/layout.tsx#L50)).

```ts
import { toastSuccess, toastError, toastWarning, toastInfo, toastPromise } from '@/shared/lib/toast'

toastSuccess('Producto creado', 'Mesa de roble')   // título, descripción (opcional)
toastError('Error', 'No se pudo guardar.')
toastWarning('Atención', 'Faltan datos.')
toastInfo('Info', 'Texto.')
```

`toastPromise` muestra "cargando…" y luego éxito o error según una promesa (ver
[toast.ts:53](src/shared/lib/toast.ts#L53)).

---

## 9. Checklist de un módulo completo

Para un módulo `products`. **Lo más rápido:** copia la carpeta de un módulo parecido (`roles`,
`web-alerts`), renombra, y ajusta DTOs, `map…FromApi`, columnas, filtros y formulario.

### Datos (`features/products/`)
- [ ] `model/productget.dto.ts` — filtros (`ListRequestDto`), `ApiItem`, respuesta paginada, respuesta de `getById`.
- [ ] `model/productpost.dto.ts` y `model/productput.dto.ts` — lo que se manda al crear/editar.
- [ ] `data/schema.ts` — `Product` (lista) + `productFormSchema` + `PRODUCT_FORM_DEFAULTS`.
- [ ] `data/data.ts` — opciones fijas de selects, colores de badges.
- [ ] `services/products.endpoint.ts` — `get`, `getById`, `post`, `put`/`patch`, `delete`.
- [ ] `services/products.service.ts` — `getList`, `getById`, `post`, `put`, `delete` (+ `getForSelect` si otros módulos lo usarán en un select).

### Stores (`features/products/stores/`)
- [ ] `useProductListStore.ts` — `mapProductFromApi`, `load`, `reset`.
- [ ] `useProductFormStore.ts` — `create`, `update`, `reset`, `fieldErrors`.
- [ ] `useProductDeleteStore.ts` — `deleteItem`, `toggleState`, `bulkDeleteItems`, `bulkToggleState`.
- [ ] `useProductSelectStore.ts` / `useProductModalSelectStore.ts` — solo si otros módulos eligen productos.

### Pantallas (`features/products/ui/`)
- [ ] `list/products-table.tsx` — filtros, `useReactTable`, `<Table>`, `DataTablePagination`, `DataTableFilterActions`, `DataTableBulkActions`, `TableLoadingBar`, carga y error.
- [ ] `list/products-columns.tsx` — una columna por objeto, con `meta.label`.
- [ ] `list/products-row-actions.tsx` — ver, editar, cambiar estado, eliminar (con swal).
- [ ] `form/product-form.tsx` — `mode: 'create' | 'edit'`, `getById` al editar, `applyApiErrors`.
- [ ] `detail/product-detail.tsx` — `getById` + `Card`s.
- [ ] `products-breadcrumb.tsx` y `products-primary-buttons.tsx`.
- [ ] `index.ts` — exportar lo que usen otros módulos.

### Rutas (`app/(intranet)/products/`)
- [ ] `page.tsx` (listado) · `create/page.tsx` · `edit/[id]/page.tsx` · `[id]/page.tsx` · `loading.tsx` (opcional).

### Conexión
- [ ] Item en [sidebar-data.ts](src/shared/config/sidebar-data.ts) (con o sin `permission`).
- [ ] Ruta en `PROTECTED_PREFIXES` de [middleware.ts](src/middleware.ts#L11).
- [ ] Si usa permisos: keys en el backend y en roles (ver [ROLES_Y_PERMISOS.md](ROLES_Y_PERMISOS.md)).

### Verificación
- [ ] `npm run lint`
- [ ] Probar en el navegador: listar, filtrar, paginar, crear, editar (incluso recargando la página), ver detalle, eliminar.
