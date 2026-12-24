import type { Block, Channel } from '../types'
import { deleteBlock } from '../lib/api'
import { useState } from 'react'
import NewBlockForm from './NewBlockForm'
import ConnectPanel from './ConnectPanel'

interface Props {
  block: Block
  currentUserId: string   // the signed-in member
  clubId: string
  channelId: string       // the channel this grid is showing (the form needs it)
  allChannels: Channel[]  // every channel, for the connect panel
  onChanged: () => void   // call after editing, connecting or deleting, so the page reloads
}

// One block in the grid. (You wrote this in Milestone 2.)
// Your own blocks get Edit, Connect and Delete links; Delete asks Yes/No first (Milestone 5).

export default function BlockCard({ block, currentUserId, clubId, channelId, allChannels, onChanged }: Props) {
  const isMine = block.authorId === currentUserId
  const [confirming, setConfirming] = useState(false)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [connecting, setConnecting] = useState(false)

  // "in 1 channel" / "in 3 channels", like Are.na's connection count
  const n = block.channelIds.length
  const channelCount = `in ${n} ${n === 1 ? 'channel' : 'channels'}`

  // While editing, the whole block is replaced by your form, filled in with its values.
  // The "editing" class makes it stretch across the full grid row so the form has room.
  if (editing) {
    return (
      <div className="block editing">
        <NewBlockForm
          clubId={clubId}
          existing={block}
          channelId={channelId}
          onSaved={() => {
            setEditing(false)
            onChanged()
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    )
  }

  async function handleDelete() {
    try {
      await deleteBlock(block.id)
      onChanged()
    } catch (err) {
        setError((err as Error).message)
    } 
  }

  let inner

  if (block.type === 'quote') {
    inner = (
      <>
        “{block.content}”
        <div className="block-source">{block.source}</div>
      </>
    )
  } else if (block.type === 'link') {
    inner = (
      <>
        {block.content}
        <a className="block-url" href={block.url ?? undefined} target="_blank" rel="noreferrer">{block.url}</a>
      </>)
  } else {
    inner = block.content
  }

  return (
    <div className="block">
      <div className={`block-box ${block.type}`}>{inner}</div>
      {block.title && <div className="block-caption">{block.title}</div>}
      <div className="block-meta">{block.author} · {block.createdAt} · {channelCount}</div>
      {connecting && (
        <ConnectPanel
          block={block}
          channels={allChannels}
          onChanged={onChanged}
          onClose={() => setConnecting(false)}
        />
      )}
      {error && <p className="form-error">{error}</p>}
      {isMine && !connecting && (confirming ? (
        <div className="block-confirm">
          delete?
          <button className="text-button danger" onClick={handleDelete}>YES</button>
          <button className="text-button" onClick={() => setConfirming(false)}>NO</button>
        </div>
      ) : (
        <div className="block-actions">
          <button className="text-button" onClick={() => setEditing(true)}>edit</button>
          <button className="text-button" onClick={() => setConnecting(true)}>connect</button>
          <button className="text-button" onClick={() => setConfirming(true)}>delete</button>
        </div>
      ))}
    </div>
  )
}
