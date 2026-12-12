import { useState } from 'react'
import type { Block } from '../types'
import { createBlock } from '../lib/api'

interface Props {
  channelId: string        // the channel the new block goes into
  onCreated: () => void    // call after saving: ChannelPage closes the form and the page reloads
  onCancel: () => void     // call when the member clicks Cancel
}

// YOUR TURN: the form for adding a block. It builds on your SignIn form.
//
//   ( Text ) ( Quote ) ( Link )          <- pick a type; the chosen one looks selected
//   [ content textarea               ]   <- "Write something…", "Paste the quote…", or "What's at this link?"
//   [ source ]                           <- only for quotes, e.g. "p. 42"
//   [ url    ]                           <- only for links
//   [ title (optional) ]
//   [ Add block ]  Cancel
//   error message, if any
//
// ---- State ----
//   type     (Block['type'], starts 'text')   <- Block['type'] is the 'text' | 'quote' | 'link' union
//   content, title, url, source   (strings, start '')
//   error    (string | null)      busy (boolean)
//
// ---- The type picker: three buttons made with .map() ----
//   const types: Block['type'][] = ['text', 'quote', 'link']
//   {types.map((t) => (
//     <button key={t} type="button" className={...} onClick={() => setType(t)}>{t}</button>
//   ))}
//   className: 'type-option', plus ' selected' when t === type   (a template string, like in BlockCard)
//   type="button" matters here: these sit INSIDE the form, and a submit button would send it.
//
// ---- New input: <textarea> ----
//   Works exactly like <input>: value={content} onChange={(e) => setContent(e.target.value)}
//   Give it className="field" and rows={5}.
//
// ---- Showing a field only for one type ----
//   {type === 'quote' && <input ... />}       (the same && you used for the caption)
//
// ---- handleSubmit ----
//   Same shape as SignIn's: preventDefault, busy, try / catch / finally.
//   Inside the try, before saving:
//     - if content.trim() is empty, setError('Write something first.') and return
//       (.trim() is Python's .strip())
//     - if it's a link and url.trim() is empty, a similar error
//   Then build the object and save it:
//     await createBlock({
//       type,                                     // shorthand for type: type
//       content: content.trim(),
//       title: title.trim() || null,              // || null turns '' into null, like Python's `or None`
//       url: type === 'link' ? url.trim() : null, // ignore a url typed before switching type
//       source: ...same idea for quotes...,
//     }, channelId)
//     onCreated()
//
//   Careful with `return` inside try: `finally` still runs, so busy gets reset either way.
//
// ---- Class names (CSS is ready in index.css) ----
//   <form className="new-block" onSubmit={handleSubmit}>
//     <div className="type-picker"> ...type buttons... </div>
//     inputs and textarea: className="field"
//     <div className="form-actions">
//       <button className="button" type="submit" disabled={busy}>Add block</button>
//       <button className="text-button" type="button" onClick={onCancel}>Cancel</button>
//     </div>
//     {error && <p className="form-error">{error}</p>}
//   </form>

export default function NewBlockForm({ channelId, onCreated, onCancel }: Props) {
  const [type, setType] = useState<Block['type']>('text')
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [source, setSource] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  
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

      await createBlock({
        type,
        content: content.trim(),
        title: title.trim() || null,
        url: type === 'link' ? withProtocol(url.trim()) : null,
        source: type === 'quote' ? source.trim() : null,
      }, channelId)
      onCreated()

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

      <textarea className="field" placeholder='write something insightful (no pressure)...' rows={5} value={content} onChange={(e) => setContent(e.target.value)} />

      {type === 'quote' && (
        <input className='field' placeholder='source, e.g. p42' value={source} onChange={(e) => setSource(e.target.value)} />
      )}

      {type === 'link' && (
        <input className='field' placeholder='paste url here' value={url} onChange={(e) => setUrl(e.target.value)} />
      )}

      <input className='field' placeholder='title (optional)' value={title} onChange={(e) => setTitle(e.target.value)} />

      <div className="form-actions">
        <button className="button" type="submit" disabled={busy}>add block</button>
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
