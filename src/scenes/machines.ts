import { mixed, rng, shade, type Pix, type SceneArt } from './px'

// Chip War: a circuit board runs down to the Taiwan Strait. Chips stand like towers, a silicon
// wafer rises for a moon, and the container ships never stop.
export const chipWar: SceneArt = (p) => {
  const r = rng(3)
  p.grad(0, 0, 480, 150, ['#03050f', '#070f28', '#0e2048', '#1a3a6a', '#3a5a88'])
  for (let i = 0; i < 120; i++) p.set(r() * 480, r() * 120, r() < 0.2 ? '#ffffff' : '#4a6aa0')
  const MX = 318, MY = 70, MR = 54
  p.glow(MX, MY, 110, '#5a9ad8', 0.4)
  // Far shores: one lit blue, one lit red
  p.hills(71, 150, 26, 50, '#0a1836', 160); p.hills(72, 152, 34, 40, '#1c0f24', 160, 372, 480)
  for (let i = 0; i < 60; i++) p.set(376 + r() * 104, 140 + r() * 12, r() < 0.4 ? '#ff5a4a' : '#ffb070')

  const chipTower = (x: number, w: number, top: number, name: string) => {
    p.grad(x, top, w, 178 - top, ['#2a3a5a', '#141d36', '#0b1124'], 'x'); p.rect(x, top, w, 1, '#7a9acc'); p.rect(x, top, 1, 178 - top, '#5a78b0')
    for (let y = top + 5; y < 176; y += 5) { p.rect(x - 4, y, 4, 2, '#c8a050'); p.rect(x + w, y, 4, 2, '#7a5a28') }
    for (let y = top + 16; y < 172; y += 4) for (let i = 4; i < w - 4; i += 3) if (r() < 0.45) p.set(x + i, y, r() < 0.2 ? '#ffd88a' : '#3fd8c8')
    p.rect(x + 3, top + 4, w - 6, 8, '#05080f'); p.text(x + w / 2 - name.length * 2 + 0.5, top + 6, name, '#8ff0e0'); p.oval(x + 4, top + 14, 1, 1, '#c8d8f0')
  }
  chipTower(66, 26, 98, '28NM'); chipTower(152, 22, 112, '14N'); chipTower(18, 34, 74, '7NM'); chipTower(106, 34, 44, '3NM')
  p.line(123, 44, 123, 28, '#7a9acc')

  // The board itself, in perspective: solder mask, copper and vias
  const BY = 178
  for (let y = BY; y < 270; y++) for (let x = 0; x < 480; x++) p.set(x, y, shade(['#05201f', '#083431', '#0c4a42', '#12645a'], 0.25 + (y - BY) / 150 + 0.12 * Math.sin(x / 37 + y / 11), x, y))
  p.rect(0, BY, 480, 2, '#3fae98')
  const at = (u: number, v: number): [number, number] => { const k = v ** 1.6; return [240 + (u - 0.5) * (420 + k * 700), BY + 3 + k * 94] }   // board position -> screen
  const traces: [number, number][][] = []
  for (let i = 0; i < 26; i++) {
    let u = (i + 0.5) / 26, v = 0
    const pts: [number, number][] = [[u, 0]]
    while (v < 1.02) { v += 0.1 + r() * 0.22; pts.push([u, v]); const du = (r() < 0.5 ? -1 : 1) * (r() < 0.6 ? 0.025 : 0); if (du) { u += du; v += 0.05; pts.push([u, v]) } }
    const xy = pts.map(([a, b]) => at(a, b)); traces.push(xy)
    p.path(xy.map(([x, y]) => [x + 1, y + 1]), '#031413', 2); p.path(xy, '#b8863c')
    for (const [x, y] of xy.slice(1)) if (r() < 0.35) { p.oval(x, y, 3, 2, '#e8c070'); p.set(x, y, '#031413') }
  }
  // The big one, front and center
  p.poly([[176, 214], [304, 214], [328, 256], [152, 256]], '#05070d'); p.poly([[176, 211], [304, 211], [326, 250], [154, 250]], (x, y) => shade(['#10151f', '#1c2433', '#2c374c'], 0.75 - (y - 211) / 60 + (x - 240) / 500, x, y))
  for (let i = 0; i < 17; i++) { const x = 158 + i * 10.3; p.rect(x, 251, 5, 8, '#d8b060'); p.rect(x, 258, 5, 2, '#7a5a28') }
  for (let i = 0; i < 7; i++) { p.rect(170 - i * 3 - 5, 216 + i * 5, 7, 2, '#d8b060'); p.rect(306 + i * 3, 216 + i * 5, 7, 2, '#d8b060') }
  p.poly([[208, 220], [272, 220], [282, 242], [198, 242]], '#3a4a68'); p.poly([[210, 221], [270, 221], [279, 241], [201, 241]], (x, y) => shade(['#2a5a8a', '#4a4a9a', '#8a4a9a', '#c87a6a'], (x - 200) / 84 + ((x + y) % 7) * 0.02, x, y)); for (let i = 1; i < 6; i++) p.line(208 + i * 10.6, 221, 199 + i * 13.6, 241, '#12203a'); p.line(206, 229, 275, 229, '#12203a')

  const boxes = ['#d8503a', '#3a8ad8', '#e8b040', '#48a868', '#c8d0d8', '#8a4ab0']
  const ship = (f: Pix, x: number, y: number, s: number, dir: number, seed: number) => {
    const q = rng(seed), w = 66 * s
    f.poly([[x, y], [x + w, y], [x + w - 5 * s, y + 7 * s], [x + 5 * s, y + 7 * s]], '#1a1420'); f.rect(x + 3, y + 5 * s, w - 7, 1, '#a83a3a')
    for (let i = 0; i < 10; i++) for (let k = 0; k < 2 + q() * 3; k++) f.rect(x + (dir > 0 ? 13 : 4) * s + i * 4.9 * s, y - (k + 1) * 3.2 * s, 4.4 * s, 2.8 * s, boxes[Math.floor(q() * 6)])
    const bx = dir > 0 ? x + 3 * s : x + w - 10 * s; f.rect(bx, y - 16 * s, 7 * s, 16 * s, '#d8dce4'); f.rect(bx, y - 14 * s, 7 * s, 2 * s, '#1a2a4a')
  }

  return (f, t) => {
    // The wafer: its dies catch the light in a different color as it turns
    const dies = ['#2a3a7a', '#3a6ab0', '#3ab0b8', '#7ad890', '#f0d070', '#e88a6a', '#b05aa8', '#5a4a9a']
    for (let y = -MR; y <= MR; y++) for (let x = -MR; x <= MR; x++) {
      const d = Math.hypot(x, y); if (d > MR || (y > MR - 4 && Math.abs(x) < 9)) continue
      if (d > MR - 3) { f.set(MX + x, MY + y, x + y < 0 ? '#e8f4ff' : '#6a8ab8'); continue }
      const gx = Math.floor((x + 100) / 8), gy = Math.floor((y + 100) / 8), line = (x + 100) % 8 === 0 || (y + 100) % 8 === 0
      const v = (Math.atan2(gy * 8 - 96, gx * 8 - 96) / 6.283 + 1 + t * 0.03 + d / 190) % 1
      f.set(MX + x, MY + y, line ? '#142048' : shade(dies, v, x + 100, y + 100))
    }
    for (let i = -MR; i < MR; i++) { const x = i, y = (((t * 26) % 260) - 130) - i * 0.6; for (let k = 0; k < 7; k++) if (Math.hypot(x, y + k) < MR - 3) f.mix(MX + x, MY + y + k, '#ffffff', 0.35) }

    f.water(152, 26, t, '#071430', { wobble: 4, near: 0.3, far: 0.6, squeeze: 3.4 })
    ship(f, ((t * 5) % 620) - 80, 158, 0.75, 1, 5); ship(f, 520 - ((t * 7 + 220) % 640), 168, 1.05, -1, 8)
    for (let i = 0; i < 30; i++) f.rect((i * 53 + t * 6) % 480, 154 + (i * 7) % 24, 4 + i % 5, 1, '#5a86b8')
    for (let y = 60; y < 178; y++) for (let x = 12; x < 182; x++) { const o = y * 480 + x; if (y >= 152 && ((x > 13 && x < 57) || (x > 61 && x < 97) || (x > 101 && x < 145) || (x > 147 && x < 179))) f.data[o] = p.data[o] }

    const a = t * 1.1; f.ring(123, 28, 9, '#1f6a68'); f.ring(123, 28, 5, '#1f6a68')   // radar
    for (let k = 0; k < 14; k++) f.line(123, 28, 123 + Math.cos(a - k * 0.06) * 9, 28 + Math.sin(a - k * 0.06) * 9, mixed('#5afce0', '#0e2048', k / 14))
    for (const [i, path] of traces.entries()) for (let n = 0; n < 2; n++) {   // current on the traces
      const k = ((t * (0.16 + (i % 5) * 0.03) + n * 0.5 + i * 0.17) % 1) * (path.length - 1), s = Math.floor(k), [x0, y0] = path[s], [x1, y1] = path[s + 1]
      for (let q = 0; q < 6; q++) { const m = Math.max(0, k - s - q * 0.09); f.mix(x0 + (x1 - x0) * m, y0 + (y1 - y0) * m, q ? '#3ff0d8' : '#ffffff', 1 - q * 0.15) }
      if (y0 > 205) f.glow(x0 + (x1 - x0) * (k - s), y0 + (y1 - y0) * (k - s), 8, '#3ff0d8', 0.5)
    }
    f.poly([[176, 211], [304, 211], [326, 250], [154, 250]], (x, y) => p.data[y * 480 + x])   // the chip covers the traces
    f.glow(240, 231, 60 + Math.sin(t * 2) * 5, '#5ab8ff', 0.32, 0.45)
  }
}

