import { supabase } from './supabase'
import type { Block, BlockLink, Channel, Club, Comment, FreeHour, Member, Note, Vote } from '../types'

// All the code that talks to the database lives here, so components
// never need to know about Supabase. They just call these functions.
//
// `async` + `await`: a database request takes time. `await` pauses THIS
// function until the answer arrives, without freezing the app.
// It's like Java's future.get(), but nothing else gets blocked while waiting.
// An async function always returns a Promise (JS's version of a Future).

export async function fetchChannels(clubId: string): Promise<Channel[]> {
  // Reads like SQL: SELECT * FROM channels ORDER BY created_at
  const { data, error } = await supabase
    .from('channels')
    .select('*')
    .eq('club_id', clubId)
    .order('created_at')

  if (error) throw error   // like Java's throw; the caller shows the message

  // The database only knows `kind` is text; our check constraint guarantees it's
  // 'book', 'theme' or 'intro', so we tell TypeScript that with a cast (`as`).
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    kind: row.kind as Channel['kind'],
    scene: row.scene,
    bookId: row.book_id,
    createdBy: row.created_by,
  }))
}

// What the channel form sends. The database fills in the id, date and created_by.
export interface NewChannel {
  title: string
  description: string | null
  kind: Channel['kind']
  scene: string | null
  book_id: string | null
}

// Save a new channel and return its id. (You wrote this.)
export async function createChannel(clubId: string, channel: NewChannel): Promise<string> {
  const { data, error } = await supabase
    .from('channels')
    .insert({ ...channel, club_id: clubId })
    .select('id')
    .single()
  if (error) throw error
  return data.id
}

// Change a channel's title, description or kind. Only its maker can.
export async function updateChannel(channelId: string, channel: NewChannel): Promise<void> {
  const { data, error } = await supabase
    .from('channels')
    .update(channel)
    .eq('id', channelId)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('you can only edit channels you made')
}

// Delete an empty channel. The policy matches 0 rows if it isn't yours or still has blocks.
export async function deleteChannel(channelId: string): Promise<void> {
  const { data, error } = await supabase
    .from('channels')
    .delete()
    .eq('id', channelId)
    .select('id')
  // 23503 = "something still points at this row": here, themes that belong to this book
  if (error?.code === '23503') throw new Error('themes belong to this book. delete or move those first.')
  if (error) throw error
  if (data.length === 0) throw new Error('you can only delete empty channels you made')
}

// Every block, newest first, with the channels it is in and its author's display name.
// (Written by you in Milestone 3, extended in Milestone 4.)
export async function fetchBlocks(clubId: string): Promise<Block[]> {
  const { data, error } = await supabase
    .from('blocks')
    .select('*, block_channels(channel_id), author:profiles(display_name), comments(count)')
    .eq('club_id', clubId)
    .order('created_at', { ascending: false })   // newest first, like Are.na
  
  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    type: row.type as Block['type'],   // same reason as `kind` in fetchChannels
    content: row.content,
    title: row.title,
    author: row.author?.display_name ?? 'former member',
    url: row.url,
    source: row.source,
    authorId: row.author_id,

    createdAt: row.created_at.slice(0,10),
    channelIds: row.block_channels.map((bc: { channel_id: string}) => bc.channel_id),
    commentCount: row.comments[0]?.count ?? 0,
  }))
}

// What the new-block form sends. No id, author or date: the database fills those in
// (gen_random_uuid(), auth.uid() and now()), so nobody can fake them.
export interface NewBlock {
  type: Block['type']
  content: string
  title: string | null
  url: string | null
  source: string | null
}

// Save a new block and put it in one channel. Returns the new block's id.
export async function createBlock(clubId: string, block: NewBlock, channelId: string): Promise<string> {
  // INSERT INTO blocks ... RETURNING id
  // .select('id') asks for the new row back; .single() means "exactly one row, not a list".
  const { data, error } = await supabase
    .from('blocks')
    .insert({ ...block, club_id: clubId })
    .select('id')
    .single()
  if (error) throw error

  // Then link it to the channel. Your "only if it's THEIR block" policy allows this,
  // because the block we just made belongs to us.
  const { error: linkError } = await supabase
    .from('block_channels')
    .insert({ block_id: data.id, channel_id: channelId })
  if (linkError) throw linkError
  return data.id
}

// Delete one block. Its block_channels rows go too (`on delete cascade` in your schema).
export async function deleteBlock(blockId: string): Promise<void> {
  // DELETE FROM blocks WHERE id = ... RETURNING id
  const { data, error } = await supabase
    .from('blocks')
    .delete()
    .eq('id', blockId)   // .eq = WHERE id = blockId
    .select('id')
  if (error) throw error

  // Your "delete only your own blocks" policy doesn't raise an error for someone else's
  // block; it just quietly matches zero rows. So check that something was really deleted.
  if (data.length === 0) throw new Error('you can only delete your own blocks')
}

