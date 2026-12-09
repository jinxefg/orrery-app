import Card from '../Card.jsx'

/* Short-term goal rendered as a constellation: one node per step, lit as
   you complete them, the current step glowing moonlight. A zigzag layout
   keeps any step count looking like a real constellation. */
function layout(steps) {
  const n = Math.max(steps, 2)
  const ys = [70, 26, 58, 24, 62, 30, 66] // repeating zigzag heights (%)
  return Array.from({ length: n }, (_, i) => ({
    x: n === 1 ? 50 : 6 + (i * 88) / (n - 1),
    y: ys[i % ys.length],
  }))
}

export default function Goals({ goal }) {
  if (!goal) {
    return (
      <Card title="Goal · constellation" sectorColor="#FF9CCB" more="SHORT-TERM ›">
        <p className="empty">Set a goal and watch it light up as you finish each step.</p>
      </Card>
    )
  }

  const pts = layout(goal.steps)
  const poly = pts.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <Card title="Goal · constellation" sectorColor="#FF9CCB" more="SHORT-TERM ›">
      <div className="constel">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={poly}
            fill="none"
            stroke="rgba(255,156,203,.5)"
            strokeWidth="0.7"
          />
        </svg>
        {pts.map((p, i) => {
          const isNow = i + 1 === goal.nowStep
          const lit = i < goal.litSteps
          const cls = isNow ? 'node now' : lit ? 'node lit' : 'node'
          return <div key={i} className={cls} style={{ left: `${p.x}%`, top: `${p.y}%` }} />
        })}
      </div>
      <div className="glabel">
        <b>{goal.title}</b> — {goal.litSteps} of {goal.steps} lit
      </div>
      <div className="gmeta">
        <span>
          next: <span style={{ color: '#CBD2FF' }}>{goal.next}</span>
        </span>
        {goal.streak ? <span className="gold">◆ {goal.streak}-day streak</span> : <span />}
      </div>
    </Card>
  )
}
