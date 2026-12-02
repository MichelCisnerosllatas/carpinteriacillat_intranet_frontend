import { redirect } from 'next/navigation'
import { toQueryString, type SearchParamsRecord } from '@/shared/lib/query-string'

type Props = { searchParams: Promise<SearchParamsRecord> }

// Ruta antigua (Rendimiento de ventas → Comercial → primera página permitida del grupo).
// redirige conservando los parámetros de la URL. El permiso lo revisa la página destino.
export default async function LegacyDashboardRedirect({ searchParams }: Props) {
  redirect('/dashboard/commercial' + toQueryString(await searchParams))
}
