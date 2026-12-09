/* Time-of-day greeting + a one-line "state of the day" derived from
   live store data (events left, tasks due, nearest urgent bill). */
function partOfDay(h) {
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  if (h < 21) return 'evening'
  return 'night'
}

export default function Greeting({ name = 'Lys', events = [], tasks = [], finance }) {
  const greeting = `Good ${partOfDay(new Date().getHours())}`
  const eventsLeft = events.filter((e) => !e.done).length
  const tasksDue = tasks.filter((t) => !t.done && t.tag === 'today').length
  const urgentBill = finance?.bills?.find((b) => b.urgent)

  const bits = []
  if (eventsLeft) bits.push(`${eventsLeft} event${eventsLeft === 1 ? '' : 's'} left today`)
  if (tasksDue) bits.push(`${tasksDue} task${tasksDue === 1 ? '' : 's'} due`)

  return (
    <div className="hello">
      <h1>
        {greeting}, <b>{name}</b>.
      </h1>
      <p>
        {bits.length ? bits.join(' · ') : 'A clear sky today'}
        {urgentBill && (
          <>
            {' · '}
            <u>
              {urgentBill.name.toLowerCase()} is due{' '}
              {urgentBill.due.replace(/^due\s*/i, '')}
            </u>
          </>
        )}{' '}
        ✦
      </p>
    </div>
  )
}
