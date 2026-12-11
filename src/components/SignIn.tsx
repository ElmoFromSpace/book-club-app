import { useState } from 'react'
import { signIn, signUp } from '../lib/auth'

// YOUR TURN: an email + password form that can either sign in or create an account.
//
//   [ email    ]
//   [ password ]
//   [ Sign in ]                       <- or "Create account" in signup mode
//   "New here? Create an account"     <- switches mode (and back: "Have an account? Sign in")
//
// You don't need to tell App that sign-in worked: App is already listening
// (onAuthStateChange) and swaps this screen out by itself.
//
// ---- State you'll need (useState, like `count` in the starter app) ----
//   email     (string, starts '')        <- already done below as an example
//   password  (string, starts '')
//   mode      ('signin' | 'signup', starts 'signin')
//   error     (string | null, starts null)
//   busy      (boolean, starts false)    <- true while waiting, so the button can be disabled
//
// ---- Controlled inputs: React owns the input's value ----
//   <input value={email} onChange={(e) => setEmail(e.target.value)} />
//   Every keystroke calls setEmail, which redraws the input with the new value.
//   For the password use type="password" so it shows dots.
//
// ---- Submitting a form ----
//   <form className="signin-form" onSubmit={handleSubmit}> ...inputs... <button type="submit">...</button> </form>
//
//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault()   // stop the browser's default "reload the page on submit"
//     ...set busy to true, clear the error
//     try {
//       ...if mode is 'signin', await signIn(email, password); otherwise await signUp(email, password)
//     } catch (err) {
//       setError((err as Error).message)   // `as Error` is a cast, like (Error) err in Java
//     } finally {
//       ...set busy back to false
//     }
//   }
//   Put this function INSIDE SignIn, above the return, so it can see the state variables.
//
// ---- Text that depends on the mode ----
//   Same tool as in BlockCard, the ternary:  {mode === 'signin' ? 'Sign in' : 'Create account'}
//
// ---- Class names (CSS is ready in index.css) ----
//   <div className="signin">                 outer wrapper, centers everything
//     <h1>Winter Book Club</h1>
//     <p className="muted">...</p>           a short line, e.g. "Sign in to see the boards."
//     <form className="signin-form"> ... </form>
//       inputs:  className="field"
//       button:  className="button" type="submit" disabled={busy}
//     <p className="form-error">...</p>     only when there's an error (&& like in BlockCard)
//     <button className="text-button" type="button" onClick={...}>...</button>   the mode switch
//   </div>
//
// Supabase requires passwords of at least 6 characters; its error message will say so.

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
        await signUp(email, password);
      }
    } catch (err) {
        setError((err as Error).message)
    } finally {
      setBusy(false)
    }
        
  }

  return (
    <div className="signin">
      <h1>Winter Book Club</h1>
      <p className="muted">sign in to view boards...</p>
      <form className="signin-form" onSubmit={handleSubmit}>
        <input className="field" type="email" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="field" type="password" placeholder="pswd" value={password} onChange={(e) => setPassword(e.target.value)}/>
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


