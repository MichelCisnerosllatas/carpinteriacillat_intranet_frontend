
import { MapPin, Store } from 'lucide-react'

import type { ProfileDto } from '../../../model/profile.dto'

import { OrganizationBranchItem } from './organization-branch-item'

interface OrganizationBranchesSectionProps {
  branches: ProfileDto['branches']
  activeBranchId?: number | string | null
}

export function OrganizationBranchesSection({
  branches,
  activeBranchId,
}: OrganizationBranchesSectionProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border bg-card text-card-foreground">

      {/* Cabecera */}

      <header className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">

        <div className="flex items-center gap-2">
          <Store className="size-4 shrink-0 text-muted-foreground" />

          <h3 className="text-sm font-semibold">
            Sucursales
          </h3>
        </div>

        <span className="text-xs tabular-nums text-muted-foreground">
          {branches.length}{' '}
          {branches.length === 1
            ? 'asignada'
            : 'asignadas'}
        </span>

      </header>

      {/* Estado vacío */}

      {branches.length === 0 ? (
        <div className="flex items-start gap-2 px-3 py-3">

          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-medium">
              Sin sucursales asignadas
            </p>

            <p className="text-xs text-muted-foreground">
              Solicita la asignación a un administrador.
            </p>
          </div>

        </div>
      ) : (

        /* Listado de sucursales */

        <ul className="divide-y">
          {branches.map((branch) => (
            <OrganizationBranchItem
              key={branch.id}
              branch={branch}
              isActive={branch.id === activeBranchId}
            />
          ))}
        </ul>

      )}

    </section>
  )
}
