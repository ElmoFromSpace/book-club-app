import { rng, shade, wave, type Pix, type SceneArt } from './px'

// Steppenwolf: after the rain, letters flicker on an old wall. MAGIC THEATER. ENTRANCE NOT FOR
// EVERYBODY. The man under the lamp throws a shadow that isn't always his.
export const steppenwolf: SceneArt = (p) => {
  const r = rng(27)
  // The old wall: damp stone, dark sky above
  p.grad(0, 0, 480, 34, ['#0a0716', '#160d28']); for (let i = 0; i < 26; i++) p.set(r() * 480, r() * 26, '#5a4a80')
  for (let y = 26; y < 190; y++) for (let x = 0; x < 480; x++) {
    const row = Math.floor((y - 26) / 10), off = (row % 2) * 13, brick = Math.floor((x + off) / 26), seam = (y - 26) % 10 === 0 || (x + off) % 26 === 0
    p.set(x, y, seam ? '#120b1c' : shade(['#1c1230', '#2c1d42', '#40294f', '#573a58'], 0.35 + 0.3 * rng(row * 61 + brick)() + 0.16 * Math.sin(x / 60) + (r() - 0.5) * 0.25, x, y))
  }
  p.rect(0, 24, 480, 4, '#4a3050'); p.rect(0, 24, 480, 1, '#8a5a78')
  for (let i = 0; i < 26; i++) { const x = r() * 480; for (let y = 28; y < 60 + r() * 100; y++) if (r() < 0.8) p.mix(x + Math.sin(y / 9), y, '#0c0816', 0.45) }
  // Ivy down the left side
  for (let i = 0; i < 9; i++) p.blob(Array.from({ length: 12 }, (_, k) => [i * 9 - 6 + r() * 10, 26 + k * (5 + i % 3 * 3) * (1 - i / 14), 3 + r() * 3] as [number, number, number]), ['#0a1418', '#12282a', '#1f4238', '#3f6a48'], [0.7, -0.4], 0.5, i + 1)

  // Doorway within doorway, each its own color, and a small figure at the far end
  const CX = 338, colors = ['#1c0f28', '#d83a4a', '#f07a2a', '#f8c83a', '#3aa88a', '#2a6ac0', '#6a3ab0', '#f05a8a', '#ffd8a0']
  const arch = (w: number, top: number, c: string) => { p.rect(CX - w, top + w, w * 2, 194 - top - w, c); p.oval(CX, top + w, w, w, c) }
  p.rect(CX - 62, 60, 124, 134, '#120b1c')
  colors.forEach((c, i) => { const w = 54 - i * 5.6; arch(w + 1, 64 + i * 7.6 - 1, '#120b1c'); arch(w, 64 + i * 7.6, c) })
  p.rect(CX - 3, 172, 6, 16, '#2a1020'); p.oval(CX, 169, 3, 3, '#2a1020')
  p.rect(CX - 66, 188, 132, 6, '#4a3050'); p.rect(CX - 66, 188, 132, 1, '#c88a90')

  // Pavement, then wet cobbles
  p.grad(0, 190, 480, 18, ['#2c2038', '#40304c']); p.rect(0, 190, 480, 1, '#6a4a70'); for (let x = 0; x < 480; x += 40) p.line(x, 191, x - 12, 207, '#1c1428'); p.rect(0, 206, 480, 3, '#6a4a70'); p.rect(0, 209, 480, 3, '#100a1a')
  const signs: [number, number, string, number, string][] = [[142, 44, 'MAGIC THEATER', 3, '#ffd04a'], [164, 68, 'ENTRANCE NOT', 2, '#ff5a7a'], [156, 84, 'FOR EVERYBODY', 2, '#5ae0f0'], [150, 104, 'FOR MADMEN ONLY!', 1, '#c88aff']]

  const man = (f: Pix, x: number, y: number) => {
    f.oval(x + 10, y + 1, 12, 2, '#08060e'); f.rect(x + 4, y - 7, 13, 7, '#08060e'); f.rect(x + 4, y - 2, 13, 1, '#6a3a4a'); f.oval(x + 10, y + 7, 5, 6, '#c89880'); f.rect(x + 14, y + 7, 3, 1, '#c89880'); f.rect(x + 11, y + 5, 4, 2, '#1c1428')
    f.poly([[x + 3, y + 13], [x + 18, y + 13], [x + 22, y + 52], [x - 1, y + 52]], '#17101f'); f.line(x + 17, y + 14, x + 21, y + 50, '#c89a5a'); f.poly([[x + 6, y + 12], [x + 15, y + 12], [x + 11, y + 19]], '#8a2a3a'); f.line(x + 3, y + 16, x + 2, y + 34, '#0c0812', 4)
    f.rect(x + 4, y + 52, 5, 12, '#0c0812'); f.rect(x + 12, y + 52, 5, 12, '#0c0812'); f.rect(x + 3, y + 63, 8, 3, '#050308'); f.rect(x + 12, y + 63, 8, 3, '#050308')
  }
  const wolfish = (t: number) => Math.max(0, Math.min(1, Math.sin(t * 0.45) * 2.2 + 0.5))   // 0 = man, 1 = wolf

  return (f, t) => {
    const LX = 96
    f.glow(LX + 2, 92, 105, '#ffc87a', 0.5)
    // The shadow, thrown big across the wall
    const w = wolfish(t), dark = (x: number, y: number) => { if (y < 190 && y > 27) f.mix(x, y, '#07040e', 0.72) }
    const mark = new Set<number>(), put = (x: number, y: number) => { x = Math.round(x); y = Math.round(y); const k = y * 480 + x; if (!mark.has(k)) { mark.add(k); dark(x, y) } }
    const disc = (cx: number, cy: number, rx: number, ry: number) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) put(cx + x, cy + y) }
    const cx = 196, top = 116
    for (let y = top + 24; y < 190; y++) { const k = (y - top - 24) / 50, half = 11 + k * 10 + w * 5 * Math.sin(k * 3); for (let x = -half; x <= half; x++) if (!w || rng(y * 31)() > 0 ) put(cx + x + w * 4, y) }
    disc(cx + w * 5, top + 16, 10 + w * 3, 11)
    if (w < 0.55) { disc(cx, top + 5, 20 * (1 - w), 3); for (let y = top - 9; y < top + 6; y++) for (let x = -9; x <= 9; x++) put(cx + x, y) }
    if (w > 0.3) {   // ears, muzzle, open jaw, a tail
      const e = (w - 0.3) / 0.7
      for (let k = 0; k < 17 * e; k++) for (let x = 0; x < 7 - k * 0.4; x++) { put(cx - 4 + x, top + 8 - k); put(cx + 8 + x, top + 8 - k) }
      for (let k = 0; k < 25 * e; k++) { for (let y = 0; y < 8 - k * 0.2; y++) put(cx + 14 + k, top + 11 + y + k * 0.1); for (let y = 0; y < 3; y++) put(cx + 12 + k * 0.8, top + 22 + y + k * (0.1 + 0.12 * Math.sin(t * 2))) }
      for (let k = 0; k < 30 * e; k++) disc(cx - 16 - k * 0.8, 172 - k * 0.7 + Math.sin(k / 6) * 3, 3, 3)
      if (w > 0.8) { f.rect(cx + 12, top + 12, 3, 2, '#ffb13d'); f.glow(cx + 13, top + 13, 7, '#ffb13d', 0.6) }
    }

    for (const [i, [x, y, words, size, c]] of signs.entries()) [...words].forEach((ch, k) => {   // letters that come and go
      const v = Math.sin(t * 1.1 + k * 0.6 + i * 2) + Math.sin(t * 13 + k * 7) * 0.3
      const px = x + k * 4 * size; if (px > 276) return
      if (v > -0.5) { f.text(px, y, ch, c, size); if (size > 1 && k % 2 === 0) f.glow(px + size, y + size * 2, size * 7, c, 0.3) } else if (v > -0.8) f.text(px, y, ch, '#5a4460', size)
    })
    f.glow(CX, 150, 92, colors[1 + (Math.floor(t * 0.8) % 7)], 0.24 + 0.05 * Math.sin(t * 3))
    f.rect(LX, 96, 3, 104, '#0c0812'); f.rect(LX - 4, 196, 11, 5, '#0c0812'); f.poly([[LX - 7, 82], [LX + 10, 82], [LX + 6, 97], [LX - 3, 97]], '#ffe8a8'); f.poly([[LX - 8, 82], [LX + 11, 82], [LX + 2, 74]], '#0c0812'); f.rect(LX + 1, 82, 1, 15, '#0c0812')
    man(f, 126, 134)

    f.water(212, 58, t, '#120a20', { wobble: 3, near: 0.25, far: 0.55, squeeze: 2.6 })
    for (let y = 214; y < 270; y += 7) for (let x = ((y / 7) % 2) * 9; x < 480; x += 18) { f.rect(x, y, 15, 1, '#0a0614'); f.mix(x + 5, y + 2, '#c8a8d8', 0.35); f.mix(x + 6, y + 2, '#c8a8d8', 0.35) }
    for (let i = 0; i < 9; i++) { const k = (t * 0.9 + i * 0.31) % 1, x = (i * 71 + Math.floor(t * 0.9 + i * 0.31) * 113) % 480, y = 220 + (i * 17) % 46; f.ring(x, y, k * 9, '#a888c8', 1, 0.35) }
    f.fall(t, 120, 6, (x, y) => { f.mix(x, y, '#a8a0d0', 0.4); f.mix(x, y - 1, '#a8a0d0', 0.3); f.mix(x, y - 2, '#a8a0d0', 0.2) }, { vx: -10, vy: 190, sway: 0 })
  }
}

