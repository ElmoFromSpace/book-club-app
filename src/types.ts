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
  commentCount: number
}

export interface Comment {
  id: string
  authorId: string
  author: string
  body: string
  createdAt: string   // full ISO date and time
}

export interface Channel {
  id: string
  title: string
  description: string | null
  kind: 'book' | 'theme' | 'intro'   // intro: the club's welcome page, only the owner can change it
  scene: string | null       // books: which background from src/scenes (null = the default one)
  bookId: string | null      // themes: the book channel it belongs to
  createdBy: string | null   // profile id of whoever made it; null if their account is gone
}

// A line one member drew from one block to another ("this led to that").
// Called BlockLink because 'link' is already a type of block.
export interface BlockLink {
  from: string        // block id
  to: string          // block id
  createdBy: string   // profile id of whoever drew it; only they can remove it
}

export interface Club {
  id: string
  name: string
  ownerId: string | null
  votingOpen: boolean
}

export interface Member {
  id: string
  name: string
  joinedAt: string
}

// One page in your private notebook. No channel = the scratchpad.
export interface Note {
  id: string
  channelId: string | null
  title: string
  body: string
  updatedAt: string
}

// "This member can make the hour starting at `slot`."
export interface FreeHour {
  userId: string
  slot: string   // exactly as the database wrote it, so it can be deleted again
}

export interface Vote {
  userId: string
  channelId: string
}
