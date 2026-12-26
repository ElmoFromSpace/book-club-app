// The books that come with their own background. To add one: give it a line here, and draw its
// scene under the same id in index.ts.
export interface SceneBook {
  id: string       // saved in the database as channels.scene
  title: string
  author: string
  cover: [string, string]   // colors of the closed book: cloth, and lettering
}

export const SCENE_BOOKS: SceneBook[] = [
  { id: 'brave-new-world', title: 'Brave New World', author: 'Aldous Huxley', cover: ['#12403f', '#f0b35a'] },
  { id: 'to-live', title: 'To Live', author: 'Yu Hua', cover: ['#3f5a2c', '#ecd9a0'] },
  { id: 'chip-war', title: 'Chip War', author: 'Chris Miller', cover: ['#101a38', '#6fe3d2'] },
  { id: 'crime-and-punishment', title: 'Crime and Punishment', author: 'Fyodor Dostoyevsky', cover: ['#2c2f24', '#d8c25c'] },
  { id: 'brothers-karamazov', title: 'The Brothers Karamazov', author: 'Fyodor Dostoyevsky', cover: ['#1b2644', '#e9c46a'] },
  { id: 'steppenwolf', title: 'Steppenwolf', author: 'Hermann Hesse', cover: ['#4a1240', '#ffb13d'] },
  { id: 'creative-act', title: 'The Creative Act', author: 'Rick Rubin', cover: ['#b9b7ab', '#1c1c1c'] },
  { id: 'revolt-of-the-public', title: 'The Revolt of the Public', author: 'Martin Gurri', cover: ['#2b1f8a', '#e6b7a8'] },
  { id: 'flying-car', title: 'Where Is My Flying Car?', author: 'J. Storrs Hall', cover: ['#1f6f8c', '#ffe0a8'] },
  { id: 'sovereign-individual', title: 'The Sovereign Individual', author: 'James Dale Davidson and William Rees-Mogg', cover: ['#0f4f66', '#f28a1e'] },
  { id: 'dream-machine', title: 'The Dream Machine', author: 'M. Mitchell Waldrop', cover: ['#3d3558', '#f3cfc0'] },
  { id: 'innovators-dilemma', title: "The Innovator's Dilemma", author: 'Clayton M. Christensen', cover: ['#22306e', '#f5d21f'] },
  { id: 'poor-charlies-almanack', title: "Poor Charlie's Almanack", author: 'Charles T. Munger', cover: ['#33402b', '#e8c98a'] },
  { id: 'medium-raw', title: 'Medium Raw', author: 'Anthony Bourdain', cover: ['#8f1d1d', '#f4e6c8'] },
  { id: 'trust', title: 'Trust', author: 'Hernan Diaz', cover: ['#14382e', '#e0b85a'] },
  { id: 'dune', title: 'Dune', author: 'Frank Herbert', cover: ['#8a3f1c', '#ffd58a'] },
  { id: 'misbehaving', title: 'Misbehaving', author: 'Richard H. Thaler', cover: ['#d8902c', '#1c2c50'] },
]

export const DEFAULT_COVER: [string, string] = ['#3a2230', '#f0d9b5']
