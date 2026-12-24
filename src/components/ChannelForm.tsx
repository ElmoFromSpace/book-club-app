import { useState } from 'react'
import type { Channel } from '../types'
import { createChannel, updateChannel } from '../lib/api'
import { SCENE_BOOKS } from '../scenes/catalogue'
import BracketField from './BracketField'

interface Props {
  clubId: string
  books: Channel[]                          // the club's book channels, for a theme to pick from
  existing?: Channel                        // when editing: the channel being changed
  onSaved: (newChannelId?: string) => void  // call after saving. Gets the id when a channel was ADDED.
  onCancel: () => void
}

const OTHER = 'other'   // "a book that isn't in the list": gets the default background

// The form for adding a channel, or editing one when `existing` is given. A book channel says
// which book it is, a theme says which book it belongs to; that decides the background.
export default function ChannelForm({ clubId, books, existing, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(existing?.title ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [kind, setKind] = useState<Channel['kind']>(existing?.kind ?? 'book')
  const [scene, setScene] = useState(existing?.kind === 'book' ? existing.scene ?? OTHER : '')
  const [bookId, setBookId] = useState(existing?.bookId ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const kinds: Channel['kind'][] = ['book', 'theme']
  const isIntro = existing?.kind === 'intro'   // stays an intro; only its words can change
  const choices = books.filter((b) => b.id !== existing?.id)

  // Picking a book fills in its title and author, unless you typed something of your own.
  function pickScene(id: string) {
    const before = SCENE_BOOKS.find((b) => b.id === scene)
    const book = SCENE_BOOKS.find((b) => b.id === id)
    if (!title || title === before?.title) setTitle(book?.title ?? '')
    if (!description || description === before?.author) setDescription(book?.author ?? '')
    setScene(id)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (kind === 'book' && !scene) return setError('which book is it?')
    if (kind === 'theme' && !bookId) return setError('which book is this theme from?')
    if (title.trim() === '') return setError('no title?')

    setBusy(true)
    try {
      const data = {
        title: title.trim(),
        description: description.trim() || null,
        kind,
        scene: kind === 'book' && scene !== OTHER ? scene : null,
        book_id: kind === 'theme' ? bookId : null,
      }
      if (existing) {
        await updateChannel(existing.id, data)
        onSaved()
      } else {
        onSaved(await createChannel(clubId, data))
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="new-block channel-form" onSubmit={handleSubmit}>
      {!isIntro && (
        <div className="type-picker">{kinds.map((k) => (
          <button key={k} type="button" className={k === kind ? 'type-option selected' : 'type-option'} onClick={() => setKind(k)}>{k}</button>
        ))}</div>
      )}

      {kind === 'book' && (
        <select className="field" aria-label="which book" value={scene} onChange={(e) => pickScene(e.target.value)}>
          <option value="" disabled>which book is it?</option>
          {SCENE_BOOKS.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
          <option value={OTHER}>another book (default background)</option>
        </select>
      )}
      {kind === 'theme' && (choices.length === 0 ? <p className="muted">add a book channel first, so this theme has a book to belong to.</p> : (
        <select className="field" aria-label="which book the theme is from" value={bookId} onChange={(e) => setBookId(e.target.value)}>
          <option value="" disabled>which book is this theme from?</option>
          {choices.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
        </select>
      ))}

      <BracketField label="title" value={title} onChange={setTitle} />
      <BracketField label={kind === 'book' ? 'author or note' : 'description'} value={description} onChange={setDescription} />

      <div className="form-actions">
        <button className="button" type="submit" disabled={busy}>{existing ? 'save' : 'add channel'}</button>
        <button className="text-button" type="button" onClick={onCancel}>cancel</button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  )
}
