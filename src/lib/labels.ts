export function commentLabel(n: number): string {
  return n === 0 ? 'comment' : n === 1 ? '1 comment' : `${n} comments`
}
