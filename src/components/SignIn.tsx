import { useState } from 'react'
import { signIn, signUp } from '../lib/auth'
import BracketField from './BracketField'

// Email + password form that signs in or creates an account. A new account can come with an
// invite code, which puts you straight into that club; the database checks it.
export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setCode] = useState('')
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signin') await signIn(email, password)
      else await signUp(email, password, inviteCode)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="signin">
      <h1>WINTER BOOK CLUB</h1>
      <p className="muted">{mode === 'signin' ? 'sign in to view boards...' : 'no code? leave it empty and start your own club.'}</p>
      <form className="signin-form" onSubmit={handleSubmit}>
        <BracketField label="email" type="email" autoComplete="email" value={email} onChange={setEmail} />
        <BracketField
          label="pswd"
          type="password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={password}
          onChange={setPassword}
        />
        {mode === 'signup' && <BracketField label="code" value={inviteCode} onChange={setCode} />}
        <button className="button" type="submit" disabled={busy}>
          {mode === 'signin' ? 'WELCOME BACK' : 'ENTER'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}

      <button
        className="text-button"
        type="button"
        onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null) }}
      >
        {mode === 'signin' ? 'create an account' : 'sign in'}
      </button>
    </div>
  )
}
