import { Fragment } from 'react'
import Link from 'next/link'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/ui/breadcrumb'

type Props = {
  currentPage: string
  /** Grupo intermedio, ej. "Pagos y cobranzas" (Pagos recibidos / Cuentas por cobrar). */
  group?: string
}

// Inicio › Reportes › [grupo ›] <reporte>. "Reportes" y el grupo no son enlaces: son el acordeón del sidebar.
export function ReportsBreadcrumb({ currentPage, group }: Props) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href='/'>Inicio</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>Reportes</BreadcrumbItem>
        {group && (
          <Fragment>
            <BreadcrumbSeparator />
            <BreadcrumbItem>{group}</BreadcrumbItem>
          </Fragment>
        )}
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{currentPage}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
