import api from './client.js'

export const accountApi = {
  list: () => api.get('/accounts').then((r) => r.data.data),
  create: (body) => api.post('/accounts', body).then((r) => r.data.data),
  update: (id, body) => api.put(`/accounts/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/accounts/${id}`).then((r) => r.data.data),
}
