import { useEffect, useState } from 'react'
import type { Channel, Note } from '../types'
import { deleteNote, fetchNotes } from '../lib/api'
import NoteEditor from './NoteEditor'

interface Props {
  clubId: string
  channels: Channel[]
  startAt: string | null   // a channel to open at, when you came from its page
}

type Place = { by: 'scratchpad' } | { by: 'book' | 'channel'; id: string }

// Random id for a new note, in the same format the database uses.
function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = [...b].map((n) => n.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

const blank = (channelId: string | null): Note => ({ id: newId(), channelId, title: '', body: '', updatedAt: '' })

// Your private notebook: a scratchpad, plus notes filed under channels. "By book" gathers a
// book's notes together with those of its themes; "by channel" shows one channel at a time.
export default function NotebookPage({ clubId, channels, startAt }: Props) {
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [saved, setSaved] = useState<Set<string>>(new Set())   // ids that exist in the database
  const [error, setError] = useState<string | null>(null)
  const [by, setBy] = useState<'book' | 'channel'>(startAt ? 'channel' : 'book')
  const [place, setPlace] = useState<Place>(startAt ? { by: 'channel', id: startAt } : { by: 'scratchpad' })

  useEffect(() => {
    fetchNotes(clubId)
      .then((rows) => {
        setSaved(new Set(rows.map((n) => n.id)))
        // The scratchpad always has a page ready to type on. It's only saved once you type.
        setNotes(rows.some((n) => !n.channelId) ? rows : [blank(null), ...rows])
      })
      .catch((err) => setError(err.message))
  }, [clubId])

  const books = channels.filter((c) => c.kind === 'book')
  // The channels whose notes belong in this place (null = the scratchpad's notes)
  function channelsIn(p: Place): (string | null)[] {
    if (p.by === 'scratchpad') return [null]
    if (p.by === 'channel') return [p.id]
    return [p.id, ...channels.filter((c) => c.bookId === p.id).map((c) => c.id)]
  }
  const notesIn = (p: Place) => (notes ?? []).filter((n) => channelsIn(p).includes(n.channelId))
  const countIn = (p: Place) => notesIn(p).filter((n) => saved.has(n.id)).length

  const shown = notesIn(place)
  const heading = place.by === 'scratchpad' ? 'scratchpad' : channels.find((c) => c.id === place.id)?.title ?? 'gone'

  async function remove(note: Note) {
    if (saved.has(note.id)) await deleteNote(note.id)
    setNotes((all) => (all ?? []).filter((n) => n.id !== note.id))
  }

  const isAt = (p: Place) => p.by === place.by && (p.by === 'scratchpad' || (place.by !== 'scratchpad' && p.id === place.id))
  const row = (p: Place, name: string) => (
    <button key={p.by === 'scratchpad' ? 'pad' : p.id} className={isAt(p) ? 'notebook-place selected' : 'notebook-place'} onClick={() => setPlace(p)}>
      <span>{name}</span>
      <span className="muted">{countIn(p) || ''}</span>
    </button>
  )

  return (
    <section>
      <h1 className="page-title">notebook</h1>
      <p className="muted">only you can see this. it saves as you type.</p>
      {error && <p className="form-error">couldn't load your notes: {error}</p>}

      {notes && (
        <div className="notebook">
          <nav className="notebook-places">
            {row({ by: 'scratchpad' }, 'scratchpad')}
            <div className="view-switch">
              <button className={by === 'book' ? 'selected' : ''} onClick={() => setBy('book')}>by book</button>
              <button className={by === 'channel' ? 'selected' : ''} onClick={() => setBy('channel')}>by channel</button>
            </div>
            {(by === 'book' ? books : channels).map((c) => row({ by, id: c.id }, c.title))}
          </nav>

          <div className="notebook-notes">
            <div className="page-head">
              <h2 className="notebook-heading">{heading}</h2>
              <button
                className="button-outline"
                onClick={() => setNotes([blank(place.by === 'scratchpad' ? null : place.id), ...notes])}
              >
                + new note
              </button>
            </div>
            {shown.length === 0 && <p className="muted">nothing here yet.</p>}
            {shown.map((note) => (
              <NoteEditor
                key={note.id}
                clubId={clubId}
                note={note}
                exists={saved.has(note.id)}
                channels={channels}
                onSaved={(n) => {
                  setSaved((ids) => new Set(ids).add(n.id))
                  setNotes((all) => (all ?? []).map((old) => (old.id === n.id ? n : old)))
                }}
                onDelete={() => remove(note)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
