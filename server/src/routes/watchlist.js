import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const releaseIdPattern = /^[1-9]\d*$/
const fields = `r.id, r.title, r.image_url AS imageUrl, r.release_date AS releaseDate,
  r.genre, r.platform, r.content_type AS contentType`

function getBrowserId(request, response) {
  const browserId = request.get('X-Watchlist-ID')
  if (typeof browserId !== 'string' || !uuidPattern.test(browserId)) {
    response.status(400).json({ error: 'A valid browser watchlist identifier is required.' })
    return null
  }
  return browserId.toLowerCase()
}

router.get('/watchlist', async (request, response) => {
  const browserId = getBrowserId(request, response)
  if (!browserId) return

  try {
    const [rows] = await pool.execute(
      `SELECT ${fields}
       FROM watchlist_items AS wi
       INNER JOIN releases AS r ON r.id = wi.release_id
       WHERE wi.browser_id = ?
       ORDER BY wi.created_at DESC, r.release_date ASC, r.title ASC`,
      [browserId],
    )
    response.json(rows)
  } catch {
    response.status(500).json({ error: 'Could not load the watchlist.' })
  }
})

router.post('/watchlist/:releaseId', async (request, response) => {
  const browserId = getBrowserId(request, response)
  if (!browserId) return
  const { releaseId } = request.params
  if (!releaseIdPattern.test(releaseId)) return response.status(400).json({ error: 'A valid release ID is required.' })

  try {
    const [insert] = await pool.execute(
      `INSERT IGNORE INTO watchlist_items (browser_id, release_id)
       SELECT ?, id FROM releases WHERE id = ?`,
      [browserId, releaseId],
    )
    const [rows] = await pool.execute(
      `SELECT ${fields}
       FROM watchlist_items AS wi
       INNER JOIN releases AS r ON r.id = wi.release_id
       WHERE wi.browser_id = ? AND wi.release_id = ?`,
      [browserId, releaseId],
    )
    if (!rows.length) return response.status(404).json({ error: 'Release not found.' })
    response.status(insert.affectedRows ? 201 : 200).json(rows[0])
  } catch {
    response.status(500).json({ error: 'Could not save the release to the watchlist.' })
  }
})

router.delete('/watchlist/:releaseId', async (request, response) => {
  const browserId = getBrowserId(request, response)
  if (!browserId) return
  const { releaseId } = request.params
  if (!releaseIdPattern.test(releaseId)) return response.status(400).json({ error: 'A valid release ID is required.' })

  try {
    await pool.execute(
      'DELETE FROM watchlist_items WHERE browser_id = ? AND release_id = ?',
      [browserId, releaseId],
    )
    response.status(204).end()
  } catch {
    response.status(500).json({ error: 'Could not remove the release from the watchlist.' })
  }
})

export default router
