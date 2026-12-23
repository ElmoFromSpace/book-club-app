import { useEffect, useMemo } from 'react'
import { Background, Controls, ReactFlow, useNodesState } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Block, Channel } from '../types'
import { buildBlockNodes, buildChannelNodes, buildEdges, type ClubNode } from '../lib/graph'
import { nodeTypes } from './CanvasNodes'

interface Props {
  channels: Channel[]
  blocks: Block[]
  onOpenChannel: (channelId: string) => void   // clicking a channel box opens it in the grid
}

// The whole club as boxes and lines. Read-only for now (step 6a): you can pan, zoom
// and drag boxes around, but nothing is saved yet. Step 6b saves your layout.
export default function CanvasView({ channels, blocks, onOpenChannel }: Props) {
  // useNodesState is React Flow's version of useState for the node list. It also gives
  // onNodesChange, which applies drags to the list so boxes follow the mouse.
  const [nodes, setNodes, onNodesChange] = useNodesState<ClubNode>([])

  // Rebuild the boxes whenever the club's data changes (e.g. after a reload).
  useEffect(() => {
    setNodes([...buildChannelNodes(channels), ...buildBlockNodes(channels, blocks)])
  }, [channels, blocks, setNodes])

  // Lines never move on their own, so a plain computed value is enough.
  // useMemo = "only recompute when blocks changes", not on every redraw.
  const edges = useMemo(() => buildEdges(blocks), [blocks])

  return (
    <div className="canvas-wrap">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeClick={(_event, node) => {
          if (node.type === 'channel') onOpenChannel(node.id)
        }}
        nodesConnectable={false}   // drawing lines comes in step 6c
        fitView                    // zoom so everything fits when it first appears
        minZoom={0.2}
      >
        <Background gap={24} size={1} color="#e2e2e2" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
