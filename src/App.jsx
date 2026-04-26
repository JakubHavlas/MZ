import { useState, useEffect } from 'react'
import SubjectView from './components/SubjectView'
import Calendar from './components/Calendar'
import { loadAllQuestions, saveQuestionField, loadCalendar, saveCalendar } from './data/loadQuestions'
import './App.css'

const TABS = ['CJL', 'DAT', 'SWI', 'Kalendář']

function App() {
  const [activeTab, setActiveTab] = useState('CJL')
  const [questions, setQuestions] = useState({ CJL: [], DAT: [], SWI: [] })
  const [calendarEvents, setCalendarEvents] = useState({})

  useEffect(() => {
    loadAllQuestions().then(setQuestions)
    loadCalendar().then(setCalendarEvents)
  }, [])

  const updateQuestion = (subject, id, field, value) => {
    setQuestions(prev => {
      const updated = { ...prev }
      updated[subject] = updated[subject].map(q =>
        q.id === id ? { ...q, [field]: value } : q
      )
      return updated
    })
    saveQuestionField(subject, id, field, value)
  }

  const addCalendarEvent = (date, event) => {
    setCalendarEvents(prev => {
      const updated = { ...prev }
      if (!updated[date]) updated[date] = []
      updated[date] = [...updated[date], event]
      saveCalendar(updated)
      return updated
    })
  }

  const removeCalendarEvent = (date, index) => {
    setCalendarEvents(prev => {
      const updated = { ...prev }
      updated[date] = updated[date].filter((_, i) => i !== index)
      if (updated[date].length === 0) delete updated[date]
      saveCalendar(updated)
      return updated
    })
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎓 Maturita Tracker</h1>
        <nav className="tabs">
          {TABS.map(tab => (
            <button
              key={tab}
              className={`tab${activeTab === tab ? ' active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </header>
      <main className="app-main">
        {activeTab === 'Kalendář' ? (
          <Calendar
            events={calendarEvents}
            questions={questions}
            onAddEvent={addCalendarEvent}
            onRemoveEvent={removeCalendarEvent}
          />
        ) : (
          <SubjectView
            subject={activeTab}
            questions={questions[activeTab]}
            onUpdate={updateQuestion}
          />
        )}
      </main>
    </div>
  )
}

export default App
