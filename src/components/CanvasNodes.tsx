import { BaseEdge, getSmoothStepPath, Handle, Position, useInternalNode, type EdgeProps, type NodeProps } from '@xyflow/react'
import { pickSides, sidePoint, type BlockNode, type Box, type ChannelNode, type SideName } from '../lib/graph'
import { commentLabel } from '../lib/labels'

const SIDES: Record<SideName, Position> = {
  top: Position.Top, right: Position.Right, bottom: Position.Bottom, left: Position.Left,
}

// A dot in the middle of every side. A <Handle> is a connection point: you can start or end a
// line at any of them. Once drawn, the line picks its own sides (see SmartEdge).
function Dots() {
  return (Object.keys(SIDES) as SideName[]).map((side) => (
    <Handle key={side} id={side} type="source" position={SIDES[side]} />
  ))
}

export function ChannelBox({ data }: NodeProps<ChannelNode>) {
  const { channel } = data
  return (
    <div className={`canvas-channel ${channel.kind}`}>
      <div className="canvas-kind">{channel.kind}</div>
      <div className="canvas-channel-title">{channel.title}</div>
      <Dots />
    </div>
  )
}

export function BlockBox({ data }: NodeProps<BlockNode>) {
  const { block } = data
  return (
    <div className={`canvas-block ${block.type}`}>
      <div className="canvas-block-content">
        {block.type === 'quote' ? `“${block.content}”` : block.content}
      </div>
      {block.title && <div className="canvas-block-title">{block.title}</div>}
      <div className="canvas-block-meta">{block.author}{block.commentCount > 0 && ` · ${commentLabel(block.commentCount)}`}</div>
      <Dots />
    </div>
  )
}

// A line that always leaves and arrives at the sides that face each other. useInternalNode
// gives the box's live position, so the line re-routes itself while you drag.
function SmartEdge({ id, source, target, markerEnd }: EdgeProps) {
  const a = useInternalNode(source)
  const b = useInternalNode(target)
  if (!a || !b) return null

  const boxOf = (node: typeof a): Box => ({
    ...node.internals.positionAbsolute,
    width: node.measured.width ?? 0,
    height: node.measured.height ?? 0,
  })
  const [boxA, boxB] = [boxOf(a), boxOf(b)]
  const { from, to } = pickSides(boxA, boxB)
  const start = sidePoint(boxA, from)
  const end = sidePoint(boxB, to)

  // A line to a channel turns just before its block, so it runs down the gap between the
  // blocks above. Other lines turn halfway, which is what React Flow does by itself.
  const toChannel = a.type === 'block' && b.type === 'channel'
  const turn = toChannel && from === 'top' ? { centerY: start.y - 18 } : {}

  const [path] = getSmoothStepPath({
    ...turn,
    sourceX: start.x, sourceY: start.y, sourcePosition: SIDES[from],
    targetX: end.x, targetY: end.y, targetPosition: SIDES[to],
    borderRadius: 10,
  })
  return <BaseEdge id={id} path={path} markerEnd={markerEnd} />
}

// Tells React Flow which component draws which node or edge `type`.
// Defined once, outside any component, so React Flow doesn't see a "new" object on every redraw.
export const nodeTypes = { channel: ChannelBox, block: BlockBox }
export const edgeTypes = { smart: SmartEdge }
