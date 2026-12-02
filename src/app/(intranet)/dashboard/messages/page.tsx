import { redirect } from 'next/navigation'
import { toQueryString, type SearchParamsRecord } from '@/shared/lib/query-string'

type Props = { searchParams: Promise<SearchParamsRecord> }

// Ruta antigua (Mensajes y opiniones → Atención al cliente → primera página permitida del grupo).
// redirige conservando los parámetros de la URL. El permiso lo revisa la página destino.
export default async function LegacyDashboardRedirect({ searchParams }: Props) {
  redirect('/dashboard/customer-service' + toQueryString(await searchParams))
}
