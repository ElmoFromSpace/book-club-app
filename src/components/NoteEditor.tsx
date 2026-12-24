import { useEffect, useRef, useState } from 'react'
import type { Channel, Note } from '../types'
import { addNote, updateNote } from '../lib/api'

interface Props {
  clubId: string
  note: Note
  exists: boolean          // is it in the database yet?
  channels: Channel[]
  onSaved: (note: Note) => void
  onDelete: () => Promise<void>
}

const PAUSE = 600   // save this long (in ms) after the last keystroke

// One note. It saves itself shortly after you stop typing, and when you leave the page.
export default function NoteEditor({ clubId, note, exists, channels, onSaved, onDelete }: Props) {
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [status, setStatus] = useState('')
  const [confirming, setConfirming] = useState(false)

  // Refs are boxes whose contents survive redraws without causing one. Saves happen later,
  // so they read the newest text from here instead of the text from when they were planned.
  const latest = useRef(note)
  const inDatabase = useRef(exists)
  const timer = useRef<number | undefined>(undefined)
  const queue = useRef<Promise<void>>(Promise.resolve())   // one save at a time, in order
  const deleted = useRef(false)

  function save() {
    clearTimeout(timer.current)
    timer.current = undefined
    const now = latest.current
    queue.current = queue.current.then(async () => {
      if (deleted.current) return
      try {
        if (inDatabase.current) await updateNote(now)
        else await addNote(clubId, now)
        inDatabase.current = true
        setStatus('saved')
        onSaved(now)
      } catch (err) {
        setStatus(`not saved: ${(err as Error).message}`)
      }
    })
  }

  function change(part: Partial<Note>, soon = false) {
    latest.current = { ...latest.current, ...part }
    setStatus('…')
    clearTimeout(timer.current)
    if (soon) save()
    else timer.current = window.setTimeout(save, PAUSE)
  }

  // Leaving the page with unsaved typing: save it right away.
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => () => { if (timer.current !== undefined) saveRef.current() }, [])

  // Grow the text box to fit its text
  const area = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!area.current) return
    area.current.style.height = 'auto'
    area.current.style.height = `${area.current.scrollHeight + 2}px`
  }, [body])

  async function remove() {
    deleted.current = true
    clearTimeout(timer.current)
    timer.current = undefined
    await queue.current   // let a save that's already on its way finish first
    try {
      await onDelete()
    } catch (err) {
      deleted.current = false
      setConfirming(false)
      setStatus(`couldn't delete: ${(err as Error).message}`)
    }
  }

  return (
    <article className="note">
      <input
        className="note-title"
        placeholder="untitled"
        aria-label="note title"
        value={title}
        onChange={(e) => { setTitle(e.target.value); change({ title: e.target.value }) }}
      />
      <textarea
        ref={area}
        className="note-body"
        placeholder="write anything..."
        aria-label="note"
        rows={4}
        value={body}
        onChange={(e) => { setBody(e.target.value); change({ body: e.target.value }) }}
      />
      <div className="note-foot">
        <label className="muted">
          in{' '}
          <select
            value={latest.current.channelId ?? ''}
            onChange={(e) => change({ channelId: e.target.value || null }, true)}
          >
            <option value="">scratchpad</option>
            {channels.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <span className="muted" role="status">{status}</span>
        {confirming ? (
          <span className="channel-tools">
            delete this note?
            <button className="text-button danger" onClick={remove}>yes</button>
            <button className="text-button" onClick={() => setConfirming(false)}>no</button>
          </span>
        ) : (
          <button className="text-button" onClick={() => setConfirming(true)}>delete</button>
        )}
      </div>
    </article>
  )
}
