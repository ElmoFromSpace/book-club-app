import { H, W, mixed, rng, shade, Pix, type Color, type SceneArt } from './px'

// Medium Raw: long after service, somewhere in Hanoi. A cook is still working the flames, the
// pot never goes cold, and a traveler too tall for his stool is exactly where he wants to be.
export const mediumRaw: SceneArt = (p) => {
  const r = rng(41)
  p.grad(0, 0, W, 90, ['#0b0a1e', '#1b1438', '#3a1f4c', '#6a3050'])
  for (let i = 0; i < 40; i++) p.set(r() * W, r() * 40, '#6a5a8a')

  // Tube houses: narrow, tall, every one a different faded color
  const walls: [string, string, string][] = [
    ['#2c2a1c', '#6a5a2c', '#a88a3c'], ['#14282c', '#2a5452', '#4a8478'], ['#34182a', '#743a48', '#b06458'],
    ['#1c2038', '#3a4470', '#5c6c98'], ['#2e2018', '#745038', '#b0845a'], ['#1c2a1c', '#46603a', '#7c9058'],
  ]
  const lamps: [number, number, number][] = []
  let x = -8
  for (let i = 0; x < W; i++) {
    const w = 40 + Math.floor(r() * 22), top = 18 + Math.floor(r() * 44), pal = walls[(i * 5 + 1) % 6]
    for (let y = top; y < 196; y++) for (let k = 0; k < w; k++) p.set(x + k, y, shade(pal, 0.2 + (y - top) / 260 + (k < 3 ? 0.2 : 0) + (r() - 0.5) * 0.22 - (r() < 0.02 ? 0.4 : 0), x + k, y))
    p.rect(x - 1, top - 3, w + 2, 3, pal[2]); p.rect(x + w - 1, top, 1, 196 - top, '#0c0a18')
    if (i % 2) { p.rect(x + 8, top - 13, 16, 10, '#2a3448'); p.rect(x + 8, top - 13, 16, 1, '#6a7a98'); p.rect(x + 10, top - 3, 2, 2, '#141a28') }   // water tank
    for (let y = top + 9, floor = 0; y < 100; y += 32, floor++) {
      const lit = r() < 0.6, n = w > 50 ? 2 : 1
      for (let k = 0; k < n; k++) {
        const wx = x + (w / n) * (k + 0.5) - 7
        p.rect(wx - 5, y, 24, 18, pal[0]); p.grad(wx, y + 1, 14, 16, lit ? ['#ffd98a', '#f0a04a', '#b0603a'] : ['#1a1a30', '#10101f']); p.rect(wx + 6, y, 2, 18, pal[0])
        for (let q = 0; q < 5; q++) { p.rect(wx - 5, y + 2 + q * 3, 4, 1, pal[2]); p.rect(wx + 15, y + 2 + q * 3, 4, 1, pal[2]) }   // shutters
        if (lit && y + 19 < 88) lamps.push([wx + 7, y + 9, i + k])
      }
      if (floor % 2 === 0) {   // a balcony, with its jungle
        p.rect(x + 3, y + 24, w - 6, 2, '#0f0d1a'); for (let k = 5; k < w - 4; k += 3) p.rect(x + k, y + 17, 1, 7, '#0f0d1a'); p.rect(x + 3, y + 16, w - 6, 1, '#0f0d1a')
        for (let k = 0; k < 4; k++) p.blob([[x + 6 + r() * (w - 12), y + 16, 3 + r() * 3], [x + 6 + r() * (w - 12), y + 20, 2 + r() * 3]], ['#0c1c18', '#1c3c28', '#3c6c38'], [0.2, -0.8], 0.5, i * 9 + k)
      }
    }
    x += w
  }
  // The famous tangle of wires
  for (let i = 0; i < 13; i++) { const a = 26 + r() * 34, b = 26 + r() * 34, sag = 8 + r() * 22; for (let k = 0; k <= W; k++) p.set(k, a + (b - a) * (k / W) + Math.sin((k / W) * Math.PI * 2 % Math.PI) * sag, '#08070f') }
  p.rect(222, 14, 4, 184, '#0c0a14'); p.rect(212, 26, 24, 2, '#0c0a14'); p.rect(214, 38, 20, 2, '#0c0a14'); p.rect(216, 44, 9, 12, '#1a1826'); p.rect(226, 40, 8, 9, '#1a1826')

  // The kitchen, open to the street: tile, steel, and too much light
  const KX = 22, KW = 178, KY = 104
  p.rect(KX - 5, KY - 5, KW + 10, 98, '#140c14'); p.grad(KX, KY, KW, 92, ['#f0d8a0', '#e0b878', '#b88458'])
  for (let y = KY; y < 196; y += 7) p.rect(KX, y, KW, 1, '#a87850'); for (let y = 0; y < 13; y++) for (let k = (y % 2) * 6; k < KW; k += 12) p.rect(KX + k, KY + y * 7, 1, 7, '#b88a5c')
  p.poly([[KX + 34, KY + 16], [KX + 126, KY + 16], [KX + 114, KY], [KX + 46, KY]], (a, b) => shade(['#5a6070', '#98a0ac', '#dce0e4'], 0.75 - (a - KX - 34) / 130 + (b % 3 ? 0 : 0.12), a, b)); p.rect(KX + 32, KY + 16, 96, 3, '#4a4e5c')
  p.rect(KX + 3, KY + 24, 30, 2, '#4a4e5c'); for (const [k, s] of [[7, 4], [17, 5], [28, 3]]) { p.rect(KX + k, KY + 26, 1, 5, '#4a4e5c'); p.oval(KX + k, KY + 31 + s, s, s, '#3a3440'); p.oval(KX + k - 1, KY + 30 + s, s - 2, s - 2, '#7a6a70') }   // pans
  p.rect(KX + 134, KY + 22, 38, 2, '#5a4a40'); p.rect(KX + 134, KY + 40, 38, 2, '#5a4a40'); for (let i = 0; i < 6; i++) { p.rect(KX + 136 + i * 6, KY + 15, 4, 7, ['#a8382c', '#d89a3c', '#3c6c38', '#e8e0d0', '#5a2a20', '#c86a2c'][i]); if (i < 4) for (let k = 0; k < 4; k++) p.rect(KX + 136 + i * 9, KY + 38 - k * 2, 7, 1, k % 2 ? '#c8c8d0' : '#ffffff') }
  p.grad(KX, 164, KW, 32, ['#c8ccd4', '#8a909c', '#565c6a']); p.rect(KX, 162, KW, 3, '#f0f4f8'); for (let k = 30; k < KW; k += 36) p.rect(KX + k, 168, 1, 26, '#3c4250'); for (let k = 0; k < 5; k++) p.oval(KX + 14 + k * 36, 172, 2, 2, '#a8382c')
  p.rect(KX + 140, 157, 26, 5, '#c8905a'); p.rect(KX + 140, 161, 26, 1, '#7a4a2c'); p.line(KX + 146, 155, KX + 158, 155, '#f0f4f8', 2); p.rect(KX + 158, 154, 6, 2, '#1a1420'); p.oval(KX + 143, 155, 3, 2, '#3c8a3c')   // board and knife
  p.poly([[KX - 10, KY - 1], [KX + KW + 10, KY - 1], [KX + KW + 5, KY - 15], [KX - 5, KY - 15]], (a, b) => shade(['#4a1018', '#8a1f24', '#c23a30'], 0.7 - (b - KY + 15) / 40 + (a % 9 === 0 ? -0.4 : 0), a, b)); p.rect(KX - 10, KY - 1, KW + 20, 2, '#2a0a12')
  p.text(KX + 41, KY - 13, 'MEDIUM RAW', '#ffe8c0', 2)

  // The noodle stall: awning, counter, ducks in a row
  const SX = 252
  p.grad(SX, 118, 122, 78, ['#4a2418', '#7a3c20', '#5a2c1c']); for (let y = 118; y < 196; y += 6) p.rect(SX, y, 122, 1, '#381a14')
  for (let i = 0; i < 13; i++) p.poly([[SX - 6 + i * 10.4, 118], [SX + 4.4 + i * 10.4, 118], [SX + 8 + i * 8.6, 98], [SX - 0.6 + i * 8.6, 98]], i % 2 ? '#e8dcc0' : '#2c7a78'); for (let i = 0; i < 13; i++) p.oval(SX - 1 + i * 10.4, 118, 5, 4, i % 2 ? '#c8b894' : '#1f5a5c')
  p.rect(SX + 4, 128, 40, 1, '#1a1018'); for (let i = 0; i < 4; i++) { const k = SX + 9 + i * 10; p.rect(k, 129, 1, 4, '#1a1018'); p.oval(k, 138, 3, 6, '#a84a1c'); p.oval(k - 1, 137, 1.5, 4, '#e88a3c'); p.line(k, 132, k + 2, 130, '#a84a1c') }
  p.grad(SX - 4, 172, 92, 26, ['#a8adb8', '#6a7080', '#3c4250']); p.rect(SX - 6, 170, 96, 3, '#e0e4ea'); p.rect(SX + 2, 178, 34, 13, '#c2302c'); p.text(SX + 5, 180, 'PHO', '#ffe8a0', 2)
  for (let k = 0; k < 6; k++) p.rect(SX + 66, 168 - k * 3, 16, 2, k % 2 ? '#dce4f0' : '#4a7ab8')

  // Street
  p.grad(0, 196, W, 14, ['#4a3a4c', '#362c40']); p.rect(0, 196, W, 1, '#7a5a60'); for (let k = 0; k < W; k += 22) p.line(k, 197, k - 7, 209, '#241c30'); p.rect(0, 209, W, 3, '#8a7a80'); p.rect(0, 212, W, 2, '#0c0a14')

  const lanterns = Array.from({ length: 9 }, (_, i) => [206 + i * 33, 74 + Math.sin((i / 8) * Math.PI) * 15] as const)
  const reds = ['#e8402c', '#f0a03c', '#d83a5a', '#4ab8a0', '#f0d04a']

  const stool = (f: Pix, a: number, b: number, c: Color, d: Color) => { f.rect(a, b, 14, 3, c); f.rect(a + 1, b + 3, 2, 9, d); f.rect(a + 11, b + 3, 2, 9, d); f.rect(a + 2, b + 6, 10, 1, d) }
  const scooter = (f: Pix, a: number, b: number, dir: number, c: Color, coat: Color, t: number) => {
    const X = (v: number) => a + v * dir, box = (v: number, y: number, w: number, h: number, k: Color) => f.rect(dir > 0 ? X(v) : X(v + w), b + y, w, h, k)
    for (const v of [4, 32]) { f.oval(X(v), b, 5, 5, '#07060c'); f.oval(X(v), b, 2, 2, '#8a8a98'); f.set(X(v + Math.cos(t * 20) * 3), b + Math.sin(t * 20) * 3, '#c8c8d8') }
    f.poly([[X(0), b - 4], [X(3), b - 11], [X(18), b - 11], [X(21), b - 3], [X(28), b - 3], [X(29), b - 17], [X(33), b - 17], [X(35), b - 3], [X(30), b], [X(8), b]], c); f.line(X(27), b - 19, X(32), b - 19, '#c8c8d8'); box(2, -13, 16, 2, '#1a1420')
    f.poly([[X(7), b - 13], [X(16), b - 13], [X(17), b - 29], [X(9), b - 29]], coat); f.line(X(15), b - 25, X(28), b - 19, coat, 3); f.line(X(13), b - 12, X(23), b - 11, '#2a2c40', 4); f.line(X(23), b - 11, X(23), b - 3, '#2a2c40', 3); f.oval(X(13), b - 33, 5, 5, '#e0e0e8'); box(14, -34, 4, 3, '#1a2038')
    box(-7, -22, 11, 11, '#3c8a3c'); box(-6, -24, 9, 3, '#e8c04a'); f.oval(X(36), b - 13, 2, 2, '#fffbe0'); f.set(X(0), b - 8, '#ff3a2a')
  }

  return (f, t) => {
    for (const [a, b, i] of lamps) if (Math.sin(t * 0.21 + i * 2.7) > 0.93) f.veil(Math.round(a) - 7, Math.round(b) - 8, 14, 16, '#141226', 0.8)
    // Neon that's nearly given up
    const on = Math.sin(t * 17) + Math.sin(t * 3.1) > -1.5
    f.rect(391, 95, 17, 51, '#120c1c'); f.rect(391, 95, 17, 1, '#5a4a60'); [...'BIA'].forEach((ch, i) => f.text(395, 98 + i * 16, ch, on || i !== 1 ? '#ff5a8a' : '#4a2038', 3)); if (on) f.glow(400, 120, 40, '#ff3a78', 0.2)

    // The cook and the flames
    const toss = Math.sin(t * 3.2), up = Math.max(0, toss), flare = Math.max(0, Math.sin(t * 0.9)) ** 3, CX = 112
    f.rect(CX - 34, 157, 32, 5, '#2a2630'); f.rect(CX - 32, 155, 28, 2, '#4a4450')
    for (let i = 0; i < 26; i++) {
      const k = (t * 2.2 + i * 0.137) % 1, h = 13 + flare * 34, a = CX - 18 + Math.sin(i * 2.4) * (13 - k * 9) + Math.sin(t * 9 + i) * 2
      const s = (1 - k) * (3 + flare * 2); if (s > 0.8) f.oval(a, 151 - k * h - s * 0.6, s, s * 1.5, ['#fff4c0', '#ffd04a', '#ff8a2a', '#e0401c'][Math.min(3, Math.floor(k * 3 + 0.8))])
    }
    f.glow(CX - 18, 132 - flare * 12, 46 + flare * 40, '#ff9a30', 0.13 + flare * 0.2)
    const wy = 149 - up * 5
    f.poly([[CX - 34, wy - 4], [CX - 4, wy - 4 - up * 2], [CX - 10, wy + 4], [CX - 28, wy + 5]], '#16121c'); f.line(CX - 34, wy - 4, CX - 4, wy - 4 - up * 2, '#6a6478')
    for (let i = 0; i < 9; i++) f.rect(CX - 28 + i * 2.7 + toss, wy - 6 - up * (6 + ((i * 7) % 11)), 2, 2, ['#5ab04a', '#f0a03c', '#e8e0c0', '#c23a30'][i % 4])
    f.poly([[CX + 6, 134], [CX + 24, 134], [CX + 28, 163], [CX + 2, 163]], '#f4f0e8'); f.poly([[CX + 19, 134], [CX + 24, 134], [CX + 28, 163], [CX + 20, 163]], '#c0b8b4'); f.rect(CX + 4, 151, 23, 11, '#2c3a5c'); f.line(CX + 9, 138, CX + 1, 148 - up * 3, '#f4f0e8', 5); f.line(CX + 1, 148 - up * 3, CX - 5, wy - 4 - up * 2, '#c88a68', 3)
    f.oval(CX + 14, 126, 6, 7, '#c88a68'); f.rect(CX + 7, 118, 14, 5, '#c2302c'); f.oval(CX + 14, 118, 7, 4, '#c2302c'); f.line(CX + 20, 121, CX + 25, 125, '#c2302c', 2); f.rect(CX + 8, 125, 2, 1, '#1a1018'); f.line(CX + 22, 140, CX + 29, 150, '#c0b8b4', 4)
    for (let i = 0; i < 5; i++) { f.rect(72 + i * 11 + Math.sin(t * 2 + i) * 0.6, 123, 7, 9, '#fff8e8'); f.rect(74 + i * 11, 126, 4, 1, '#8a8078'); f.rect(74 + i * 11, 128, 3, 1, '#8a8078') }   // tickets, always more

    // The stall's keeper, ladling
    const dip = Math.sin(t * 1.3), VX = SX + 50
    f.poly([[VX - 8, 146], [VX + 8, 146], [VX + 11, 171], [VX - 11, 171]], '#8a3a6a'); f.oval(VX, 139, 5, 6, '#c8906c'); f.poly([[VX - 14, 138], [VX, 127], [VX + 14, 138]], (a, b) => shade(['#8a6a34', '#d8b468', '#f8e4a0'], 0.8 - (a - VX + 14) / 40, a, b)); f.rect(VX - 14, 138, 28, 1, '#6a4c24')
    f.line(VX - 7, 149, VX - 16, 155 + dip * 3, '#8a3a6a', 4); f.line(VX - 16, 155 + dip * 3, VX - 19, 166 + dip * 5, '#c8c8d0')
    f.poly([[SX + 12, 156], [SX + 42, 156], [SX + 40, 171], [SX + 14, 171]], (a, b) => shade(['#4a4e5c', '#9aa0ac', '#e8ecf0'], 0.8 - (a - SX - 12) / 36, a, b)); f.rect(SX + 10, 154, 34, 3, '#dce0e4')
    for (let i = 0; i < 16; i++) { const k = (t * 0.16 + i / 16) % 1; f.glow(SX + 27 + Math.sin(k * 5 + i * 1.7 + t * 0.3) * (4 + k * 17), 152 - k * 80, 5 + k * 13, '#fff0dc', 0.34 * (1 - k)) }
    const bulb = SX + 62 + Math.sin(t * 0.9) * 2; f.line(SX + 62, 118, bulb, 130, '#0c0a14'); f.oval(bulb, 133, 3, 3, '#fffbe0'); f.glow(bulb, 134, 62, '#ffc868', 0.42)

    // A tall man, a very small stool, a bowl of noodles
    const lift = (Math.sin(t * 1.1) + 1) / 2, TX = 420
    f.rect(TX - 37, 190, 34, 3, '#3c78c8'); f.rect(TX - 35, 193, 3, 14, '#28508a'); f.rect(TX - 9, 193, 3, 14, '#28508a'); stool(f, TX - 58, 196, '#e0403c', '#98282c'); stool(f, TX + 2, 195, '#3c78c8', '#28508a')
    f.line(TX + 8, 194, TX - 9, 184, '#2c3450', 7); f.line(TX - 9, 184, TX - 12, 205, '#2c3450', 5); f.rect(TX - 19, 204, 10, 4, '#7a5234')
    f.poly([[TX, 196], [TX + 17, 196], [TX + 13, 166], [TX - 3, 161], [TX - 6, 168]], (a, b) => shade(['#1c1c28', '#383a4c', '#5c6074'], 0.25 + (TX + 16 - a) / 34, a, b)); f.oval(TX - 6, 154, 6, 8, '#d0a07c'); f.poly([[TX - 11, 148], [TX - 6, 143], [TX + 2, 147], [TX + 2, 156], [TX - 2, 152], [TX - 3, 148]], '#c8c8cc'); f.rect(TX - 11, 153, 2, 1, '#1c1420')
    const hy = 184 - lift * 19; f.line(TX - 1, 170, TX - 9, 178 - lift * 6, '#383a4c', 5); f.line(TX - 9, 178 - lift * 6, TX - 15, hy, '#d0a07c', 3); f.line(TX - 15, hy, TX - 22, hy + 3, '#e8c88a'); f.line(TX - 15, hy - 1, TX - 22, hy + 1, '#e8c88a'); for (let i = 0; i < 3; i++) f.line(TX - 22 + i, hy + 3, TX - 22 + i + Math.sin(t * 5 + i), 186, '#fff0c8')
    f.poly([[TX - 30, 184], [TX - 13, 184], [TX - 17, 190], [TX - 26, 190]], '#f0f4f8'); f.rect(TX - 30, 184, 17, 1, '#4a7ab8'); f.rect(TX - 36, 180, 4, 10, '#3c8a4a'); f.rect(TX - 35, 176, 2, 4, '#3c8a4a'); f.rect(TX - 36, 184, 4, 3, '#f0e8c8')
    for (let i = 0; i < 5; i++) { const k = (t * 0.3 + i / 5) % 1; f.glow(TX - 22 + Math.sin(k * 6 + i) * 4, 182 - k * 22, 3 + k * 4, '#ffffff', 0.3 * (1 - k)) }
    // Someone waiting for scraps
    const tail = Math.sin(t * 2) * 3; f.oval(350, 203, 7, 4, '#d8843c'); f.oval(342, 199, 4, 4, '#d8843c'); f.set(339, 195, '#d8843c'); f.set(344, 195, '#d8843c'); f.set(340, 199, '#1a1018'); f.line(356, 202, 361, 197 + tail, '#d8843c', 2); f.rect(345, 206, 2, 3, '#b0642c'); f.rect(353, 206, 2, 3, '#b0642c')

    for (let k = 206; k < W; k++) f.set(k, 72 + Math.sin(((k - 206) / 264) * Math.PI) * 15, '#08070f')
    lanterns.forEach(([a, b], i) => { const s = Math.sin(t * 1.1 + i * 0.8) * 1.6, c = reds[i % 5]; f.glow(a + s, b + 9, 20, c, 0.34); f.oval(a + s, b + 9, 5, 6, c); f.oval(a + s - 1, b + 8, 2, 4, '#ffe8b0'); f.rect(a + s - 2, b + 2, 5, 1, '#2a1018'); f.rect(a + s - 2, b + 15, 5, 1, '#2a1018'); f.rect(a + s, b + 16, 1, 5, '#f0c04a') })

    // A wet road, and the scooters that never stop
    f.water(214, 56, t, '#0c0a18', { wobble: 3, near: 0.32, far: 0.66, squeeze: 2 })
    for (let i = 0; i < 26; i++) f.rect((i * 97) % W, 218 + (i * 23) % 50, 8 + i % 9, 1, i % 3 ? '#2a2038' : '#5a4458')
    const s1 = ((t * 46) % 760) - 60, s2 = 540 - ((t * 34 + 300) % 820)
    f.glow(s1 + 62, 232, 34, '#fff0b0', 0.4, 0.4); scooter(f, s1, 236, 1, '#c2302c', '#3c6c8a', t)
    f.glow(s2 - 66, 252, 40, '#fff0b0', 0.4, 0.4); scooter(f, s2, 256, -1, '#4aa0a8', '#d89a3c', t)
  }
}

