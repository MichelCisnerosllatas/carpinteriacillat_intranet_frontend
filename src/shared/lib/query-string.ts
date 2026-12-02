// Arma "?a=1&b=2" a partir de los searchParams de una página de Next.js.
// Se usa en las redirecciones de rutas viejas para NO perder los filtros que venían en la URL.

export type SearchParamsRecord = Record<string, string | string[] | undefined>

/** `omit`: parámetros que no se copian (ej. "tab", que pasa a ser parte de la ruta). */
export function toQueryString(params: SearchParamsRecord, omit: string[] = []): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (omit.includes(key) || value === undefined) continue
    // Un parámetro repetido (?a=1&a=2) llega como arreglo: se conservan todos sus valores.
    for (const item of Array.isArray(value) ? value : [value]) query.append(key, item)
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}
