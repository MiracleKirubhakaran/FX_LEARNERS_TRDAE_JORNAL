import api from './client.js'

export const uploadApi = {
  /** Upload an image file, returning its stored public path (e.g. "/uploads/uuid.png"). */
  upload: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/uploads', form).then((r) => r.data.data.url)
  },
}
