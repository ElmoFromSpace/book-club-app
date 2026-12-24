import { useState } from 'react'
import type { Block, Channel } from '../types'
import ChannelForm from './ChannelForm'

// Props are the inputs to a component, like a function's parameters.
interface Props {
  channels: Channel[]
  blocks: Block[]
  onOpen: (channelId: string) => void  // a function passed down from App
  onChanged: () => void                // tell App to reload after a channel is added
}

export default function ChannelIndex({ channels, blocks, onOpen, onChanged }: Props) {
  const [adding, setAdding] = useState(false)

  return (
    <section>
      <h1 className="page-title">Channels</h1>

      <div className="channel-actions">
        {adding ? (
          <ChannelForm
            onSaved={(newChannelId) => {
              setAdding(false)
              onChanged()
              if (newChannelId) onOpen(newChannelId)   // go straight to the new channel
            }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button className="button-outline" onClick={() => setAdding(true)}>+ New channel</button>
        )}
      </div>

      <ul className="channel-list">
        {/* .map() turns each channel object into a row of UI */}
        {channels.map((channel) => {
          const count = blocks.filter((b) => b.channelIds.includes(channel.id)).length
          return (
            <li key={channel.id}>
              <button className="channel-row" onClick={() => onOpen(channel.id)}>
                <span className="channel-row-title">{channel.title}</span>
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
