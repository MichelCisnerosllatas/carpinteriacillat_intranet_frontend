'use client'

import { useAuthStore } from '@/features/auth/stores/auth.store'
import type { ProfileDto } from '../../../model/profile.dto'
import { OrganizationCompanySection } from './organization-company-section'
import { OrganizationBranchesSection } from './organization-branches-section'

interface OrganizationTabProps {
  profile: ProfileDto
}

export function OrganizationTab({
  profile,
}: OrganizationTabProps) {
  const activeBranchId = useAuthStore(
    (s) => s.activeBranchId,
  )

  const canViewAllInSession = useAuthStore(
    (s) => Boolean(s.session?.branch_filter.can_view_all),
  )

  const canViewAllBranches =
    profile.can_view_all_branches ||
    canViewAllInSession

  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-start gap-3">
      <OrganizationCompanySection
        company={profile.company}
        role={profile.role}
        isSuperadmin={profile.is_superadmin}
        allBranches={profile.all_branches}
        canViewAllBranches={canViewAllBranches}
      />

      <OrganizationBranchesSection
        branches={profile.branches}
        activeBranchId={activeBranchId}
      />
    </div>
  )
}