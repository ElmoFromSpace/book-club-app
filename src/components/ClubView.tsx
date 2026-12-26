import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Block, BlockLink, Channel, Club, Member } from '../types'
import { fetchBlocks, fetchChannels, fetchLinks, fetchMembers } from '../lib/api'
import { signOut } from '../lib/auth'
import CanvasView from './CanvasView'
import ChannelIndex from './ChannelIndex'
import ChannelPage from './ChannelPage'
import ClubMenu from './ClubMenu'
import MeetingsPage from './MeetingsPage'
import MembersPage from './MembersPage'
import NotebookPage from './NotebookPage'
import OpenBook from './OpenBook'
import VotePage from './VotePage'

interface Props {
  club: Club
  clubs: Club[]
  session: Session
  onPickClub: (clubId: string) => void
  onAddClub: () => void
  onClubChanged: () => void   // the club itself changed (voting opened or closed)
  onClubDeleted: () => void
}

type Tab = 'channels' | 'canvas' | 'meetings' | 'vote' | 'notebook' | 'members'

// One club: the bar along the top, the page you picked, and the open channel on top of it.
export default function ClubView({ club, clubs, session, onPickClub, onAddClub, onClubChanged, onClubDeleted }: Props) {
  const [tab, setTab] = useState<Tab>('channels')
  const [openChannelId, setOpenChannelId] = useState<string | null>(null)
  const [notesFor, setNotesFor] = useState<string | null>(null)   // channel to open the notebook at

  const [channels, setChannels] = useState<Channel[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [links, setLinks] = useState<BlockLink[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Bumping this number runs the effect below again, i.e. "reload the data".
  const [reloadCount, setReloadCount] = useState(0)
  const reload = () => setReloadCount((n) => n + 1)

  useEffect(() => {
    let current = true   // false once a newer load has started, so an old answer can't win
    Promise.all([fetchChannels(club.id), fetchBlocks(club.id), fetchLinks(), fetchMembers(club.id)])
      .then(([channelRows, blockRows, linkRows, memberRows]) => {
        if (!current) return
        // fetchLinks covers all your clubs; keep the lines between blocks of this one
        const here = new Set(blockRows.map((b) => b.id))
        setChannels(channelRows)
        setBlocks(blockRows)
        setLinks(linkRows.filter((l) => here.has(l.from) && here.has(l.to)))
        setMembers(memberRows)
        setError(null)
      })
      .catch((err) => { if (current) setError(err.message) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [club.id, reloadCount])

  const userId = session.user.id
  const isOwner = club.ownerId === userId
  const openChannel = channels.find((c) => c.id === openChannelId)

  // The vote page disappears for everyone but the owner once voting is closed.
  const tabs: Tab[] = ['channels', 'canvas', 'meetings', ...(club.votingOpen || isOwner ? ['vote' as const] : []), 'notebook', 'members']
  const shownTab = tabs.includes(tab) ? tab : 'channels'

  function go(next: Tab) {
    setNotesFor(null)
    setTab(next)
    reload()          // see what others added in the meantime
    onClubChanged()   // and whether voting has opened or closed
  }

  // A theme borrows its book's background.
  const sceneOf = (channel: Channel) => (channel.bookId ? channels.find((c) => c.id === channel.bookId) : channel)?.scene ?? null

  return (
    <div className="app">
      <header className="topbar">
        <span className="topbar-left">
          <span className="club-name">
            <button className="wordmark" onClick={() => go('channels')}>{club.name}</button>
            <ClubMenu clubs={clubs} current={club} members={members} isOwner={isOwner} onPick={onPickClub} onAdd={onAddClub} onDeleted={onClubDeleted} />
          </span>
          <nav className="view-switch">
            {tabs.map((t) => (
              <button key={t} className={t === shownTab ? 'selected' : ''} onClick={() => go(t)}>{t}</button>
            ))}
          </nav>
        </span>
        <span className="topbar-right">
          <span className="muted">{session.user.email}</span>
          <button className="text-button" onClick={() => signOut()}>sign out</button>
        </span>
      </header>

      <main>
        {loading ? (
          <p className="muted">loading…</p>
        ) : error ? (
          <>
            <p>couldn't load the club: {error}</p>
            <button className="button-outline" onClick={reload}>try again</button>
          </>
        ) : shownTab === 'canvas' ? (
          <CanvasView
            clubId={club.id}
            canvas="club"
            canEditIntro={isOwner}
            channels={channels}
            blocks={blocks}
            links={links}
            currentUserId={userId}
            onOpenChannel={setOpenChannelId}
            onChanged={reload}
          />
        ) : shownTab === 'meetings' ? (
          <MeetingsPage clubId={club.id} members={members} currentUserId={userId} />
        ) : shownTab === 'vote' ? (
          <VotePage
            club={club}
            books={channels.filter((c) => c.kind === 'book')}
            memberCount={members.length}
            currentUserId={userId}
            isOwner={isOwner}
            onClubChanged={onClubChanged}
          />
        ) : shownTab === 'members' ? (
          <MembersPage club={club} members={members} currentUserId={userId} />
        ) : shownTab === 'notebook' ? (
          <NotebookPage key={notesFor ?? 'all'} clubId={club.id} channels={channels} startAt={notesFor} />
        ) : (
          <ChannelIndex clubId={club.id} channels={channels} blocks={blocks} onOpen={setOpenChannelId} onChanged={reload} />
        )}
      </main>

      {openChannel && (
        <OpenBook
          key={openChannel.id}
          scene={sceneOf(openChannel)}
          title={openChannel.title}
          subtitle={openChannel.description}
          onClosed={() => setOpenChannelId(null)}
        >
          {(close) => (
            <ChannelPage
              clubId={club.id}
              channel={openChannel}
              blocks={blocks.filter((b) => b.channelIds.includes(openChannel.id))}
              links={links}
              allChannels={channels}
              currentUserId={userId}
              isOwner={isOwner}
              onBack={close}
              onNotes={() => { setNotesFor(openChannel.id); setTab('notebook'); close() }}
              onChanged={reload}
            />
          )}
        </OpenBook>
      )}
    </div>
  )
}
