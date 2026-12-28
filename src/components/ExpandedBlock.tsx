import { useEffect, useLayoutEffect, useRef } from 'react'
import type { Block } from '../types'
import BlockContent from './BlockContent'
import Comments from './Comments'

interface Props {
  block: Block
  from: DOMRect | null    // where its box is on the screen, so it can grow out of it
  currentUserId: string
  onEdit: () => void
  onClose: () => void
  onChanged: () => void
}

// A canvas block opened up: the full text, and its comments. Close it with ×, Escape, or a click beside it.
export default function ExpandedBlock({ block, from, currentUserId, onEdit, onClose, onChanged }: Props) {
  const card = useRef<HTMLDivElement>(null)

  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [])

  useLayoutEffect(() => {
    const el = card.current
    if (!el) return
    el.focus({ preventScroll: true })
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const to = el.getBoundingClientRect()
    const x = from.x + from.width / 2 - (to.x + to.width / 2)
    const y = from.y + from.height / 2 - (to.y + to.height / 2)
    el.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})`, opacity: 0.4 }, { transform: 'none', opacity: 1 }],
      { duration: 260, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    )
  }, [from])

  return (
    <div className="expanded-shade" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="expanded-block" ref={card} tabIndex={-1} role="dialog" aria-label={block.title ?? 'block'}>
        <div className="expanded-bar">
          <span className="block-meta">{block.author} · {block.createdAt}</span>
          <span>
            {block.authorId === currentUserId && <button className="text-button" onClick={onEdit}>edit</button>}
            <button className="expanded-close" aria-label="close" onClick={onClose}>×</button>
          </span>
        </div>
        {block.title && <h2>{block.title}</h2>}
        <div className={`expanded-content ${block.type}`}><BlockContent block={block} /></div>
        <Comments blockId={block.id} currentUserId={currentUserId} onChanged={onChanged} />
      </div>
    </div>
  )
}
