import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Channel, Club, Vote } from '../types'
import { addVote, fetchVotes, removeVote, setVotingOpen } from '../lib/api'

// Few enough that books rarely tie. The database enforces the same number (limit_votes in setup.sql).
const VOTES_EACH = 2

interface Props {
  club: Club
  books: Channel[]
  memberCount: number
  currentUserId: string
  isOwner: boolean
  onClubChanged: () => void   // the owner opened or closed voting
}

// Tick the books you'd most like to read, up to VOTES_EACH. While voting is closed, only the owner sees this page.
export default function VotePage({ club, books, memberCount, currentUserId, isOwner, onClubChanged }: Props) {
  const [votes, setVotes] = useState<Vote[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => fetchVotes(club.id).then(setVotes), [club.id])
  useEffect(() => {
    load().catch((err) => setError(err.message))
    const timer = setInterval(() => { if (!document.hidden) load().catch(() => {}) }, 5000)
    return () => clearInterval(timer)
  }, [load])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      await load()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const count = (id: string) => (votes ?? []).filter((v) => v.channelId === id).length
  const isMine = (id: string) => (votes ?? []).some((v) => v.channelId === id && v.userId === currentUserId)
  const left = Math.max(0, VOTES_EACH - books.filter((b) => isMine(b.id)).length)
  const voters = new Set((votes ?? []).map((v) => v.userId)).size
  const top = Math.max(0, ...books.map((b) => count(b.id)))
  // Most votes first. Books with the same number of votes share a rank and keep their usual order.
  const shown = [...books].sort((a, b) => count(b.id) - count(a.id))
  const rank = (n: number) => 1 + books.filter((b) => count(b.id) > n).length
  const list = useSlidingRows(shown.map((b) => b.id).join(' '))

  return (
    <section className="vote">
      <div className="page-head">
        <h1 className="page-title">{club.votingOpen ? 'what should we read?' : 'voting is closed'}</h1>
        {isOwner && (
          <button
            className="button-outline"
            disabled={busy}
            onClick={() => run(async () => { await setVotingOpen(club.id, !club.votingOpen); onClubChanged() })}
          >
            {club.votingOpen ? 'close voting' : 'open voting again'}
          </button>
        )}
      </div>
      <p className="muted">
        {!club.votingOpen ? 'only you can see this page now. '
          : !votes ? ''
          : left === 0 ? `you've used your ${VOTES_EACH} votes. untick a book to change your mind. `
          : `pick up to ${VOTES_EACH} books. you have ${left} ${left === 1 ? 'vote' : 'votes'} left. `}
        {voters} of {memberCount} {memberCount === 1 ? 'member has' : 'members have'} voted.
      </p>
      {error && <p className="form-error">{error}</p>}

      {books.length === 0 ? <p>add a book channel first, and it will show up here.</p> : votes && (
        <ul ref={list} className={club.votingOpen && left === 0 ? 'vote-list full' : 'vote-list'}>
          {shown.map((book) => {
            const n = count(book.id), mine = isMine(book.id)
            return (
              <li key={book.id} data-id={book.id}>
                <button
                  className={mine ? 'vote-row mine' : 'vote-row'}
                  aria-pressed={mine}
                  disabled={busy || !club.votingOpen || (!mine && left === 0)}
                  onClick={() => run(() => (mine ? removeVote(currentUserId, book.id) : addVote(club.id, book.id)))}
                >
                  <span className={n > 0 && n === top ? 'vote-rank leading' : 'vote-rank'}>
                    {n > 0 ? rank(n) : <span aria-hidden>-</span>}
                  </span>
                  <span className="vote-tick" aria-hidden>[{mine ? 'x' : ' '}]</span>
                  <span className="vote-book">
                    <span className="channel-row-title">{book.title}</span>
                    {book.description && <span className="muted">{book.description}</span>}
                  </span>
                  <span className="vote-bar" aria-hidden><i style={{ width: `${(n / Math.max(1, memberCount)) * 100}%` }} /></span>
                  <span className={n > 0 && n === top ? 'vote-count leading' : 'vote-count'}>{n}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

const SLIDE_MS = 600

// When the order changes, slides each row from its old place to its new one. Clicks wait until the
// rows settle, so you can't vote for a book that just moved under your mouse.
function useSlidingRows(order: string) {
  const list = useRef<HTMLUListElement>(null)
  const last = useRef({ order: '', tops: new Map<string, number>() })

  useLayoutEffect(() => {
    if (!list.current) return
    const rows = [...list.current.children] as HTMLElement[]
    const tops = new Map(rows.map((row) => [row.dataset.id!, row.offsetTop]))
    const before = last.current
    last.current = { order, tops }
    if (before.order === order || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    for (const row of rows) {
      const from = before.tops.get(row.dataset.id!)
      const moved = from === undefined ? 0 : from - row.offsetTop
      if (moved === 0) continue
      // A book on its way up passes in front of the ones it overtakes.
      const zIndex = moved > 0 ? 2 : 1
      row.animate(
        [{ transform: `translateY(${moved}px)`, zIndex }, { transform: 'none', zIndex }],
        { duration: SLIDE_MS, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      )
    }
    list.current.animate([{ pointerEvents: 'none' }, { pointerEvents: 'none' }], SLIDE_MS)
  })

  return list
}
