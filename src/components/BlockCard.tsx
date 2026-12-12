import type { Block } from '../types'
import { deleteBlock } from '../lib/api'
import { useState } from 'react'

interface Props {
  block: Block
  currentUserId: string   // the signed-in member
  onDeleted: () => void   // call after deleting, so the page reloads
}

// One block in the grid. (You wrote this in Milestone 2.)
// Your own blocks get a Delete link with an inline Yes/No confirmation (Milestone 5).

export default function BlockCard({ block, currentUserId, onDeleted }: Props) {
  const isMine = block.authorId === currentUserId
  const [confirming, setConfirming] = useState(false)

  async function handleDelete() {
    try {
      await deleteBlock(block.id)
      onDeleted()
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
        <button className="text-button block-delete" onClick={() => setConfirming(true)}>delete</button>
      ))}
    </div>
  )
}
