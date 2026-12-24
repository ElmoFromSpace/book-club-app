import { mixed, rng, shade, wave, type Pix, type SceneArt } from './px'

// To Live: Fugui, old now, still ploughing with an ox he gave his own name. Flooded terraces
// hold the last of the sunset.
export const toLive: SceneArt = (p) => {
  const r = rng(92)
  const sky = ['#3b2a4f', '#7a3f5e', '#c45f55', '#ee9a55', '#fbd07a', '#fdeab0']
  p.grad(0, 0, 480, 128, sky)
  p.oval(318, 96, 17, 17, '#fff3c4'); p.glow(318, 96, 80, '#ffd98a', 0.55)
  for (let i = 0; i < 7; i++) p.blob(Array.from({ length: 34 }, (_, k) => [i * 76 + k * 3.4 - 40, 24 + (i * 29) % 50 + r() * 4, 1.5 + Math.sin((k / 33) * Math.PI) * (3 + r() * 4)] as [number, number, number]), ['#8a4a62', '#d9775a', '#f7b468', '#ffe0a0'], [0.2, 0.9])
  p.hills(41, 116, 52, 90, '#a86a72'); p.hills(42, 124, 40, 60, '#7f566c'); p.hills(43, 136, 34, 44, '#544a5c')

  // Terraces, each one a sheet of water behind a grassy bank
  const edge = (i: number, x: number) => 128 + i * 15 + i * i * 1.9 + (wave(50 + i, x + i * 60, 130) - 0.5) * (14 + i * 3) + Math.sin(x / 110 + i * 0.8) * 5
  for (let i = 0; i < 6; i++) for (let x = 0; x < 480; x++) {
    const top = Math.round(edge(i, x)), next = i < 5 ? Math.round(edge(i + 1, x)) : 270, bank = 4 + i
    for (let y = top; y < 270; y++) {
      if (y < top + bank) p.set(x, y, shade(['#1f2f1a', '#3c5426', '#6b8030', '#a9b04a'], y - top < 1 ? 0.95 : 0.65 - (y - top) / bank * 0.5 + r() * 0.12, x, y))
      else p.set(x, y, shade(sky, 0.98 - Math.min(1, (y - top - bank) / Math.max(14, next - top)) * 0.62 - i * 0.05, x, y))
    }
  }
  for (let i = 0; i < 6; i++) if (i !== 3) for (let k = 0; k < 170; k++) {   // young rice, in rows
    const x = (k * 13 + i * 5) % 480, y = edge(i, x) + 7 + i + ((k * 7) % (9 + i * 3))
    if (i === 5 || y < edge(i + 1, x) - 2) { p.rect(x, y - 2 - i * 0.4, 1, 3 + i * 0.4, i > 2 ? '#7f9438' : '#5d7034'); p.set(x + 1, y - 1, '#b0b854') }
  }

  // The thatched hut on its rise
  p.poly([[40, 150], [58, 126], [150, 124], [176, 150]], '#4a5228')
  p.rect(74, 106, 56, 26, '#b08a5a'); p.grad(74, 106, 56, 26, ['#d9a868', '#a87848', '#7a5236'], 'x')
  p.poly([[64, 110], [80, 88], [126, 88], [142, 110]], (x, y) => shade(['#5a3d22', '#8a6432', '#c49a4e', '#e8c878'], 0.75 - (x - 64) / 130 + ((x * 3 + y) % 5) * 0.05, x, y))
  p.rect(80, 86, 46, 3, '#6d4c28'); p.rect(96, 114, 11, 18, '#3a2418'); p.rect(114, 114, 9, 8, '#ffd27a'); p.rect(118, 114, 1, 8, '#5a3d22')
  p.rect(136, 122, 3, 11, '#4a3420'); p.oval(150, 128, 7, 5, '#c49a4e')

  // An old tree leaning in from the right
  p.path([[470, 270], [456, 214], [462, 160], [440, 108], [424, 78]], '#2a1c1a', 11); p.path([[460, 160], [474, 110], [480, 70]], '#2a1c1a', 7); p.path([[446, 122], [408, 96], [382, 92]], '#2a1c1a', 4)
  p.path([[466, 262], [452, 212], [458, 160]], '#6d4636', 2)
  for (const [x, y, n] of [[434, 50, 24], [476, 46, 20], [396, 72, 14]]) p.blob(Array.from({ length: n }, () => [x + (r() - 0.5) * 66, y + (r() - 0.5) * 42, 9 + r() * 11] as [number, number, number]), ['#1c2418', '#33431f', '#5d6a2a', '#a68c3a', '#e8b04e'], [-0.7, 0.4], 0.4, x)

  const ox = (f: Pix, x: number, y: number, t: number, step: number) => {
    const c = '#33261f', l = '#6d4c38'
    for (const [i, lx] of [3, 9, 24, 30].entries()) f.line(x + lx, y + 12, x + lx + Math.sin(step + i * 1.7) * 3, y + 23, i % 2 ? '#241a16' : c, 3)
    f.oval(x + 17, y + 7, 17, 9, (a, b) => shade(['#1d1512', c, l, '#c98a58'], 0.55 - (b - y - 7) / 18, a, b)); f.oval(x + 8, y + 3, 7, 6, c)
    f.oval(x - 4, y + 5 + Math.sin(step) * 0.8, 6, 5, c); f.oval(x - 9, y + 8 + Math.sin(step) * 0.8, 4, 3, l)
    f.path([[x - 5, y], [x - 11, y - 4], [x - 9, y - 9]], '#d9c8a8', 2); f.path([[x - 1, y], [x + 4, y - 4], [x + 2, y - 9]], '#d9c8a8', 2)
    f.set(x - 6, y + 4, '#ffffff'); f.path([[x + 33, y + 4], [x + 37, y + 10], [x + 36 + Math.sin(t * 3) * 3, y + 18]], c)
  }

  return (f, t) => {
    for (let i = 0; i < 6; i++) { const k = (t * 0.09 + i / 6) % 1; f.glow(106 + Math.sin(k * 6 + t * 0.2) * 5 + k * 30, 84 - k * 62, 5 + k * 13, '#f3d9c0', 0.42 * (1 - k)) }
    for (let i = 0; i < 90; i++) {   // light sliding on the water
      const x = (i * 71 + t * 4) % 480, n = i % 6, y = edge(n, x) + 8 + n + ((i * 11) % (8 + n * 4))
      if (n === 5 || y < edge(n + 1, x) - 2) if (Math.sin(t * 1.4 + i) > 0.2) f.rect(x, y, 3 + n * 2, 1, '#fff0c0')
    }
    // Man and ox go slowly along the fourth terrace, and come back again
    const lap = (t * 3.2) % 400, back = lap > 200, x = back ? 120 + (lap - 200) : 320 - lap, y = edge(3, x + 20) + 4, step = t * 3
    const g = new Proxy(f, {})   // same picture; the return trip is drawn mirrored below
    const strip = f.data.slice()
    ox(g, x, y, t, step)
    f.path([[x + 32, y + 5], [x + 58, y + 14]], '#5a4028'); f.path([[x + 54, y + 8], [x + 62, y + 18], [x + 58, y + 25]], '#4a3420', 2); f.rect(x + 54, y + 24, 7, 2, '#9a9a90')
    f.line(x + 70, y + 12, x + 68 + Math.sin(step) * 3, y + 25, '#2a2430', 3); f.line(x + 72, y + 12, x + 74 - Math.sin(step) * 3, y + 25, '#3a3240', 3)
    f.poly([[x + 65, y - 5], [x + 74, y - 4], [x + 76, y + 13], [x + 67, y + 13]], '#4f5f7a'); f.line(x + 67, y - 1, x + 60, y + 8, '#c98a58', 2)
    f.oval(x + 68, y - 9, 4, 4, '#c98a58'); f.poly([[x + 58, y - 9], [x + 68, y - 17], [x + 79, y - 9]], '#e0bc70'); f.rect(x + 58, y - 10, 21, 1, '#8a6432')
    if (back) {   // mirror the box around them
      const x0 = Math.round(x) - 16, x1 = Math.round(x) + 82, y0 = Math.round(y) - 20, y1 = Math.round(y) + 28, now = f.data.slice()
      for (let j = y0; j < y1; j++) for (let i = x0; i <= x1; i++) { const m = j * 480 + (x0 + x1 - i), o = j * 480 + i; f.data[o] = now[m] !== strip[m] ? now[m] : strip[o] }
    }
    for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; f.ring(x + 30, y + 25, 12 + k * 40, '#fff0c0', 1, 0.12) }
    for (let i = 0; i < 5; i++) {   // egrets
      const bx = 500 - ((t * 11 + 90) % 620) + Math.abs(i - 2) * 15, by = 48 + (i - 2) * 9 + Math.sin(t + i) * 2, w = Math.sin(t * 5 + i) * 4
      f.line(bx - 6, by - w, bx, by, '#fffaf0'); f.line(bx, by, bx + 6, by - w, '#fffaf0'); f.rect(bx - 2, by, 5, 1, '#ffffff')
    }
    f.fall(t, 22, 3, (lx, ly, i) => { if (lx > 250) f.rect(lx, ly, 2, 1, i % 2 ? '#e8b04e' : '#a68c3a') }, { vx: -9, vy: 12, sway: 12 })
  }
}