// The Creative Act: almost nothing. Sea, raked sand, a circle and its dot, and someone sitting
// still enough to notice.
export const creativeAct: SceneArt = (p) => {
  const r = rng(8)
  p.grad(0, 0, 480, 160, ['#4a4a4e', '#6f6d6a', '#98938a', '#c0b8a8', '#dfd4bf'])
  const CX = 240, CY = 92
  for (let x = 0; x < 480; x++) {   // headlands that slope away to nothing in the middle
    const away = Math.max(0, Math.abs(x - 240) - 62) / 178, h = Math.sqrt(away) * (14 + 16 * wave(x < 240 ? 91 : 92, x, 60))
    p.rect(x, 158 - h, 1, h, x < 240 ? '#a39c90' : '#948d83')
  }
  p.rect(0, 158, 480, 112, '#8a857c')
  // Sand, raked in rings around three stones
  const shore = (x: number) => 200 + Math.sin(x / 70) * 5 + Math.sin(x / 23) * 1.5
  const stones: [number, number, number, number][] = [[240, 236, 46, 13], [92, 246, 20, 8], [398, 238, 25, 10]]
  for (let x = 0; x < 480; x++) for (let y = Math.round(shore(x)); y < 270; y++) {
    let near = 1e9; for (const [sx, sy, w, h] of stones) near = Math.min(near, Math.hypot((x - sx) / w, (y - sy) / h * 0.92))
    const groove = near < 2.9 ? Math.sin(near * 15) : Math.sin(y * 1.25 + Math.sin(x / 60) * 2)
    p.set(x, y, shade(['#8f8370', '#b8aa92', '#d8cbb2', '#efe5d0'], 0.58 + groove * 0.24 + (r() - 0.5) * 0.14, x, y))
  }
  const rock = (x: number, y: number, w: number, h: number, seed: number) => { const q = rng(seed); p.oval(x + 3, y + h * 0.5, w * 1.02, h * 0.6, '#7d705e'); p.blob(Array.from({ length: 12 }, (_, i) => [x + (i / 11 - 0.5) * w * 1.5, y - q() * h * 0.7, h * (0.7 + q() * 0.4)] as [number, number, number]), ['#1c1c1e', '#38373a', '#5a5856', '#8d877c', '#c8bca4'], [-0.4, -0.85], 0.2, seed) }
  rock(92, 244, 18, 9, 2); rock(398, 237, 23, 12, 3); rock(240, 234, 42, 13, 5)
  // A pine bough reaching in
  p.path([[0, 30], [38, 36], [76, 30], [112, 40]], '#26221f', 3); p.path([[38, 36], [60, 52]], '#26221f', 2)
  for (const [x, y] of [[20, 26], [52, 28], [84, 26], [114, 38], [62, 52]]) for (let i = 0; i < 46; i++) { const a = -3.2 + r() * 3.3, l = 6 + r() * 9; p.line(x + r() * 16 - 8, y, x + Math.cos(a) * l + r() * 8 - 4, y + Math.sin(a) * l * 0.55, r() < 0.5 ? '#2c3a30' : '#4a5a46') }

  return (f, t) => {
    const breath = Math.sin(t * 0.7), R = 58 + breath * 1.5
    f.glow(CX, CY, 118 + breath * 8, '#fff6e0', 0.34 + breath * 0.05)
    for (let y = CY - R - 5; y < 158; y++) for (let x = CX - R - 5; x <= CX + R + 5; x++) { const d = Math.abs(Math.hypot(x - CX, y - CY) - R); if (d < 3.4 - 0.5 * Math.sin(x / 7 + y / 5)) f.set(x, y, '#1c1c1c') }   // one brush stroke
    f.oval(CX, CY, 9 + breath, 9 + breath, '#1c1c1c')
    f.water(159, 44, t, '#77736c', { wobble: 3, near: 0.2, far: 0.5, squeeze: 2.9 })
    for (let i = 0; i < 40; i++) { const y = 161 + (i * 13) % 40; f.rect((i * 89 + t * 4) % 480, y, 6 + (y - 159) / 4, 1, i % 3 ? '#b8b0a2' : '#f4ead6') }
    for (let x = 0; x < 480; x++) {   // the tide, in and out over the sand
      const edge = Math.round(shore(x) + 3 + Math.sin(t * 0.6 + x / 90) * 4)
      for (let y = edge; y < 208; y++) if (y >= shore(x)) f.data[y * 480 + x] = p.data[y * 480 + x]
      for (let y = Math.round(shore(x)); y < edge; y++) f.mix(x, y, '#a8a296', 0.6)
      f.set(x, edge, '#fffaf0'); if ((x * 7) % 5 < 3) f.set(x, edge - 1, '#efe6d6')
    }
    // Sitting on the middle stone
    const y = 205 + Math.round(breath * 0.6)
    f.poly([[226, 224], [254, 224], [262, 230], [218, 230]], '#2a2a2c'); f.poly([[232, y + 2], [248, y + 2], [252, 226], [228, 226]], '#ece4d4'); f.poly([[244, y + 2], [248, y + 2], [252, 226], [246, 226]], '#b0a694'); f.line(232, y + 5, 224, 222, '#d8cebc', 3); f.line(248, y + 5, 256, 222, '#b0a694', 3)
    f.oval(240, y - 4, 5, 6, '#c8a488'); f.oval(240, y - 8, 5, 3, '#d8d4cc'); f.oval(240, y + 3, 5, 7, '#e8e4dc'); f.rect(236, y + 4, 8, 2, '#cfc9be')
    f.fall(t, 60, 14, (x, py, i) => {   // ideas, drifting down toward whoever is paying attention
      if (py > 214) return
      const pull = (py / 214) ** 3, px = x + (240 - x) * pull * 0.9
      f.mix(px, py, '#ffffff', 0.85); if (i % 5 === 0) f.glow(px, py, 5, '#ffffff', 0.5)
    }, { vx: 2, vy: 9, sway: 9 })
    for (let i = 0; i < 3; i++) { const x = ((t * 9 + i * 26) % 600) - 50, by = 58 + i * 7 + Math.sin(t + i) * 3, b = Math.sin(t * 5 + i) * 3; f.line(x - 5, by - b, x, by, '#38373a'); f.line(x, by, x + 5, by - b, '#38373a') }
  }
}

