import { useEffect, useState } from 'react'
import { Background, ConnectionLineType, ConnectionMode, Controls, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge, type OnConnectEnd, type ReactFlowInstance } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Block, BlockLink, Channel } from '../types'
import { connectBlock, createLink, deleteLink, disconnectBlock, fetchPositions, savePositions, type Position } from '../lib/api'
import { applyPositions, buildEdges, buildLinkEdges, buildNodes, buildThemeEdges, type ClubNode } from '../lib/graph'
import { edgeTypes, nodeTypes } from './CanvasNodes'
import ExpandedBlock from './ExpandedBlock'
import NewBlockForm from './NewBlockForm'

interface Props {
  clubId: string
  canvas: string            // which layout to load and save: 'club', or a channel's id
  canEditIntro: boolean     // only the club's owner can put blocks in the intro
  channels: Channel[]       // what to show: the whole club, or a single channel and its blocks
  blocks: Block[]
  links: BlockLink[]
  currentUserId: string
  onOpenChannel: (channelId: string) => void   // clicking a channel box opens it in the grid
  onChanged: () => void                        // call after a change, so the club's data reloads
}

// What's open on top of the canvas: an expanded block, or a form in the side panel. A "union type": exactly one of these shapes, and each
// carries only the data it needs (like a sealed interface with records in Java).
// After checking panel.mode === 'add', TypeScript knows panel.channelId and panel.at exist.
type Panel =
  | { mode: 'closed' }
  | { mode: 'add'; channelId: string; at: Position }   // new block for this channel, placed at `at`
  | { mode: 'expanded'; blockId: string; from: DOMRect | null }   // `from`: where its box is on screen
  | { mode: 'edit'; block: Block }

