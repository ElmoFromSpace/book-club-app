import type { Block, Channel } from './types'

// Placeholder data. In Milestone 3 this file goes away and the
// same shapes come from the database instead.

export const channels: Channel[] = [
  { id: 'c1', title: 'The Remains of the Day', description: 'December pick. Kazuo Ishiguro.', kind: 'book' },
  { id: 'c2', title: 'Piranesi', description: 'January pick. Susanna Clarke.', kind: 'book' },
  { id: 'c3', title: 'Memory', description: 'How the books handle remembering and misremembering.', kind: 'theme' },
  { id: 'c4', title: 'Houses', description: 'Buildings as characters.', kind: 'theme' },
]

export const blocks: Block[] = [
  {
    id: 'b1', type: 'quote', author: 'Maya', createdAt: '2026-12-02',
    content: 'What is the point of worrying oneself too much about what one could or could not have done?',
    source: 'Day Six', title: 'The pier scene', channelIds: ['c1', 'c3'],
  },
  {
    id: 'b2', type: 'text', author: 'Ved', createdAt: '2026-12-03',
    content: 'Is Stevens an unreliable narrator, or just a polite one? Bring examples for the 18th.',
    title: 'Discussion question', channelIds: ['c1'],
  },
  {
    id: 'b3', type: 'link', author: 'Jonah', createdAt: '2026-12-04',
    content: 'Interview where Ishiguro talks about writing the book in four weeks.',
    url: 'https://example.com/ishiguro-interview', title: 'Four-week draft', channelIds: ['c1'],
  },
  {
    id: 'b4', type: 'text', author: 'Priya', createdAt: '2026-12-05',
    content: 'Darlington Hall feels like a second narrator. Every room has an opinion.',
    channelIds: ['c1', 'c4'],
  },
  {
    id: 'b5', type: 'quote', author: 'Ved', createdAt: '2026-12-08',
    content: 'The Beauty of the House is immeasurable; its Kindness infinite.',
    source: 'Part 1', title: 'Opening line', channelIds: ['c2', 'c4'],
  },
  {
    id: 'b6', type: 'text', author: 'Maya', createdAt: '2026-12-09',
    content: 'Both narrators keep journals. Both journals leave things out.',
    title: 'Pattern?', channelIds: ['c1', 'c2', 'c3'],
  },
]