// Trust: one fortune, four tellings. The same line runs through every window: it climbs over
// Manhattan, falls, and in the last one, hers, it turns out to be the ridge of a mountain.
export const trust: SceneArt = (p) => {
  const r = rng(29), WX = [36, 140, 244, 348], WW = 92, BOTTOM = 164
  const topOf = (k: number) => (k < 7 || k >= WW - 7 ? 44 : k < 15 || k >= WW - 15 ? 34 : k < 25 || k >= WW - 25 ? 27 : 22)
  const windowAt = (x: number, y: number) => WX.findIndex((a) => x >= a && x < a + WW && y >= topOf(x - a) && y < BOTTOM)

  // Dark green panelling with gold in it
  for (let y = 0; y < 200; y++) for (let x = 0; x < W; x++) p.set(x, y, shade(['#04100e', '#0a211c', '#12362d', '#1c4c3e'], 0.55 - y / 420 + 0.1 * Math.sin(x / 5 + Math.sin(y / 17) * 2) - Math.abs(x - 240) / 700, x, y))
  p.rect(0, 9, W, 1, '#c89a44'); p.rect(0, 12, W, 2, '#8a6428'); for (let x = 0; x < W; x += 12) { p.line(x, 9, x + 6, 3, '#8a6428'); p.line(x + 6, 3, x + 12, 9, '#8a6428') }

  // What each window looks out on
  const buildings = Array.from({ length: 44 }, (_, i) => ({ x: i * 11 - 14 + r() * 6, w: 11 + r() * 13, top: 92 + r() * 44 - (i % 6 === 2 ? 26 : 0), steps: Math.floor(r() * 3), near: i % 2 }))
  const views: { sky: Color[]; far: Color; near: Color; lit: Color; n: number }[] = [
    { sky: ['#4a2a5a', '#a8485a', '#ec8a48', '#ffd06a'], far: '#7a3a50', near: '#2c1830', lit: '#ffe08a', n: 0.3 },
    { sky: ['#050a20', '#0c1838', '#1c3058', '#3a4a70'], far: '#16264a', near: '#070d20', lit: '#ffd46a', n: 0.55 },
    { sky: ['#2a3440', '#465460', '#6a7880', '#8a949a'], far: '#4a5862', near: '#20282f', lit: '#c8d0c0', n: 0.12 },
  ]
  const outside = views.map((v, n) => {
    const f = new Pix(); f.grad(0, 20, W, 146, v.sky)
    if (n === 0) { f.oval(82, 122, 17, 17, '#fff0b0'); f.glow(82, 122, 54, '#ffe08a', 0.5) }
    if (n === 1) { for (let i = 0; i < 90; i++) f.set(140 + r() * 92, 22 + r() * 70, r() < 0.3 ? '#ffffff' : '#5a70a8'); f.oval(214, 48, 8, 8, '#f4ecd0'); f.oval(217, 46, 7, 7, '#0c1838') }
    for (const near of [0, 1]) for (const b of buildings) if (b.near === near) {
      const c = near ? v.near : v.far, top = b.top + near * 14
      f.rect(b.x, top, b.w, 170 - top, c); for (let s = 1; s <= b.steps; s++) f.rect(b.x + s * 2.4, top - s * 7, b.w - s * 4.8, 8, c)
      if (b.steps === 2) f.rect(b.x + b.w / 2, top - 27, 1, 14, c)
      f.rect(b.x, top, 1, 170 - top, mixed(c, v.lit, 0.22))
      for (let y = top + 3; y < 164; y += 4) for (let x = b.x + 2; x < b.x + b.w - 2; x += 3) if (r() < v.n * (near ? 1 : 0.5)) f.set(x, y, near ? v.lit : mixed(v.lit, c, 0.5))
    }
    return f
  })
  // The line: a fortune in three windows, a mountain in the fourth
  const line = Array.from({ length: W }, (_, x) => {
    const jag = Math.sin(x / 3.1) * 2.5 + Math.sin(x / 7.7) * 4
    if (x < 300) return 132 - ((x - 36) / 264) ** 1.7 * 82 + jag
    if (x < 344) return 50 + ((x - 300) / 44) ** 1.4 * 92 + jag * 1.4
    const m = (x - 348) / 92; return 134 - 76 * Math.max(0, 1 - Math.abs(m - 0.44) * 2.3) ** 0.9 - 34 * Math.max(0, 1 - Math.abs(m - 0.92) * 4) + jag
  })
  const alps = new Pix(); alps.grad(0, 20, W, 146, ['#6a86b8', '#a8b0d0', '#f0c0b8', '#ffe4c0'])
  for (let x = 346; x < 442; x++) for (let y = Math.round(line[x]); y < 166; y++) { const d = y - line[x], left = (line[Math.min(W - 1, x + 3)] ?? 0) < line[x - 3]; alps.set(x, y, d < 20 + Math.sin(x / 2.3) * 7 ? shade(left ? ['#b8c0dc', '#f4e8ec', '#ffffff'] : ['#6a7cae', '#98a6cc', '#c8cce4'], 0.7 - d / 50, x, y) : shade(['#2a3a5c', '#4a5a84', '#7a86a8'], 0.8 - d / 90 + (left ? 0.15 : -0.1), x, y)) }
  for (let i = 0; i < 46; i++) { const x = 344 + r() * 100, y = 146 + r() * 20; alps.poly([[x - 4, y + 8], [x, y - 7], [x + 4, y + 8]], r() < 0.5 ? '#1c3038' : '#2a4448'); alps.set(x, y - 6, '#ffffff') }
  alps.rect(376, 140, 40, 15, '#f0e4d4'); alps.poly([[373, 141], [381, 133], [411, 133], [419, 141]], '#8a4a48'); alps.rect(394, 126, 4, 9, '#f0e4d4'); alps.poly([[392, 127], [396, 119], [400, 127]], '#8a4a48'); for (let i = 0; i < 9; i++) for (const y of [143, 149]) alps.rect(379 + i * 4, y, 2, 3, (i * 3 + y) % 4 ? '#5a6a90' : '#ffd070')   // the sanatorium
  outside.push(alps)

  for (let y = 0; y < BOTTOM; y++) for (let x = 0; x < W; x++) { const n = windowAt(x, y); if (n >= 0) p.data[y * W + x] = outside[n].data[y * W + x] }
  const bars = (f: Pix) => { for (const a of WX) { for (const k of [30, 61]) f.rect(a + k, topOf(k), 2, BOTTOM - topOf(k), '#a87c34'); f.rect(a, 74, WW, 2, '#a87c34'); f.rect(a, 119, WW, 1, '#a87c34') } }
  for (const a of WX) for (let k = -3; k < WW + 3; k++) { const t0 = topOf(Math.max(0, Math.min(WW - 1, k))); p.rect(a + k, t0 - 4, 1, 4, '#d8ac54'); if (k < 0 || k >= WW) p.rect(a + k, t0, 1, BOTTOM - t0, k === -1 || k === WW ? '#6a4a1c' : '#d8ac54') }
  for (const a of WX) { p.rect(a - 5, BOTTOM, WW + 10, 4, '#d8ac54'); p.rect(a - 5, BOTTOM + 3, WW + 10, 2, '#6a4a1c'); for (let i = -4; i <= 4; i++) p.line(a + 46, 21, a + 46 + i * 4, 15 + Math.abs(i), '#c89a44') }
  bars(p)

  // Herringbone floor, with each window's light lying across it
  p.rect(0, 190, W, 8, '#0a1c18'); p.rect(0, 190, W, 1, '#c89a44'); p.rect(0, 197, W, 1, '#04100e')
  const tints = ['#f09a50', '#4a6aa8', '#8a9aa4', '#ffd8c0']
  for (let y = 198; y < H; y++) for (let x = 0; x < W; x++) {
    const d = 60 / (y - 168), u = (x - 240) * d * 0.5 + 400, v = d * 60, zig = Math.floor(u / 16) % 2 ? u % 16 : 16 - (u % 16)
    let c: Color = shade(['#1c0e0a', '#3a1e12', '#5c321c', '#7a4826'], 0.32 + (y - 198) / 170 + ((Math.floor((v + zig) / 5) * 37) % 5) * 0.06 - ((v + zig) % 5 < 0.6 ? 0.25 : 0), x, y)
    const k = (y - 198) / 72, sx = 240 + (x - 240) / (1 + k * 0.45), n = WX.findIndex((a) => sx > a + 4 && sx < a + WW - 4)
    if (n >= 0 && k < 0.8 && Math.abs(((sx - WX[n]) % 31) - 30) > 1.5) c = mixed(c, tints[n], 0.34 * (1 - k))
    p.set(x, y, c)
  }
  // His rug, his chair, his machine
  p.oval(150, 243, 96, 15, '#4a1420'); p.oval(150, 243, 91, 13, '#7a2430'); p.oval(150, 243, 84, 11, '#4a1420'); p.oval(150, 243, 80, 10, '#6a1c2a')
  // Her desk, with everything on it that matters
  p.rect(352, 211, 98, 5, '#8a5430'); p.rect(352, 211, 98, 1, '#d89a5c'); p.rect(355, 216, 24, 32, '#5c341e'); p.rect(423, 216, 24, 32, '#5c341e'); for (const a of [357, 425]) for (let i = 0; i < 3; i++) { p.rect(a, 218 + i * 10, 20, 8, '#74452a'); p.rect(a + 8, 221 + i * 10, 4, 1, '#e8bc64') }
  for (let i = 0; i < 6; i++) { p.rect(424 + (i % 2), 208 - i * 3, 20 - (i % 3) * 2, 3, ['#1c4c3e', '#7a2430', '#22406a', '#c89a44', '#3a2a4a', '#8a4a30'][i]); p.rect(440 - (i % 3), 209 - i * 3, 3, 1, '#f4e8cc') }

  return (f, t) => {
    // Weather, one window at a time
    const inside = (x: number, y: number, n: number) => windowAt(Math.round(x), Math.round(y)) === n
    for (let i = 0; i < 24; i++) { const k = (t * (0.07 + (i % 4) * 0.02) + i * 0.173) % 1, x = 140 + ((i * 37) % 92) + Math.sin(t * 2 + i) * 4, y = 22 + k * 142; if (inside(x, y, 1)) { f.set(x, y, '#fff4d8'); f.set(x + Math.sin(t * 5 + i), y + 1, '#c8b890') } }   // ticker tape
    for (let i = 0; i < 46; i++) { const k = (t * 1.5 + i * 0.219) % 1, x = 244 + ((i * 53) % 96) - k * 12, y = 20 + k * 146; for (let q = 0; q < 4; q++) if (inside(x - q * 0.3, y + q, 2)) f.mix(x - q * 0.3, y + q, '#c8d4dc', 0.4) }
    for (let i = 0; i < 34; i++) { const k = (t * 0.06 * (1 + (i % 3) * 0.4) + i * 0.137) % 1, x = 348 + ((i * 41) % 92) + Math.sin(t * 0.7 + i) * 5, y = 22 + k * 142; if (inside(x, y, 3)) f.set(x, y, '#ffffff') }
    for (let i = 0; i < 14; i++) if (Math.sin(t * 0.5 + i * 1.9) > 0.6) { const x = 144 + (i * 29) % 84, y = 122 + (i * 17) % 38; f.rect(x, y, 1, 2, '#fff0a0') }

    // The line draws itself, holds, and starts over
    const cycle = t % 17, head = 36 + Math.min(1, cycle / 12) * 404, fade = cycle > 15.5 ? (17 - cycle) / 1.5 : 1
    for (let x = 36; x < head; x++) {
      const y0 = line[x - 1], y1 = line[x], a = Math.min(y0, y1), n = windowAt(x, Math.round(y1))
      for (let y = a; y <= Math.max(y0, y1); y++) if (n >= 0 && inside(x, y, n)) { const c = n === 3 ? '#ffffff' : n === 2 && x > 300 ? '#ff5a4a' : '#ffe07a'; f.mix(x, y, c, fade); f.mix(x, y + 1, c, 0.45 * fade); f.mix(x, y - 1, c, 0.2 * fade) }
    }
    const hx = Math.floor(head), hy = line[Math.min(W - 1, hx)]
    if (cycle < 12 && windowAt(hx, Math.round(hy)) >= 0) { f.glow(hx, hy, 16, '#fff0b0', 0.7); f.rect(hx - 1, hy - 1, 3, 3, '#ffffff') }
    bars(f)

    // Him: chair, cigar, and a machine that won't stop talking
    f.oval(108, 250, 32, 5, '#2c0c16'); f.poly([[82, 200], [88, 192], [104, 192], [108, 202], [108, 246], [84, 248]], (x, y) => shade(['#1c0c0a', '#4a2218', '#7a3c26', '#a85c38'], 0.7 - (x - 82) / 60 + ((x + y) % 9 === 0 && (x - y + 300) % 9 === 0 ? -0.5 : 0), x, y)); f.rect(90, 228, 42, 18, '#5c2c1c'); f.rect(90, 228, 42, 2, '#a85c38'); f.rect(96, 217, 32, 6, '#7a3c26'); f.oval(128, 220, 4, 4, '#a85c38'); f.rect(86, 246, 4, 6, '#1c0c0a'); f.rect(126, 246, 4, 6, '#1c0c0a')
    f.poly([[97, 202], [114, 202], [118, 230], [96, 230]], '#1c2030'); f.poly([[107, 202], [113, 202], [111, 214]], '#f4f0e4'); f.line(110, 204, 110, 212, '#8a2430'); f.line(100, 229, 132, 229, '#262c40', 8); f.line(132, 229, 134, 248, '#262c40', 6); f.rect(131, 247, 11, 4, '#0c0a10'); f.oval(107, 194, 6, 8, '#d8a888'); f.poly([[100, 192], [102, 185], [111, 184], [114, 189], [104, 190], [103, 196]], '#3a2c28'); f.rect(110, 197, 4, 1, '#3a2c28'); f.rect(111, 193, 1, 1, '#1c1210')
    f.line(103, 208, 118, 217, '#1c2030', 5); f.rect(117, 215, 5, 4, '#d8a888'); f.rect(113, 199, 6, 1, '#6a4228'); f.set(119, 199, Math.sin(t * 2) > 0 ? '#ff8a3a' : '#c84a20'); for (let i = 0; i < 7; i++) { const k = (t * 0.12 + i / 7) % 1; f.glow(120 + Math.sin(k * 7 + t * 0.4) * (2 + k * 9), 197 - k * 56, 2 + k * 8, '#c8c8d8', 0.32 * (1 - k)) }
    f.rect(164, 214, 26, 3, '#5c341e'); f.rect(175, 217, 4, 30, '#5c341e'); f.rect(167, 246, 20, 3, '#5c341e'); f.rect(168, 209, 18, 5, '#c89a44'); f.rect(168, 209, 18, 1, '#ffe08a')
    f.oval(177, 200, 9, 10, (x, y) => mixed('#0c2420', '#c8f0e0', x - y < -28 ? 0.5 : 0.18)); f.ring(177, 200, 10, '#a8d8c8', 1); f.oval(177, 203, 5, 4, '#c89a44'); const wheel = t * 6; f.line(177 - Math.cos(wheel) * 4, 202 - Math.sin(wheel) * 4, 177 + Math.cos(wheel) * 4, 202 + Math.sin(wheel) * 4, '#ffe8a0')
    const tape = Array.from({ length: 48 }, (_, i) => [165 - i * 0.92 + Math.sin(i / 4 + t * 1.6) * Math.min(3, i / 8), 206 + Math.sin((i / 47) * Math.PI) * 17 + (i / 47) * 10] as [number, number]); f.path(tape, '#f8f0d8', 2); tape.forEach(([x, y], i) => { if ((i + Math.floor(t * 7)) % 5 === 0) f.set(x, y, '#3a2c28') })
    for (let i = 0; i < 9; i++) f.ring(150 + ((i * 17) % 44), 248 - (i % 3) * 2, 4 + (i % 3) * 2, i % 2 ? '#f8f0d8' : '#d0c4a4', 1.4, 0.5)

    // Her: a lamp, a pen, and the actual story
    f.rect(361, 186, 2, 25, '#c89a44'); f.rect(357, 209, 10, 2, '#c89a44'); f.poly([[352, 188], [374, 188], [369, 178], [357, 178]], '#3a8a68'); f.rect(352, 187, 22, 1, '#a8f0c8'); f.glow(364, 197, 58 + Math.sin(t * 5) * 1.5, '#ffe4a0', 0.44)
    const pen = Math.sin(t * 5) * 2 + ((t * 2.4) % 9)
    f.rect(384, 208, 26, 3, '#f8f0dc'); f.line(397, 208, 397, 210, '#a89a80'); for (let i = 0; i < 4; i++) f.rect(386, 208 + (i % 2), 3 + (i * 3) % 7, 1, '#6a7aa8')
    f.rect(396, 236, 24, 4, '#74452a'); f.rect(398, 240, 2, 14, '#5c341e'); f.rect(416, 240, 2, 14, '#5c341e'); f.rect(417, 212, 3, 26, '#74452a'); f.poly([[401, 201], [413, 201], [417, 237], [400, 237]], (x, y) => shade(['#22406a', '#3a6a98', '#78a8c8'], 0.8 - (x - 399) / 22 - (y - 201) / 120, x, y)); f.poly([[399, 234], [417, 234], [414, 252], [392, 252]], '#2c5078'); f.rect(390, 251, 7, 3, '#1c1420')
    f.oval(405, 192, 6, 7, '#ecc4a4'); f.poly([[401, 187], [406, 183], [413, 187], [414, 198], [409, 199], [408, 191]], '#8a4a2c'); f.oval(411, 195, 4, 4, '#8a4a2c'); f.rect(400, 192, 2, 1, '#1c1420'); f.oval(408, 201, 1, 1, '#ffffff'); f.line(405, 205, 398, 211, '#3a6a98', 4); f.line(398, 211, 388 + pen, 208, '#ecc4a4', 2); f.line(388 + pen, 207, 392 + pen, 200, '#1c1420')
    // Pages that get away from her, and drift toward him
    for (let i = 0; i < 4; i++) { const k = (t * 0.045 + i / 4) % 1, x = 380 - k * 190, y = 204 - Math.sin(k * Math.PI) * 26 + k * 44, s = Math.cos(t * 1.8 + i * 2) * 5, a = Math.min(1, k * 8, (1 - k) * 8); if (a > 0.3) f.poly([[x - 4, y - s * 0.4], [x + 4, y - 2 + s * 0.4], [x + 5, y + 6 + s * 0.4], [x - 3, y + 8 - s * 0.4]], s > 0 ? '#fff8e4' : '#d8ccb0') }
  }
}