// The Dream Machine: Licklider's lab, long after midnight. Tape reels turn, the round screen
// draws a network, and outside the window it's a dream.
export const dreamMachine: SceneArt = (p) => {
  p.grad(0, 0, 480, 200, ['#171326', '#231c38', '#2e2546'])
  // A wall of sky, painted in clouds
  const X = 142, Y = 12, WW = 196, HH = 124
  p.rect(X - 6, Y - 6, WW + 12, HH + 12, '#0e0b18'); p.grad(X, Y, WW, HH, ['#6a7ab8', '#a89ac8', '#e0b8c4', '#f8d8c0', '#fff0d8'])
  const clouds: [number, number, number, number][] = [[176, 116, 15, 60], [298, 108, 16, 70], [236, 128, 18, 110], [206, 62, 9, 40], [312, 44, 9, 44]]
  const inside = (f: Pix, draw: (g: Pix) => void) => { const old = f.data.slice(); draw(f); for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (x < X || x >= X + WW || y < Y || y >= Y + HH) f.data[y * 480 + x] = old[y * 480 + x] }

  // Mainframe cabinets
  const cabinet = (x: number, w: number) => {
    p.rect(x, 36, w, 166, '#0e0b18'); p.grad(x + 2, 38, w - 4, 162, ['#8a94a8', '#6a7288', '#4a5068'], 'x'); p.rect(x + 2, 38, w - 4, 2, '#c8d0dc'); p.rect(x + 2, 128, w - 4, 1, '#2a2c40'); p.rect(x + 6, 184, w - 12, 10, '#3a3e54'); for (let i = 8; i < w - 8; i += 3) p.rect(x + i, 186, 1, 6, '#1a1a2a')
  }
  const reels: [number, number][] = [], panels: [number, number, number][] = []
  for (const x of [4, 50, 390, 436]) { cabinet(x, 42); p.rect(x + 5, 44, 32, 74, '#1a1a2a'); reels.push([x + 21, 62], [x + 21, 98]) }
  for (const x of [96, 344]) { cabinet(x, 42); p.rect(x + 5, 44, 32, 78, '#14121f'); panels.push([x + 7, 47, 1]); p.rect(x + 7, 134, 28, 44, '#5a6278'); for (let i = 0; i < 12; i++) p.rect(x + 9 + (i % 4) * 7, 138 + Math.floor(i / 4) * 13, 4, 8, ['#e8e0d0', '#c8503a', '#3a6a9a'][i % 3]) }
  // Floor tiles in perspective
  for (let y = 200; y < 270; y++) for (let x = 0; x < 480; x++) { const d = 24 / (y - 186), u = (x - 240) * d; p.set(x, y, (Math.floor(u / 12 + 100) + Math.floor(d * 26)) % 2 ? shade(['#1d1830', '#2a2242'], (y - 200) / 60, x, y) : shade(['#2a2242', '#3a3058'], (y - 200) / 60, x, y)) }

  // The desk, the round screen, and papers
  p.rect(150, 196, 214, 7, '#8a5a3a'); p.rect(150, 196, 214, 2, '#c8925a'); p.rect(156, 203, 8, 56, '#5a3626'); p.rect(350, 203, 8, 56, '#5a3626'); p.rect(300, 203, 50, 38, '#6d4430'); p.rect(304, 208, 42, 13, '#7d5238'); p.rect(304, 224, 42, 13, '#7d5238'); p.rect(322, 213, 6, 2, '#e0b870'); p.rect(322, 229, 6, 2, '#e0b870')
  p.poly([[214, 196], [220, 132], [308, 132], [314, 196]], (x, y) => shade(['#3a4258', '#5a647c', '#8a94a8'], 0.8 - (x - 214) / 130 + (y % 2) * 0.03, x, y)); p.oval(264, 162, 35, 31, '#1a1c2a'); p.oval(264, 162, 31, 28, '#04140f')
  p.poly([[220, 196], [226, 190], [302, 190], [308, 196]], '#c8c0b0'); for (let i = 0; i < 18; i++) p.rect(230 + i * 4, 192, 2, 2, '#4a4458')
  p.rect(324, 192, 24, 4, '#f0e8d8'); p.rect(326, 189, 22, 3, '#d8ccb8'); p.rect(326, 184, 6, 5, '#c8503a'); p.rect(160, 186, 30, 10, '#e8dcc4'); p.rect(162, 188, 26, 1, '#8a8070'); p.rect(162, 191, 20, 1, '#8a8070')
  p.line(176, 186, 176, 164, '#3a3a50', 2); p.poly([[164, 166], [190, 166], [183, 154], [171, 154]], '#3f8a6a')

  const nodes = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, q = 7 + i * 1.6; return [264 + Math.cos(a) * q, 162 + Math.sin(a) * q * 0.88] as [number, number] })
  return (f, t) => {
    inside(f, (g) => {
      g.oval(286, 40, 11, 11, '#fffaf0')
      clouds.forEach(([x, y, s, w], i) => { const q = rng(i + 5), dx = Math.sin(t * 0.07 + i) * 16; g.blob(Array.from({ length: 16 }, (_, k) => [x + dx + (k / 15 - 0.5) * w, y - Math.sin((k / 15) * Math.PI) * s * 0.7 + q() * 7, s * (0.5 + q() * 0.6)] as [number, number, number]), ['#8a7ab0', '#c89ab8', '#f0c0b8', '#fff0e0'], [0.35, -0.85]) })
      for (let i = 0; i < 9; i++) { const x = X + 14 + i * 22, y = 34 + Math.sin(t * 0.5 + i * 1.3) * 7 + (i % 3) * 17, x2 = X + 14 + (i + 1) * 22, y2 = 34 + Math.sin(t * 0.5 + (i + 1) * 1.3) * 7 + ((i + 1) % 3) * 17; if (i < 8) g.line(x, y, x2, y2, '#fffaf0'); g.oval(x, y, 2, 2, '#fffaf0'); const k = (t * 0.6 + i * 0.2) % 1; g.rect(x + (x2 - x) * k, y + (y2 - y) * k, 2, 2, '#4a5ab0') }
    })
    for (const x of [X + 62, X + 128]) f.rect(x, Y, 4, HH, '#0e0b18')
    f.rect(X, Y + 70, WW, 3, '#0e0b18')
    // Tape reels: run, stop, run back
    for (const [i, [x, y]] of reels.entries()) {
      const a = Math.sin(t * 0.5 + Math.floor(i / 2)) * 9 + t * 1.5
      f.oval(x, y, 15, 15, '#c8ccd8'); f.oval(x, y, 13, 13, '#5a3a2a'); f.ring(x, y, 10, '#7a5238')
      for (let k = 0; k < 3; k++) f.line(x, y, x + Math.cos(a + k * 2.094) * 13, y + Math.sin(a + k * 2.094) * 13, '#d8dce4', 3)
      f.oval(x, y, 4, 4, '#e8ecf4'); f.oval(x, y, 1.5, 1.5, '#1a1a2a')
    }
    for (const [x, y] of panels) for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { const on = rng(Math.floor(t * 3 + j * 0.37) * 97 + i * 13 + j * 7 + x)() < 0.45; f.rect(x + i * 5, y + j * 5, 3, 2, on ? ['#ffb84a', '#ff6a4a', '#8af0a0'][(i + j) % 3] : '#3a2a30') }

    const shown = 3 + (t * 1.1) % 14   // the network draws itself on the screen
    f.oval(264, 162, 31, 28, (_, y) => ((y + Math.floor(t * 8)) % 4 ? '#04140f' : '#07241a'))
    nodes.forEach(([x, y], i) => { if (i > shown) return; for (const j of [i + 1, i + 3]) if (nodes[j] && j <= shown) f.line(x, y, ...nodes[j], '#1f9a6a'); f.rect(x - 1, y - 1, 3, 3, i === Math.floor(shown) ? '#ffffff' : '#7affb8') })
    f.glow(264, 162, 66, '#4affa0', 0.35 + 0.05 * Math.sin(t * 9)); f.glow(177, 178, 40, '#ffe0a0', 0.45); f.set(252, 150, '#c8ffe0'); f.set(251, 151, '#c8ffe0')

    // Lick in his chair, seen from behind
    const nod = Math.round(Math.sin(t * 0.8))
    f.rect(232, 246, 4, 14, '#0c0a14'); f.rect(218, 258, 32, 3, '#0c0a14'); f.poly([[210, 206], [258, 206], [254, 248], [214, 248]], '#1a1626'); f.poly([[214, 192], [254, 192], [260, 228], [208, 228]], '#4a5270'); f.poly([[214, 192], [220, 192], [214, 228], [208, 228]], '#7a86a8')
    f.poly([[212, 196], [206, 214], [222, 198]], '#4a5270'); f.line(254, 198, 266 + nod, 195, '#4a5270', 6); f.rect(264 + nod, 192, 6, 5, '#d8a888')
    f.poly([[212, 222], [256, 222], [252, 248], [216, 248]], '#2a2438'); f.oval(234, 180 + nod, 10, 12, '#c89878'); f.oval(234, 176 + nod, 11, 10, '#3a2c2a'); f.rect(228, 189 + nod, 13, 5, '#e8e4dc'); f.line(243, 171 + nod, 244, 183 + nod, '#7affb8')
    for (let i = 0; i < 4; i++) { const k = (t * 0.25 + i / 4) % 1; f.mix(329 + Math.sin(k * 9 + i) * 3, 183 - k * 22, '#ffffff', 0.6 * (1 - k)); f.mix(330 + Math.sin(k * 9 + i) * 3, 182 - k * 22, '#ffffff', 0.4 * (1 - k)) }
  }
}

