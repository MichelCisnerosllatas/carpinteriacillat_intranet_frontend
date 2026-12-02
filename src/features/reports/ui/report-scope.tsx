import { Building2, UserRound, UsersRound } from 'lucide-react'
import type { ReportAppliedFiltersDto } from '../model/report.dto'

type Props = {
  /** Filtros que el backend APLICÓ (no los pedidos): el alcance real de las cifras. */
  applied: ReportAppliedFiltersDto
  /** true si el usuario puede ver a todos los vendedores en este reporte. */
  canViewAll: boolean
  showSeller: boolean
  showBranches: boolean
}

// Deja claro de quién y de qué sucursales son las cifras, según lo que aplicó el servidor.
export function ReportScope({ applied, canViewAll, showSeller, showBranches }: Props) {
  const sellerText = !canViewAll
    ? 'Solo tus registros'
    : applied.user_id
      ? `Vendedor: ${applied.seller_name ?? 'vendedor seleccionado'}`
      : 'Todos los vendedores'

  // null = todas las sucursales visibles; [] = la sucursal pedida está fuera del alcance.
  const branchText =
    applied.branch_ids === null
      ? 'Todas tus sucursales'
      : applied.branch_ids.length === 0
        ? 'Ninguna sucursal de tu alcance (sin datos)'
        : `Sucursales: ${(applied.branch_names ?? []).join(', ') || applied.branch_ids.join(', ')}`

  const SellerIcon = canViewAll && !applied.user_id ? UsersRound : UserRound

  return (
    <div className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium'>
      {showSeller && (
        <span className='flex items-center gap-1.5'>
          <SellerIcon className='h-3.5 w-3.5' /> {sellerText}
        </span>
      )}
      {showBranches && (
        <span className='flex items-center gap-1.5'>
          <Building2 className='h-3.5 w-3.5' /> {branchText}
        </span>
      )}
    </div>
  )
}
