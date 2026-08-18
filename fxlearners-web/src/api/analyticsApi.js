import api from './client.js'

export const analyticsApi = {
  summary: (accountId) =>
    api.get('/analytics/summary', { params: { accountId } }).then((r) => r.data.data),
}
