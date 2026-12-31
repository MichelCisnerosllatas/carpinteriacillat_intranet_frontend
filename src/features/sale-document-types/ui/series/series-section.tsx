'use client'

import { useEffect, useState } from 'react'
import { Building2, MapPin } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { useVisibleBranches } from '@/features/company/branches'
import { CircleProgressIndicatorPage } from '@/widgets/CircleProgressIndicatorPage'
import { ErrorState } from '@/widgets/error/error-state'
import { getBranchRows, getGeneralRows, type SeriesRow } from '../../lib/series-groups'
import { useSaleDocumentSeriesStore } from '../../stores/useSaleDocumentSeriesStore'
import { SeriesFormDialog, type SeriesFormTarget } from './series-form-dialog'
import { SeriesGroup } from './series-group'

/** Pestaña "Series y numeración": una sección por sucursal y, al final, las series generales. */
export function SeriesSection() {
  const { hasLoaded, items, isLoading, loadError, load } = useSaleDocumentSeriesStore()
  const branches = useVisibleBranches().filter((branch) => branch.status === 1)
  const canManage = useCan('sale_document_types.series')
  // Serie que se está creando o editando. null = diálogo cerrado.
  const [target, setTarget] = useState<SeriesFormTarget | null>(null)

  useEffect(() => {
    void load()
  }, [load])

  if (!hasLoaded) return <CircleProgressIndicatorPage />

  if (loadError) {
    return (
      <ErrorState
        title="No se pudieron cargar las series"
        message={loadError}
        isPrimaryLoading={isLoading}
        onPrimaryAction={() => void load()}
      />
    )
  }

  const generalRows = getGeneralRows(items)

  if (generalRows.length === 0) {
    return (
      <p className="text-muted-foreground rounded-lg border py-10 text-center text-sm">
        No hay tipos de comprobante activos.
      </p>
    )
  }

  return (
    <>
      <p className="text-muted-foreground text-sm">
        Cada venta usa la serie de su sucursal. Si no tiene una propia, usa la general.
      </p>

      {branches.map((branch, index) => {
        const rows = getBranchRows(items, branch.id)
        return (
          <SeriesGroup
            key={branch.id}
            title={branch.name}
            summary={getBranchSummary(rows)}
            icon={<MapPin />}
            rows={rows}
            isBranch
            canManage={canManage}
            defaultOpen={index === 0}
            onEdit={({ item, general }) => setTarget({ item, general, branch })}
            onCreate={({ general }) => setTarget({ item: null, general, branch })}
          />
        )
      })}

      <SeriesGroup
        title="Series generales"
        summary="Las usan las sucursales sin serie propia"
        icon={<Building2 />}
        rows={generalRows}
        isBranch={false}
        canManage={canManage}
        defaultOpen
        onEdit={({ item, general }) => setTarget({ item, general, branch: null })}
      />

      {target && <SeriesFormDialog target={target} onClose={() => setTarget(null)} />}
    </>
  )
}

/** Ej: "2 series propias" o "Usa las generales". */
function getBranchSummary(rows: SeriesRow[]): string {
  const own = rows.filter(({ item }) => !item.is_general && item.status === 1).length
  if (own === 0) return 'Usa las series generales'
  return own === 1 ? '1 serie propia' : `${own} series propias`
}
