import api, { TOKEN_KEY } from './client.js'

export const tradeApi = {
  search: (params = {}) => api.get('/trades', { params }).then((r) => r.data.data),
  create: (body) => api.post('/trades', body).then((r) => r.data.data),
  update: (id, body) => api.put(`/trades/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/trades/${id}`).then((r) => r.data.data),

  /** Upload a CSV to import trades into an account. Returns the imported count. */
  importCsv: (accountId, file) => {
    const form = new FormData()
    form.append('file', file)
    return api
      .post('/trades/import', form, { params: { accountId } })
      .then((r) => r.data.data.imported)
  },

  /** Download an export (csv | xlsx | xml) as a file, honoring the JWT + filename header. */
  download: async (format, accountId) => {
    const response = await api.get('/trades/export', {
      params: { format, accountId },
      responseType: 'blob',
    })
    const disposition = response.headers['content-disposition'] || ''
    const match = disposition.match(/filename="?([^"]+)"?/)
    const filename = match ? match[1] : `fxlearners-trades.${format}`

    const url = URL.createObjectURL(response.data)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  },
}

// Referenced so bundlers keep the token constant colocated with API usage.
export { TOKEN_KEY }
