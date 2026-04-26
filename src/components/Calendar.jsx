import { useState } from 'react'

const MONTHS = [
  'Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen',
  'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'
]
const DAYS = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne']
const SPECIAL_EVENTS = ['DT', 'Přijímačky', 'Obhajoba']

function Calendar({ events, questions, onAddEvent, onRemoveEvent }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [eventType, setEventType] = useState('question')
  const [selectedSubject, setSelectedSubject] = useState('CJL')
  const [selectedQuestion, setSelectedQuestion] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(SPECIAL_EVENTS[0])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDay = (firstDay.getDay() + 6) % 7

  const days = []
  for (let i = 0; i < startDay; i++) days.push(null)
  for (let i = 1; i <= lastDay.getDate(); i++) days.push(i)

  const formatDate = (day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }

  const handleDayClick = (day) => {
    if (!day) return
    setSelectedDate(day)
    setShowModal(true)
  }

  const handleAddEvent = () => {
    const date = formatDate(selectedDate)
    if (eventType === 'question') {
      const q = questions[selectedSubject]?.find(q => q.id === parseInt(selectedQuestion))
      if (!q) return
      onAddEvent(date, {
        type: 'question',
        subject: selectedSubject,
        questionId: q.id,
        title: `${selectedSubject}: ${q.topic}`
      })
    } else {
      onAddEvent(date, {
        type: 'event',
        title: selectedEvent
      })
    }
    setShowModal(false)
    setSelectedQuestion('')
  }

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const todayStr = new Date().toISOString().slice(0, 10)

  return (
    <div className="calendar">
      <div className="calendar-nav">
        <button onClick={prevMonth} className="nav-btn">&larr;</button>
        <h2>{MONTHS[month]} {year}</h2>
        <button onClick={nextMonth} className="nav-btn">&rarr;</button>
      </div>

      <div className="calendar-grid">
        {DAYS.map(d => (
          <div key={d} className="day-header">{d}</div>
        ))}
        {days.map((day, i) => {
          const dateStr = day ? formatDate(day) : ''
          const dayEvents = events[dateStr] || []
          const isToday = dateStr === todayStr

          return (
            <div
              key={i}
              className={`day-cell${day ? ' has-day' : ' empty'}${isToday ? ' today' : ''}${dayEvents.length > 0 ? ' has-events' : ''}`}
              onClick={() => handleDayClick(day)}
            >
              {day && (
                <>
                  <span className="day-number">{day}</span>
                  <div className="day-events">
                    {dayEvents.map((ev, j) => (
                      <div key={j} className={`event-tag event-${ev.type}`}>
                        <span className="event-title">{ev.title}</span>
                        <button
                          className="event-remove"
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemoveEvent(dateStr, j)
                          }}
                        >×</button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Přidat na {selectedDate}. {MONTHS[month]} {year}</h3>

            <div className="modal-tabs">
              <button
                className={`modal-tab${eventType === 'question' ? ' active' : ''}`}
                onClick={() => setEventType('question')}
              >Otázka</button>
              <button
                className={`modal-tab${eventType === 'event' ? ' active' : ''}`}
                onClick={() => setEventType('event')}
              >Událost</button>
            </div>

            {eventType === 'question' ? (
              <div className="modal-form">
                <label>Předmět</label>
                <select
                  value={selectedSubject}
                  onChange={e => {
                    setSelectedSubject(e.target.value)
                    setSelectedQuestion('')
                  }}
                >
                  <option value="CJL">CJL</option>
                  <option value="DAT">DAT</option>
                  <option value="SWI">SWI</option>
                </select>

                <label>Otázka</label>
                <select
                  value={selectedQuestion}
                  onChange={e => setSelectedQuestion(e.target.value)}
                >
                  <option value="">-- Vyber otázku --</option>
                  {questions[selectedSubject]?.map(q => (
                    <option key={q.id} value={q.id}>
                      {q.id}. {q.topic}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="modal-form">
                <label>Událost</label>
                <select
                  value={selectedEvent}
                  onChange={e => setSelectedEvent(e.target.value)}
                >
                  {SPECIAL_EVENTS.map(ev => (
                    <option key={ev} value={ev}>{ev}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="modal-actions">
              <button onClick={handleAddEvent} className="btn btn-primary">Přidat</button>
              <button onClick={() => setShowModal(false)} className="btn btn-secondary">Zrušit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Calendar