// Where Is My Flying Car?: the city we were promised, lanes of traffic and all. On a roof in
// the corner sits what we got.
export const flyingCar: SceneArt = (p) => {
  const r = rng(62)
  p.grad(0, 0, 480, 200, ['#125a7a', '#2a8a9c', '#6cc0b4', '#f4dca4', '#fbb27a', '#f0887a'])
  p.oval(250, 150, 40, 40, (_, y) => (y % 6 < Math.max(0, (y - 140) / 9) ? '#fbb27a' : '#fff0c0'))
  // Ringed planet, because of course
  p.oval(82, 48, 15, 15, (x, y) => shade(['#c96a6a', '#f0a080', '#ffe0b0'], 0.8 - Math.hypot(x - 77, y - 43) / 34, x, y)); p.ring(82, 48, 25, '#ffe8c0', 2, 0.25); p.oval(82, 44, 13, 5, '#f7c49c')

  const saucer = (x: number, y: number, w: number, a: string, b: string, lit: string) => {
    for (let j = y; j < 270; j++) { const k = (j - y) / (270 - y), h = w * 0.09 + (k - 0.35) ** 2 * w * 0.35; p.rect(x - h, j, h * 2, 1, a); p.rect(x - h, j, h * 0.6, 1, b) }
    p.oval(x, y, w, w * 0.2, a); p.oval(x, y - 2, w, w * 0.17, b); p.oval(x, y - w * 0.14, w * 0.62, w * 0.2, a); p.oval(x, y - w * 0.17, w * 0.6, w * 0.17, b)
    p.oval(x, y - w * 0.28, w * 0.3, w * 0.2, '#bfeee6'); p.line(x, y - w * 0.48, x, y - w * 0.95, a)
    for (let i = -w + 5; i < w - 4; i += 5) p.rect(x + i, y, 2, 2, lit)
  }
  const slab = (x: number, w: number, top: number, a: string, b: string) => { p.grad(x, top, w, 270 - top, [b, a], 'x'); p.oval(x + w / 2, top, w / 2, w * 0.3, b); for (let y = top + 6; y < 230; y += 5) for (let i = 3; i < w - 3; i += 4) if (r() < 0.55) p.rect(x + i, y, 2, 2, '#ffe8a8') }
  for (const [x, w, y] of [[20, 16, 116], [132, 20, 104], [176, 15, 130], [318, 18, 122], [452, 20, 108]]) slab(x, w, y, '#5aa8a4', '#8accbc')
  saucer(208, 118, 28, '#3f8c94', '#7cc4bc', '#fff0b0'); saucer(396, 92, 40, '#2a6f84', '#5fb0b0', '#ffe08a')
  slab(48, 30, 92, '#1f5f78', '#4a9ea4'); slab(292, 26, 84, '#1f5f78', '#4a9ea4'); saucer(104, 78, 46, '#174f6a', '#3f94a0', '#ffd87a')
  p.path([[104, 118], [160, 106], [230, 112], [292, 100], [350, 118], [396, 112]], '#d8f4ec', 5); p.path([[104, 121], [160, 109], [230, 115], [292, 103], [350, 121], [396, 115]], '#3f94a0', 2)   // glass skyway
  // A sea of clouds
  p.grad(0, 196, 480, 74, ['#e89a96', '#c07f98', '#7a5688'])
  for (let row = 0; row < 4; row++) p.blob(Array.from({ length: 46 }, () => [r() * 500 - 10, 204 + row * 18 + r() * 9, 12 + r() * 14] as [number, number, number]), [['#d9828a', '#f0a890', '#fbd0a8', '#fff0d0'], ['#b86a88', '#e0959a', '#f8c4ac', '#ffe8d0'], ['#8a5a86', '#c07f98', '#eab0a8', '#ffdcc8'], ['#5a4a7a', '#8f6890', '#cc94a0', '#f8c8b8']][row], [-0.2, -0.95])

  // The corner of a roof: tar paper, an aerial, and the car on bricks
  p.poly([[318, 236], [480, 226], [480, 270], [308, 270]], '#2f2a3a'); p.poly([[314, 238], [480, 227], [480, 232], [314, 243]], '#5a5068')
  p.line(470, 228, 470, 176, '#1d1a28'); for (let i = 0; i < 5; i++) p.line(458 + i * 1.5, 180 + i * 6, 482 - i * 1.5, 178 + i * 6, '#1d1a28')

  const flyer = (f: Pix, x: number, y: number, s: number, body: string, dark: string, dir: number, t: number) => {
    const X = (v: number) => x + v * s * dir
    for (let i = 0; i < 26 * s; i++) f.mix(X(-20) - i * dir, y + s, i < 6 * s ? '#fff6c8' : '#ffd0a0', 0.8 * (1 - i / (26 * s)))
    f.poly([[X(-20), y - 7 * s], [X(-12), y - 2 * s], [X(18), y - 1 * s], [X(23), y + 3 * s], [X(14), y + 6 * s], [X(-18), y + 6 * s]], body)
    f.poly([[X(-18), y + 3 * s], [X(22), y + 3 * s], [X(14), y + 6 * s], [X(-18), y + 6 * s]], dark)
    f.oval(X(1), y - 2 * s, 9 * s, 7 * s, '#c8f4f0'); f.rect(Math.min(X(-9), X(11)), y - s, 20 * s, 3 * s, body); f.line(X(-4), y - 6 * s, X(-1), y - 7 * s, '#ffffff')
    f.oval(X(0), y - 3 * s, 2 * s, 2.4 * s, '#5a3a3a'); f.rect(Math.min(X(16), X(22)), y + s, 5 * s, 1, '#ffffff')
    if (Math.floor(t * 3 + x / 90) % 2) f.rect(X(-20), y - 8 * s, 2, 2, '#ff5a5a')
  }
  const paints: [string, string][] = [['#e8554a', '#9a2f3a'], ['#f4c23a', '#b0781f'], ['#2fa8a0', '#176a70'], ['#f0ece0', '#a8a0a0'], ['#7a5ac0', '#4a3480']]

  return (f, t) => {
    for (let i = 0; i < 26; i++) {   // far lanes: just lights
      const lane = i % 2, x = lane ? 480 - ((t * 15 + i * 41) % 500) : ((t * 18 + i * 37) % 500) - 10
      f.rect(x, 62 + lane * 9 + Math.sin(x / 70) * 5, 3, 2, lane ? '#ff7a6a' : '#fffbe0'); f.set(x + (lane ? 3 : -1), 62 + lane * 9 + Math.sin(x / 70) * 5, '#ffd0a0')
    }
    for (let i = 0; i < 4; i++) flyer(f, ((t * 27 + i * 150) % 600) - 60, 146 + Math.sin(t * 1.2 + i) * 2 + i % 2 * 5, 0.7, ...paints[i], 1, t)
    for (let i = 0; i < 3; i++) flyer(f, 540 - ((t * 40 + i * 215) % 645), 176 + Math.sin(t * 1.5 + i * 2) * 3, 1.15, ...paints[(i + 2) % 5], -1, t)
    flyer(f, ((t * 58) % 900) - 120, 214 + Math.sin(t * 1.7) * 4, 1.9, ...paints[0], 1, t)
    for (const [x, y] of [[104, 34], [396, 54], [208, 91]]) if (Math.sin(t * 3 + x) > 0.3) { f.rect(x - 1, y - 1, 3, 3, '#ff6a5a'); f.glow(x, y, 12, '#ff6a5a', 0.5) }
    for (let i = 0; i < 5; i++) for (let k = 0; k < 90; k++) f.mix((((i * 120 + t * 5) % 600) - 100) + k, 234 + i * 5 + Math.sin(k / 9) * 2, '#ffe8d8', 0.35 * Math.sin((k / 90) * Math.PI))

    // What we got
    f.poly([[352, 238], [360, 226], [372, 216], [402, 215], [416, 225], [440, 228], [444, 240], [440, 246], [352, 248]], '#8a5a3a'); f.poly([[374, 218], [386, 217], [386, 226], [366, 227]], '#3a4650'); f.poly([[389, 217], [401, 217], [411, 225], [389, 226]], '#3a4650')
    f.rect(352, 238, 92, 2, '#5a3626'); f.rect(396, 228, 9, 5, '#b8b0a0'); f.rect(437, 231, 5, 4, '#d9d0a0'); f.line(360, 242, 372, 246, '#c08050')
    for (const x of [364, 422]) { f.oval(x + 4, 248, 9, 7, '#1d1a28'); f.rect(x - 2, 247, 13, 4, '#a85a48'); f.rect(x - 2, 251, 13, 4, '#8a4438') }
    f.rect(326, 218, 2, 26, '#4a3a30'); f.rect(310, 204, 37, 16, '#e8dcc0'); f.text(313, 207, 'SOON', '#b0303a', 2); f.rect(310, 204, 37, 1, '#fff8e8')
    const wag = Math.round(Math.sin(t * 2) * 1.5)   // a cat has moved in
    f.oval(394, 211, 6, 4, '#1d1a28'); f.oval(401, 208, 3, 3, '#1d1a28'); f.set(399, 204, '#1d1a28'); f.set(403, 204, '#1d1a28'); f.path([[389, 212], [383, 210 + wag], [381, 206 + wag]], '#1d1a28', 2)
  }
}

