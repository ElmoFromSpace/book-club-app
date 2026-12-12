import { useState } from 'react'
import type { Block, Channel } from '../types'
import { connectBlock, disconnectBlock } from '../lib/api'

interface Props {
  block: Block            // the block being connected
  channels: Channel[]     // every channel in the club
  onChanged: () => void   // call after each change, so the page reloads with the new connections
  onClose: () => void     // call when the member clicks Done
}

// Every channel with a checkbox: ticked = this block is in that channel. Clicking connects or
// disconnects right away; a block must stay in at least one channel. (You wrote it in Milestone 5.)

export default function ConnectPanel({ block, channels, onChanged, onClose }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null >(null)

  async function toggle(channelId: string) {

    const isIn = block.channelIds.includes(channelId)

    if (isIn && block.channelIds.length === 1) {
      setError('a block has to stay in at least one channel.')
      return

    }

    setBusy(true)
    setError(null)

    try {
      if (isIn) {
        await disconnectBlock(block.id, channelId)

      } else {
        await connectBlock(block.id, channelId)
      }
      onChanged()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }


  }

  return (
    <div className="connect-panel">
      <p className="muted">connect to:</p>
      {channels.map((channel) => (
        <label key={channel.id} className="connect-option">
          <input
            type="checkbox"
            checked={block.channelIds.includes(channel.id)}
            disabled={busy}
            onChange={() => toggle(channel.id)}
          />
          {channel.title}
        </label>
      ))}
      
      {error && <p className="form-error">{error}</p>}
      <button className="text-button" onClick={onClose}>done</button>
    </div>
  )
}
