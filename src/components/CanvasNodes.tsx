import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { BlockNode, ChannelNode } from '../lib/graph'

// The components React Flow uses to draw each kind of box.
// A <Handle> is a connection point: lines attach to it. Channel lines go from a block's top
// handle up to a channel's bottom handle. Links between blocks leave from the bottom handle
// (id "link") and arrive at the other block's top one.

export function ChannelBox({ data }: NodeProps<ChannelNode>) {
  const { channel } = data
  return (
    <div className="canvas-channel">
      <div className="canvas-kind">{channel.kind}</div>
      <div className="canvas-channel-title">{channel.title}</div>
      <Handle type="target" position={Position.Bottom} />
    </div>
  )
}

export function BlockBox({ data }: NodeProps<BlockNode>) {
  const { block } = data
  return (
    <div className={`canvas-block ${block.type}`}>
      <Handle type="source" position={Position.Top} />
      <div className="canvas-block-content">
        {block.type === 'quote' ? `“${block.content}”` : block.content}
      </div>
      {block.title && <div className="canvas-block-title">{block.title}</div>}
      <div className="canvas-block-meta">{block.author}</div>
      <Handle type="source" id="link" position={Position.Bottom} />
    </div>
  )
}

// Tells React Flow which component draws which node `type`.
// Defined once, outside any component, so React Flow doesn't see a "new" object on every redraw.
export const nodeTypes = { channel: ChannelBox, block: BlockBox }
