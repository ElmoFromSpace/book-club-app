import { useState } from 'react'
import type { Block, Channel } from '../types'
import BlockCard from './BlockCard'
import NewBlockForm from './NewBlockForm'
import ChannelForm from './ChannelForm'
import { deleteChannel } from '../lib/api'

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

  // Editing or deleting the channel itself: only for whoever made it.
  const isMine = channel.createdBy === currentUserId
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    setError(null)
    try {
      await deleteChannel(channel.id)
      onBack()
      onChanged()
    } catch (err) {
      setError((err as Error).message)
      setConfirming(false)
    }
  }

  return (
    <section>
      <button className="back-link" onClick={onBack}>← All channels</button>
      {editing ? (
        <ChannelForm
          existing={channel}
          onSaved={() => {
            setEditing(false)
            onChanged()
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <h1 className="page-title">{channel.title}</h1>
          <p className="channel-description">{channel.description}</p>
          <p className="muted">
            {channel.kind} · {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}
          </p>
          {isMine && (
            <p className="channel-tools">
              {confirming ? (
                <>
                  delete this channel?
                  <button className="text-button danger" onClick={handleDelete}>yes</button>
                  <button className="text-button" onClick={() => setConfirming(false)}>no</button>
                </>
              ) : (
                <>
                  <button className="text-button" onClick={() => setEditing(true)}>edit</button>
                  {/* Only an empty channel can be deleted, so the button only shows then */}
                  {blocks.length === 0 && (
                    <button className="text-button" onClick={() => setConfirming(true)}>delete</button>
                  )}
                </>
              )}
            </p>
          )}
          {error && <p className="form-error">{error}</p>}
        </>
      )}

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
