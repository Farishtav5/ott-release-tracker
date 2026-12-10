import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()
const contentTypes = new Set(['Movie', 'Series', 'Album'])
const fields = `id, title, image_url AS imageUrl, release_date AS releaseDate,
  genre, platform, content_type AS contentType`

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function validateRelease(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const genre = typeof body.genre === 'string' ? body.genre.trim() : ''
  const platform = typeof body.platform === 'string' ? body.platform.trim() : ''
  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : ''

  let parsedImageUrl
  try {
    parsedImageUrl = new URL(imageUrl)
  } catch {
    return { error: 'Enter a valid artwork URL.' }
  }

  if (!title || title.length > 180) return { error: 'Title is required and must be 180 characters or fewer.' }
  if (!['http:', 'https:'].includes(parsedImageUrl.protocol)) return { error: 'Artwork URL must use HTTP or HTTPS.' }
  if (!validDate(body.releaseDate)) return { error: 'Enter a valid release date.' }
  if (!genre || genre.length > 100) return { error: 'Genre is required and must be 100 characters or fewer.' }
  if (!platform || platform.length > 100) return { error: 'Platform is required and must be 100 characters or fewer.' }
  if (!contentTypes.has(body.contentType)) return { error: 'Choose Movie, Series, or Album.' }

  return {
    value: {
      title,
      imageUrl,
      releaseDate: body.releaseDate,
      genre,
      platform,
      contentType: body.contentType,
    },
  }
}

async function listReleases(request, response, includePast) {
  const conditions = []
  const values = []
  const { platform, genre, title, date, from, to } = request.query

  if (!includePast) conditions.push('release_date >= CURRENT_DATE()')
  if (typeof platform === 'string' && platform) {
    conditions.push('platform = ?')
    values.push(platform)
  }
  if (typeof genre === 'string' && genre) {
    conditions.push('genre = ?')
    values.push(genre)
  }
  if (typeof title === 'string' && title.trim()) {
    conditions.push('title LIKE ?')
    values.push(`%${title.trim()}%`)
  }
  if (typeof date === 'string' && validDate(date)) {
    conditions.push('release_date = ?')
    values.push(date)
  }
  if (typeof from === 'string' && validDate(from)) {
    conditions.push('release_date >= ?')
    values.push(from)
  }
  if (typeof to === 'string' && validDate(to)) {
    conditions.push('release_date <= ?')
    values.push(to)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const [rows] = await pool.execute(`SELECT ${fields} FROM releases ${where} ORDER BY release_date ASC, title ASC`, values)
  response.json(rows)
}

router.get('/releases', async (request, response) => {
  try {
    await listReleases(request, response, false)
  } catch {
    response.status(500).json({ error: 'Could not load releases.' })
  }
})

router.get('/admin/releases', async (request, response) => {
  try {
    await listReleases(request, response, true)
  } catch {
    response.status(500).json({ error: 'Could not load the release catalog.' })
  }
})

router.post('/admin/releases', async (request, response) => {
  const result = validateRelease(request.body || {})
  if (result.error) return response.status(400).json({ error: result.error })

  try {
    const { title, imageUrl, releaseDate, genre, platform, contentType } = result.value
    const [insert] = await pool.execute(
      `INSERT INTO releases (title, image_url, release_date, genre, platform, content_type)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, imageUrl, releaseDate, genre, platform, contentType],
    )
    const [rows] = await pool.execute(`SELECT ${fields} FROM releases WHERE id = ?`, [insert.insertId])
    response.status(201).json(rows[0])
  } catch {
    response.status(500).json({ error: 'Could not save the release.' })
  }
})

router.put('/admin/releases/:id', async (request, response) => {
  const result = validateRelease(request.body || {})
  if (result.error) return response.status(400).json({ error: result.error })
  const { title, imageUrl, releaseDate, genre, platform, contentType } = result.value

  try {
    const [update] = await pool.execute(
      `UPDATE releases SET title = ?, image_url = ?, release_date = ?, genre = ?, platform = ?, content_type = ?
       WHERE id = ?`,
      [title, imageUrl, releaseDate, genre, platform, contentType, request.params.id],
    )
    if (!update.affectedRows) return response.status(404).json({ error: 'Release not found.' })
    const [rows] = await pool.execute(`SELECT ${fields} FROM releases WHERE id = ?`, [request.params.id])
    response.json(rows[0])
  } catch {
    response.status(500).json({ error: 'Could not update the release.' })
  }
})

router.delete('/admin/releases/:id', async (request, response) => {
  try {
    const [result] = await pool.execute('DELETE FROM releases WHERE id = ?', [request.params.id])
    if (!result.affectedRows) return response.status(404).json({ error: 'Release not found.' })
    response.status(204).end()
  } catch {
    response.status(500).json({ error: 'Could not remove the release.' })
  }
})

export default router
