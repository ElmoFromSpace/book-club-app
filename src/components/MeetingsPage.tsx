import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FreeHour, Member } from '../types'
import { addFreeHours, fetchFreeHours, removeFreeHours } from '../lib/api'
import { addDays, cellTime, hourLabel, mondayOf } from '../lib/week'

interface Props {
  clubId: string
  members: Member[]
  currentUserId: string
}

interface Cell { day: number; hour: number }
interface Drag { from: Cell; to: Cell; adding: boolean }

const FIRST_HOUR = 8       // the grid runs 8 am to midnight, and stretches if someone in
const LAST_HOUR = 23       // another time zone marks an hour outside that
const REFRESH = 5000       // look for other people's changes every 5 seconds
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

const key = (day: number, hour: number) => `${day}-${hour}`

// A week of hours, like when2meet: drag over the ones you can make. The more people can make
// an hour, the brighter it gets. Opens on the current week, Monday first.
export default function MeetingsPage({ clubId, members, currentUserId }: Props) {
  // Worked out on every redraw, so the page moves on by itself if it's open when Monday comes
  const thisMonday = mondayOf(new Date()).getTime()
  const [offset, setOffset] = useState(0)   // 0 = this week, -1 = last week, 1 = next week
  const monday = useMemo(() => addDays(new Date(thisMonday), offset * 7), [thisMonday, offset])
  const past = offset < 0

  const [free, setFree] = useState<FreeHour[] | null>(null)   // null = loading
  const [drag, setDrag] = useState<Drag | null>(null)
  const [hover, setHover] = useState<Cell | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Bumped by every change of ours and every week switch, so an older answer that arrives
  // late can't overwrite newer marks.
  const version = useRef(0)
  const busy = useRef(0)

  const load = useCallback(async () => {
    const mine = version.current
    try {
      const rows = await fetchFreeHours(clubId, monday, addDays(monday, 7))
      if (mine === version.current && busy.current === 0) {
        setFree(rows)
        setError(null)
      }
    } catch (err) {
      if (mine === version.current) setError(`couldn't load this week: ${(err as Error).message}`)
    }
  }, [clubId, monday])

  useEffect(() => {
    version.current++
    setFree(null)
    load()
    const timer = setInterval(() => { if (!document.hidden) load() }, REFRESH)
    return () => clearInterval(timer)
  }, [load])

  // Sort the marks into cells: "day-hour" -> the marks in it.
  const cells = useMemo(() => {
    const map = new Map<string, FreeHour[]>()
    for (const mark of free ?? []) {
      const at = new Date(mark.slot)
      const cell = key((at.getDay() + 6) % 7, at.getHours())
      map.set(cell, [...(map.get(cell) ?? []), mark])
    }
    return map
  }, [free])

  const marksIn = (cell: Cell) => cells.get(key(cell.day, cell.hour)) ?? []
  const isMine = (cell: Cell) => marksIn(cell).some((m) => m.userId === currentUserId)

  const usedHours = [...cells.keys()].map((k) => Number(k.split('-')[1]))
  const first = Math.min(FIRST_HOUR, ...usedHours)
  const last = Math.max(LAST_HOUR, ...usedHours)
  const hours = Array.from({ length: last - first + 1 }, (_, i) => first + i)

  const inDrag = (d: Drag, c: Cell) =>
    c.day >= Math.min(d.from.day, d.to.day) && c.day <= Math.max(d.from.day, d.to.day) &&
    c.hour >= Math.min(d.from.hour, d.to.hour) && c.hour <= Math.max(d.from.hour, d.to.hour)

  // Show the change at once, then save it. If saving fails, reload the truth.
  async function apply(change: Drag) {
    const chosen = hours
      .flatMap((hour) => DAYS.map((_, day) => ({ day, hour })))
      .filter((c) => inDrag(change, c) && isMine(c) !== change.adding)
    if (chosen.length === 0) return

    version.current++
    busy.current++
    setError(null)
    try {
      if (change.adding) {
        const slots = chosen.map((c) => cellTime(monday, c.day, c.hour).toISOString())
        setFree((rows) => [...(rows ?? []), ...slots.map((slot) => ({ userId: currentUserId, slot }))])
        await addFreeHours(clubId, currentUserId, slots)
      } else {
        const gone = new Set(chosen.flatMap(marksIn).filter((m) => m.userId === currentUserId).map((m) => m.slot))
        setFree((rows) => (rows ?? []).filter((m) => m.userId !== currentUserId || !gone.has(m.slot)))
        await removeFreeHours(clubId, currentUserId, [...gone])
      }
    } catch (err) {
      setError(`couldn't save that: ${(err as Error).message}`)
    } finally {
      busy.current--
      if (busy.current === 0) load()
    }
  }

  // Letting go anywhere on the page ends the drag.
  useEffect(() => {
    if (!drag) return
    const finish = () => { setDrag(null); apply(drag) }
    const cancel = () => setDrag(null)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', cancel)
    return () => {
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', cancel)
    }
  })

  const nameOf = (id: string) => (id === currentUserId ? 'you' : members.find((m) => m.id === id)?.name ?? 'someone')
  const peopleIn = (cell: Cell) => [...new Set(marksIn(cell).map((m) => m.userId))]

  // The hours the most people can make (only worth saying once two people overlap)
  const most = Math.max(0, ...[...cells.values()].map((marks) => new Set(marks.map((m) => m.userId)).size))
  const best = most < 2 ? [] : DAYS.flatMap((_, day) => hours.map((hour) => ({ day, hour })))
    .filter((c) => peopleIn(c).length === most)

  const label = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toLowerCase()
  const now = new Date()
  const total = Math.max(1, members.length)

  return (
    <section className="meetings">
      <div className="page-head">
        <h1 className="page-title">meetings</h1>
        <div className="week-nav">
          <button className="button-outline" aria-label="previous week" onClick={() => setOffset(offset - 1)}>←</button>
          <span className="week-label">
            {label(monday)} – {label(addDays(monday, 6))}
            <span className="muted">
              {offset === 0 ? 'this week' : offset === 1 ? 'next week' : offset === -1 ? 'last week' : monday.getFullYear()}
            </span>
          </span>
          <button className="button-outline" aria-label="next week" onClick={() => setOffset(offset + 1)}>→</button>
          {offset !== 0 && <button className="text-button" onClick={() => setOffset(0)}>back to this week</button>}
        </div>
      </div>
      <p className="muted">
        {past ? 'a past week, just for looking back.' : 'drag over the hours you can make. drag again to clear them. times are in your own time zone.'}
        {!past && <span className="touch-only"> to scroll, swipe on the times at the left.</span>}
      </p>
      {error && <p className="form-error">{error}</p>}

      <div className="week-layout">
        <div className={past || !free ? 'week-grid locked' : 'week-grid'} onPointerLeave={() => setHover(null)}>
          <span />
          {DAYS.map((name, day) => {
            const date = addDays(monday, day)
            const today = date.toDateString() === now.toDateString()
            return (
              <span key={name} className={today ? 'week-day today' : 'week-day'}>
                {name} <b>{date.getDate()}</b>
              </span>
            )
          })}
          {hours.map((hour) => (
            <div key={hour} className="week-row">
              <span className="week-hour">{hourLabel(hour)}</span>
              {DAYS.map((name, day) => {
                const cell = { day, hour }
                const pending = drag && inDrag(drag, cell)
                const mine = pending ? drag.adding : isMine(cell)
                const others = peopleIn(cell).filter((id) => id !== currentUserId).length
                const count = others + (mine ? 1 : 0)
                return (
                  <button
                    key={name}
                    className={`week-cell${mine ? ' mine' : ''}${count / total >= 0.4 ? ' bright' : ''}`}
                    // --heat goes from 0 (nobody) to 1 (everyone); index.css turns it into brightness
                    style={{ '--heat': count / total } as React.CSSProperties}
                    aria-pressed={mine}
                    aria-label={`${name} ${hourLabel(hour)}, ${count} of ${total} free`}
                    disabled={past || !free}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return
                      e.currentTarget.releasePointerCapture?.(e.pointerId)   // so touch drags reach other cells
                      setDrag({ from: cell, to: cell, adding: !isMine(cell) })
                    }}
                    onPointerEnter={() => {
                      setHover(cell)
                      setDrag((d) => (d ? { ...d, to: cell } : d))
                    }}
                    // Keyboard only: a mouse click reports detail 1 and was handled by the drag
                    onClick={(e) => { if (e.detail === 0) apply({ from: cell, to: cell, adding: !isMine(cell) }) }}
                    onFocus={() => setHover(cell)}
                  >
                    {count > 0 ? count : ''}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <aside className="week-side">
          {hover ? (
            <>
              <p className="menu-heading">{DAYS[hover.day]} {hourLabel(hover.hour)}</p>
              <p>{peopleIn(hover).length ? peopleIn(hover).map(nameOf).join(', ') : 'nobody yet'}</p>
            </>
          ) : (
            <>
              <p className="menu-heading">best so far</p>
              {best.length === 0 ? <p className="muted">once two people overlap, it shows here.</p> : (
                <ul className="best-list">
                  {best.slice(0, 6).map((c) => (
                    <li key={key(c.day, c.hour)}>{DAYS[c.day]} {hourLabel(c.hour)} <span className="muted">{most} of {total}</span></li>
                  ))}
                  {best.length > 6 && <li className="muted">and {best.length - 6} more</li>}
                </ul>
              )}
            </>
          )}
          <p className="week-legend muted"><i className="legend-mine" /> your hours</p>
          <p className="week-legend muted"><i className="legend-heat" /> brighter = more people</p>
        </aside>
      </div>
    </section>
  )
}
