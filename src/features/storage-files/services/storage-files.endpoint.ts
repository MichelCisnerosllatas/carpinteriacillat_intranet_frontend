export const STORAGE_FILES_ENDPOINTS = {
  v1: {
    get:      '/v1/intranet/storage/files',
    download: '/v1/intranet/storage/files/download',
    post:     '/v1/intranet/storage/files',
    patch:    '/v1/intranet/storage/files',
    delete:   '/v1/intranet/storage/files',
  },
}

/** Públicos, Privados y Facturación: solo la pantalla "Carpetas y archivos". */
export const SERVER_FILES_ENDPOINTS = {
  v1: {
    get:      '/v1/intranet/storage/server/files',
    download: '/v1/intranet/storage/server/files/download',
    post:     '/v1/intranet/storage/server/files',
    patch:    '/v1/intranet/storage/server/files',
    delete:   '/v1/intranet/storage/server/files',
  },
}
