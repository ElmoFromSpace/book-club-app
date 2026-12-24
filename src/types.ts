// The shapes of our data. TypeScript checks that everything we build
// matches these, so a typo like `block.titel` is caught before you run the app.

export type BlockType = 'text' | 'quote' | 'link'

export interface Block {
  id: string
  type: BlockType
  content: string        // the note, the quote, or a description of the link
  title: string | null   // caption shown under the block; null when there isn't one
  url: string | null     // only for links
  source: string | null  // only for quotes, e.g. "p. 42"
  authorId: string       // the poster's profile ID, used to check "is this my block?"
  author: string         // the poster's display name, from the profiles table
  createdAt: string      // ISO date, e.g. "2026-12-01"
  channelIds: string[]   // a block can live in several channels
}

export interface Channel {
  id: string
  title: string
  description: string | null
  kind: 'book' | 'theme'
  createdBy: string | null   // profile id of whoever made it; null if their account is gone
}

// A line one member drew from one block to another ("this led to that").
// Called BlockLink because 'link' is already a type of block.
export interface BlockLink {
  from: string        // block id
  to: string          // block id
  createdBy: string   // profile id of whoever drew it; only they can remove it
}
