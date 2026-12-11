import type { Block, Channel } from '../types'
import BlockCard from './BlockCard'

interface Props {
  channel: Channel
  blocks: Block[]
  onBack: () => void
}

export default function ChannelPage({ channel, blocks, onBack }: Props) {
  return (
    <section>
      <button className="back-link" onClick={onBack}>← All channels</button>
      <h1 className="page-title">{channel.title}</h1>
      <p className="channel-description">{channel.description}</p>
      <p className="muted">{channel.kind} · {blocks.length} blocks</p>

      <div className="block-grid">
        {blocks.map((block) => (
          // `key` lets React tell list items apart when the list changes
          <BlockCard key={block.id} block={block} />
        ))}
      </div>
    </section>
  )
}
