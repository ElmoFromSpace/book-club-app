import { useState } from 'react'
import { createClub, joinClub } from '../lib/api'
import BracketField from './BracketField'

interface Props {
  onReady: (clubId: string) => void   // you're in a club now: open it
  onCancel?: () => void               // missing when you have no club yet, so there's nowhere to go back to
}

// Start a club, or join one with its invite code.
export default function ClubGate({ onReady, onCancel }: Props) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function go(e: React.FormEvent, action: () => Promise<string>) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onReady(await action())
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="signin">
      <h1>FIND YOUR CLUB</h1>
      <p className="muted">got a code from a friend? join theirs. otherwise, start your own.</p>

      <form className="signin-form" onSubmit={(e) => go(e, () => joinClub(code))}>
        <BracketField label="invite code" value={code} onChange={setCode} />
        <button className="button" type="submit" disabled={busy || !code.trim()}>JOIN</button>
      </form>

      <form className="signin-form" onSubmit={(e) => go(e, () => createClub(name))}>
        <BracketField label="club name" value={name} onChange={setName} maxLength={60} />
        <button className="button" type="submit" disabled={busy || !name.trim()}>START A CLUB</button>
      </form>

      {error && <p className="form-error">{error}</p>}
      {onCancel && <button className="text-button" onClick={onCancel}>back</button>}
    </div>
  )
}
