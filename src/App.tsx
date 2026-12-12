import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Block, Channel } from './types'
import { supabase } from './lib/supabase'
import { fetchBlocks, fetchChannels } from './lib/api'
import { signOut } from './lib/auth'
import ChannelIndex from './components/ChannelIndex'
import ChannelPage from './components/ChannelPage'
import SignIn from './components/SignIn'

function App() {
  // Who is signed in. null = nobody. Supabase remembers the session between
  // visits, so members stay signed in after closing the app.
  const [session, setSession] = useState<Session | null>(null)
  const [authChecked, setAuthChecked] = useState(false)

  // Which channel is open. null means "show the list of all channels".
  const [openChannelId, setOpenChannelId] = useState<string | null>(null)

  // The data lives in state, because it arrives later from the database.
  const [channels, setChannels] = useState<Channel[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Effect 1: find out who's signed in, and keep listening for sign-in / sign-out.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthChecked(true)
    })

    // onAuthStateChange calls us back every time someone signs in or out.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    // The function an effect returns is its "cleanup": React calls it when the
    // component goes away, so we stop listening (like removing an event listener in Java).
    return () => data.subscription.unsubscribe()
  }, [])

  // Bumping this number makes Effect 2 run again, i.e. "reload the data".
  // Components call reload() after they change something.
  const [reloadCount, setReloadCount] = useState(0)
  const reload = () => setReloadCount((n) => n + 1)

  // Effect 2: load the club's data whenever the signed-in member changes, or reload() is called.
  // The list at the end means "run again whenever any of these change".
  const userId = session?.user.id   // ?. = "if session is null, give undefined instead of crashing"
  useEffect(() => {
    if (!userId) return
    setError(null)
    Promise.all([fetchChannels(), fetchBlocks()])
      .then(([channelRows, blockRows]) => {
        setChannels(channelRows)
        setBlocks(blockRows)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [userId, reloadCount])

  if (!authChecked) return null   // checking the saved session takes a split second
  if (!session) return <SignIn />

  const openChannel = channels.find((c) => c.id === openChannelId)

  return (
    <div className="app">
      <header className="topbar">
        <button className="wordmark" onClick={() => setOpenChannelId(null)}>
          Winter Book Club
        </button>
        <span className="topbar-right">
          <span className="muted">{session.user.email}</span>
          <button className="text-button" onClick={() => signOut()}>Sign out</button>
        </span>
      </header>

      <main>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : error ? (
          <p>Couldn't load the club: {error}</p>
        ) : openChannel ? (
          <ChannelPage
            channel={openChannel}
            blocks={blocks.filter((b) => b.channelIds.includes(openChannel.id))}
            onBack={() => setOpenChannelId(null)}
            onChanged={reload}
            currentUserId={session.user.id}
            allChannels={channels}
          />
        ) : (
          <ChannelIndex
            channels={channels}
            blocks={blocks}
            onOpen={(id) => setOpenChannelId(id)}
          />
        )}
      </main>
    </div>
  )
}

export default App
