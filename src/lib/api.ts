import { supabase } from './supabase'
import type { Block, Channel } from '../types'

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

  // The columns already match our Channel type, so we can return them as is.
  return data
}

// YOUR TURN: load every block, plus which channels each one is in.
//
// 1. The query. Supabase can follow the foreign key for you, like a JOIN:
//
//      .from('blocks')
//      .select('*, block_channels(channel_id)')
//      .order('created_at')
//
//    Each row comes back with the block's columns AND a nested list, e.g.
//      { id: '...', content: '...', created_at: '2026-12-02T00:00:00+00:00',
//        block_channels: [ { channel_id: '...c1' }, { channel_id: '...c3' } ], ... }
//
// 2. Handle `error` the same way fetchChannels does.
//
// 3. Convert each row into our Block type with data.map(row => ({ ... })).
//    Two fields don't line up with the database:
//      createdAt  <- row.created_at, but only the date part: .slice(0, 10) is like Python's [0:10]
//      channelIds <- row.block_channels turned into a plain list of IDs (another .map!)
//    Every other field (id, type, content, title, url, source, author) copies straight across.
//
//    Python equivalent of the shape you're after:
//      [{ **fields, "createdAt": row["created_at"][:10],
//         "channelIds": [bc["channel_id"] for bc in row["block_channels"]] } for row in data]
//
//    JS gotcha: to return an object from an arrow function, wrap it in parentheses:
//      row => ({ id: row.id })   works
//      row => { id: row.id }     doesn't (JS reads the braces as a function body)

export async function fetchBlocks(): Promise<Block[]> {
  const { data, error } = await supabase
    .from('blocks')
    .select('*, block_channels(channel_id)')
    .order('created_at')
  
  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    type: row.type,
    content: row.content,
    title: row.title,
    author: row.author,
    url: row.url,
    source: row.source,

    createdAt: row.created_at.slice(0,10),
    channelIds: row.block_channels.map((bc: { channel_id: string}) => bc.channel_id)
  }))
}
