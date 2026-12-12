// src/shared/config/session-flags.storage.ts
// "Banderitas" de la sesión del navegador (sessionStorage): cosas como "ya vio este aviso".
//  - Sobreviven a un F5 (recargar la página).
//  - Se borran solas al cerrar la pestaña/navegador.
//  - Se borran TODAS al cerrar sesión (AuthStorage.clearSession llama a clearAll).
// Todas llevan el mismo prefijo para poder borrarlas juntas sin tocar otras claves.

const PREFIX = 'session_flag_'
const isBrowser = (): boolean => typeof window !== 'undefined'

export const SessionFlagsStorage = {
  has: (name: string): boolean => {
    if (!isBrowser()) return false
    return sessionStorage.getItem(PREFIX + name) !== null
  },

  set: (name: string): void => {
    if (!isBrowser()) return
    try {
      sessionStorage.setItem(PREFIX + name, '1')
    } catch {
      // sessionStorage bloqueado: el aviso volverá a salir, no pasa nada grave.
    }
  },

  clear: (name: string): void => {
    if (!isBrowser()) return
    sessionStorage.removeItem(PREFIX + name)
  },

  /** Borra todas las banderitas (al cerrar sesión). */
  clearAll: (): void => {
    if (!isBrowser()) return
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => sessionStorage.removeItem(key))
  },
}