// Poor Charlie's Almanack: an old man reading under an oak, a garden latticework heavy with
// roses, and Ben Franklin's kite up in the weather.
export const poorCharlie: SceneArt = (p) => {
  const r = rng(99)
  p.grad(0, 0, 480, 170, ['#33506a', '#5d8496', '#a3b8a8', '#e4d3a4', '#f4dca8'])
  // A landscape painter's clouds, with a storm in one corner
  const puff = (x: number, y: number, w: number, s: number, pal: string[]) => p.blob(Array.from({ length: 26 }, (_, k) => [x + (k / 25 - 0.5) * w + r() * 6, y - Math.sin((k / 25) * Math.PI) * s * (0.5 + r()) + r() * 5, s * (0.35 + r() * 0.55)] as [number, number, number]), pal, [-0.6, -0.7], 0.12, Math.round(x))
  puff(210, 92, 170, 24, ['#8a8a90', '#c8b4a0', '#f0dcb8', '#fff8e4']); puff(330, 110, 130, 18, ['#8f8f94', '#ceb8a0', '#f4e0bc', '#fff8e4']); puff(420, 48, 170, 32, ['#1c2636', '#34445a', '#566a80', '#8a98a0']); puff(470, 74, 120, 26, ['#1c2636', '#2c3a50', '#4a5c74', '#7a8a98'])
  // Rolling country with a river running through it
  p.hills(101, 152, 26, 90, '#7d9a92'); p.hills(102, 162, 22, 60, '#6a8a70')
  for (let i = 0; i < 60; i++) { const x = r() * 480, y = 156 + r() * 12; p.oval(x, y, 3 + r() * 4, 2 + r() * 3, r() < 0.5 ? '#4a6a52' : '#5d7d58') }
  p.hills(103, 180, 14, 80, (x, y, top) => shade(['#2c4a30', '#4a6d3a', '#7d9448', '#b8b860'], 0.85 - (y - top) / 100 + 0.12 * Math.sin(x / 31 + y / 9), x, y))
  for (let y = 172; y < 226; y++) { const k = (y - 172) / 54, cx = 330 - Math.sin(k * 4.4) * 60 * (0.3 + k), w = 3 + k * k * 46; for (let x = cx - w; x < cx + w; x++) p.set(x, y, shade(['#4a6a80', '#7a9aa0', '#c8ccb0', '#f4e4b8'], 0.8 - k * 0.5 + 0.12 * Math.sin(y * 1.3), x, y)) }
  p.poly([[256, 172], [256, 160], [266, 152], [276, 160], [276, 172]], '#e8dcc0'); p.poly([[253, 161], [266, 149], [279, 161]], '#8a4a3a'); p.rect(263, 164, 4, 8, '#4a3428'); p.rect(272, 148, 3, 8, '#8a4a3a')
  // Meadow
  for (let x = 0; x < 480; x++) { const top = 212 + Math.sin(x / 80 + 1) * 7; for (let y = Math.round(top); y < 270; y++) p.set(x, y, shade(['#1c3020', '#2f4a2a', '#4f6d34', '#8a9a48'], 0.8 - (y - top) / 76 + (r() - 0.5) * 0.24, x, y)) }
  for (let i = 0; i < 150; i++) { const x = r() * 480, y = 222 + r() * 48; p.line(x, y, x + r() * 3 - 1, y - 3 - r() * 4, r() < 0.5 ? '#7d9448' : '#a8b058'); if (r() < 0.35) p.rect(x, y - 5, 2, 2, ['#f4e8d0', '#d86a5a', '#e8c04a', '#a88ac8'][Math.floor(r() * 4)]) }

  // The latticework: a trellis with a rose at the crossings
  p.rect(352, 116, 7, 134, '#d8cdb4'); p.rect(462, 116, 7, 134, '#d8cdb4'); p.rect(346, 108, 130, 8, '#f0e8d4'); p.rect(346, 115, 130, 2, '#a89a80'); p.rect(357, 116, 2, 134, '#a89a80'); p.rect(467, 116, 2, 134, '#a89a80')
  for (let k = -8; k < 9; k++) for (let i = 0; i < 103; i++) { const y = 118 + i * 1.05; const a = 359 + ((k * 17 + i) % 400), b = 359 + (k * 17 + 118 - i); if (a >= 359 && a < 462 && y < 246) { p.set(a, y, '#e8dec8'); p.set(a, y + 1, '#a89a80') } if (b >= 359 && b < 462 && y < 246) { p.set(b, y, '#f0e8d4'); p.set(b, y + 1, '#a89a80') } }
  for (let i = 0; i < 44; i++) { const x = 350 + r() * 122, y = r() < 0.5 ? 106 + r() * 20 : 120 + r() * 126 * (Math.abs(x - 411) / 62); p.blob([[x, y, 4 + r() * 4], [x + 5, y + 3, 3 + r() * 3]], ['#1c3020', '#335a30', '#5d8040', '#98a850'], [-0.5, -0.7], 0.5, i + 2) }
  const roses = Array.from({ length: 30 }, () => { const x = 350 + r() * 122; return [x, r() < 0.55 ? 106 + r() * 18 : 122 + r() * 116 * (Math.abs(x - 411) / 62)] })
  for (const [x, y] of roses) { p.oval(x, y, 3, 3, '#a83a4a'); p.oval(x - 1, y - 1, 2, 2, '#e87a80'); p.set(x - 1, y - 1, '#ffd0c8') }

  // The oak
  p.poly([[30, 270], [54, 226], [58, 170], [50, 116], [88, 116], [86, 170], [94, 228], [122, 270]], (x, y) => shade(['#1c1412', '#38261e', '#5d4030', '#8a6444'], 0.35 + (x - 50) / 80 + 0.22 * Math.sin(x / 1.8 + Math.sin(y / 13) * 2), x, y))
  p.path([[64, 130], [26, 90], [0, 78]], '#38261e', 9); p.path([[76, 126], [116, 88], [156, 74]], '#38261e', 8); p.path([[70, 120], [72, 60]], '#38261e', 9)
  for (const [x, y, n, w, h, s] of [[70, 34, 40, 190, 60, 3], [138, 62, 18, 84, 34, 4], [10, 74, 16, 60, 40, 5]]) p.blob(Array.from({ length: n }, () => [x + (r() - 0.5) * w, y + (r() - 0.5) * h, 10 + r() * 11] as [number, number, number]), ['#14241a', '#24402a', '#42662f', '#7a8a3a', '#c8b458'], [0.6, -0.65], 0.45, s)

  return (f, t) => {
    const flash = Math.sin(t * 0.9) > 0.93 || Math.sin(t * 0.9 + 0.35) > 0.985   // lightning, well away
    if (flash) { f.glow(436, 56, 88, '#e8f0ff', 0.7); const q = rng(Math.floor(t * 0.9 / 6.28)); let x = 440, y = 74; for (let i = 0; i < 9; i++) { const nx = x + (q() - 0.5) * 15, ny = y + 8; f.line(x, y, nx, ny, '#ffffff'); x = nx; y = ny; if (y > 104) break } }
    // The kite, its string running down to a boy on the hill
    const kx = 262 + Math.sin(t * 0.7) * 13, ky = 36 + Math.sin(t * 1.1) * 7
    for (let k = 0; k <= 1; k += 0.006) f.mix(kx + (204 - kx) * k, ky + (190 - ky) * k + Math.sin(k * Math.PI) * 15, '#f4ead0', 0.7)
    f.poly([[kx, ky - 13], [kx + 9, ky - 2], [kx + 1, ky + 13], [kx - 8, ky]], '#d8483a'); f.poly([[kx, ky - 13], [kx + 1, ky + 13], [kx - 8, ky]], '#f0a050'); f.line(kx - 8, ky, kx + 9, ky - 2, '#5a2a20'); f.line(kx, ky - 13, kx + 1, ky + 13, '#5a2a20')
    for (let i = 0; i < 6; i++) { const tx = kx + 1 + Math.sin(t * 3 + i * 0.9) * (2 + i), ty = ky + 16 + i * 5; f.rect(tx - 2, ty, 5, 2, i % 2 ? '#f4ead0' : '#d8483a') }
    f.rect(kx, ky - 17, 1, 4, '#e8d890'); f.rect(202, 189, 5, 9, '#34506a'); f.rect(202, 198, 2, 6, '#4a3a30'); f.rect(205, 198, 2, 6, '#4a3a30'); f.oval(204, 186, 2.5, 2.5, '#d8a888'); f.rect(201, 183, 7, 2, '#5a3a28')
    for (let i = 0; i < 26; i++) { const y = 178 + (i * 11) % 46, k = (y - 172) / 54, x = 330 - Math.sin(k * 4.4) * 60 * (0.3 + k) + Math.sin(t * 0.8 + i * 2) * k * k * 34; f.rect(x, y, 2 + k * 6, 1, '#fff4d0') }

    // Charlie, in his chair with a tall stack of books
    f.oval(168, 256, 48, 7, '#1c3020'); f.poly([[136, 206], [146, 196], [156, 200], [158, 246], [138, 250]], '#6d2a30'); f.poly([[136, 206], [146, 196], [150, 198], [142, 248], [138, 250]], '#a84a48'); f.rect(140, 232, 48, 14, '#8a3638'); f.rect(140, 232, 48, 2, '#c86a5a'); f.rect(154, 222, 36, 6, '#a84a48'); f.rect(184, 226, 6, 20, '#6d2a30'); f.rect(142, 246, 4, 10, '#2a1a16'); f.rect(182, 246, 4, 10, '#2a1a16')
    f.poly([[152, 206], [170, 206], [174, 234], [150, 234]], '#34425a'); f.poly([[162, 206], [169, 206], [167, 222]], '#f4ead0'); f.line(166, 208, 166, 220, '#a83a4a', 2); f.line(156, 232, 190, 233, '#4a4a58', 8); f.line(190, 233, 193, 252, '#4a4a58', 6); f.rect(190, 251, 12, 4, '#1c1412')
    f.oval(163, 197, 7, 8, '#e0b090'); f.oval(161, 191, 7, 4, '#e8e4dc'); f.rect(155, 192, 3, 8, '#e8e4dc'); f.ring(167, 197, 3, '#1c1412'); f.rect(158, 196, 6, 1, '#1c1412'); f.rect(169, 198, 2, 3, '#e0b090'); f.rect(165, 202, 4, 1, '#a86a58')
    const turn = (t * 0.22) % 1, a = turn > 0.86 ? ((turn - 0.86) / 0.14) * Math.PI : 0   // he turns a page now and then
    f.line(158, 212, 176, 218, '#34425a', 4); f.poly([[174, 210], [186, 214], [198, 209], [198, 220], [186, 225], [174, 221]], '#f8f0dc'); f.line(186, 214, 186, 225, '#a89a80'); f.path([[174, 222], [186, 226], [198, 221]], '#6d2a30', 2); for (let i = 0; i < 3; i++) { f.line(176, 213 + i * 3, 184, 216 + i * 3, '#a89a80'); f.line(188, 216 + i * 3, 196, 212 + i * 3, '#a89a80') } if (a) f.line(186, 217, 186 + Math.cos(a) * 11, 215 - Math.sin(a) * 9, '#ffffff', 2)
    f.oval(176, 219, 3, 2, '#e0b090')
    ;[['#a83a3a', 26], ['#34506a', 30], ['#c89a3a', 24], ['#4a6d3a', 28], ['#8a5a8a', 22], ['#d8cdb4', 25], ['#a8583a', 20]].forEach(([c, w], i) => { const x = 222 - Number(w) / 2 + Math.sin(i * 5) * 3, y = 250 - i * 6; f.rect(x, y, Number(w), 6, String(c)); f.rect(x + Number(w) - 4, y + 1, 4, 4, '#f4ead0'); f.rect(x, y, Number(w), 1, '#ffffff'); f.veil(Math.round(x), Math.round(y), Number(w), 1, String(c), 0.65); f.rect(x, y + 5, Number(w), 1, '#1c1412') })
    f.rect(219, 208 - 6, 1, 6, '#1c1412'); f.oval(219, 205, 5, 3, '#e8c98a')

    f.fall(t, 18, 4, (x, y, i) => { if (y > 60) f.rect(x, y, 2, 1, i % 2 ? '#c8b458' : '#a86a3a') }, { vx: 7, vy: 10, sway: 14 })
    for (let i = 0; i < 9; i++) { const x = 250 + ((i * 53) % 210) + Math.sin(t * 0.6 + i * 2) * 12, y = 210 + (i * 17) % 44 + Math.cos(t * 0.8 + i) * 6; if (Math.sin(t * 1.7 + i * 1.9) > 0) { f.rect(x, y, 2, 2, '#fff8b0'); f.glow(x, y, 8, '#ffe87a', 0.55) } }
    const bx = 380 + Math.sin(t * 0.5) * 44, by = 170 + Math.sin(t * 1.3) * 22, wing = Math.abs(Math.sin(t * 9)) * 3 + 1; f.rect(bx - wing, by - 1, wing, 3, '#f0a030'); f.rect(bx + 1, by - 1, wing, 3, '#f0a030'); f.rect(bx, by - 1, 1, 4, '#1c1412')
  }
}
