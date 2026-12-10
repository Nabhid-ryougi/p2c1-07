import express from 'express'
import pg from 'pg'
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

dotenv.config()

const app = express()
const { Pool } = pg

const pool = new Pool({
  host: process.env.PGHOST || '127.0.0.1',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'ti3062_07',
  user: process.env.PGUSER || 'app07',
  password: process.env.PGPASSWORD,
  connectionTimeoutMillis: 3000,
  query_timeout: 5000,
  max: 5
})

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
)

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  next()
})

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({
      application: 'SecureInventory',
      database: 'connected'
    })
  } catch {
    res.status(503).json({
      application: 'SecureInventory',
      database: 'unavailable'
    })
  }
})

app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name FROM categories ORDER BY name'
    )

    res.json(result.rows)
  } catch {
    res.status(503).json({
      error: 'Base de datos no disponible'
    })
  }
})

app.get('/api/equipment', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        e.id,
        e.name,
        e.serial,
        c.name AS category,
        e.location,
        e.status,
        e.created_at
      FROM equipment e
      JOIN categories c ON c.id = e.category_id
      ORDER BY e.created_at DESC
    `)

    res.json(result.rows)
  } catch {
    res.status(503).json({
      error: 'No se pudo consultar el inventario'
    })
  }
})

app.post('/api/equipment', async (req, res) => {
  const body = req.body || {}

  const name = typeof body.name === 'string'
    ? body.name.trim() : ''

  const serial = typeof body.serial === 'string'
    ? body.serial.trim().toUpperCase() : ''

  const location = typeof body.location === 'string'
    ? body.location.trim() : ''

  const categoryId = Number(body.categoryId)
  const status = body.status

  const allowedStatuses = [
    'Operativo',
    'En mantenimiento',
    'Fuera de servicio'
  ]

  if (
    !name || name.length > 100 ||
    !serial || serial.length > 80 ||
    !location || location.length > 100 ||
    !Number.isSafeInteger(categoryId) ||
    categoryId < 1 ||
    !allowedStatuses.includes(status)
  ) {
    return res.status(400).json({
      error: 'Los datos ingresados no son validos'
    })
  }

  try {
    const result = await pool.query(
      `INSERT INTO equipment
      (name, serial, category_id, location, status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [name, serial, categoryId, location, status]
    )

    res.status(201).json({
      message: 'Equipo registrado correctamente',
      id: result.rows[0].id
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'El numero de serie ya existe'
      })
    }

    if (error.code === '23503') {
      return res.status(400).json({
        error: 'La categoria seleccionada no existe'
      })
    }

    res.status(500).json({
      error: 'No se pudo registrar el equipo'
    })
  }
})

app.use('/api', (req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada'
  })
})

app.use(
  express.static(
    path.resolve(__dirname, '../frontend/dist')
  )
)

app.use((error, req, res, next) => {
  res.status(error.status === 413 ? 413 : 400).json({
    error: 'Solicitud invalida'
  })
})

const port = Number(process.env.PORT || 3000)

app.listen(port, '127.0.0.1', () => {
  console.log(`SecureInventory: http://127.0.0.1:${port}`)
})
