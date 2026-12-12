import 'dotenv/config'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { Pool } from 'pg'

const EVENT_ID = 'fgs26'
const MAX_CATEGORIES = 19
const TOKEN_TTL_SECONDS = 4 * 60 * 60

const databaseUrl = process.env.DATABASE_URL
const adminPassword = process.env.ADMIN_PASSWORD
const tokenSecret = process.env.ADMIN_TOKEN_SECRET || adminPassword

if (!databaseUrl) throw new Error('Falta DATABASE_URL en las variables de entorno.')
if (!adminPassword) throw new Error('Falta ADMIN_PASSWORD en las variables de entorno.')
if (!tokenSecret) throw new Error('Falta ADMIN_TOKEN_SECRET en las variables de entorno.')

const isLocalDatabase = /(^|\/\/)(localhost|127\.0\.0\.1)(:|\/)/.test(databaseUrl)
const sslDisabled = /sslmode=disable/.test(databaseUrl)

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: isLocalDatabase || sslDisabled ? false : { rejectUnauthorized: false },
  max: 10,
})

pool.on('error', (error) => {
  console.error('Error inesperado del pool de PostgreSQL:', error.message)
})

class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next)
}

function normalizeName(value) {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'INVALID_NAME', 'El nombre no es válido.')
  }
  const name = value.normalize('NFKC').trim().replace(/\s+/g, ' ')
  if (name.length < 2 || name.length > 32) {
    throw new HttpError(400, 'INVALID_NAME', 'El nombre debe tener entre 2 y 32 caracteres.')
  }
  return name
}

function nameKey(value) {
  return value.toLocaleLowerCase('es')
}

function normalizeVotes(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'INVALID_VOTES', 'Las selecciones no son válidas.')
  }

  const entries = Object.entries(input)
  if (entries.length < 1 || entries.length > MAX_CATEGORIES) {
    throw new HttpError(400, 'INVALID_VOTES', 'Debes votar al menos en una categoría.')
  }

  const votes = {}
  for (const [categoryId, nominee] of entries) {
    if (
      typeof categoryId !== 'string' ||
      !/^[a-z0-9_-]{1,64}$/i.test(categoryId) ||
      typeof nominee !== 'string'
    ) {
      throw new HttpError(400, 'INVALID_VOTES', 'Las selecciones no son válidas.')
    }
    const cleanNominee = nominee.normalize('NFKC').trim().replace(/\s+/g, ' ')
    if (cleanNominee.length < 1 || cleanNominee.length > 160) {
      throw new HttpError(400, 'INVALID_VOTES', 'Las selecciones no son válidas.')
    }
    votes[categoryId] = cleanNominee
  }

  return votes
}

const TREND_MIN_BALLOTS = 6
const TREND_RECENT_RATIO = 0.3
const TREND_MIN_RECENT = 6
const TREND_MIN_OLDER = 3
const TREND_THRESHOLD = 0.04

