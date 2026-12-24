import { useState } from 'react'
import type { Block, Channel } from '../types'
import ChannelForm from './ChannelForm'

// Props are the inputs to a component, like a function's parameters.
interface Props {
  clubId: string
  channels: Channel[]
  blocks: Block[]
  onOpen: (channelId: string) => void  // a function passed down from ClubView
  onChanged: () => void                // reload after a channel is added
}

// Every channel: the intro first, then each book with its themes tucked underneath.
export default function ChannelIndex({ clubId, channels, blocks, onOpen, onChanged }: Props) {
  const [adding, setAdding] = useState(false)
  const books = channels.filter((c) => c.kind === 'book')
  const ordered = [
    ...channels.filter((c) => c.kind === 'intro'),
    ...books.flatMap((book) => [book, ...channels.filter((c) => c.bookId === book.id)]),
  ]

  return (
    <section>
      <div className="page-head">
        <h1 className="page-title">channels</h1>
        {!adding && <button className="button-outline" onClick={() => setAdding(true)}>+ new channel</button>}
      </div>
      {adding && (
        <ChannelForm
          clubId={clubId}
          books={books}
          onSaved={(newChannelId) => {
            setAdding(false)
            onChanged()
            if (newChannelId) onOpen(newChannelId)   // go straight to the new channel
          }}
          onCancel={() => setAdding(false)}
        />
      )}

      <ul className="channel-list">
        {ordered.map((channel) => {
          const count = blocks.filter((b) => b.channelIds.includes(channel.id)).length
          return (
            <li key={channel.id}>
              <button className={`channel-row ${channel.kind}`} onClick={() => onOpen(channel.id)}>
                <span>
                  <span className="channel-row-title">{channel.title}</span>
                  {channel.description && <span className="muted channel-row-note">{channel.description}</span>}
                </span>
                <span className="muted">
                  {channel.kind} · {count} {count === 1 ? 'block' : 'blocks'}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
