'use client'

import { ClientSelect } from '@/features/clients'
import { SellerSelect } from '@/features/sellers'
import { ProductServiceSelect } from '@/features/products-services'
import { CategorySelect } from '@/features/categories'
import { BranchMultiSelect, useShowBranchFilter } from '@/features/company/branches'
import { useCan } from '@/features/auth/hooks/usePermission'
import { REPORTS, type ReportFilterKey } from '../../data/reports.config'
import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  PROFORMA_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from '../../data/report-options'
import type { ReportKey } from '../../model/report.dto'
import { useReportStore } from '../../stores/useReportStore'
import { ReportFilterField } from './report-filter-field'
import { ReportOptionFilter } from './report-option-filter'

type Props = {
  report: ReportKey
  filter: ReportFilterKey
  /** true si el usuario tiene view_all del reporte (sin él no se ofrece elegir vendedor). */
  canFilterSeller: boolean
}

// Pinta UN filtro específico del reporte. La lista de filtros de cada reporte está en
// reports.config.ts: aquí solo se decide qué control corresponde a cada uno.
export function ReportSpecificFilter({ report, filter, canFilterSeller }: Props) {
  const filters = useReportStore((s) => s.filters)
  const setFilter = useReportStore((s) => s.setFilter)
  // El selector de vendedores usa GET /sellers, que exige sales.view_all.
  const canListSellers = useCan('sales.view_all')
  // Solo si puede ver más de una sucursal (company_branches.view_all o varias asignadas).
  const showBranchFilter = useShowBranchFilter()
  // Los selectores de cliente, producto y categoría cargan sus listas de los endpoints de cada módulo.
  // Las listas de permisos copian las que acepta el backend en cada listado (basta uno):
  //   clientes          → client_router.php          (incluye reports.view)
  //   productos/serv.   → product_service_router.php
  //   categorías        → intranet.php (categories)
  // Sin ninguno no se muestra el selector (evita el toast global de 403); el reporte sigue
  // funcionando sin ese filtro.
  const canListClients = useCan([
    'clients.view', 'reports.view',
    'proformas.view', 'proformas.create', 'proformas.update',
    'sales.view', 'sales.create', 'sales.update',
  ])
  const canListProducts = useCan([
    'products_services.view', 'proformas.create', 'proformas.update', 'sales.create', 'sales.update',
  ])
  const canListCategories = useCan([
    'categories.view', 'furnitures.create', 'furnitures.update',
    'section_items.create', 'section_items.update', 'section_images.create', 'section_images.update',
    'web_works.create', 'web_works.update',
  ])

  switch (filter) {
    case 'client':
      if (!canListClients) return null
      return (
        <ReportFilterField label="Cliente" className="sm:w-64">
          <ClientSelect
            value={filters.clientId}
            onValueChange={(v) => setFilter('clientId', v)}
            showAll
            className="h-8"
          />
        </ReportFilterField>
      )

    case 'seller':
      if (!canFilterSeller || !canListSellers) return null
      return (
        <ReportFilterField label="Vendedor">
          <SellerSelect
            value={filters.sellerId}
            onValueChange={(v) => setFilter('sellerId', v)}
            showAll
            className="h-8"
          />
        </ReportFilterField>
      )

    case 'branches':
      if (!showBranchFilter) return null
      return (
        <ReportFilterField label="Sucursales">
          <BranchMultiSelect
            value={filters.branchIds}
            onValueChange={(v) => setFilter('branchIds', v)}
          />
        </ReportFilterField>
      )

    case 'status':
      return (
        <ReportOptionFilter
          label="Estado"
          options={REPORTS[report].statusOptions ?? []}
          value={filters.status}
          onChange={(v) => setFilter('status', v)}
        />
      )

    case 'product':
      // Solo productos del catálogo (product_service_id). Los ítems libres no tienen id y no se filtran.
      if (!canListProducts) return null
      return (
        <ReportFilterField label="Producto o servicio" className="sm:w-64">
          <ProductServiceSelect
            value={filters.productServiceId}
            onValueChange={(v) => setFilter('productServiceId', v)}
            placeholder="Todos"
            showAll
            className="h-8"
          />
        </ReportFilterField>
      )

    case 'category':
      if (!canListCategories) return null
      return (
        <ReportFilterField label="Categoría">
          <CategorySelect
            value={filters.categoryId}
            onValueChange={(v) => setFilter('categoryId', v)}
            placeholder="Todas las categorías"
            showAll
            className="h-8"
          />
        </ReportFilterField>
      )

    case 'payment_method':
      return (
        <ReportOptionFilter
          label="Método de pago"
          options={PAYMENT_METHOD_OPTIONS}
          value={filters.paymentMethod}
          onChange={(v) => setFilter('paymentMethod', v)}
        />
      )

    case 'project_type':
      return (
        <ReportOptionFilter
          label="Tipo de proyecto"
          options={PROJECT_TYPE_OPTIONS}
          value={filters.projectType}
          onChange={(v) => setFilter('projectType', v)}
        />
      )

    case 'payment_status':
      // V4: estado de pago ACTUAL (lo abre la dona "Estados de pago" del dashboard).
      return (
        <ReportOptionFilter
          label="Estado de pago"
          options={PAYMENT_STATUS_OPTIONS}
          value={filters.paymentStatus}
          onChange={(v) => setFilter('paymentStatus', v)}
        />
      )

    case 'stage':
      // V4: etapa del embudo u oportunidad (se combina con Estado).
      return (
        <ReportOptionFilter
          label="Etapa"
          options={PROFORMA_STAGE_OPTIONS}
          value={filters.stage}
          onChange={(v) => setFilter('stage', v)}
        />
      )

    default:
      return null
  }
}