// Change an existing block's fields. Same shape as a new block; the author and date stay as they were.
export async function updateBlock(blockId: string, block: NewBlock): Promise<void> {
  // UPDATE blocks SET ... WHERE id = ... RETURNING id
  const { data, error } = await supabase
    .from('blocks')
    .update(block)
    .eq('id', blockId)
    .select('id')
  if (error) throw error

  // Like delete: your "edit only your own blocks" policy quietly matches zero rows otherwise.
  if (data.length === 0) throw new Error('you can only edit your own blocks')
}

// Put an existing block into another channel (one new block_channels row).
// Your "only if it's THEIR block" insert policy guards this.
export async function connectBlock(blockId: string, channelId: string): Promise<void> {
  const { error } = await supabase
    .from('block_channels')
    .insert({ block_id: blockId, channel_id: channelId })
  if (error) throw error
}

// Take a block out of a channel (delete that one row). The block itself stays.
export async function disconnectBlock(blockId: string, channelId: string): Promise<void> {
  const { data, error } = await supabase
    .from('block_channels')
    .delete()
    .eq('block_id', blockId)       // two .eq calls = WHERE block_id = ... AND channel_id = ...
    .eq('channel_id', channelId)
    .select('block_id')
  if (error) throw error
  if (data.length === 0) throw new Error('you can only disconnect your own blocks')
}

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

// One block's comments, oldest first, like a conversation.
export async function fetchComments(blockId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*, author:profiles(display_name)')
    .eq('block_id', blockId)
    .order('created_at')
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    authorId: row.author_id,
    author: row.author?.display_name ?? 'former member',
    body: row.body,
    createdAt: row.created_at,
  }))
}

export async function addComment(blockId: string, body: string): Promise<void> {
  const { error } = await supabase.from('comments').insert({ block_id: blockId, body })
  if (error) throw error
}

export async function deleteComment(commentId: string): Promise<void> {
  const { data, error } = await supabase.from('comments').delete().eq('id', commentId).select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('you can only delete your own comments')
}

// Where one box sits on the canvas.
export interface Position {
  x: number
  y: number
}

// The signed-in member's saved layout for one canvas, as a Map: box id -> { x, y }.
// `canvas` is 'club' for the whole club, or a channel's id: every canvas has its own layout.
// No "WHERE user_id = me" needed: the security rule only ever returns your own rows.
export async function fetchPositions(canvas: string): Promise<Map<string, Position>> {
  const { data, error } = await supabase
    .from('node_positions')
    .select('node_id, x, y')
    .eq('canvas', canvas)
  if (error) throw error
  return new Map(data.map((row) => [row.node_id, { x: row.x, y: row.y }]))
}

// Save where some boxes sit. "Upsert" = insert the row, or update it if this member already
// has one for that box (same user_id + canvas + node_id, the table's primary key).
export async function savePositions(canvas: string, nodes: { id: string; position: Position }[]): Promise<void> {
  const { error } = await supabase
    .from('node_positions')
    .upsert(
      nodes.map((node) => ({ canvas, node_id: node.id, x: node.position.x, y: node.position.y })),
      { onConflict: 'user_id,canvas,node_id' },
    )
  if (error) throw error
}

// Every link between blocks, drawn by any member.
export async function fetchLinks(): Promise<BlockLink[]> {
  const { data, error } = await supabase
    .from('block_links')
    .select('*')
  if (error) throw error
  return data.map((row) => ({ from: row.from_block, to: row.to_block, createdBy: row.created_by }))
}

// Save a new link between two blocks. created_by isn't sent: the database fills it in.
// (You wrote these two in step 6d.)
export async function createLink(from: string, to: string): Promise<void> {
  const { error } = await supabase
    .from('block_links')
    .insert({ from_block: from, to_block: to})
  if (error) throw error
}

// Remove a link. The policy quietly matches 0 rows when somebody else drew it, hence the check.
export async function deleteLink(from: string, to: string): Promise<void> {
  const { data, error } = await supabase
    .from('block_links')
    .delete()
    .eq('from_block', from)
    .eq('to_block', to)
    .select('from_block')
  if (error) throw error
  if (data.length === 0) throw new Error('you can only remove links you drew')
}

// ---------------------------------------------------------------------------
// Clubs
// ---------------------------------------------------------------------------

export async function fetchClubs(): Promise<Club[]> {
  const { data, error } = await supabase.from('clubs').select('*').order('created_at')
  if (error) throw error
  return data.map((row) => ({ id: row.id, name: row.name, ownerId: row.owner_id, votingOpen: row.voting_open }))
}

