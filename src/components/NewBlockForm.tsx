import { useState } from 'react'
import type { Block } from '../types'
import { createBlock, updateBlock } from '../lib/api'

interface Props {
  clubId: string
  channelId: string        // the channel a NEW block goes into
  existing?: Block         // when editing: the block being changed. Missing (undefined) when adding.
  onSaved: (newBlockId?: string) => void   // call after saving. Gets the id when a block was ADDED.
  onCancel: () => void     // call when the member clicks Cancel
}

// The form for adding a block, or editing one when `existing` is given. (You wrote it in Milestone 5.)

export default function NewBlockForm({ clubId, channelId, onSaved, onCancel, existing}: Props) {
  const [type, setType] = useState<Block['type']>(existing?.type ?? 'text')
  const [title, setTitle] = useState(existing?.title ?? '')
  const [url, setUrl] = useState(existing?.url ?? '')
  const [source, setSource] = useState(existing?.source ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [content, setContent] = useState(existing?.content ?? '')
  
  const types: Block['type'][] = ['text', 'quote', 'link']

  async function handleSubmit(e:React.FormEvent) {

    e.preventDefault()
    setBusy(true)
    setError(null)

    try {
      if (content.trim() === '') {
        setError('write something first...')
        return
      } else if (type === 'link' && url.trim() === '') {
          setError('where\'s the link?')
          return
      }

      const data = { 
        type,
        content: content.trim(),
        title: title.trim() || null,
        url: type === 'link' ? withProtocol(url.trim()) : null,
        source: type === 'quote' ? source.trim() : null,
      }
      
      if (existing) {
        await updateBlock(existing.id, data)
        onSaved()
      } else {
        onSaved(await createBlock(clubId, data, channelId))
      }

    } catch (err) {
        setError((err as Error).message)
    } finally {
        setBusy(false)
    }

  }

  return (
    <form className="new-block" onSubmit={handleSubmit}>
      <div className="type-picker">{types.map((t) => (
        <button key={t} type="button" className={t === type ? 'type-option selected' : 'type-option'} onClick={() => setType(t)}>{t}</button>
      ))}</div>

      <textarea className="field" placeholder='write something insightful (no pressure)...' rows={5} spellCheck value={content} onChange={(e) => setContent(e.target.value)} />

      {type === 'quote' && (
        <input className='field' placeholder='source, e.g. p42' value={source} onChange={(e) => setSource(e.target.value)} />
      )}

      {type === 'link' && (
        <input className='field' placeholder='paste url here' spellCheck={false} value={url} onChange={(e) => setUrl(e.target.value)} />
      )}

      <input className='field' placeholder='title (optional)' value={title} onChange={(e) => setTitle(e.target.value)} />

      <div className="form-actions">
        <button className="button" type="submit" disabled={busy}>{existing ? 'save' : 'add block'}</button>
        <button className="text-button" type="button" onClick={onCancel}>cancel</button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  )
}

// "www.nyan.cat" -> "https://www.nyan.cat". Without the https:// part, browsers treat a
// link as a page on the current site (localhost:5173/www.nyan.cat).
// /^https?:\/\//i is a regular expression (Python's re module): "starts with http:// or https://",
// and the i at the end ignores upper/lower case. .test() returns true or false.
function withProtocol(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}


