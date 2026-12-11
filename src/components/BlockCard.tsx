import type { Block } from '../types'

interface Props {
  block: Block
}



// YOUR TURN: this component draws one block in the grid.
//
// Target HTML shape (the CSS in index.css is already written for these class names):
//
//   <div class="block">
//     <div class="block-box TYPE">        <- TYPE is block.type: "text", "quote" or "link"
//       ...what goes inside depends on the type, see below...
//     </div>
//     <div class="block-caption">TITLE</div>   <- only if block.title exists
//     <div class="block-meta">AUTHOR · DATE</div>
//   </div>
//
// Inside the box:
//   text  -> just block.content
//   quote -> “block.content” in curly quotes, then <div class="block-source"> with block.source
//   link  -> block.content, then an <a class="block-url"> to block.url (open in a new tab)
//
// Hints:
//   - In JSX, `class` is written `className`.
//   - Put JS expressions in curly braces: {block.author}
//   - "Only if it exists": {block.title && <div>...</div>}
//   - Different content per type: an if/else before the return, or a ternary
//     like {block.type === 'quote' ? (...) : (...)}
//   - Template strings work for class names: className={`block-box ${block.type}`}

export default function BlockCard({ block }: Props) {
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
    </div>
  )
}
