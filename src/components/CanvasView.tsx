import { useEffect, useMemo, useState } from 'react'
import { Background, Controls, ReactFlow, useNodesState } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Block, Channel } from '../types'
import { fetchPositions, savePositions, type Position } from '../lib/api'
import { applyPositions, buildBlockNodes, buildChannelNodes, buildEdges, type ClubNode } from '../lib/graph'
import { nodeTypes } from './CanvasNodes'

interface Props {
  channels: Channel[]
  blocks: Block[]
  onOpenChannel: (channelId: string) => void   // clicking a channel box opens it in the grid
}

// The whole club as boxes and lines. Everyone sees the same boxes and lines, but
// where the boxes sit is personal: each member's layout is saved separately.
export default function CanvasView({ channels, blocks, onOpenChannel }: Props) {
  // useNodesState is React Flow's version of useState for the node list. It also gives
  // onNodesChange, which applies drags to the list so boxes follow the mouse.
  const [nodes, setNodes, onNodesChange] = useNodesState<ClubNode>([])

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
    setNodes(applyPositions(automatic, positions))
  }, [channels, blocks, positions, setNodes])

  // Lines never move on their own, so a plain computed value is enough.
  // useMemo = "only recompute when blocks changes", not on every redraw.
  const edges = useMemo(() => buildEdges(blocks), [blocks])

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

  if (!positions) return <p className="muted">Loading…</p>

  return (
    <div className="canvas-wrap">
      {error && <p className="form-error canvas-error">{error}</p>}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeDragStop={(_event, _node, moved) => handleDragStop(moved)}
        onSelectionDragStop={(_event, moved) => handleDragStop(moved)}   // several boxes at once
        onNodeClick={(_event, node) => {
          if (node.type === 'channel') onOpenChannel(node.id)
        }}
        nodesConnectable={false}   // drawing lines comes in step 6c
        fitView                    // zoom so everything fits when it first appears
        minZoom={0.2}
      >
        <Background gap={24} size={1} color="#3a3a3a" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
