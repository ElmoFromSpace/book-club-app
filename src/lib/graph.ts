import { MarkerType, type Edge, type Node } from '@xyflow/react'
import type { Block, BlockLink, Channel } from '../types'
import type { Position } from './api'

// Turning the club's data into what React Flow draws.
//
// React Flow knows nothing about books or blocks. It wants two plain lists:
//   nodes: the boxes.  Each needs an id, a type (which component draws it),
//          a position {x, y} in pixels, and a `data` object handed to that component.
//   edges: the lines.  Each needs its own id, plus a `source` and a `target` node id.
// (Docs: https://reactflow.dev/learn/concepts/terms-and-definitions)
//
// Node<Data, Type> is a generic type, like List<String> in Java: it says what `data` holds.
export type ChannelNode = Node<{ channel: Channel }, 'channel'>
export type BlockNode = Node<{ block: Block }, 'block'>
export type ClubNode = ChannelNode | BlockNode   // "either kind of box"

// Automatic layout, used for any box you haven't moved yourself:
// channels in a row along the top, each block in a column under its first channel.
export const COLUMN_WIDTH = 300
const BLOCKS_TOP = 170
const ROW_HEIGHT = 200

export function buildBlockNodes(channels: Channel[], blocks: Block[]): BlockNode[] {
  // Map is Python's dict / Java's HashMap: channel id -> its column number (0, 1, 2, ...)
  const columnOf = new Map(channels.map((c, i) => [c.id, i]))
  const blocksInColumn = new Map<number, number>()   // column -> how many blocks placed so far

  return blocks.map((block) => {
    const column = columnOf.get(block.channelIds[0]) ?? 0
    const row = blocksInColumn.get(column) ?? 0
    blocksInColumn.set(column, row + 1)

    return {
      id: block.id,
      type: 'block',
      deletable: false,   // Backspace must never remove a box
      position: { x: column * COLUMN_WIDTH, y: BLOCKS_TOP + row * ROW_HEIGHT },
      data: { block },
    }
  })
}

// One box per channel, in a row along the top. (You wrote this in step 6a.)
export function buildChannelNodes(channels: Channel[]): ChannelNode[] {
  return channels.map((channel, i) => ({
    id: channel.id,
    type: 'channel',
    deletable: false,   // Backspace must never remove a box
    position: {
      x: i * COLUMN_WIDTH,
      y: 0,
    },
    data: {channel},
  }))
    
}

// One line per block-in-channel pair: a block in 3 channels gets 3 lines.
// flatMap = map, then flatten the list of lists into one list. (You wrote this in step 6a.)
export function buildEdges(blocks: Block[]): Edge[] {
  return blocks.flatMap((block) =>
    block.channelIds.map((channelId) => ({
      id: `${block.id}-${channelId}`,
      source: block.id,
      target: channelId,
    })),

  )
}

// Move each box to its saved spot, if it has one. Boxes you've never moved keep the
// automatic position. (You wrote this in step 6b.)
export function applyPositions(nodes: ClubNode[], positions: Map<string, Position>): ClubNode[] {
  return nodes.map((node) => {
    const saved = positions.get(node.id)

    if (saved != null) {
      return { ...node, position: saved }
    }

    return node

  })
}

// How a block-to-block line looks: leaves from the bottom dot, has an arrowhead,
// and gets the CSS class 'link-edge' (dashed, see index.css).
export const LINK_STYLE = {
  sourceHandle: 'link',
  className: 'link-edge',
  markerEnd: { type: MarkerType.ArrowClosed, color: '#7aa2f7' },
}

// One line per link between two blocks. (You wrote this in step 6d.)
export function buildLinkEdges(links: BlockLink[]): Edge[] {
  return links.map((link) => ({
    id: `${link.from}-${link.to}`,
    source: link.from,
    target: link.to,
    ...LINK_STYLE,
  }))


}
