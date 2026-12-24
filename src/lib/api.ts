import { supabase } from './supabase'
import type { Block, Channel, BlockLink } from '../types'

// All the code that talks to the database lives here, so components
// never need to know about Supabase. They just call these functions.
//
// `async` + `await`: a database request takes time. `await` pauses THIS
// function until the answer arrives, without freezing the app.
// It's like Java's future.get(), but nothing else gets blocked while waiting.
// An async function always returns a Promise (JS's version of a Future).

export async function fetchChannels(): Promise<Channel[]> {
  // Reads like SQL: SELECT * FROM channels ORDER BY created_at
  const { data, error } = await supabase
    .from('channels')
    .select('*')
    .order('created_at')

  if (error) throw error   // like Java's throw; the caller shows the message

  // The database only knows `kind` is text; our check constraint guarantees it's
  // 'book' or 'theme', so we tell TypeScript that with a cast (`as`).
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    kind: row.kind as Channel['kind'],
    createdBy: row.created_by,
  }))
}

// What the channel form sends. The database fills in the id, date and created_by.
export interface NewChannel {
  title: string
  description: string | null
  kind: Channel['kind']
}

// Save a new channel and return its id. (You wrote this.)
export async function createChannel(channel: NewChannel): Promise<string> {
  const { data, error } = await supabase
    .from('channels')
    .insert(channel)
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
  if (error) throw error
  if (data.length === 0) throw new Error('you can only delete empty channels you made')
}

// Every block, newest first, with the channels it is in and its author's display name.
// (Written by you in Milestone 3, extended in Milestone 4.)
export async function fetchBlocks(): Promise<Block[]> {
  const { data, error } = await supabase
    .from('blocks')
    .select('*, block_channels(channel_id), author:profiles(display_name)')
    .order('created_at', { ascending: false })   // newest first, like Are.na
  
  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    type: row.type as Block['type'],   // same reason as `kind` in fetchChannels
    content: row.content,
    title: row.title,
    author: row.author.display_name,
    url: row.url,
    source: row.source,
    authorId: row.author_id,

    createdAt: row.created_at.slice(0,10),
    channelIds: row.block_channels.map((bc: { channel_id: string}) => bc.channel_id)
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
export async function createBlock(block: NewBlock, channelId: string): Promise<string> {
  // INSERT INTO blocks ... RETURNING id
  // .select('id') asks for the new row back; .single() means "exactly one row, not a list".
  const { data, error } = await supabase
    .from('blocks')
    .insert(block)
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

// Where one box sits on the canvas.
export interface Position {
  x: number
  y: number
}

// The signed-in member's saved layout, as a Map: box id -> { x, y }.
// No "WHERE user_id = me" needed: the security rule only ever returns your own rows.
export async function fetchPositions(): Promise<Map<string, Position>> {
  const { data, error } = await supabase
    .from('node_positions')
    .select('node_id, x, y')
  if (error) throw error
  return new Map(data.map((row) => [row.node_id, { x: row.x, y: row.y }]))
}

// Save where some boxes sit. "Upsert" = insert the row, or update it if this member already
// has one for that box (same user_id + node_id, the table's primary key).
export async function savePositions(nodes: { id: string; position: Position }[]): Promise<void> {
  const { error } = await supabase
    .from('node_positions')
    .upsert(
      nodes.map((node) => ({ node_id: node.id, x: node.position.x, y: node.position.y })),
      { onConflict: 'user_id,node_id' },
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
