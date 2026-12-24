import { useEffect, useRef, useState } from 'react'
import type { Club, Member } from '../types'
import { fetchInviteCode, newInviteCode } from '../lib/api'
import DeleteClub from './DeleteClub'

interface Props {
  clubs: Club[]
  current: Club
  members: Member[]
  isOwner: boolean
  onPick: (clubId: string) => void
  onAdd: () => void   // start or join another club
  onDeleted: () => void   // the owner deleted this club
}

// The arrow next to the club's name: who's in it, the invite code (owner only), and your other clubs.
export default function ClubMenu({ clubs, current, members, isOwner, onPick, onAdd, onDeleted }: Props) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const box = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    if (isOwner) fetchInviteCode(current.id).then(setCode).catch((err) => setError(err.message))
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Element)) setOpen(false) }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [open, isOwner, current.id])

  async function copy() {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setError("couldn't copy. select the code instead.")
    }
  }

  async function reset() {
    setConfirming(false)
    try {
      setCode(await newInviteCode(current.id))
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <span className="club-menu" ref={box}>
      <button className="club-menu-toggle" aria-label="club menu" aria-expanded={open} onClick={() => setOpen(!open)}>▾</button>
      {open && (
        <div className="club-menu-panel">
          <p className="menu-heading">{members.length} {members.length === 1 ? 'member' : 'members'}</p>
          <p className="club-menu-members">{members.map((m) => m.name).join(', ')}</p>

          {isOwner && code && (
            <>
              <p className="menu-heading">invite code</p>
              <p className="club-menu-code">
                <code>{code}</code>
                <button className="text-button" onClick={copy}>{copied ? 'copied' : 'copy'}</button>
              </p>
              {confirming ? (
                <p className="channel-tools">
                  the old code will stop working.
                  <button className="text-button danger" onClick={reset}>ok</button>
                  <button className="text-button" onClick={() => setConfirming(false)}>never mind</button>
                </p>
              ) : (
                <button className="text-button" onClick={() => setConfirming(true)}>make a new code</button>
              )}
            </>
          )}
          {error && <p className="form-error">{error}</p>}

          <p className="menu-heading">your clubs</p>
          {clubs.map((club) => (
            <button
              key={club.id}
              className={club.id === current.id ? 'club-menu-club selected' : 'club-menu-club'}
              onClick={() => { setOpen(false); onPick(club.id) }}
            >
              {club.name}
            </button>
          ))}
          <button className="text-button" onClick={() => { setOpen(false); onAdd() }}>+ start or join another</button>

          {isOwner && (
            <div className="club-menu-danger">
              <DeleteClub club={current} memberCount={members.length} onDeleted={onDeleted} />
            </div>
          )}
        </div>
      )}
    </span>
  )
}
