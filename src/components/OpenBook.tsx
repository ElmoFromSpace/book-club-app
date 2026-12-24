import { useEffect, useRef, useState } from 'react'
import { DEFAULT_COVER, SCENE_BOOKS } from '../scenes/catalogue'
import Scene from './Scene'

interface Props {
  scene: string | null     // which background; null = the default one
  title: string
  subtitle: string | null
  onClosed: () => void     // call once the closing animation has finished
  children: (close: () => void) => React.ReactNode   // the page, handed a function that closes the book
}

const OPEN_MS = 1700
const CLOSE_MS = 900

// Shows a channel as a book: it opens, the scene spreads across both pages, and then the page's
// content fades in on top. index.css does the moving; this keeps track of which part we're in.
export default function OpenBook({ scene, title, subtitle, onClosed, children }: Props) {
  // Some people have animations turned off in their system settings: skip straight to the page.
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [phase, setPhase] = useState<'opening' | 'open' | 'closing'>(still ? 'open' : 'opening')

  // Always call the newest onClosed without restarting the timer below when it changes
  const closed = useRef(onClosed)
  closed.current = onClosed

  useEffect(() => {
    if (phase === 'opening') {
      const timer = setTimeout(() => setPhase('open'), OPEN_MS)
      return () => clearTimeout(timer)
    }
    if (phase === 'closing') {
      const timer = setTimeout(() => closed.current(), still ? 0 : CLOSE_MS)
      return () => clearTimeout(timer)
    }
  }, [phase, still])

  // The page underneath shouldn't scroll while the book covers it.
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const [cloth, lettering] = SCENE_BOOKS.find((b) => b.id === scene)?.cover ?? DEFAULT_COVER
  const time = phase === 'closing' ? CLOSE_MS : OPEN_MS

  return (
    <div className={phase === 'open' ? 'open-book is-open' : 'open-book'} role="dialog" aria-modal="true" aria-label={title}>
      {phase === 'open' || still ? (
        <>
          <div className="book-scene"><Scene id={scene} /></div>
          <div className="book-scroll">{children(() => setPhase('closing'))}</div>
        </>
      ) : (
        <div
          className={`book-stage ${phase}`}
          aria-hidden
          style={{ '--time': `${time}ms`, '--cloth': cloth, '--lettering': lettering } as React.CSSProperties}
        >
          <div className="book-shade" />
          <div className="book-spread">
            {/* The last page on the right, already showing its half of the scene */}
            <div className="page-right"><Scene id={scene} /></div>
            {/* Then what swings open: two sheets of paper, and the cover on top. The first sheet
                to lie flat on the left at the end carries the scene's left half on its back. */}
            <div className="leaf" style={{ '--z': '1px' } as React.CSSProperties}>
              <div className="leaf-paper" />
              <div className="leaf-back"><Scene id={scene} /></div>
            </div>
            <div className="leaf" style={{ '--z': '2px' } as React.CSSProperties}>
              <div className="leaf-paper" />
              <div className="leaf-back leaf-paper" />
            </div>
            <div className="leaf" style={{ '--z': '3px' } as React.CSSProperties}>
              <div className="leaf-paper" />
              <div className="leaf-back leaf-paper" />
            </div>
            <div className="leaf" style={{ '--z': '4px' } as React.CSSProperties}>
              <div className="book-cover"><b>{title}</b><span>{subtitle}</span></div>
              <div className="leaf-back leaf-paper" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