// Channels and blocks as boxes and lines: the whole club, or one channel on its own. Everyone sees the same boxes and lines, but
// where the boxes sit is personal: each member's layout is saved separately.
export default function CanvasView({ clubId, canvas, canEditIntro, channels, blocks, links, currentUserId, onOpenChannel, onChanged }: Props) {
  // useNodesState is React Flow's version of useState for the node list. It also gives
  // onNodesChange, which applies drags to the list so boxes follow the mouse.
  // useEdgesState is the same for the lines: it's what lets you select one by clicking.
  const [nodes, setNodes, onNodesChange] = useNodesState<ClubNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  // This member's saved layout. null = still loading.
  const [positions, setPositions] = useState<Map<string, Position> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [panel, setPanel] = useState<Panel>({ mode: 'closed' })

  // React Flow hands us this object once it's ready. We use it to convert mouse positions.
  const [flow, setFlow] = useState<ReactFlowInstance<ClubNode, Edge> | null>(null)

  useEffect(() => {
    fetchPositions(canvas)
      .then(setPositions)
      .catch((err) => {
        setError(`Couldn't load your layout: ${(err as Error).message}`)
        setPositions(new Map())   // carry on with the automatic layout
      })
  }, [canvas])

  // Build the boxes once the layout has loaded, and again whenever the club's data changes.
  useEffect(() => {
    if (!positions) return
    const automatic = buildNodes(channels, blocks)
    setNodes((current) => {
      // Boxes already on screen stay exactly where they are. (`positions` was loaded when the
      // canvas opened, so it doesn't know about boxes you've moved since.)
      const onScreen = new Map(current.map((node) => [node.id, node.position]))
      return applyPositions(applyPositions(automatic, positions), onScreen)
    })
  }, [channels, blocks, positions, setNodes])

  // Redraw the lines whenever the blocks (and so their connections) or the links change.
  useEffect(() => {
    setEdges([...buildThemeEdges(channels), ...buildEdges(blocks, channels), ...buildLinkEdges(links)])
  }, [channels, blocks, links, setEdges])

  // React Flow calls this when you let go of the box(es) you were dragging.
  // `moved` is the list of boxes that moved. (You wrote this in step 6b.)
  async function handleDragStop(moved: ClubNode[]) {
    setError(null)

    try {
      await savePositions(canvas, moved)
    } catch(err) {
        setError(`couldn't save your layout: ${(err as Error).message}`)
    }
  }

  const isBlock = (id: string) => blocks.some((b) => b.id === id)
  const canAddTo = (channelId: string) =>
    canEditIntro || channels.find((c) => c.id === channelId)?.kind !== 'intro'

  // A block-channel line can be drawn starting from either end. Flip it so the block comes first.
  const blockFirst = (line: Connection | Edge) =>
    !isBlock(line.source) && isBlock(line.target)
      ? { source: line.target, target: line.source }
      : { source: line.source, target: line.target }

  // A line was drawn from one block to another, or such a line was deleted.
  async function handleLink(from: string, to: string) {
    setError(null)
    try {
      await createLink(from, to)
      onChanged()
    } catch (err) {
      setError(`couldn't link those blocks: ${(err as Error).message}`)
    }
  }

  async function handleUnlink(from: string, to: string) {
    setError(null)
    try {
      await deleteLink(from, to)
      onChanged()
    } catch (err) {
      setError(`couldn't remove that link: ${(err as Error).message}`)
    }
  }

  // React Flow asks this while you drag a line: may it end here?
  // Block to block: any two different blocks that aren't linked in this direction yet.
  // Block to channel: only your own block, and only a channel it isn't in yet.
  function canConnect(drawn: Connection | Edge) {
    const line = blockFirst(drawn)
    if (isBlock(line.source) && isBlock(line.target)) {
      return line.source !== line.target
        && !links.some((l) => l.from === line.source && l.to === line.target)
    }
    const block = blocks.find((b) => b.id === line.source)
    const isChannel = channels.some((c) => c.id === line.target)
    return block?.authorId === currentUserId && isChannel && canAddTo(line.target) && !block.channelIds.includes(line.target)
  }

  // A line was drawn from a block to a channel: save it, then reload, which draws the line.
  // (You wrote this in step 6c.)
  async function handleConnect(blockId: string, channelId: string) {
    setError(null)

    try {
      await connectBlock(blockId, channelId)
      onChanged()
    } catch(err) {
        setError(`couldn't connect your block: ${(err as Error).message}`)
    }
  }

  // A line was selected and Backspace/Delete was pressed. A block must stay in at least one
  // channel, as in ConnectPanel. (You wrote this in step 6c.)
  async function handleDisconnect(blockId: string, channelId: string) {
    const block = blocks.find((b) => b.id === blockId)

    if (block?.channelIds.length === 1) {
      setError(`a block has to stay in at least one channel`)
      return
    }

    setError(null)

    try {
      await disconnectBlock(blockId, channelId)
      onChanged()
    } catch (err) {
        setError(`couldn't disconnect your block: ${(err as Error).message}`)
    }

  }

  // React Flow asks this before deleting anything. We always answer "false" (don't touch the
  // screen): handleDisconnect changes the database, and the reload then removes the line.
  // That way the canvas never shows something that isn't true.
  async function handleBeforeDelete({ edges: selected }: { edges: Edge[] }) {
    if (selected.length > 1) setError('Select one line at a time to disconnect it.')
    else if (selected.length === 1) {
      const { source, target } = selected[0]
      if (!isBlock(source)) setError("to change a theme's book, open the theme and choose edit")
      else if (isBlock(target)) handleUnlink(source, target)
      else handleDisconnect(source, target)
    }
    return false
  }

  // React Flow calls this whenever you let go of a line you were drawing, wherever that is.
  // If it started at a channel and ended on empty canvas, that means "new block here".
  const handleConnectEnd: OnConnectEnd = (event, line) => {
    if (!flow || line.fromNode?.type !== 'channel' || line.toNode) return
    if (!canAddTo(line.fromNode.id)) return
    const pointer = 'changedTouches' in event ? event.changedTouches[0] : event   // touch or mouse
    const under = document.elementFromPoint(pointer.clientX, pointer.clientY)
    if (!under?.closest('.react-flow') || under.closest('.react-flow__node')) return

    // Mouse positions are in screen pixels; boxes use canvas positions, which ignore zoom and pan.
    const spot = flow.screenToFlowPosition({ x: pointer.clientX, y: pointer.clientY })
    handleDropOnEmpty(line.fromNode.id, { x: spot.x - 90, y: spot.y })   // 90 = half a box, to center it
  }

  // A line was dragged from a channel and dropped on empty canvas at `at`: open the add form.
  // (You wrote these three in step 6c.)
  function handleDropOnEmpty(channelId: string, at: Position) {
    setError(null)
    setPanel({ mode: 'add', channelId, at })
  }

  // A block was clicked: expand it, growing out of its box.
  function handleBlockClick(block: Block, at: Element | null) {
    setError(null)
    setPanel({ mode: 'expanded', blockId: block.id, from: at?.getBoundingClientRect() ?? null })
  }

  // Looked up fresh each time, so it shows the newest version after a reload.
  const expanded = panel.mode === 'expanded' ? blocks.find((b) => b.id === panel.blockId) : undefined

  // The form saved. A new block also gets its spot saved: on screen (with a COPY of the Map,
  // because React only notices new objects) and in the database.
  async function handleSaved(newBlockId?: string) {
    if (panel.mode === 'add' && newBlockId) {
      setPositions(new Map(positions).set(newBlockId, panel.at))

      try {
        await savePositions(canvas, [{ id: newBlockId, position: panel.at }])
      } catch (err) {
          setError(`your block was added, but its position wasn't saved: ${(err as Error).message}`)
      }
    }

    setPanel({ mode: 'closed' })
    onChanged()
  }

  if (!positions) return <p className="muted">loading…</p>

  return (
    <div className="canvas-wrap">
      {error && <p className="form-error canvas-error">{error}</p>}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        isValidConnection={canConnect}
        onInit={setFlow}
        onConnectEnd={handleConnectEnd}
        onConnect={(drawn) => {
          const line = blockFirst(drawn)
          if (isBlock(line.target)) handleLink(line.source, line.target)
          else handleConnect(line.source, line.target)
        }}
        connectionMode={ConnectionMode.Loose}   // allow dot-to-dot between blocks; canConnect decides
        onBeforeDelete={handleBeforeDelete}
        deleteKeyCode={['Backspace', 'Delete']}
        onNodeDragStop={(_event, _node, moved) => handleDragStop(moved)}
        onSelectionDragStop={(_event, moved) => handleDragStop(moved)}   // several boxes at once
        onNodeClick={(event, node) => {
          if (node.type === 'channel') onOpenChannel(node.id)
          else handleBlockClick(node.data.block, (event.target as Element).closest('.react-flow__node'))
        }}
        fitView                    // zoom so everything fits when it first appears...
        fitViewOptions={{ minZoom: window.innerWidth <= 600 ? 0.5 : undefined }}   // ...but stay readable on a phone
        minZoom={0.2}
      >
        <Background gap={24} size={1} color="#3a3a3a" />
        <Controls showInteractive={false} />
      </ReactFlow>

      {/* Phones have no Backspace key, so a selected line gets a button (hidden when there's a mouse) */}
      {panel.mode === 'closed' && edges.some((e) => e.selected) && (
        <button className="button-outline canvas-remove" onClick={() => handleBeforeDelete({ edges: edges.filter((e) => e.selected) })}>
          remove this line
        </button>
      )}

      {panel.mode === 'expanded' && expanded && (
        <ExpandedBlock
          block={expanded}
          from={panel.from}
          currentUserId={currentUserId}
          onEdit={() => setPanel({ mode: 'edit', block: expanded })}
          onClose={() => setPanel({ mode: 'closed' })}
          onChanged={onChanged}
        />
      )}

      {/* key: a different key makes React build a fresh form, so switching blocks never
          leaves the previous block's text in the fields */}
      {(panel.mode === 'add' || panel.mode === 'edit') && (
        <aside className="canvas-panel">
          <p className="muted">
            {panel.mode === 'edit'
              ? 'edit block'
              : `new block in ${channels.find((c) => c.id === panel.channelId)?.title}`}
          </p>
          <NewBlockForm
            clubId={clubId}
            key={panel.mode === 'edit' ? panel.block.id : `${panel.channelId}-${panel.at.x}-${panel.at.y}`}
            channelId={panel.mode === 'edit' ? panel.block.channelIds[0] : panel.channelId}
            existing={panel.mode === 'edit' ? panel.block : undefined}
            onSaved={handleSaved}
            onCancel={() => setPanel({ mode: 'closed' })}
          />
        </aside>
      )}
    </div>
  )
}
