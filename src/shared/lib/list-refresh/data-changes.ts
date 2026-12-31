// Cuenta las veces que se guardó, cambió o borró algo. Los listados lo usan para saber si sus datos
// ya quedaron viejos (ver list-freshness.ts).

const WRITE_METHODS = ['post', 'put', 'patch', 'delete']

let changes = 0

export const getDataChanges = (): number => changes

/** Avisa que los datos cambiaron: todos los listados se vuelven a pedir al entrar. */
export const markDataChanged = (): void => {
  changes++
}

/**
 * Lo llama apiClient en cada respuesta. También cuenta las que fallaron: si se cortó la conexión, el
 * backend pudo haber guardado igual.
 */
export const markDataChangedIfWrite = (method?: string): void => {
  if (WRITE_METHODS.includes((method ?? 'get').toLowerCase())) markDataChanged()
}
