import type { Block } from '../types'

// What a block says, in full. Shared by the grid and the expanded view on the canvas.
export default function BlockContent({ block }: { block: Block }) {
  if (block.type === 'quote') {
    return (
      <>
        “{block.content}”
        <div className="block-source">{block.source}</div>
      </>
    )
  }
  if (block.type === 'link') {
    return (
      <>
        {block.content}
        <a className="block-url" href={block.url ?? undefined} target="_blank" rel="noreferrer">{block.url}</a>
      </>
    )
  }
  return block.content
}