export async function fetchMembers(clubId: string): Promise<Member[]> {
  const { data, error } = await supabase
    .from('club_members')
    .select('user_id, joined_at, profiles(display_name)')
    .eq('club_id', clubId)
    .order('joined_at')
  if (error) throw error
  return data.map((row) => ({ id: row.user_id, name: row.profiles?.display_name ?? 'member', joinedAt: row.joined_at }))
}

// .rpc() calls a function that lives in the database (see supabase/setup.sql).
export async function createClub(name: string): Promise<string> {
  const { data, error } = await supabase.rpc('create_club', { club_name: name })
  if (error) throw error
  return data
}

export async function joinClub(code: string): Promise<string> {
  const { data, error } = await supabase.rpc('join_club', { invite: code })
  if (error) throw error
  return data
}

// Only the owner gets an answer; for anyone else the rules return no row.
export async function fetchInviteCode(clubId: string): Promise<string | null> {
  const { data, error } = await supabase.from('club_invites').select('code').eq('club_id', clubId)
  if (error) throw error
  return data[0]?.code ?? null
}

export async function newInviteCode(clubId: string): Promise<string> {
  const { data, error } = await supabase.rpc('new_invite_code', { club: clubId })
  if (error) throw error
  return data
}

// Gone for every member, with everything in it. The database wants the club's name too, as a safety catch.
export async function deleteClub(clubId: string, typedName: string): Promise<void> {
  const { error } = await supabase.rpc('delete_club', { club: clubId, confirm_name: typedName })
  if (error) throw error
}

export async function setVotingOpen(clubId: string, open: boolean): Promise<void> {
  const { data, error } = await supabase.from('clubs').update({ voting_open: open }).eq('id', clubId).select('id')
  if (error) throw error
  if (data.length === 0) throw new Error("only the club's owner can do that")
}

// ---------------------------------------------------------------------------
// Votes
// ---------------------------------------------------------------------------

export async function fetchVotes(clubId: string): Promise<Vote[]> {
  const { data, error } = await supabase.from('votes').select('user_id, channel_id').eq('club_id', clubId)
  if (error) throw error
  return data.map((row) => ({ userId: row.user_id, channelId: row.channel_id }))
}

export async function addVote(clubId: string, channelId: string): Promise<void> {
  const { error } = await supabase.from('votes').insert({ club_id: clubId, channel_id: channelId })
  if (error) throw error
}

export async function removeVote(userId: string, channelId: string): Promise<void> {
  const { data, error } = await supabase
    .from('votes').delete().eq('channel_id', channelId).eq('user_id', userId).select('channel_id')
  if (error) throw error
  if (data.length === 0) throw new Error('voting is closed')
}

// ---------------------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------------------

export async function fetchFreeHours(clubId: string, from: Date, to: Date): Promise<FreeHour[]> {
  const { data, error } = await supabase
    .from('availability')
    .select('user_id, slot')
    .eq('club_id', clubId)
    .gte('slot', from.toISOString())
    .lt('slot', to.toISOString())
  if (error) throw error
  return data.map((row) => ({ userId: row.user_id, slot: row.slot }))
}

export async function addFreeHours(clubId: string, userId: string, slots: string[]): Promise<void> {
  const { error } = await supabase
    .from('availability')
    .upsert(
      slots.map((slot) => ({ club_id: clubId, user_id: userId, slot })),
      { onConflict: 'club_id,slot,user_id', ignoreDuplicates: true },
    )
  if (error) throw error
}

export async function removeFreeHours(clubId: string, userId: string, slots: string[]): Promise<void> {
  const { error } = await supabase
    .from('availability').delete().eq('club_id', clubId).eq('user_id', userId).in('slot', slots)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Notebook. The security rule only ever returns your own notes.
// ---------------------------------------------------------------------------

export async function fetchNotes(clubId: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from('notes').select('*').eq('club_id', clubId).order('created_at', { ascending: false })
  if (error) throw error
  return data.map((row) => ({
    id: row.id, channelId: row.channel_id, title: row.title, body: row.body, updatedAt: row.updated_at,
  }))
}

export async function addNote(clubId: string, note: Note): Promise<void> {
  const { error } = await supabase.from('notes').insert({
    id: note.id, club_id: clubId, channel_id: note.channelId, title: note.title, body: note.body,
  })
  if (error) throw error
}

export async function updateNote(note: Note): Promise<void> {
  const { data, error } = await supabase
    .from('notes')
    .update({ channel_id: note.channelId, title: note.title, body: note.body, updated_at: new Date().toISOString() })
    .eq('id', note.id)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('this note is gone')
}

export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase.from('notes').delete().eq('id', id)
  if (error) throw error
}