function buildTrends(rows) {
  const totalBallots = rows.length
  const windowSize = Math.min(
    totalBallots,
    Math.max(TREND_MIN_RECENT, Math.ceil(totalBallots * TREND_RECENT_RATIO)),
  )
  const splitIndex = totalBallots - windowSize
  const olderRows = rows.slice(0, splitIndex)
  const recentRows = rows.slice(splitIndex)

  const categories = new Map()

  const collect = (ballots, side) => {
    for (const ballot of ballots) {
      const votes = ballot?.votes
      if (!votes || typeof votes !== 'object') continue
      for (const [categoryId, nominee] of Object.entries(votes)) {
        if (typeof nominee !== 'string') continue
        let entry = categories.get(categoryId)
        if (!entry) {
          entry = {
            recentTotal: 0,
            olderTotal: 0,
            recent: new Map(),
            older: new Map(),
          }
          categories.set(categoryId, entry)
        }
        if (side === 'recent') {
          entry.recentTotal += 1
          entry.recent.set(nominee, (entry.recent.get(nominee) || 0) + 1)
        } else {
          entry.olderTotal += 1
          entry.older.set(nominee, (entry.older.get(nominee) || 0) + 1)
        }
      }
    }
  }

  collect(recentRows, 'recent')
  collect(olderRows, 'older')

  const result = []
  for (const [categoryId, entry] of categories) {
    const titles = new Set([...entry.recent.keys(), ...entry.older.keys()])
    const enoughData =
      totalBallots >= TREND_MIN_BALLOTS &&
      entry.olderTotal >= TREND_MIN_OLDER &&
      entry.recentTotal > 0
    const nominees = []
    for (const title of titles) {
      const recentVotes = entry.recent.get(title) || 0
      const olderVotes = entry.older.get(title) || 0
      let trend = 'flat'
      if (enoughData) {
        const recentShare = (recentVotes + 0.5) / (entry.recentTotal + 1)
        const olderShare = (olderVotes + 0.5) / (entry.olderTotal + 1)
        const delta = recentShare - olderShare
        if (delta > TREND_THRESHOLD) trend = 'up'
        else if (delta < -TREND_THRESHOLD) trend = 'down'
      }
      nominees.push({ title, trend })
    }
    result.push({ id: categoryId, nominees })
  }

  return {
    updatedAt: new Date().toISOString(),
    totalBallots,
    minBallots: TREND_MIN_BALLOTS,
    windowSize,
    categories: result,
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest()
}

function safeEqual(a, b) {
  const left = sha256(a)
  const right = sha256(b)
  return crypto.timingSafeEqual(left, right)
}

function createAdminToken() {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS
  const payload = Buffer.from(JSON.stringify({ exp }), 'utf8').toString('base64url')
  const signature = crypto.createHmac('sha256', tokenSecret).update(payload).digest('base64url')
  return { token: `${payload}.${signature}`, exp }
}

function verifyAdminToken(token) {
  if (typeof token !== 'string') return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false

  const expected = crypto.createHmac('sha256', tokenSecret).update(payload).digest('base64url')
  const providedBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  if (providedBuffer.length !== expectedBuffer.length) return false
  if (!crypto.timingSafeEqual(providedBuffer, expectedBuffer)) return false

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return typeof data.exp === 'number' && data.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

function requireAdmin(req, res, next) {
  const header = req.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!verifyAdminToken(token)) {
    return res
      .status(401)
      .json({ code: 'UNAUTHORIZED', error: 'La sesión del organizador no es válida.' })
  }
  return next()
}

function serializeBallot(row) {
  return {
    id: row.id,
    ballotNo: Number(row.ballot_no),
    name: row.name,
    votes: row.votes,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  }
}

async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fgs26_ballots (
      id uuid PRIMARY KEY,
      ballot_no bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
      event_id text NOT NULL DEFAULT 'fgs26',
      name text NOT NULL,
      name_key text NOT NULL,
      votes jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT fgs26_ballots_name_length CHECK (char_length(name) BETWEEN 2 AND 32),
      CONSTRAINT fgs26_ballots_votes_object CHECK (jsonb_typeof(votes) = 'object')
    );

    CREATE UNIQUE INDEX IF NOT EXISTS fgs26_ballots_event_name_key
      ON fgs26_ballots (event_id, name_key);

    CREATE INDEX IF NOT EXISTS fgs26_ballots_created_at_idx
      ON fgs26_ballots (created_at DESC);
  `)
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

app.get(
  '/api/health',
  asyncRoute(async (_req, res) => {
    await pool.query('SELECT 1')
    res.json({ ok: true })
  }),
)

app.post(
  '/api/ballots/check-name',
  asyncRoute(async (req, res) => {
    const name = normalizeName(req.body?.name)
    const { rowCount } = await pool.query(
      'SELECT 1 FROM fgs26_ballots WHERE event_id = $1 AND name_key = $2 LIMIT 1',
      [EVENT_ID, nameKey(name)],
    )
    res.json({ available: rowCount === 0 })
  }),
)

app.post(
  '/api/ballots',
  asyncRoute(async (req, res) => {
    const name = normalizeName(req.body?.name)
    const votes = normalizeVotes(req.body?.votes)
    const id = crypto.randomUUID()

    try {
      const { rows } = await pool.query(
        `INSERT INTO fgs26_ballots (id, event_id, name, name_key, votes)
         VALUES ($1, $2, $3, $4, $5::jsonb)
         RETURNING id, ballot_no, name, votes, created_at`,
        [id, EVENT_ID, name, nameKey(name), JSON.stringify(votes)],
      )
      res.status(201).json({ ballot: serializeBallot(rows[0]) })
    } catch (error) {
      if (error?.code === '23505') {
        throw new HttpError(409, 'NAME_TAKEN', 'Ese nombre ya tiene una papeleta registrada.')
      }
      throw error
    }
  }),
)

app.get(
  '/api/results/trends',
  asyncRoute(async (_req, res) => {
    const { rows } = await pool.query(
      'SELECT votes FROM fgs26_ballots WHERE event_id = $1 ORDER BY ballot_no ASC',
      [EVENT_ID],
    )
    res.set('Cache-Control', 'no-store')
    res.json(buildTrends(rows))
  }),
)

app.post(
  '/api/admin/session',
  asyncRoute(async (req, res) => {
    const password = req.body?.password
    if (typeof password !== 'string' || !safeEqual(password, adminPassword)) {
      throw new HttpError(401, 'INVALID_PASSWORD', 'Clave de organizador incorrecta.')
    }
    const { token, exp } = createAdminToken()
    res.json({ token, expiresAt: new Date(exp * 1000).toISOString() })
  }),
)

app.get(
  '/api/admin/ballots',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, ballot_no, name, votes, created_at
       FROM fgs26_ballots
       WHERE event_id = $1
       ORDER BY ballot_no ASC`,
      [EVENT_ID],
    )
    res.json({ ballots: rows.map(serializeBallot) })
  }),
)

app.delete(
  '/api/admin/ballots',
  requireAdmin,
  asyncRoute(async (_req, res) => {
    const { rowCount } = await pool.query('DELETE FROM fgs26_ballots WHERE event_id = $1', [EVENT_ID])
    res.json({ deleted: rowCount })
  }),
)

app.use('/api', (_req, res) => {
  res.status(404).json({ code: 'NOT_FOUND', error: 'Ruta no encontrada.' })
})

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')

app.use(express.static(distDir, { index: false }))
app.get('*', (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

app.use((error, _req, res, _next) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ code: error.code, error: error.message })
  }
  console.error('Error interno:', error)
  return res
    .status(500)
    .json({ code: 'INTERNAL_ERROR', error: 'No se pudo completar la operación.' })
})

const port = Number(process.env.PORT || 3001)

ensureSchema()
  .then(() => {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`Servidor FGS26 escuchando en el puerto ${port}.`)
    })

    const shutdown = async () => {
      server.close()
      await pool.end()
      process.exit(0)
    }

    process.on('SIGTERM', shutdown)
    process.on('SIGINT', shutdown)
  })
  .catch((error) => {
    console.error('No se pudo preparar la base de datos:', error.message)
    process.exit(1)
  })
