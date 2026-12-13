
import { Building2, ShieldCheck } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import type { ProfileDto } from '../../../model/profile.dto'

import { OrganizationCompanyLogo } from './organization-company-logo'
import { OrganizationInfoRow } from './organization-info-row'

interface OrganizationCompanySectionProps {
  company: ProfileDto['company']
  role: ProfileDto['role']
  isSuperadmin: boolean
  allBranches: boolean
  canViewAllBranches: boolean
}

export function OrganizationCompanySection({
  company,
  role,
  isSuperadmin,
  allBranches,
  canViewAllBranches,
}: OrganizationCompanySectionProps) {
  const companyName =
    company?.trade_name ||
    company?.business_name ||
    'Sin empresa asignada'

  const roleName = isSuperadmin
    ? 'Superadministrador'
    : role?.role_name || 'Sin rol asignado'

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border bg-card text-card-foreground">

      {/* Cabecera */}

      <header className="flex items-center gap-2 border-b px-3 py-2">
        <Building2 className="size-4 shrink-0 text-muted-foreground" />

        <h3 className="text-sm font-semibold">
          Organización
        </h3>
      </header>

      {/* Empresa */}

      <div className="flex min-w-0 items-center gap-2.5 px-3 py-2.5">
        <OrganizationCompanyLogo
          url={company?.logo_url}
          name={companyName}
        />

        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold leading-snug">
            {companyName}
          </p>

          {company?.tax_id && (
            <p className="break-words text-xs tabular-nums text-muted-foreground">
              RUC {company.tax_id}
            </p>
          )}
        </div>
      </div>

      {/* Información de acceso */}

      <div className="divide-y border-t px-3">
        <OrganizationInfoRow
          label="Rol"
          value={
            <span className="inline-flex max-w-full items-center gap-1.5">
              <ShieldCheck
                className={cn(
                  'size-3.5 shrink-0',
                  isSuperadmin
                    ? 'text-amber-500'
                    : 'text-muted-foreground',
                )}
              />

              <span className="min-w-0 break-words">
                {roleName}
              </span>
            </span>
          }
        />

        <OrganizationInfoRow
          label="Acceso a sucursales"
          value={
            allBranches
              ? 'Todas'
              : 'Asignadas'
          }
        />

        <OrganizationInfoRow
          label="Consulta de datos"
          value={
            canViewAllBranches
              ? 'Todas las sucursales'
              : 'Restringida'
          }
        />
      </div>

    </section>
  )
}
