import { apiUsuarios } from './client'

const crud = (recurso) => ({
  listar: (params) => apiUsuarios.get(`/${recurso}/`, { params }).then((r) => r.data.results ?? r.data),
  obtener: (id) => apiUsuarios.get(`/${recurso}/${id}/`).then((r) => r.data),
  crear: (datos) => apiUsuarios.post(`/${recurso}/`, datos).then((r) => r.data),
  actualizar: (id, datos) => apiUsuarios.patch(`/${recurso}/${id}/`, datos).then((r) => r.data),
  eliminar: (id) => apiUsuarios.delete(`/${recurso}/${id}/`),
})

export const authApi = {
  login: (username, password) =>
    apiUsuarios.post('/auth/login/', { username, password }).then((r) => r.data),
  me: () => apiUsuarios.get('/auth/me/').then((r) => r.data),
}

export const canalesApi = crud('canales')
export const parcelasApi = crud('parcelas')
export const regantesApi = crud('regantes')