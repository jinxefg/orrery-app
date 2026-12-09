import Card from '../Card.jsx'

export default function Tasks({ tasks = [], onToggle }) {
  const open = tasks.filter((t) => !t.done).length
  return (
    <Card title="Tasks" sectorColor="#FF9CCB" more={`${open} OPEN ›`}>
      {tasks.length === 0 ? (
        <p className="empty">No tasks yet — a quiet orbit.</p>
      ) : (
        tasks.map((t) => (
          <div key={t.id} className={`task${t.done ? ' done' : ''}`}>
            <button
              type="button"
              className={`box${t.done ? ' done' : ''}`}
              aria-label={t.done ? 'Mark not done' : 'Mark done'}
              aria-pressed={t.done}
              onClick={() => onToggle?.(t.id)}
            />
            <span className="t">{t.title}</span>
            {t.tag && <span className={`tag ${t.priority || 'lo'}`}>{t.tag}</span>}
          </div>
        ))
      )}
    </Card>
  )
}
