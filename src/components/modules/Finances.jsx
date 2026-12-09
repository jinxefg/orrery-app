import Card from '../Card.jsx'

const money = (n) =>
  '$' + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })

const DOT_BILL = { urgent: '#FF7D9A', normal: '#F7CE8A' }

export default function Finances({ finance, onToggleHidden }) {
  if (!finance) {
    return (
      <Card title="Finances · light" sectorColor="#AFB6FF" more="SNAPSHOT ›">
        <p className="empty">Add balances, a budget, and bills to see your snapshot.</p>
      </Card>
    )
  }

  const hidden = finance.hidden
  const { accounts = [], budget, bills = [] } = finance
  const pct = budget?.limit ? Math.round((budget.spent / budget.limit) * 100) : 0
  const mask = (v) => (hidden ? <span className="masked">••••</span> : v)

  return (
    <Card title="Finances · light" sectorColor="#AFB6FF" more="SNAPSHOT ›">
      <div className="fin-top">
        <div className="bals">
          {accounts.map((a) => (
            <div className="bal" key={a.name}>
              <div className="k">{a.name}</div>
              <div className={`v${a.grad ? ' grad' : ''}`}>{mask(money(a.amount))}</div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="eye"
          onClick={onToggleHidden}
          aria-pressed={!hidden}
        >
          {hidden ? '👁 Show' : '🙈 Hide'}
        </button>
      </div>

      {budget && (
        <>
          <div className="bar">
            <span style={{ width: `${hidden ? 0 : Math.min(pct, 100)}%` }} />
          </div>
          <div className="fin-row">
            <span>
              Spent <b>{mask(money(budget.spent))}</b> of <b>{mask(money(budget.limit))}</b>
            </span>
            <span>{hidden ? '••' : `${pct}%`}</span>
          </div>
        </>
      )}

      {bills.map((b) => (
        <div className="bill" key={b.name}>
          <span className="d" style={{ color: b.urgent ? DOT_BILL.urgent : DOT_BILL.normal }} />
          {b.name} — {mask(money(b.amount))}
          <span className="time">{b.due}</span>
        </div>
      ))}
    </Card>
  )
}
