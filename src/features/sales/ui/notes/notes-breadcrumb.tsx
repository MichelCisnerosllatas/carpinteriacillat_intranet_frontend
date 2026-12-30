import Link from 'next/link'
import { BackButton } from '@/shared/ui/back-button'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/ui/breadcrumb'

interface NotesBreadcrumbProps {
  title: string
  /** Listado al que se vuelve. */
  listLabel: string
  listUrl: string
}

export function NotesBreadcrumb({ title, listLabel, listUrl }: NotesBreadcrumbProps) {
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>Facturación</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={listUrl}>{listLabel}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-3">
        <BackButton fallbackHref={listUrl} label="Volver" />
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      </div>
    </div>
  )
}
