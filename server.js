import express from 'express'
import db from './db.js'

const app = express()
app.use(express.json())

const SUBJECTS = ['CJL', 'DAT', 'SWI']

// GET questions for a subject
app.get('/api/data/:subject', (req, res) => {
  const subject = req.params.subject.toUpperCase()
  if (!SUBJECTS.includes(subject)) {
    return res.status(400).json({ error: 'Invalid subject' })
  }
  const rows = db.prepare('SELECT id, section, topic, description, confidence, learned FROM questions WHERE subject = ?').all(subject)
  res.json(rows)
})

// PUT update a single question field
app.put('/api/data/:subject/:id', (req, res) => {
  const subject = req.params.subject.toUpperCase()
  const id = req.params.id
  if (!SUBJECTS.includes(subject)) {
    return res.status(400).json({ error: 'Invalid subject' })
  }
  const { field, value } = req.body
  if (!field || !['confidence', 'learned'].includes(field)) {
    return res.status(400).json({ error: 'Invalid field' })
  }
  const info = db.prepare(`UPDATE questions SET ${field} = ? WHERE id = ? AND subject = ?`).run(value, id, subject)
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Question not found' })
  }
  res.json({ ok: true })
})

// GET calendar events
app.get('/api/calendar', (_req, res) => {
  const row = db.prepare(`SELECT value FROM calendar WHERE key = 'data'`).get()
  res.json(row ? JSON.parse(row.value) : {})
})

// PUT calendar events (full replace)
app.put('/api/calendar', (req, res) => {
  db.prepare(`INSERT OR REPLACE INTO calendar (key, value) VALUES ('data', ?)`).run(JSON.stringify(req.body))
  res.json({ ok: true })
})

app.listen(3001, () => {
  console.log('API server running on http://localhost:3001')
})
