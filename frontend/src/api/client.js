import axios from 'axios'

export const tokens = {
  get access() { return localStorage.getItem('access') },
  get refresh() { return localStorage.getItem('refresh') },
  guardar(access, refresh) {
    localStorage.setItem('access', access)
    if (refresh) localStorage.setItem('refresh', refresh)
  },
  limpiar() {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
  },
}

const URL_USUARIOS = import.meta.env.VITE_API_USUARIOS

let refrescando = null
function refrescarToken() {
  if (!refrescando) {
    refrescando = axios
      .post(`${URL_USUARIOS}/auth/refresh/`, { refresh: tokens.refresh })
      .then(({ data }) => { tokens.guardar(data.access); return data.access })
      .finally(() => { refrescando = null })
  }
  return refrescando
}

export function crearCliente(baseURL) {
  const api = axios.create({ baseURL })

  api.interceptors.request.use((config) => {
    if (tokens.access) config.headers.Authorization = `Bearer ${tokens.access}`
    return config
  })

  api.interceptors.response.use(
    (respuesta) => respuesta,
    async (error) => {
      const original = error.config
      const esAuth = original?.url?.includes('/auth/')
      if (error.response?.status === 401 && tokens.refresh && !original._reintento && !esAuth) {
        original._reintento = true
        try {
          const nuevo = await refrescarToken()
          original.headers.Authorization = `Bearer ${nuevo}`
          return api(original)
        } catch {
          tokens.limpiar()
          window.location.href = '/login'
        }
      }
      return Promise.reject(error)
    },
  )
  return api
}

export const apiUsuarios = crearCliente(URL_USUARIOS)

export function mensajeError(error) {
  const data = error.response?.data
  if (!data) return 'No se pudo conectar con el servidor.'
  if (typeof data === 'string') return 'Error inesperado del servidor.'
  if (data.detail) return data.detail
  return Object.entries(data)
    .map(([campo, msgs]) => `${campo}: ${[].concat(msgs).join(' ')}`)
    .join(' | ')
}