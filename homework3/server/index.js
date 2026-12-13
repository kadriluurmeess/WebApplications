require('dotenv').config()


const express = require('express')
const { Pool } = require('pg')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const cookieParser = require('cookie-parser')

const app = express()
const db = new Pool()

app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.post('/api/signup', async (req, res) => {
  const { email, password } = req.body ?? {}

  if (
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    !password.trim() ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({ error: 'Enter a valid email and password.' })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)
    const result = await db.query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [email.trim().toLowerCase(), passwordHash]
    )

    const user = result.rows[0]

    if (!user) {
      return res.status(409).json({ error: 'This email is already registered.' })
    }

    const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
      expiresIn: '1h'
    })

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000
    })

    return res.status(201).json(user)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Could not create the account.' })
  }
})

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body ?? {}

  if (
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({ error: 'Enter your email and password.' })
  }

  try {
    const result = await db.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    )

    const user = result.rows[0]

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Incorrect email or password.' })
    }

    const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
      expiresIn: '1h'
    })

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000
    })

    return res.json({ id: user.id, email: user.email })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Could not log in.' })
  }
})

function requireAuth(req, res, next) {
  const token = req.cookies.token

  if (!token) {
    return res.status(401).json({ error: 'Please log in.' })
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256']
    })
  } catch {
    return res.status(401).json({ error: 'Please log in again.' })
  }

  next()
}

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ id: req.user.sub })
})

app.post('/api/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  })

  res.sendStatus(204)
})

app.get('/api/posts', requireAuth, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT id, body, created_at
      FROM posts
      ORDER BY created_at DESC, id DESC
    `)

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not load posts.' })
  }
})

app.post('/api/posts', requireAuth, async (req, res) => {
  const { body } = req.body ?? {}

  if (typeof body !== 'string' || !body.trim()) {
    return res.status(400).json({ error: 'Enter the post body.' })
  }

  try {
    const result = await db.query(
      `INSERT INTO posts (body)
       VALUES ($1)
       RETURNING id, body, created_at`,
      [body.trim()]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not add the post.' })
  }
})

app.get('/api/posts/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid post ID.' })
  }

  try {
    const result = await db.query(
      'SELECT id, body, created_at FROM posts WHERE id = $1',
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not load the post.' })
  }
})

app.put('/api/posts/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  const { body } = req.body ?? {}

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid post ID.' })
  }

  if (typeof body !== 'string' || !body.trim()) {
    return res.status(400).json({ error: 'Enter the post body.' })
  }

  try {
    const result = await db.query(
      `UPDATE posts SET body = $1 WHERE id = $2
       RETURNING id, body, created_at`,
      [body.trim(), id]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Post not found.' })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not update the post.' })
  }
})

//ühe postituse kustutamine
app.delete('/api/posts/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid post ID.' })
  }

  try {
    const result = await db.query('DELETE FROM posts WHERE id = $1', [id])

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Post not found.' })
    }

    res.sendStatus(204)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not delete the post.' })
  }
})

//kõikide postituste kustutamine
app.delete('/api/posts', requireAuth, async (req, res) => {
  try {
    await db.query('DELETE FROM posts')
    res.sendStatus(204)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not delete posts.' })
  }
})

async function start() {
    if (!process.env.JWT_SECRET) {
  throw new Error('Lisa serveri .env faili JWT_SECRET')
}
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL
    )
  `)

  await db.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  app.listen(3000, 'localhost', () => {
    console.log('Server töötab aadressil http://localhost:3000')
  })
}

start().catch((error) => {
  console.error('Serveri käivitamine ebaõnnestus:', error.message)
  process.exit(1)
})