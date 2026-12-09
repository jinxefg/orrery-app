import Card from '../Card.jsx'

// Tiny **bold** renderer for pinned notes (no full markdown in v1).
function renderNote(text = '') {
  return text.split(/(\*\*[^*]+\*\*)/g).map((seg, i) =>
    seg.startsWith('**') && seg.endsWith('**') ? (
      <b key={i}>{seg.slice(2, -2)}</b>
    ) : (
      <span key={i}>{seg}</span>
    ),
  )
}

export default function NotesLinks({ notes = [], links = [] }) {
  const empty = notes.length === 0 && links.length === 0
  return (
    <Card title="Notes & links" sectorColor="#F7CE8A" more="PINNED ›">
      {empty && <p className="empty">Pin a note or a link you keep reaching for.</p>}
      {notes.map((n) => (
        <div className="note" key={n.id}>
          {renderNote(n.text)}
        </div>
      ))}
      {links.length > 0 && (
        <div className="links">
          {links.map((l) => {
            const inner = (
              <>
                <span
                  className="fav"
                  style={
                    l.fav
                      ? { background: l.fav }
                      : undefined
                  }
                />
                {l.label} {l.host && <span className="host">· {l.host}</span>}
              </>
            )
            return l.url ? (
              <a className="lk" href={l.url} target="_blank" rel="noreferrer" key={l.id}>
                {inner}
              </a>
            ) : (
              <span className="lk" key={l.id}>
                {inner}
              </span>
            )
          })}
        </div>
      )}
    </Card>
  )
}
