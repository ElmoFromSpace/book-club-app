import { useState } from 'react'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'password'
  autoComplete?: string
  autoFocus?: boolean
  maxLength?: number
}

const LONGEST = 30   // after this many characters the brackets stop growing and the text scrolls

// A text field drawn as a pair of brackets: [] when empty, and it stretches as you type.
// The font is monospace, so "1ch" (the width of a 0) is the width of every character.
export default function BracketField({ label, value, onChange, type = 'text', ...rest }: Props) {
  const [focused, setFocused] = useState(false)
  const width = value ? Math.min(value.length, LONGEST) + 1 : focused ? 2 : 0.4

  return (
    <label className="bracket-field">
      <span className="bracket-label">{label}</span>
      <span className="brackets">
        <span aria-hidden>[</span>
        <input
          {...rest}
          type={type}
          value={value}
          spellCheck={false}
          style={{ width: `${width}ch` }}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <span aria-hidden>]</span>
      </span>
    </label>
  )
}
