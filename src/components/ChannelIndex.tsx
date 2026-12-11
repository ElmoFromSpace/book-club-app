import type { Block, Channel } from '../types'

// Props are the inputs to a component, like a function's parameters.
interface Props {
  channels: Channel[]
  blocks: Block[]
  onOpen: (channelId: string) => void  // a function passed down from App
}

export default function ChannelIndex({ channels, blocks, onOpen }: Props) {
  return (
    <section>
      <h1 className="page-title">Channels</h1>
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