// The Innovator's Dilemma: the biggest cable shovel ever built, king of its cliff. Down below,
// some toy-sized diggers are quietly taking the cliff away.
export const innovatorsDilemma: SceneArt = (p) => {
  const r = rng(97)
  p.grad(0, 0, 480, 210, ['#141c4a', '#2c3478', '#6a4a90', '#c86a7a', '#f5a04a', '#f8d44a'])
  for (let i = 0; i < 50; i++) p.set(r() * 480, r() * 60, '#c8c8f0')
  p.oval(396, 150, 24, 24, '#fff0b0'); p.glow(396, 150, 90, '#ffc84a', 0.5)
  for (let i = 0; i < 5; i++) p.blob(Array.from({ length: 34 }, (_, k) => [i * 110 + k * 4 - 50, 44 + (i * 37) % 62 + r() * 3, 1.5 + Math.sin((k / 33) * Math.PI) * (2 + r() * 5)] as [number, number, number]), ['#4a3a80', '#a85a88', '#f08a6a', '#ffd080'], [0.4, 0.9])
  p.hills(81, 196, 40, 70, '#7a4a78', 270); p.hills(82, 206, 30, 46, '#5a3a68', 270)
  // Old works on the plain: chimneys, sheds
  for (const [x, h] of [[300, 40], [314, 52], [330, 34], [452, 44], [466, 30]]) { p.rect(x, 200 - h, 6, h + 6, '#3a2a58'); p.rect(x - 1, 200 - h, 8, 2, '#6a4a80') }
  p.poly([[292, 206], [292, 190], [304, 182], [304, 190], [316, 182], [316, 190], [328, 182], [328, 190], [340, 182], [340, 206]], '#3a2a58'); for (let i = 0; i < 9; i++) p.rect(296 + i * 5, 196, 2, 3, '#ffc84a')

  // The pit floor
  p.hills(83, 222, 6, 60, (x, y, top) => shade(['#2a1a38', '#5a3444', '#8a5448', '#c08050', '#e8b068'], 0.85 - (y - top) / 70 + 0.09 * Math.sin(x / 9 + y / 3), x, y))
  // The cliff, in layers of rock, undercut at its foot
  const face = (y: number) => 262 + Math.sin(y / 7) * 4 + Math.sin(y / 2.3) * 2 - (y > 196 ? (y - 196) * 1.1 : 0) + (y < 140 ? (y - 126) * 0.6 - 8 : 0)
  for (let y = 126; y < 252; y++) for (let x = 0; x < face(y); x++) {
    const band = Math.floor((y + Math.sin(x / 40) * 5 + Math.sin(x / 13) * 1.5) / 11), base = [['#3a2438', '#6d3f44', '#a86848'], ['#2c1c34', '#52303f', '#80504a'], ['#4a2c3c', '#8a5446', '#d09058']][band % 3]
    p.set(x, y, shade(base, 0.35 + x / 420 + (r() - 0.5) * 0.35 - (face(y) - x < 3 ? -0.4 : 0), x, y))
  }
  p.rect(0, 124, 254, 4, '#d8985a'); p.rect(0, 124, 250, 1, '#ffd080')
  for (let i = 0; i < 8; i++) { let x = 210 + r() * 44, y = 130 + r() * 30; for (let k = 0; k < 14; k++) { p.set(x, y, '#1c1026'); x += (r() - 0.6) * 3; y += 2 + r() * 2 } }

  const digger = (f: Pix, x: number, y: number, s: number, t: number, body: string, light: string) => {
    const X = (v: number) => x + v * s, Yy = (v: number) => y + v * s
    f.rect(X(-10), Yy(-4), 22 * s, 5 * s, '#17121f'); for (let i = 0; i < 6; i++) f.rect(X(-9) + ((i * 4 + (t * 2) % 4) * s) % (20 * s), Yy(-4), s, s, '#6a6078')
    f.poly([[X(-9), Yy(-5)], [X(11), Yy(-5)], [X(11), Yy(-12)], [X(-1), Yy(-12)], [X(-3), Yy(-18)], [X(-9), Yy(-18)]], body); f.rect(X(-8), Yy(-17), 5 * s, 6 * s, '#a8e0f0'); f.rect(X(0), Yy(-12), 11 * s, s, light)
    const a = Math.sin(t) * 0.35, ex = X(-20) - a * 6 * s, ey = Yy(-24) - a * 8 * s, bx = X(-30) - Math.cos(t) * 5 * s, by = Yy(-9) + Math.sin(t) * 7 * s
    f.path([[X(-5), Yy(-11)], [ex, ey]], body, Math.max(2, 3 * s)); f.path([[ex, ey], [bx, by]], light, Math.max(1.5, 2.4 * s)); f.line(X(-7), Yy(-9), (X(-5) + ex) / 2, (Yy(-11) + ey) / 2, '#e8ecf4')
    f.poly([[bx - 3 * s, by - 2 * s], [bx + 3 * s, by - 2 * s], [bx + 2 * s, by + 4 * s], [bx - 4 * s, by + 3 * s]], '#3a3448')
    f.set(X(-10), Yy(-16), '#ffffff'); f.glow(X(-14), Yy(-14), 16 * s, '#fff0a0', 0.35)
  }

  return (f, t) => {
    for (const [i, [x, h]] of [[300, 40], [314, 52], [466, 30]].entries()) for (let n = 0; n < 5; n++) { const k = (t * 0.08 + n / 5 + i * 0.13) % 1; f.glow(x + 3 + k * 44, 198 - h - k * 38, 4 + k * 13, '#4a3a68', 0.5 * (1 - k)) }

    // The giant. It hardly moves any more; it hardly needs to.
    const sw = Math.sin(t * 0.3) * 3, c = '#a8343a', d = '#5a1a30', l = '#e87a5a'
    f.rect(34, 106, 150, 18, '#17121f'); for (let i = 0; i < 10; i++) { f.oval(44 + i * 14.4, 116, 6, 6, '#4a4258'); f.oval(44 + i * 14.4, 116, 2, 2, '#17121f') }
    f.rect(34, 106, 150, 2, '#6a6078'); f.rect(60, 98, 96, 8, '#2a2038')
    f.poly([[26, 98], [26, 48], [40, 38], [138, 38], [150, 52], [150, 98]], (x, y) => shade([d, c, l], 0.75 - (x - 26) / 190 - (y - 38) / 200 + (x % 12 === 0 ? -0.3 : 0), x, y))
    f.rect(26, 47, 124, 2, d); f.rect(40, 36, 98, 3, l); for (let i = 0; i < 6; i++) { f.rect(36 + i * 14, 56, 8, 9, '#2a1428'); if (rng(Math.floor(t * 0.7) * 7 + i)() > 0.25) f.rect(37 + i * 14, 57, 6, 7, '#ffd070') }
    f.text(42, 74, 'NO. 1', '#ffe0b0', 3); f.rect(126, 52, 22, 28, '#2a1428'); f.rect(128, 54, 18, 14, '#8ac8e0'); f.rect(52, 22, 9, 16, '#3a2a48'); f.rect(70, 26, 7, 12, '#3a2a48')
    const tx = 256 + sw, ty = 18, hx = 236 + sw * 2.4, hy = 88 + Math.sin(t * 0.3 + 1) * 5
    for (const o of [0, 9]) f.line(144, 92 - o, tx, ty + o * 0.3, o ? l : c, 3); for (let i = 0; i < 9; i++) f.line(150 + i * 11.8, 88 - i * 7.8, 158 + i * 11.8, 76 - i * 7.2, d)
    f.line(110, 38, 118, 10, d, 3); f.line(118, 10, tx, ty, '#1c1426'); f.line(118, 10, 40, 40, '#1c1426'); f.line(tx, ty, hx, hy, '#1c1426'); f.line(tx + 2, ty, hx + 6, hy, '#1c1426'); f.line(178, 66, hx, hy + 5, d, 5)
    f.poly([[hx - 10, hy], [hx + 13, hy], [hx + 11, hy + 20], [hx - 6, hy + 20]], '#4a4258'); f.rect(hx - 10, hy, 23, 3, '#8a8098'); for (let i = 0; i < 4; i++) f.poly([[hx - 5 + i * 5, hy + 20], [hx - 2 + i * 5, hy + 20], [hx - 3 + i * 5, hy + 25]], '#c8c0d0'); f.oval(tx, ty, 4, 4, '#4a4258')
    for (let i = 0; i < 6; i++) { const k = (t * 0.14 + i / 6) % 1; f.glow(58 + k * 30, 18 - k * 20, 5 + k * 11, '#1c1430', 0.6 * (1 - k)) }

    for (let i = 0; i < 16; i++) { const k = (t * 0.55 + i * 0.137) % 1, x = 246 + (i * 7) % 16; f.rect(x + k * (i % 5), 132 + (i * 13) % 50 + k * k * 84, 1 + i % 3, 1 + i % 3, i % 2 ? '#d09058' : '#6d3f44') }
    digger(f, 254, 238, 1.15, t * 2.1, '#f5c81f', '#ffe88a'); digger(f, 316, 246, 0.85, t * 2.7 + 2, '#f5a01f', '#ffd08a'); digger(f, 372, 236, 0.6, t * 3.1 + 4, '#3ac8b0', '#a8ffe8'); digger(f, 430, 252, 1, t * 2.4 + 1, '#f5c81f', '#ffe88a')
    for (let i = 0; i < 10; i++) { const k = (t * 0.3 + i / 10) % 1; f.glow(212 + (i * 17) % 40 + k * 18, 244 - k * 24, 4 + k * 10, '#e8b888', 0.32 * (1 - k)) }
  }
}
