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
import { NOTES_URL } from '../../data/note'

export function NotesBreadcrumb({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>Facturación</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={NOTES_URL}>Notas de crédito y débito</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-3">
        <BackButton fallbackHref={NOTES_URL} label="Volver" />
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      </div>
    </div>
  )
}
