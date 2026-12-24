import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Club } from './types'
import { supabase } from './lib/supabase'
import { fetchClubs } from './lib/api'
import SignIn from './components/SignIn'
import ClubGate from './components/ClubGate'
import ClubView from './components/ClubView'

const LAST_CLUB = 'last-club'   // remembered on this computer, so the app opens where you left it

// Decides which screen you get: sign in -> find a club -> the club itself.
function App() {
  // Who is signed in. null = nobody. Supabase remembers the session between
  // visits, so members stay signed in after closing the app.
  const [session, setSession] = useState<Session | null>(null)
  const [authChecked, setAuthChecked] = useState(false)

  const [clubs, setClubs] = useState<Club[] | null>(null)   // null = still loading
  const [clubId, setClubId] = useState<string | null>(() => localStorage.getItem(LAST_CLUB))
  const [adding, setAdding] = useState(false)               // starting or joining another club
  const [error, setError] = useState<string | null>(null)

  // Effect 1: find out who's signed in, and keep listening for sign-in / sign-out.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthChecked(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession))
    // The function an effect returns is its "cleanup": React calls it when the component goes away.
    return () => data.subscription.unsubscribe()
  }, [])

  const [reloadCount, setReloadCount] = useState(0)
  const reload = () => setReloadCount((n) => n + 1)

  // Effect 2: load your clubs whenever you sign in, or reload() is called.
  const userId = session?.user.id   // ?. = "if session is null, give undefined instead of crashing"
  useEffect(() => {
    if (!userId) {
      setClubs(null)
      return
    }
    setError(null)
    fetchClubs().then(setClubs).catch((err) => setError(err.message))
  }, [userId, reloadCount])

  function openClub(id: string) {
    localStorage.setItem(LAST_CLUB, id)
    setClubId(id)
    setAdding(false)
    reload()
  }

  function forgetClub() {   // it was just deleted, so open the first one that's left
    localStorage.removeItem(LAST_CLUB)
    setClubId(null)
    reload()
  }

  if (!authChecked) return null   // checking the saved session takes a split second
  if (!session) return <SignIn />
  if (error) {
    return (
      <div className="signin">
        <p>couldn't load your clubs: {error}</p>
        <button className="button-outline" onClick={reload}>try again</button>
      </div>
    )
  }
  if (!clubs) return <p className="muted loading">loading…</p>
  if (clubs.length === 0 || adding) {
    return <ClubGate onReady={openClub} onCancel={clubs.length > 0 ? () => setAdding(false) : undefined} />
  }

  const club = clubs.find((c) => c.id === clubId) ?? clubs[0]
  return (
    // key: switching clubs starts the whole view afresh, so nothing carries over from the last one
    <ClubView
      key={club.id}
      club={club}
      clubs={clubs}
      session={session}
      onPickClub={openClub}
      onAddClub={() => setAdding(true)}
      onClubChanged={reload}
      onClubDeleted={forgetClub}
    />
  )
}

export default App
