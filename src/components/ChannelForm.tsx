import { useState } from 'react'
import type { Channel } from '../types'
import { createChannel, updateChannel } from '../lib/api'

interface Props {
  existing?: Channel                        // when editing: the channel being changed
  onSaved: (newChannelId?: string) => void  // call after saving. Gets the id when a channel was ADDED.
  onCancel: () => void
}

// The form for adding a channel, or editing one when `existing` is given.
export default function ChannelForm({ existing, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(existing?.title ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [kind, setKind] = useState<Channel['kind']>(existing?.kind ?? 'book')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const kinds: Channel['kind'][] = ['book', 'theme']

  // Only the title is required. A new channel passes its id to onSaved, so the app can open it.
  // (You wrote this.)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
  
    try {
      if (title.trim() === '') {
         setError('no title?')
        return
      }
  
      const data = { 
        title: title.trim(),
        description: description.trim() || null,
        kind
      }
        
      if (existing) {
        await updateChannel(existing.id, data)
         onSaved()
       } else {
        onSaved(await createChannel(data))
      }
  
     } catch (err) {
        setError((err as Error).message)
     } finally {
         setBusy(false)
     }
  
  }

  return (
    <form className="new-block" onSubmit={handleSubmit}>
      <div className="type-picker">{kinds.map((k) => (
        <button key={k} type="button" className={k === kind ? 'type-option selected' : 'type-option'} onClick={() => setKind(k)}>{k}</button>
      ))}</div>

      <input className="field" placeholder="title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className="field" placeholder="description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />

      <div className="form-actions">
        <button className="button" type="submit" disabled={busy}>{existing ? 'save' : 'add channel'}</button>
        <button className="text-button" type="button" onClick={onCancel}>cancel</button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  )
}
