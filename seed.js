// Run once: node seed.js
// Imports data from public/data/*.csv and calendar.json into data.db

import { readFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import db from './db.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, 'public', 'data')
const SUBJECTS = ['CJL', 'DAT', 'SWI']

function parseCSVLine(line) {
  const result = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    if (inQuotes) {
      if (line[i] === '"' && line[i + 1] === '"') { current += '"'; i++ }
      else if (line[i] === '"') { inQuotes = false }
      else { current += line[i] }
    } else {
      if (line[i] === '"') { inQuotes = true }
      else if (line[i] === ',') { result.push(current); current = '' }
      else { current += line[i] }
    }
  }
  result.push(current)
  return result
}

const insert = db.prepare(`
  INSERT OR REPLACE INTO questions (id, subject, section, topic, description, confidence, learned)
  VALUES (@id, @subject, @section, @topic, @description, @confidence, @learned)
`)

const insertMany = db.transaction((rows) => {
  for (const row of rows) insert.run(row)
})

for (const subject of SUBJECTS) {
  const file = join(DATA_DIR, `${subject}.csv`)
  if (!existsSync(file)) { console.warn(`Missing: ${file}`); continue }
  const text = readFileSync(file, 'utf-8')
  const lines = text.trim().split('\n')
  const headers = parseCSVLine(lines[0]).map(h => h.trim())
  const rows = lines.slice(1).filter(l => l.trim()).map(line => {
    const values = parseCSVLine(line)
    const obj = {}
    headers.forEach((h, i) => { obj[h] = (values[i] || '').trim() })
    return {
      id: obj.id,
      subject,
      section: obj.section || '',
      topic: obj.topic || '',
      description: obj.description || '',
      confidence: obj.confidence || '?',
      learned: obj.learned || ''
    }
  })
  insertMany(rows)
  console.log(`Seeded ${rows.length} rows for ${subject}`)
}

// Calendar
const calFile = join(DATA_DIR, 'calendar.json')
if (existsSync(calFile)) {
  const calData = readFileSync(calFile, 'utf-8')
  db.prepare(`INSERT OR REPLACE INTO calendar (key, value) VALUES ('data', ?)`).run(calData)
  console.log('Seeded calendar')
}

console.log('Done. Database saved to data.db')
db.close()
