import { useCallback, useEffect, useState } from 'react'
import Starfield from './components/Starfield.jsx'
import TopBar from './components/TopBar.jsx'
import Greeting from './components/Greeting.jsx'
import Agenda from './components/modules/Agenda.jsx'
import Tasks from './components/modules/Tasks.jsx'
import Finances from './components/modules/Finances.jsx'
import Goals from './components/modules/Goals.jsx'
import LongTerm from './components/modules/LongTerm.jsx'
import NotesLinks from './components/modules/NotesLinks.jsx'
import {
  loadDashboard,
  seedIfFirstRun,
  isDemo,
  resetToEmpty,
  put,
  setKV,
} from './db/store.js'

export default function App() {
  const [data, setData] = useState(null)
  const [demo, setDemo] = useState(false)
  const [hint, setHint] = useState('')

  const refresh = useCallback(async () => {
    const [dash, demoFlag] = await Promise.all([loadDashboard(), isDemo()])
    setData(dash)
    setDemo(demoFlag)
  }, [])

  useEffect(() => {
    ;(async () => {
      await seedIfFirstRun()
      await refresh()
    })()
  }, [refresh])

  const flash = (msg) => {
    setHint(msg)
    window.clearTimeout(flash._t)
    flash._t = window.setTimeout(() => setHint(''), 2600)
  }

  const onAdd = () => flash('Add flows arrive in M1 ✦ — M0 is the shell + theme.')

  const toggleTask = useCallback(
    async (id) => {
      const t = data?.tasks.find((x) => x.id === id)
      if (!t) return
      const updated = { ...t, done: !t.done }
      await put('tasks', updated)
      setData((d) => ({
        ...d,
        tasks: d.tasks.map((x) => (x.id === id ? updated : x)),
      }))
    },
    [data],
  )

  const toggleFinanceHidden = useCallback(async () => {
    if (!data?.finance) return
    const updated = { ...data.finance, hidden: !data.finance.hidden }
    await setKV('finance', 'snapshot', updated)
    setData((d) => ({ ...d, finance: updated }))
  }, [data])

  const clearDemo = async () => {
    await resetToEmpty()
    await refresh()
    flash('Cleared the sample data — this is your blank sky now.')
  }

  if (!data) {
    return (
      <>
        <Starfield />
        <div className="wrap">
          <TopBar onAdd={() => {}} />
          <p className="empty" style={{ marginTop: 40 }}>
            Winding the orrery…
          </p>
        </div>
      </>
    )
  }

  const shortGoal = data.goals.find((g) => g.horizon === 'short')
  const longGoal = data.goals.find((g) => g.horizon === 'long')

  return (
    <>
      <Starfield />
      <div className="wrap">
        <TopBar onAdd={onAdd} />
        <Greeting
          name="Lys"
          events={data.events}
          tasks={data.tasks}
          finance={data.finance}
        />

        <div className="grid">
          <div className="col">
            <Agenda events={data.events} />
            <Tasks tasks={data.tasks} onToggle={toggleTask} />
            <Finances finance={data.finance} onToggleHidden={toggleFinanceHidden} />
          </div>
          <div className="col">
            <Goals goal={shortGoal} />
            <LongTerm goal={longGoal} />
            <NotesLinks notes={data.notes} links={data.links} />
          </div>
        </div>

        <div className="foot">
          {hint ? (
            <span style={{ color: 'var(--moon)' }}>{hint}</span>
          ) : demo ? (
            <>
              ORRERY · M0 shell · showing <b style={{ color: 'var(--muted)' }}>sample data</b> —{' '}
              <span
                className="cta"
                role="button"
                tabIndex={0}
                onClick={clearDemo}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && clearDemo()}
              >
                clear it
              </span>{' '}
              ✦
            </>
          ) : (
            <>ORRERY · ethereal · goals light up as constellations ✦</>
          )}
        </div>
      </div>
    </>
  )
}
