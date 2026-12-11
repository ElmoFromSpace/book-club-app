import { useState } from 'react'
import { channels, blocks } from './data'
import ChannelIndex from './components/ChannelIndex'
import ChannelPage from './components/ChannelPage'

function App() {
  // Which channel is open. null means "show the list of all channels".
  const [openChannelId, setOpenChannelId] = useState<string | null>(null)

  const openChannel = channels.find((c) => c.id === openChannelId)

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
