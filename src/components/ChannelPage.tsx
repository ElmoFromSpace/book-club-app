import { useState } from 'react'
import type { Block, BlockLink, Channel } from '../types'
import { deleteChannel } from '../lib/api'
import BlockCard from './BlockCard'
import CanvasView from './CanvasView'
import ChannelForm from './ChannelForm'
import NewBlockForm from './NewBlockForm'

interface Props {
  clubId: string
  channel: Channel
  blocks: Block[]         // the blocks in this channel
  links: BlockLink[]
  allChannels: Channel[]  // every channel, for connecting a block to others
  currentUserId: string   // the signed-in member, so blocks know if they're "mine"
  isOwner: boolean        // of the club: only they can add to the intro
  onBack: () => void
  onNotes: () => void     // open your notebook at this channel
  onChanged: () => void   // reload after something changes
}

// The inside of an open channel. Its background scene is drawn behind it by OpenBook.
export default function ChannelPage({
  clubId, channel, blocks, links, allChannels, currentUserId, isOwner, onBack, onNotes, onChanged,
}: Props) {
  const [view, setView] = useState<'blocks' | 'canvas'>('blocks')
  const [adding, setAdding] = useState(false)       // is the new-block form open?
  const [editing, setEditing] = useState(false)     // editing or deleting the channel itself:
  const [confirming, setConfirming] = useState(false)   // only for whoever made it
  const [error, setError] = useState<string | null>(null)

  const isMine = channel.createdBy === currentUserId
  const canAdd = channel.kind !== 'intro' || isOwner
  const book = allChannels.find((c) => c.id === channel.bookId)
  const themes = allChannels.filter((c) => c.bookId === channel.id)
  // Your blocks can go in any channel, except the intro when it isn't yours
  const connectable = allChannels.filter((c) => c.kind !== 'intro' || isOwner || channel.kind === 'intro')
  const inHere = new Set(blocks.map((b) => b.id))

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
    <section className={view === 'canvas' ? 'channel-page on-canvas' : 'channel-page'}>
      <nav className="channel-nav">
        <button className="text-button" onClick={onBack}>← close the book</button>
        <span className="view-switch">
          <button className={view === 'blocks' ? 'selected' : ''} onClick={() => setView('blocks')}>blocks</button>
          <button className={view === 'canvas' ? 'selected' : ''} onClick={() => setView('canvas')}>canvas</button>
          <button onClick={onNotes}>my notes</button>
        </span>
      </nav>

      <header className="channel-plate">
        {editing ? (
          <ChannelForm
            clubId={clubId}
            books={allChannels.filter((c) => c.kind === 'book')}
            existing={channel}
            onSaved={() => { setEditing(false); onChanged() }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <h1 className="page-title">{channel.title}</h1>
            {channel.description && <p className="channel-description">{channel.description}</p>}
            <p className="muted">
              {channel.kind}{book && ` from ${book.title}`} · {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}
              {themes.length > 0 && ` · themes: ${themes.map((t) => t.title).join(', ')}`}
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
                    {/* Only an empty channel that no theme belongs to can be deleted */}
                    {blocks.length === 0 && themes.length === 0 && (
                      <button className="text-button" onClick={() => setConfirming(true)}>delete</button>
                    )}
                  </>
                )}
              </p>
            )}
            {error && <p className="form-error">{error}</p>}
          </>
        )}
      </header>

      {view === 'canvas' ? (
        <CanvasView
          clubId={clubId}
          canvas={channel.id}
          canEditIntro={isOwner}
          channels={[channel]}
          blocks={blocks}
          links={links.filter((l) => inHere.has(l.from) && inHere.has(l.to))}
          currentUserId={currentUserId}
          onOpenChannel={() => {}}   // you're already in it
          onChanged={onChanged}
        />
      ) : (
        <>
          {canAdd && (
            <div className="channel-actions">
              {adding ? (
                <NewBlockForm
                  clubId={clubId}
                  channelId={channel.id}
                  onSaved={() => { setAdding(false); onChanged() }}
                  onCancel={() => setAdding(false)}
                />
              ) : (
                <button className="button-outline" onClick={() => setAdding(true)}>+ add block</button>
              )}
            </div>
          )}
          <div className={channel.kind === 'intro' ? 'block-grid intro' : 'block-grid'}>
            {blocks.map((block) => (
              // `key` lets React tell list items apart when the list changes
              <BlockCard
                key={block.id}
                block={block}
                currentUserId={currentUserId}
                clubId={clubId}
                channelId={channel.id}
                allChannels={connectable}
                onChanged={onChanged}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
