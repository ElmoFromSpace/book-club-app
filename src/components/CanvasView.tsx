import { useEffect, useState } from 'react'
import { Background, Controls, ReactFlow, useEdgesState, useNodesState, type Connection, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Block, Channel } from '../types'
import { connectBlock, disconnectBlock, fetchPositions, savePositions, type Position } from '../lib/api'
import { applyPositions, buildBlockNodes, buildChannelNodes, buildEdges, type ClubNode } from '../lib/graph'
import { nodeTypes } from './CanvasNodes'

interface Props {
  channels: Channel[]
  blocks: Block[]
  currentUserId: string
  onOpenChannel: (channelId: string) => void   // clicking a channel box opens it in the grid
  onChanged: () => void                        // call after a change, so the club's data reloads
}

// The whole club as boxes and lines. Everyone sees the same boxes and lines, but
// where the boxes sit is personal: each member's layout is saved separately.
export default function CanvasView({ channels, blocks, currentUserId, onOpenChannel, onChanged }: Props) {
  // useNodesState is React Flow's version of useState for the node list. It also gives
  // onNodesChange, which applies drags to the list so boxes follow the mouse.
  // useEdgesState is the same for the lines: it's what lets you select one by clicking.
  const [nodes, setNodes, onNodesChange] = useNodesState<ClubNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  // This member's saved layout. null = still loading.
  const [positions, setPositions] = useState<Map<string, Position> | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPositions()
      .then(setPositions)
      .catch((err) => {
        setError(`Couldn't load your layout: ${(err as Error).message}`)
        setPositions(new Map())   // carry on with the automatic layout
      })
  }, [])

  // Build the boxes once the layout has loaded, and again whenever the club's data changes.
  useEffect(() => {
    if (!positions) return
    const automatic = [...buildChannelNodes(channels), ...buildBlockNodes(channels, blocks)]
    setNodes((current) => {
      // Boxes already on screen stay exactly where they are. (`positions` was loaded when the
      // canvas opened, so it doesn't know about boxes you've moved since.)
      const onScreen = new Map(current.map((node) => [node.id, node.position]))
      return applyPositions(applyPositions(automatic, positions), onScreen)
    })
  }, [channels, blocks, positions, setNodes])

  // Redraw the lines whenever the blocks (and so their connections) change.
  useEffect(() => {
    setEdges(buildEdges(blocks))
  }, [blocks, setEdges])

  // React Flow calls this when you let go of the box(es) you were dragging.
  // `moved` is the list of boxes that moved. (You wrote this in step 6b.)
  async function handleDragStop(moved: ClubNode[]) {
    setError(null)

    try {
      await savePositions(moved)
    } catch(err) {
        setError(`couldn't save your layout: ${(err as Error).message}`)
    }
  }

  // React Flow asks this while you drag a line: may it end here?
  // Only from your own block, to a channel that block isn't in yet.
  function canConnect(line: Connection | Edge) {
    const block = blocks.find((b) => b.id === line.source)
    const isChannel = channels.some((c) => c.id === line.target)
    return block?.authorId === currentUserId && isChannel && !block.channelIds.includes(line.target)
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
    if (selected.length === 1) handleDisconnect(selected[0].source, selected[0].target)
    else if (selected.length > 1) setError('Select one line at a time to disconnect it.')
    return false
  }

  if (!positions) return <p className="muted">Loading…</p>

  return (
    <div className="canvas-wrap">
      {error && <p className="form-error canvas-error">{error}</p>}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        isValidConnection={canConnect}
        onConnect={(line) => handleConnect(line.source, line.target)}
        onBeforeDelete={handleBeforeDelete}
        deleteKeyCode={['Backspace', 'Delete']}
        onNodeDragStop={(_event, _node, moved) => handleDragStop(moved)}
        onSelectionDragStop={(_event, moved) => handleDragStop(moved)}   // several boxes at once
        onNodeClick={(_event, node) => {
          if (node.type === 'channel') onOpenChannel(node.id)
        }}
        fitView                    // zoom so everything fits when it first appears
        minZoom={0.2}
      >
        <Background gap={24} size={1} color="#3a3a3a" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
