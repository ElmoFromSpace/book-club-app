import { useEffect, useRef } from 'react'
import { getScene } from '../scenes'
import { H, W } from '../scenes/px'

const FRAME = 1000 / 12   // 12 pictures a second: smooth enough, and it looks like an old game

// A book's pixel-art background. It's drawn small (480 x 270) and stretched without smoothing.
export default function Scene({ id }: { id: string | null }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const scene = getScene(id)
    scene.paint(ctx, performance.now() / 1000)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return   // one still picture

    // requestAnimationFrame calls us before every screen refresh, and stops while the window is
    // hidden, so a scene nobody sees costs nothing.
    let last = 0
    let request = requestAnimationFrame(function tick(now) {
      if (now - last >= FRAME) {
        last = now
        scene.paint(ctx, now / 1000)
      }
      request = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(request)
  }, [id])

  return <canvas ref={canvas} className="scene" width={W} height={H} aria-hidden />
}
