/* ============================================================
   Orrery local store — IndexedDB (via idb)
   Local-first: everything lives on the device, works offline, no server.
   M0 defines the full schema so M1+ modules just read/write these stores.
   Phase 3 (optional) syncs this shape to Supabase.
   ============================================================ */
import { openDB } from 'idb'

const DB_NAME = 'orrery'
const DB_VERSION = 1

// Object stores, one per module. keyPath 'id' for collections;
// 'finance' and 'meta' are single-document / key-value stores.
export const STORES = {
  events: 'events', // agenda
  tasks: 'tasks',
  goals: 'goals', // short + long term (field: horizon)
  notes: 'notes',
  links: 'links',
  finance: 'finance', // single snapshot doc + settings
  meta: 'meta', // app-level key/value (seed flag, prefs)
}

let _dbPromise = null

export function db() {
  if (!_dbPromise) {
    _dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(database) {
        for (const name of ['events', 'tasks', 'goals', 'notes', 'links']) {
          if (!database.objectStoreNames.contains(name)) {
            database.createObjectStore(name, { keyPath: 'id' })
          }
        }
        if (!database.objectStoreNames.contains('finance')) {
          database.createObjectStore('finance') // out-of-line keys
        }
        if (!database.objectStoreNames.contains('meta')) {
          database.createObjectStore('meta')
        }
      },
    })
  }
  return _dbPromise
}

export const uid = () =>
  (crypto.randomUUID && crypto.randomUUID()) ||
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

/* ---- generic helpers ---- */
export async function getAll(store) {
  return (await db()).getAll(store)
}
export async function put(store, value) {
  await (await db()).put(store, value)
  return value
}
export async function remove(store, key) {
  await (await db()).delete(store, key)
}
export async function getKV(store, key) {
  return (await db()).get(store, key)
}
export async function setKV(store, key, value) {
  await (await db()).put(store, value, key)
  return value
}

/* ---- load the whole dashboard in one pass ---- */
export async function loadDashboard() {
  const [events, tasks, goals, notes, links, finance] = await Promise.all([
    getAll('events'),
    getAll('tasks'),
    getAll('goals'),
    getAll('notes'),
    getAll('links'),
    getKV('finance', 'snapshot'),
  ])
  const sortByTime = (a, b) => (a.time || '').localeCompare(b.time || '')
  return {
    events: events.sort(sortByTime),
    tasks: tasks.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    goals,
    notes,
    links,
    finance: finance || null,
  }
}

/* ---- demo seed: so a fresh install shows the design populated ----
   Clearly flagged in the UI (footer) with a one-tap reset to empty.
   This is the only place sample data is written.

   The whole thing — read the flag, set the flag, write the rows — happens in
   ONE readwrite transaction spanning meta + every store. IndexedDB serializes
   transactions with overlapping scope, so a concurrent caller (e.g. React 18
   StrictMode invoking the init effect twice) waits for this one to commit,
   then reads seeded=true and bails. No double seed. */
export async function seedIfFirstRun() {
  const d = await db()
  const tx = d.transaction(
    ['meta', 'events', 'tasks', 'goals', 'notes', 'links', 'finance'],
    'readwrite',
  )
  const meta = tx.objectStore('meta')
  if (await meta.get('seeded')) {
    await tx.done
    return false
  }
  meta.put(true, 'seeded')
  meta.put(true, 'isDemo')
  writeSeed(tx)
  await tx.done
  return true
}

export async function isDemo() {
  return Boolean(await getKV('meta', 'isDemo'))
}

export async function resetToEmpty() {
  const d = await db()
  const tx = d.transaction(
    ['events', 'tasks', 'goals', 'notes', 'links', 'finance'],
    'readwrite',
  )
  await Promise.all([
    tx.objectStore('events').clear(),
    tx.objectStore('tasks').clear(),
    tx.objectStore('goals').clear(),
    tx.objectStore('notes').clear(),
    tx.objectStore('links').clear(),
    tx.objectStore('finance').clear(),
  ])
  await tx.done
  await d.put('meta', false, 'isDemo')
  await d.put('meta', true, 'seeded') // don't re-seed after a reset
}

// Writes the sample rows into an ALREADY-OPEN readwrite transaction.
// The caller owns the transaction (opens it, awaits tx.done).
function writeSeed(tx) {
  const ev = tx.objectStore('events')
  ;[
    { id: uid(), title: 'Morning pages + coffee', sub: 'journaling', time: '08:00', color: 'moon', done: true },
    { id: uid(), title: 'Deep work — Orrery build', sub: 'focus block', time: 'now', color: 'moon', now: true },
    { id: uid(), title: 'Dinner w/ Donny', sub: 'Nostrana · 7:30', time: '19:30', color: 'pink' },
    { id: uid(), title: 'Rent due', sub: 'auto-pay armed', time: 'EOD', color: 'alert' },
  ].forEach((e) => ev.put(e))

  const tk = tx.objectStore('tasks')
  ;[
    { id: uid(), title: 'Push M0 PWA shell', done: true, tag: 'shipped', priority: 'lo', order: 0 },
    { id: uid(), title: 'Draft Day Zero ch. 5 opening', done: false, tag: 'today', priority: 'hi', order: 1 },
    { id: uid(), title: 'Reply to editor email', done: false, tag: 'today', priority: 'hi', order: 2 },
    { id: uid(), title: 'Reorder contacts for Marginalia', done: false, tag: 'later', priority: 'lo', order: 3 },
  ].forEach((t) => tk.put(t))

  const gl = tx.objectStore('goals')
  ;[
    {
      id: uid(),
      horizon: 'short',
      title: 'Finish Day Zero draft',
      steps: 5,
      litSteps: 3,
      nowStep: 4,
      next: 'ch. 5 opening',
      streak: 12,
    },
    {
      id: uid(),
      horizon: 'long',
      title: 'Query 10 literary agents',
      done: 3,
      total: 10,
      tag: 'Q1',
      target: 'March',
    },
  ].forEach((g) => gl.put(g))

  const nt = tx.objectStore('notes')
  ;[
    { id: uid(), text: 'Mikayla is **16** — keep consistent in ch. 5.' },
    { id: uid(), text: 'Ask Donny re: Supabase sync before M4.' },
  ].forEach((n) => nt.put(n))

  const lk = tx.objectStore('links')
  ;[
    { id: uid(), label: 'Orrery repo', host: 'github.com/jinxefg', url: 'https://github.com/jinxefg/orrery-app' },
    { id: uid(), label: 'Agent query tracker', host: 'sheet', url: '' },
  ].forEach((l) => lk.put(l))

  tx.objectStore('finance').put(
    {
      hidden: true, // finances masked by default (privacy over-the-shoulder)
      accounts: [
        { name: 'Checking', amount: 4380, grad: true },
        { name: 'Savings', amount: 12900 },
        { name: 'Left this month', amount: 760 },
      ],
      budget: { spent: 1240, limit: 2000 },
      bills: [
        { name: 'Rent', amount: 1850, due: 'due today', urgent: true },
        { name: 'Phone', amount: 74, due: 'Dec 14' },
      ],
      income1099: [], // 1099 income log — M2
      taxSetAside: 0, // manual estimated-tax earmark — M2
    },
    'snapshot',
  )
}
