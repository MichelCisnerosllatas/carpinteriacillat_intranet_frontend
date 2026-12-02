import { redirect } from 'next/navigation'
import { toQueryString, type SearchParamsRecord } from '@/shared/lib/query-string'

type Props = { searchParams: Promise<SearchParamsRecord> }

// Ruta antigua (Accesos del personal → Administración). Se conserva para no romper enlaces guardados:
// redirige conservando los parámetros de la URL. El permiso lo revisa la página destino.
export default async function LegacyDashboardRedirect({ searchParams }: Props) {
  redirect('/administration/staff-access' + toQueryString(await searchParams))
}
