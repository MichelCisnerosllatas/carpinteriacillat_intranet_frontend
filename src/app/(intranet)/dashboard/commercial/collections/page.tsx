import { redirect } from 'next/navigation'
import { toQueryString, type SearchParamsRecord } from '@/shared/lib/query-string'
import { pickDashboardUrlFilters } from '@/features/dashboard'

type Props = { searchParams: Promise<SearchParamsRecord> }

// Ruta antigua: la página "Cobranzas" se quitó del dashboard (contrato V5 §1). Se conserva para no romper
// enlaces guardados: redirige al Resumen de ventas con los filtros de contexto (año, mes, día,
// moneda, vendedor, sucursales). La página destino los valida y revisa el permiso.
export default async function LegacyCollectionsPageRedirect({ searchParams }: Props) {
  redirect('/dashboard/commercial/sales' + pickDashboardUrlFilters(toQueryString(await searchParams)))
}
