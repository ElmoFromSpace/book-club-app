import { useState } from 'react'
import type { Club } from '../types'
import { deleteClub } from '../lib/api'
import BracketField from './BracketField'

interface Props {
  club: Club
  memberCount: number
  onDeleted: () => void
}

// At the bottom of the club menu, for the owner only. You have to type the club's name first.
export default function DeleteClub({ club, memberCount, onDeleted }: Props) {
  const [asking, setAsking] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const matches = typed.trim().toLowerCase() === club.name.trim().toLowerCase()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!matches || busy) return
    setBusy(true)
    setError(null)
    try {
      await deleteClub(club.id, typed)
      onDeleted()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  if (!asking) return <button className="text-button danger" onClick={() => setAsking(true)}>delete this club</button>
  return (
    <form className="delete-club" onSubmit={handleSubmit}>
      <p>
        this deletes <strong>{club.name}</strong> {memberCount > 1 ? `for all ${memberCount} members` : 'for good'}: every
        channel, post and vote, and {memberCount > 1 ? "everyone's private notes" : 'your notes'} in it. you can't undo this.
      </p>
      <p className="muted">type the club's name to go ahead.</p>
      <BracketField label="name" value={typed} onChange={setTyped} autoFocus autoComplete="off" maxLength={60} />
      {error && <p className="form-error">{error}</p>}
      <p className="channel-tools">
        <button className="text-button danger" type="submit" disabled={!matches || busy}>{busy ? 'deleting…' : 'delete it'}</button>
        <button className="text-button" type="button" disabled={busy} onClick={() => { setAsking(false); setTyped(''); setError(null) }}>never mind</button>
      </p>
    </form>
  )
}
