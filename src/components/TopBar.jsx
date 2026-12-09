import { useEffect, useState } from 'react'

/* Orbital-ring wordmark + live date/time pill + Add.
   The "+ Add" entry flows land in M1; for now it signals that. */
export default function TopBar({ onAdd }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(id)
  }, [])

  const date = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
  const time = now.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <header className="top">
      <div className="ring" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="mark">ORRERY</div>
      <div className="spacer" />
      <div className="pill">
        {date} · <b>{time}</b>
      </div>
      <button type="button" className="btn-add" onClick={onAdd}>
        + Add
      </button>
    </header>
  )
}
