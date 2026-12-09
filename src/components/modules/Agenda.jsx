import Card from '../Card.jsx'

const DOT = { moon: '#AFB6FF', pink: '#FF9CCB', gold: '#F7CE8A', alert: '#FF7D9A' }

export default function Agenda({ events = [] }) {
  return (
    <Card title="Today" sectorColor={DOT.moon} more="AGENDA ›">
      {events.length === 0 ? (
        <p className="empty">Nothing on the agenda yet. Add your first event with + Add.</p>
      ) : (
        events.map((e) => (
          <div key={e.id} className={`ev${e.now ? ' now' : ''}`}>
            <span className="dot" style={{ color: DOT[e.color] || DOT.moon }} />
            <div>
              <div className="t">{e.title}</div>
              {e.sub && <div className="s">{e.sub}</div>}
            </div>
            <span className="time">{e.time}</span>
          </div>
        ))
      )}
    </Card>
  )
}