// The Sovereign Individual: one person on a gnarled branch over the sea, coins of light rising
// from the islands into a sky of data, while the old castle goes under.
export const sovereignIndividual: SceneArt = (p) => {
  const r = rng(97)
  p.grad(0, 0, 480, 176, ['#04202e', '#0a4a60', '#1583a0', '#5cc0c8', '#f7c77a', '#f58a2a'])
  for (let i = 0; i < 90; i++) p.set(r() * 480, r() * 90, r() < 0.2 ? '#ffffff' : '#5cc0c8')
  p.oval(214, 164, 26, 26, '#ffe9b0'); p.glow(214, 164, 90, '#ffc060', 0.5)
  // Islands, each with its own light
  const isles: [number, number, number][] = [[52, 44, 13], [128, 30, 9], [290, 34, 11], [166, 18, 6]]
  for (const [x, w, h] of isles) { p.oval(x, 176, w, h, '#0f3d50'); p.oval(x - 4, 173, w * 0.7, h * 0.7, '#1b6070'); p.rect(x - 2, 176 - h - 15, 5, 16, '#f0e4d0'); p.rect(x - 2, 176 - h - 10, 5, 3, '#d8542a'); p.rect(x - 3, 176 - h - 19, 7, 4, '#0b2a38') }
  p.rect(0, 176, 480, 94, '#0a4a60')

  // The cliff and the tree growing out of it
  p.poly([[480, 96], [450, 100], [426, 112], [414, 140], [398, 168], [404, 196], [386, 226], [380, 270], [480, 270]], (x, y) =>
    shade(['#0c1a24', '#1c3440', '#3a5560', '#6d8480', '#c0a880'], 0.75 - (x - 380) / 130 + Math.sin(x / 5 + y / 9) * 0.13 + ((x * 7 + y * 3) % 11 === 0 ? -0.3 : 0), x, y))
  p.blob(Array.from({ length: 14 }, () => [424 + r() * 58, 102 + r() * 8, 5 + r() * 6] as [number, number, number]), ['#0f2a24', '#1f4a38', '#4a7a48', '#a8b060'], [-0.6, -0.6], 0.4)
  const limb = (pts: [number, number][], w: number) => { p.path(pts, '#120f14', w); p.path(pts.map(([x, y]) => [x - w * 0.2, y - w * 0.32]), '#6d4a3a', Math.max(1, w / 3)) }
  limb([[446, 112], [434, 84], [408, 74], [388, 82], [352, 78], [318, 88], [286, 84]], 9); limb([[434, 84], [440, 52], [422, 28]], 7); limb([[388, 82], [372, 58], [380, 36]], 5); limb([[352, 78], [334, 62], [312, 58]], 4); limb([[318, 88], [300, 100], [282, 100]], 3); limb([[422, 28], [398, 18]], 4)
  for (const [x, y, n, w] of [[424, 22, 34, 84], [376, 32, 18, 46], [308, 54, 15, 36], [276, 84, 13, 28]]) p.blob(Array.from({ length: n }, () => [x + (r() - 0.5) * w, y + (r() - 0.5) * 18, 5 + r() * 8] as [number, number, number]), ['#071c1e', '#12403c', '#2a7058', '#8ab068', '#f5d488'], [-0.75, 0.35], 0.4, x)
  const motes = Array.from({ length: 34 }, (_, i) => ({ x: isles[i % 4][0] + (r() - 0.5) * 30, y: isles[i % 4][2], o: r(), s: 0.05 + r() * 0.05, one: r() < 0.5 }))
  const stars: [number, number][] = [[40, 40], [78, 22], [112, 48], [150, 28], [186, 54], [226, 24], [256, 46], [96, 78], [170, 86], [232, 76]]

  return (f, t) => {
    // The castle, sinking as slowly as an age ends
    const sink = 9 + Math.sin(t * 0.25) * 3
    for (const [x, w, h] of [[82, 12, 44], [106, 12, 40], [92, 18, 30]]) {
      const y = 174 - h + sink; f.poly([[x, y], [x + w, y - 3], [x + w + 3, 178], [x + 3, 178]], '#3a4a5a'); for (let i = 0; i < w; i += 4) f.rect(x + i, y - 5 - i / 4, 2, 4, '#3a4a5a'); f.rect(x + 1, y, 2, 178 - y, '#7a8a90'); f.rect(x + w / 2, y + 8, 2, 5, '#0b2a38')
    }
    const fy = 174 - 44 + sink; f.line(88, fy - 2, 86, fy - 20, '#1a2a38'); f.poly([[86, fy - 20], [98 + Math.sin(t * 3) * 2, fy - 17], [87, fy - 13]], '#8a3a3a')

    for (const [i, [x, w, h]] of isles.entries()) {   // lighthouse beams
      const a = t * 0.8 + i * 1.7, y = 176 - h - 17, dir = Math.cos(a), len = 74 * Math.abs(dir) * (w / 34)
      for (let d = 3; d < len; d++) for (let k = -d * 0.09; k <= d * 0.09; k++) f.mix(x + d * Math.sign(dir), y + k, '#fff3c0', 0.5 * (1 - d / len))
      f.rect(x - 1, y - 1, 3, 3, '#fff8d8'); f.glow(x, y, 14, '#ffe08a', 0.55)
    }
    stars.forEach(([x, y], i) => {   // the network overhead
      for (const j of [i + 1, i + 3]) if (stars[j]) {
        const [x2, y2] = stars[j], k = (t * 0.35 + i * 0.21 + j * 0.13) % 1
        for (let q = 0; q <= 1; q += 0.025) f.mix(x + (x2 - x) * q, y + (y2 - y) * q, '#8ae8f0', 0.35)
        f.rect(x + (x2 - x) * k, y + (y2 - y) * k, 2, 2, '#ffd890')
      }
      f.rect(x - 1, y - 1, 3, 3, '#ffffff'); f.glow(x, y, 9 + Math.sin(t * 2 + i) * 2, '#8ae8f0', 0.5)
    })
    for (const m of motes) { const k = (t * m.s + m.o) % 1, y = 168 - m.y - k * 130; f.text(Math.round(m.x + Math.sin(k * 8 + m.o * 6) * 5), Math.round(y), m.one ? '1' : '0', mixed('#ffc060', '#8ae8f0', k)) }
    f.water(178, 92, t, '#083a50', { wobble: 4, near: 0.3, far: 0.8, squeeze: 1.7 })
    for (let i = 0; i < 46; i++) { const y = 181 + (i * 29) % 87, x = (i * 83 + t * (6 + i % 5)) % 480, w = 3 + (y - 178) / 6; f.rect(x, y, w, 1, x > 160 && x < 268 ? '#ffd890' : '#3aa0b0') }
    for (let y = 176; y < 270; y++) {   // the cliff stands in front of the water
      const edge = y < 196 ? 398 + (y - 168) * 0.21 : y < 226 ? 404 - (y - 196) * 0.6 : 386 - (y - 226) * 0.14
      for (let x = Math.round(edge); x < 480; x++) f.data[y * 480 + x] = p.data[y * 480 + x]
      if (y > 236) for (let k = 0; k < 7; k++) if (Math.sin(t * 2 + y / 3 + k) > 0.1) f.set(edge - k, y, '#c8f0ec')
    }
    // The figure on the branch, legs swinging, coat in the wind
    const s = Math.sin(t * 1.3) * 2, w = Math.sin(t * 2.6)
    f.poly([[336, 60], [344, 60], [346, 76], [333, 76]], '#0b0d14'); f.poly([[343, 62], [354 + w * 2, 74 + w], [350 + w, 84], [342, 77]], '#0b0d14'); f.line(336, 62, 334, 75, '#f5a850')
    f.oval(339, 55, 4, 4, '#d9a080'); f.oval(340, 52, 5, 3, '#1a1014'); f.line(336, 76, 328, 78, '#1b2434', 4); f.line(328, 78, 327 + s, 91, '#1b2434', 3); f.line(338, 77, 332, 79, '#101726', 4); f.line(332, 79, 332 - s, 92, '#101726', 3)
    f.rect(324 + s, 91, 5, 2, '#050608'); f.rect(329 - s, 92, 5, 2, '#050608'); f.rect(329, 68, 6, 4, '#8ae8f0'); f.glow(331, 70, 13, '#8ae8f0', 0.5)
    for (let i = 0; i < 4; i++) { const x = ((t * 13 + i * 60) % 560) - 40, y = 118 + Math.sin(t + i) * 5 + i * 5, b = Math.sin(t * 6 + i) * 3; f.line(x - 4, y - b, x, y, '#0b2a38'); f.line(x, y, x + 4, y - b, '#0b2a38') }
    f.fall(t, 14, 9, (x, y) => { if (y > 30) f.rect(x, y, 2, 1, '#8ab068') }, { vx: -13, vy: 10, sway: 10 })
  }
}
