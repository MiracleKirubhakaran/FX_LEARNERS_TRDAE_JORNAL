import api from './client.js'

export const marketApi = {
  /** List available candle symbols. */
  symbols: () => api.get('/market/symbols').then((r) => r.data.data),

  /** Candles for a symbol/timeframe (limit 0 = all). Each: {time, open, high, low, close, volume}. */
  candles: (symbol, timeframe, limit = 0) =>
    api.get('/market/candles', { params: { symbol, timeframe, limit } }).then((r) => r.data.data),

  /** Upload a base M1 CSV for a symbol. */
  uploadCandles: (symbol, file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/market/candles', form, { params: { symbol } }).then((r) => r.data.data)
  },
}
