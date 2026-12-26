import type { Club, Member } from '../types'

interface Props {
  club: Club
  members: Member[]
  currentUserId: string
}

// Everyone in the club, in the order they joined.
export default function MembersPage({ club, members, currentUserId }: Props) {
  return (
    <section className="members">
      <h1 className="page-title">who's in the club</h1>
      <p className="muted">{members.length} {members.length === 1 ? 'member' : 'members'}</p>
      <ul className="member-list">
        {members.map((m) => (
          <li key={m.id}>
            <span className="member-name">
              {m.name}
              {m.id === currentUserId && <span className="muted"> (you)</span>}
            </span>
            <span className="muted">
              {m.id === club.ownerId ? 'runs the club' : `joined ${new Date(m.joinedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
