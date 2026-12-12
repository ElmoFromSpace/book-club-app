import type { Block } from '../types'
import { deleteBlock } from '../lib/api'
import { useState } from 'react'
import NewBlockForm from './NewBlockForm'

interface Props {
  block: Block
  currentUserId: string   // the signed-in member
  channelId: string       // the channel this grid is showing (the form needs it)
  onChanged: () => void   // call after editing or deleting, so the page reloads
}

// One block in the grid. (You wrote this in Milestone 2.)
// Your own blocks get Edit and Delete links; Delete asks Yes/No first (Milestone 5).

export default function BlockCard({ block, currentUserId, channelId, onChanged }: Props) {
  const isMine = block.authorId === currentUserId
  const [confirming, setConfirming] = useState(false)
  const [editing, setEditing] = useState(false)

  // While editing, the whole block is replaced by your form, filled in with its values.
  // The "editing" class makes it stretch across the full grid row so the form has room.
  if (editing) {
    return (
      <div className="block editing">
        <NewBlockForm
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
        alert((err as Error).message)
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
      <div className="block-meta">{block.author} · {block.createdAt}</div>
      {isMine && (confirming ? (
        <div className="block-confirm">
          delete?
          <button className="text-button danger" onClick={handleDelete}>YES</button>
          <button className="text-button" onClick={() => setConfirming(false)}>NO</button>
        </div>
      ) : (
        <div className="block-actions">
          <button className="text-button" onClick={() => setEditing(true)}>edit</button>
          <button className="text-button" onClick={() => setConfirming(true)}>delete</button>
        </div>
      ))}
    </div>
  )
}
