import { useCallback, useEffect, useState } from 'react'
import type { Comment } from '../types'
import { addComment, deleteComment, fetchComments } from '../lib/api'

interface Props {
  blockId: string
  currentUserId: string
  onChanged: () => void   // a comment was added or deleted, so the block's count is out of date
}

const LONGEST = 2000   // the database refuses anything longer

// Comments you've started but not posted, so closing a block doesn't lose them.
const drafts = new Map<string, string>()

// The conversation under one block. It's only on the page (and only loaded) once someone expands it.
export default function Comments({ blockId, currentUserId, onChanged }: Props) {
  const draftKey = `${currentUserId} ${blockId}`
  const [comments, setComments] = useState<Comment[] | null>(null)
  const [body, setBody] = useState(drafts.get(draftKey) ?? '')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)   // id of the comment to delete
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => fetchComments(blockId).then(setComments), [blockId])
  useEffect(() => { load().catch((err) => setError(err.message)) }, [load])

  function type(text: string) {
    setBody(text)
    drafts.set(draftKey, text)
  }

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      onChanged()
      await load()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (body.trim() === '') return
    run(async () => { await addComment(blockId, body.trim()); type('') })
  }

  return (
    <section className="comments" aria-label="comments">
      {!comments ? !error && <p className="muted">loading…</p> : comments.length === 0 ? (
        <p className="muted">no comments yet.</p>
      ) : (
        <ul>
          {comments.map((c) => (
            <li key={c.id}>
              <div className="comment-meta">
                <b>{c.author}</b>
                <span>{new Date(c.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                {c.authorId === currentUserId && (confirming === c.id ? (
                  <span className="comment-confirm">
                    delete?
                    <button className="text-button danger" disabled={busy} onClick={() => run(() => deleteComment(c.id))}>yes</button>
                    <button className="text-button" onClick={() => setConfirming(null)}>no</button>
                  </span>
                ) : (
                  <button className="text-button" onClick={() => setConfirming(c.id)}>delete</button>
                ))}
              </div>
              <div className="comment-body">{c.body}</div>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit}>
        <textarea
          className="field"
          aria-label="your comment"
          placeholder="add a comment..."
          rows={2}
          maxLength={LONGEST}
          spellCheck
          value={body}
          onChange={(e) => type(e.target.value)}
        />
        <button className="button-outline" type="submit" disabled={busy || body.trim() === ''}>comment</button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </section>
  )
}
