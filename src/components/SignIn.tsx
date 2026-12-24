import { useState } from 'react'
import { signIn, signUp } from '../lib/auth'

// Email + password form that signs in or creates an account. Creating one also needs an
// invite code, which the database checks. (You wrote this.)

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setCode] = useState('')
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e:React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, inviteCode);
      }
    } catch (err) {
        setError((err as Error).message)
    } finally {
      setBusy(false)
    }
        
  }

  return (
    <div className="signin">
      <h1>WINTER BOOK CLUB</h1>
      <p className="muted">sign in to view boards...</p>
      <form className="signin-form" onSubmit={handleSubmit}>
        <input className="field" type="email" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="field" type="password" placeholder="pswd" value={password} onChange={(e) => setPassword(e.target.value)}/>
        {mode === 'signup' && (<input className="field" type="text" placeholder="code" value={inviteCode} onChange={(e) => setCode(e.target.value)}/>)}
        <button className="button" type="submit" disabled={busy}>
          {mode === 'signin' ? 'WELCOME BACK' : 'ENTER'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}

      <button className="text-button" type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
        {mode === 'signin' ? 'create an account' : 'sign in'}
        </button>

    </div>
  )
}


