'use client'

import { useState } from 'react'
import { Building2 } from 'lucide-react'

import { buildImageUrl } from '@/shared/lib/images/buildImageUrl'

interface OrganizationCompanyLogoProps {
  url?: string | null
  name: string
}

export function OrganizationCompanyLogo({
  url,
  name,
}: OrganizationCompanyLogoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const src = url ? buildImageUrl(url) : null

  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted/40">
      {src && failedUrl !== src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`Logo de ${name}`}
          onError={() => setFailedUrl(src)}
          className="size-full bg-white object-contain p-0.5"
        />
      ) : (
        <Building2 className="size-5 text-muted-foreground" />
      )}
    </div>
  )
}