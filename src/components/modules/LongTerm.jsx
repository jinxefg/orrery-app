import Card from '../Card.jsx'

/* Long-term "orbit" goal — a slow progress bar in lilac→pink. */
export default function LongTerm({ goal }) {
  if (!goal) {
    return (
      <Card title="Long-term" sectorColor="#C6A9F2" more="ORBIT ›">
        <p className="empty">Track the big, slow things here — the orbits, not the sprints.</p>
      </Card>
    )
  }
  const pct = goal.total ? Math.round((goal.done / goal.total) * 100) : 0
  return (
    <Card title="Long-term" sectorColor="#C6A9F2" more="ORBIT ›">
      <div className="task" style={{ borderBottom: 0, paddingTop: 0 }}>
        <span className="box" />
        <span className="t">{goal.title}</span>
        {goal.tag && <span className="tag lo">{goal.tag}</span>}
      </div>
      <div className="bar lilac" style={{ margin: '14px 0 6px' }}>
        <span style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <div className="gmeta">
        <span>
          {goal.done} of {goal.total} {goal.unit || 'done'}
        </span>
        {goal.target && <span>target · {goal.target}</span>}
      </div>
    </Card>
  )
}
