function parseCSVLine(line) {
  const result = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    if (inQuotes) {
      if (line[i] === '"' && line[i + 1] === '"') {
        current += '"'
        i++
      } else if (line[i] === '"') {
        inQuotes = false
      } else {
        current += line[i]
      }
    } else {
      if (line[i] === '"') {
        inQuotes = true
      } else if (line[i] === ',') {
        result.push(current)
        current = ''
      } else {
        current += line[i]
      }
    }
  }
  result.push(current)
  return result
}

function parseCSV(text) {
  const lines = text.trim().split('\n')
  const headers = parseCSVLine(lines[0])
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const values = parseCSVLine(line)
    const obj = {}
    headers.forEach((h, i) => {
      obj[h.trim()] = (values[i] || '').trim()
    })
    return obj
  })
}

export async function loadAllQuestions() {
  const subjects = ['CJL', 'DAT', 'SWI']
  const result = {}
  for (const subject of subjects) {
    const response = await fetch(`/api/data/${subject}`)
    const rows = await response.json()
    result[subject] = rows.map(q => ({ ...q, id: parseInt(q.id) }))
  }
  return result
}

export async function saveQuestionField(subject, id, field, value) {
  await fetch(`/api/data/${subject}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ field, value })
  })
}

export async function loadCalendar() {
  const response = await fetch('/api/calendar')
  return response.json()
}

export async function saveCalendar(events) {
  await fetch('/api/calendar', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(events)
  })
}
