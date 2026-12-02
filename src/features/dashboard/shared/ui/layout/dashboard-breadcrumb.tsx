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
  /** Sección del menú (ej. "Dashboard", "Administración"). No es enlace: es una etiqueta de grupo. */
  section: string
  /** Acordeón del dashboard (ej. Comercial). Enlaza a su ruta, que abre la primera página permitida. */
  group?: { title: string; href: string }
  currentPage: string
}

// Inicio › Dashboard › Comercial › Resumen de ventas (o Inicio › Administración › Accesos del personal).
// "Inicio" apunta a "/", que redirige a la pantalla de inicio permitida del usuario.
export function DashboardBreadcrumb({ section, group, currentPage }: Props) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href='/'>Inicio</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>{section}</BreadcrumbItem>
        {group && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={group.href}>{group.title}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </>
        )}
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{currentPage}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
