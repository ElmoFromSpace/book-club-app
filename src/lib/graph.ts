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

// Automatic layout, used for any box you haven't moved yourself. Each channel sits on top of its
// blocks like an org chart. Blocks go in an even number of columns, which leaves a gap down the
// middle for the lines to run through.
const CHANNEL_WIDTH = 200   // same as in index.css
const BLOCK_WIDTH = 180
const BLOCK_SPACING = 210   // from one block to the one beside it
const BLOCKS_TOP = 140
const ROW_HEIGHT = 190
const CHANNELS_PER_ROW = 5

export function buildNodes(channels: Channel[], blocks: Block[]): ClubNode[] {
  // Themes go right after their book. One channel on its own canvas has room for wider rows.
  const shown = new Set(channels.map((c) => c.id))
  const ordered = channels
    .filter((c) => !c.bookId || !shown.has(c.bookId))
    .flatMap((c) => [c, ...channels.filter((theme) => theme.bookId === c.id)])
  const across = channels.length === 1 ? 4 : 2
  const columnWidth = across * BLOCK_SPACING + 50

  const nodes: ClubNode[] = []
  let top = 0
  for (let start = 0; start < ordered.length; start += CHANNELS_PER_ROW) {
    let mostRows = 0
    ordered.slice(start, start + CHANNELS_PER_ROW).forEach((channel, i) => {
      const middle = i * columnWidth
      nodes.push({
        id: channel.id,
        type: 'channel',
        deletable: false,   // Backspace must never remove a box
        position: { x: middle - CHANNEL_WIDTH / 2, y: top },
        data: { channel },
      })

      // A block in several channels goes under the first one that's on this canvas.
      const mine = blocks.filter((b) => ordered.find((c) => b.channelIds.includes(c.id))?.id === channel.id)
      const columns = mine.length <= across ? mine.length : across   // a single row gets centered
      mine.forEach((block, n) => nodes.push({
        id: block.id,
        type: 'block',
        deletable: false,
        position: {
          x: middle + ((n % columns) - (columns - 1) / 2) * BLOCK_SPACING - BLOCK_WIDTH / 2,
          y: top + BLOCKS_TOP + Math.floor(n / columns) * ROW_HEIGHT,
        },
        data: { block },
      }))
      mostRows = Math.max(mostRows, Math.ceil(mine.length / across))
    })
    top += BLOCKS_TOP + mostRows * ROW_HEIGHT
  }
  return nodes
}

// One line per block-in-channel pair: a block in 3 channels gets 3 lines.
// Lines to channels that aren't on this canvas are left out.
// flatMap = map, then flatten the list of lists into one list. (You wrote this in step 6a.)
export function buildEdges(blocks: Block[], channels: Channel[]): Edge[] {
  const shown = new Set(channels.map((c) => c.id))
  return blocks.flatMap((block) =>
    block.channelIds.filter((id) => shown.has(id)).map((channelId) => ({
      id: `${block.id}-${channelId}`,
      type: 'smart',
      source: block.id,
      target: channelId,
    })),
  )
}

// One line from each theme to the book it belongs to.
export function buildThemeEdges(channels: Channel[]): Edge[] {
  const shown = new Set(channels.map((c) => c.id))
  return channels.flatMap((theme) => (theme.bookId && shown.has(theme.bookId)
    ? [{ id: `theme-${theme.id}`, type: 'smart', source: theme.id, target: theme.bookId, className: 'theme-edge' }]
    : []))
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

// How a block-to-block line looks: an arrowhead, and the CSS class 'link-edge' (dashed, see index.css).
export const LINK_STYLE = {
  type: 'smart',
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

// Which sides of two boxes a line should run between, like in Lucidchart: whichever way
// the boxes are further apart. Side by side -> right to left; stacked -> bottom to top.
export interface Box { x: number; y: number; width: number; height: number }
export interface LineEnds { from: SideName; to: SideName }
export type SideName = 'top' | 'right' | 'bottom' | 'left'

export function pickSides(a: Box, b: Box): LineEnds {
  const dx = b.x + b.width / 2 - (a.x + a.width / 2)
  const dy = b.y + b.height / 2 - (a.y + a.height / 2)
  // The empty space between the boxes in each direction (negative when they overlap that way)
  const gapX = Math.abs(dx) - (a.width + b.width) / 2
  const gapY = Math.abs(dy) - (a.height + b.height) / 2
  if (gapX > gapY) return dx > 0 ? { from: 'right', to: 'left' } : { from: 'left', to: 'right' }
  return dy > 0 ? { from: 'bottom', to: 'top' } : { from: 'top', to: 'bottom' }
}

// The middle of one side of a box
export function sidePoint(box: Box, side: SideName): Position {
  if (side === 'top') return { x: box.x + box.width / 2, y: box.y }
  if (side === 'bottom') return { x: box.x + box.width / 2, y: box.y + box.height }
  if (side === 'left') return { x: box.x, y: box.y + box.height / 2 }
  return { x: box.x + box.width, y: box.y + box.height / 2 }
}
