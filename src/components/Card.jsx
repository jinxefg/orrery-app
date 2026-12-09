/* A sky "sector" — one frosted-glass module card. */
export default function Card({ title, sectorColor, more, children }) {
  const dotStyle = sectorColor
    ? { background: sectorColor, boxShadow: `0 0 10px ${sectorColor}` }
    : undefined
  return (
    <section className="card">
      <div className="card-head">
        <span className="sector" style={dotStyle} />
        <h3>{title}</h3>
        {more && (
          <button type="button" className="more">
            {more}
          </button>
        )}
      </div>
      {children}
    </section>
  )
}
