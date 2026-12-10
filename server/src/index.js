import express from 'express'
import { pool } from './db.js'
import releasesRouter from './routes/releases.js'
import watchlistRouter from './routes/watchlist.js'

const app = express()
const port = Number(process.env.PORT || 3001)

const allowedOrigins = new Set((process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(origin => origin.trim()))
app.use((request, response, next) => {
  const origin = request.headers.origin
  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Vary', 'Origin')
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Watchlist-ID')
  }
  if (request.method === 'OPTIONS') return response.sendStatus(204)
  next()
})
app.use(express.json())
app.use('/api', releasesRouter)
app.use('/api', watchlistRouter)

app.get('/api/health', async (_request, response) => {
  try {
    await pool.query('SELECT 1')
    response.json({ status: 'ok', database: 'connected' })
  } catch {
    response.status(503).json({ status: 'error', database: 'unavailable' })
  }
})

app.listen(port, () => {
  console.log(`OTT Release Tracker API listening on http://localhost:${port}`)
})
