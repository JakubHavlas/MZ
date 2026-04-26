function SubjectView({ subject, questions, onUpdate }) {
  if (!questions || questions.length === 0) {
    return <p className="loading">Načítání...</p>
  }

  const sections = {}
  questions.forEach(q => {
    const section = q.section || 'Otázky'
    if (!sections[section]) sections[section] = []
    sections[section].push(q)
  })

  const confidenceLabel = (val) => {
    if (val === 'ano') return '✅ Ano'
    if (val === 'ne') return '❌ Ne'
    return '❓'
  }

  const stats = {
    total: questions.length,
    learned: questions.filter(q => q.learned === 'ano').length,
    confident: questions.filter(q => q.confidence === 'ano').length,
  }

  return (
    <div className="subject-view">
      <div className="stats-bar">
        <div className="stat">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Celkem</span>
        </div>
        <div className="stat">
          <span className="stat-number stat-green">{stats.learned}</span>
          <span className="stat-label">Naučeno</span>
        </div>
        <div className="stat">
          <span className="stat-number stat-blue">{stats.confident}</span>
          <span className="stat-label">Sebevědomí</span>
        </div>
        <div className="stat">
          <span className="stat-number stat-red">{stats.total - stats.learned}</span>
          <span className="stat-label">Zbývá</span>
        </div>
      </div>

      {Object.entries(sections).map(([section, qs]) => (
        <div key={section} className="section">
          {section !== 'Otázky' && <h2 className="section-title">{section}</h2>}
          <table className="question-table">
            <thead>
              <tr>
                <th className="col-id">#</th>
                <th className="col-topic">Otázka</th>
                <th className="col-desc">Popis</th>
                <th className="col-confidence">Sebevědomí</th>
                <th className="col-learned">Naučeno</th>
              </tr>
            </thead>
            <tbody>
              {qs.map(q => (
                <tr key={q.id} className={q.learned === 'ano' ? 'row-learned' : ''}>
                  <td className="col-id">{q.id}</td>
                  <td className="col-topic">{q.topic}</td>
                  <td className="col-desc">{q.description}</td>
                  <td className="col-confidence">
                    <select
                      value={q.confidence}
                      onChange={e => onUpdate(subject, q.id, 'confidence', e.target.value)}
                      className={`confidence-select confidence-${q.confidence === 'ano' ? 'yes' : q.confidence === 'ne' ? 'no' : 'maybe'}`}
                    >
                      <option value="ano">{confidenceLabel('ano')}</option>
                      <option value="ne">{confidenceLabel('ne')}</option>
                      <option value="?">{confidenceLabel('?')}</option>
                    </select>
                  </td>
                  <td className="col-learned">
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={q.learned === 'ano'}
                        onChange={e => onUpdate(subject, q.id, 'learned', e.target.checked ? 'ano' : 'ne')}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}

export default SubjectView
