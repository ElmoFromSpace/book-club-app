import { useEffect, useState } from 'react'
import type { Block, Channel } from './types'
import { fetchBlocks, fetchChannels } from './lib/api'
import ChannelIndex from './components/ChannelIndex'
import ChannelPage from './components/ChannelPage'

function App() {
  // Which channel is open. null means "show the list of all channels".
  const [openChannelId, setOpenChannelId] = useState<string | null>(null)

  // The data now lives in state, because it arrives later from the database.
  const [channels, setChannels] = useState<Channel[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // useEffect runs code AFTER the component first appears on screen.
  // The empty list [] at the end means "only once", not on every redraw.
  useEffect(() => {
    // Promise.all runs both requests at the same time and waits for both.
    Promise.all([fetchChannels(), fetchBlocks()])
      .then(([channelRows, blockRows]) => {
        setChannels(channelRows)
        setBlocks(blockRows)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const openChannel = channels.find((c) => c.id === openChannelId)

  if (loading) return <div className="app"><p className="muted">Loading…</p></div>
  if (error) return <div className="app"><p>Couldn't load the club: {error}</p></div>

  return (
    <div className="app">
      <header className="topbar">
        <button className="wordmark" onClick={() => setOpenChannelId(null)}>
          Winter Book Club
        </button>
        <span className="muted">Season 2026–27</span>
      </header>

      <main>
        {openChannel ? (
          <ChannelPage
            channel={openChannel}
            blocks={blocks.filter((b) => b.channelIds.includes(openChannel.id))}
            onBack={() => setOpenChannelId(null)}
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
