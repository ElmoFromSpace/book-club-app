import { useState } from 'react'
import type { Block, Channel } from '../types'
import BlockCard from './BlockCard'
import NewBlockForm from './NewBlockForm'

interface Props {
  channel: Channel
  blocks: Block[]
  onBack: () => void
  onChanged: () => void   // tell App to reload after something changes
  currentUserId: string   // the signed-in member, so blocks know if they're "mine"
  allChannels: Channel[]  // every channel, for connecting a block to others
}

export default function ChannelPage({ channel, blocks, onBack, onChanged, currentUserId, allChannels }: Props) {
  // Is the new-block form open?
  const [adding, setAdding] = useState(false)

  return (
    <section>
      <button className="back-link" onClick={onBack}>← All channels</button>
      <h1 className="page-title">{channel.title}</h1>
      <p className="channel-description">{channel.description}</p>
      <p className="muted">{channel.kind} · {blocks.length} blocks</p>

      <div className="channel-actions">
        {adding ? (
          <NewBlockForm
            channelId={channel.id}
            onSaved={() => {
              setAdding(false)
              onChanged()
            }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button className="button-outline" onClick={() => setAdding(true)}>+ Add block</button>
        )}
      </div>

      <div className="block-grid">
        {blocks.map((block) => (
          // `key` lets React tell list items apart when the list changes
          <BlockCard
            key={block.id}
            block={block}
            currentUserId={currentUserId}
            channelId={channel.id}
            allChannels={allChannels}
            onChanged={onChanged}
          />
        ))}
      </div>
    </section>
  )
}
