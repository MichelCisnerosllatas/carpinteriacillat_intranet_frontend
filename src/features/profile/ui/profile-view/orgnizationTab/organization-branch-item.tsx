import {
  CircleDot,
  MapPin,
  Star,
  Store,
} from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import type { ProfileDto } from '../../../model/profile.dto'

type OrganizationBranch = ProfileDto['branches'][number]

interface OrganizationBranchItemProps {
  branch: OrganizationBranch
  isActive: boolean
}

export function OrganizationBranchItem({
  branch,
  isActive,
}: OrganizationBranchItemProps) {
  return (
    <li
      className={cn(
        'min-w-0 space-y-1 px-3 py-2.5',
        isActive && 'bg-primary/[0.025]',
      )}
    >

      {/* Nombre e indicadores */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 items-start gap-2">
          <Store
            className={cn(
              'mt-0.5 size-4 shrink-0',
              isActive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground',
            )}
          />

          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="min-w-0 break-words text-sm font-medium">
              {branch.name}
            </span>

            {branch.is_default && (
              <span title="Sucursal principal">
                <Star
                  className="size-3.5 shrink-0 fill-amber-400 text-amber-500"
                  aria-label="Sucursal principal"
                />
              </span>
            )}
          </div>
        </div>

        {/* Sucursal en uso */}
        {isActive && (
          <span
            title="Sucursal seleccionada para tus operaciones"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          >
            <CircleDot className="size-3.5" />
            En uso
          </span>
        )}
      </div>

      {/* Dirección */}
      {branch.address && (
        <div className="flex min-w-0 items-start gap-2">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

          <p className="min-w-0 break-words text-xs leading-relaxed text-muted-foreground">
            {branch.address}
          </p>
        </div>
      )}
    </li>
  )
}
