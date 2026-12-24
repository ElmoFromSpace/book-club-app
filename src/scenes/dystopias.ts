import { mixed, rng, shade, type Pix, type SceneArt } from './px'

// Brave New World: the bottling line at the Central London Hatchery. Embryos ride past in
// bottles, each labelled with its caste, while helicopters cross the city outside.
export const braveNewWorld: SceneArt = (p) => {
  const r = rng(11)
  p.grad(0, 0, 480, 270, ['#071f22', '#0d3335', '#12403f'])

  // The great window: a sickly dawn over a city of stepped towers
  p.grad(92, 26, 296, 124, ['#1c5a5e', '#3f8a7c', '#8fbf95', '#dfe0a6', '#f5e7b8'])
  p.oval(300, 118, 20, 20, '#fff4cf')
  const tower = (x: number, w: number, h: number, c: string, lit: string) => {
    for (let i = 0; i < 4; i++) {
      const tw = w * (1 - i * 0.24), top = 150 - h + (3 - i) * h * 0.13
      p.rect(x + (w - tw) / 2, top, tw, 150 - top, c)
      for (let wy = top + 3; wy < 148; wy += 4) for (let wx = x + (w - tw) / 2 + 2; wx < x + (w + tw) / 2 - 2; wx += 3) if (r() < 0.3) p.set(wx, wy, lit)
    }
    p.rect(x + w / 2, 150 - h - 9, 1, 9, c)
  }
  for (let i = 0; i < 13; i++) tower(88 + i * 24, 18 + r() * 14, 26 + r() * 30, '#6ba58c', '#c8dca0')
  for (const [x, w, h] of [[100, 30, 62], [140, 26, 84], [206, 40, 100], [262, 28, 58], [322, 34, 76], [360, 28, 54]]) tower(x, w, h, '#2c6562', '#f2d98a')
  p.rect(222, 34, 8, 20, '#2c6562'); p.rect(214, 34, 24, 5, '#2c6562')   // the T that stands where crosses did

  // Window frame, columns and the World State's motto
  for (const x of [88, 160, 236, 312, 388]) { p.rect(x, 22, 5, 132, '#0a2628'); p.rect(x, 22, 1, 132, '#2f6d68') }
  for (const y of [22, 62, 150]) { p.rect(88, y, 305, 4, '#0a2628'); p.rect(88, y, 305, 1, '#2f6d68') }
  p.rect(88, 3, 305, 16, '#0a2628'); p.rect(88, 3, 305, 1, '#d79a45'); p.rect(88, 18, 305, 1, '#d79a45')
  p.text(128, 8, 'COMMUNITY.  IDENTITY.  STABILITY.', '#f0b35a', 1);

  p.rect(393, 0, 87, 178, '#0b2c2e')
  // Racks of bottles fading into ruby light, left and right
  for (const side of [0, 1]) for (let row = 0; row < 5; row++) {
    const y = 14 + row * 32
    for (let i = 0; i < 5; i++) {
      const x = side ? 398 + i * 17 : 4 + i * 17
      p.rect(x, y, 12, 22, '#5a1420'); p.grad(x + 1, y + 5, 10, 16, ['#8f1f2a', '#d8412f', '#7a1a28'])
      p.rect(x + 3, y - 3, 6, 4, '#3a0d18'); p.rect(x + 2, y + 5, 1, 13, '#ff9a7a')
      p.oval(x + 7, y + 13, 2, 3, '#4a0f1c')
    }
    p.rect(side ? 394 : 0, y + 22, 86, 4, '#173f3f'); p.rect(side ? 394 : 0, y + 22, 86, 1, '#4c8b80')
  }
  for (const x of [386, 88]) { p.rect(x - 2, 0, 10, 200, '#0c2b2d'); p.rect(x, 0, 2, 200, '#3d7a72') }

  // Floor, polished enough to reflect
  p.grad(0, 178, 480, 30, ['#0a2527', '#123a3a']); p.rect(0, 176, 480, 2, '#3d7a72')
  // Two workers in white coats
  for (const [x, flip] of [[176, 1], [300, 0]]) {
    p.sprite(x, 153, ['  hhhh  ', '  hffh  ', '  ffff  ', '   ff   ', ' wwwwww ', 'wwwwwwww', 'wwwwwwww', 'ww wwwww', 'ww wwwww', 'ff wwwww', '   wwwww', '  wwwwww', '  wwwwww', '  wwwwww', '  wwwwww', '  wwwwww', '  wwwwww', '   d dd ', '   d dd ', '   d dd ', '  dd dd ', '  dd dd ', '  kk kk '], { h: '#3a2418', f: '#d9a77f', w: '#d5e5dc', d: '#1c3a3c', k: '#0a1c1e' }, !!flip)
  }

  const castes: [string, string, string][] = [['A', '#a9b4b8', '#5b666b'], ['B', '#b0476f', '#5d1f3a'], ['G', '#4f9a56', '#1f4d2a'], ['D', '#b9a765', '#5f5429'], ['E', '#3a3a3a', '#0c0c0c']]
  const bottle = (f: Pix, x: number, i: number, t: number) => {
    const [letter, light, dark] = castes[((i % 5) + 5) % 5], y = 176 + Math.sin(t * 2 + i) * 0.6
    f.rect(x + 9, y, 14, 6, '#c9d8cf'); f.rect(x + 11, y - 3, 10, 4, dark)
    f.poly([[x + 9, y + 5], [x + 23, y + 5], [x + 31, y + 14], [x + 31, y + 58], [x + 1, y + 58], [x + 1, y + 14]], (px, py) =>
      shade(['#7a3410', '#b85a18', '#e8922c', '#ffc65a', '#ffe9a0'], 0.62 - Math.abs(px - x - 14) / 26 + (py - y) / 190, px, py))
    f.rect(x + 4, y + 15, 2, 34, '#fff3cf'); f.rect(x + 28, y + 16, 1, 38, '#8a4412')
    const by = y + 32 + Math.sin(t * 1.3 + i * 2) * 1.5   // the embryo, curled up
    f.oval(x + 15, by - 4, 5, 5, '#a8483a'); f.oval(x + 18, by + 4, 5, 6, '#a8483a'); f.oval(x + 14, by - 5, 3, 3, '#d9826a')
    f.set(x + 13, by - 4, '#3a0f10'); f.line(x + 12, by + 4, x + 15, by + 8, '#d9826a'); f.line(x + 20, by + 9, x + 23, by + 14, '#7a2c22')
    for (let b = 0; b < 3; b++) { const k = (t * 0.4 + b / 3 + i * 0.37) % 1; f.set(x + 24 - b * 7, y + 54 - k * 38, '#fff3cf') }
    f.rect(x + 9, y + 48, 14, 9, light); f.rect(x + 9, y + 48, 14, 1, '#ffffff'); f.text(x + 14, y + 50, letter, letter === 'E' ? '#ffffff' : '#101010')
  }

  return (f, t) => {
    const copter = (x: number, y: number, s: number) => {
      f.oval(x, y, 7 * s, 3 * s, '#173f3f'); f.rect(x - 14 * s, y - 1, 9 * s, 1, '#173f3f'); f.rect(x + 2, y - 2, 3 * s, 2, '#f5e7b8')
      const w = Math.abs(Math.sin(t * 22 + x)) * 11 * s; f.rect(x - w, y - 5 * s, w * 2, 1, '#0a2628')
      if (Math.floor(t * 2) % 2) f.set(x - 14 * s, y - 2, '#ff5a4a')
    }
    // Only paint copters over the panes, never over the frame
    for (const [speed, y, s, o] of [[13, 48, 1, 0], [-9, 78, 0.7, 90], [7, 98, 0.6, 210]]) {
      const x = 96 + ((((t * speed + o) % 290) + 290) % 290)
      if (x > 112 && x < 378) copter(x, y + Math.sin(t + o) * 2, s)
    }
    for (const x of [160, 236, 312]) { f.rect(x, 22, 5, 132, '#0a2628'); f.rect(x, 22, 1, 132, '#2f6d68') }
    f.glow(44, 90, 90, '#ff3a2a', 0.22 + 0.04 * Math.sin(t * 1.4)); f.glow(438, 90, 90, '#ff3a2a', 0.22 + 0.04 * Math.sin(t * 1.4 + 2))

    // The conveyor
    f.rect(0, 234, 480, 36, '#081c1e'); f.rect(0, 234, 480, 5, '#3d5f5c'); f.rect(0, 234, 480, 1, '#9cc4b4')
    const roll = t * 11
    for (let x = -20; x < 500; x += 20) {
      const rx = x + (roll % 20)
      f.oval(rx, 247, 6, 6, '#24494a'); f.oval(rx, 247, 4, 4, '#4c7c78')
      f.line(rx, 247, rx + Math.cos(roll / 6) * 4, 247 + Math.sin(roll / 6) * 4, '#0b2426')
      f.rect(rx, 236, 2, 2, '#0b2426')
    }
    f.rect(0, 256, 480, 3, '#17393a'); f.rect(0, 256, 480, 1, '#d79a45')
    const n = Math.floor(roll / 46)
    for (let i = -1; i < 11; i++) {
      const x = i * 46 + (roll % 46) - 8
      f.glow(x + 16, 212, 34, '#ffa63a', 0.28)
      bottle(f, x, i - n + 5000, t)
    }
  }
}

// The Revolt of the Public: a sea of lit phones in front of a cracking pyramid, whose
// screens have gone to static. Signals leap from person to person.
export const revoltOfThePublic: SceneArt = (p) => {
  const r = rng(29)
  p.grad(0, 0, 480, 190, ['#120a3a', '#22147a', '#4a2aa0', '#8a4aa8', '#d9798a', '#f2b08a'])
  for (let i = 0; i < 70; i++) p.set(r() * 480, r() * 70, '#b9a8f0')
  // Smoke-dark clouds
  for (let i = 0; i < 9; i++) {
    const x = r() * 480, y = 20 + r() * 56
    p.blob(Array.from({ length: 7 }, (_, k) => [x + k * 13 - 40, y + r() * 8, 7 + r() * 9] as [number, number, number]), ['#1c1160', '#3a2290', '#5a3aa8', '#a86aa8'], [0.3, 0.9])
  }
  // City behind
  for (let x = 0; x < 480; x += 14) { const h = 24 + r() * 46; p.rect(x, 180 - h, 13, h, '#2a1a70'); for (let i = 0; i < 9; i++) if (r() < 0.6) p.set(x + 2 + r() * 9, 184 - h + r() * h, '#f2b08a') }

  // The pyramid of authority, block by block, with its top sliding apart
  for (let row = 0; row < 15; row++) {
    const y = 48 + row * 10, half = 12 + row * 10.4, lean = row < 3 ? 7 - row * 2 : 0
    for (let x = 240 - half; x < 240 + half; x += 17) {
      if (row > 1 && r() < 0.05) continue
      const w = Math.min(16, 240 + half - x), side = x > 240, c = side ? ['#3a2a7a', '#46348a', '#30226a'] : ['#8a6ab0', '#9a78b8', '#7a5aa4']
      p.rect(x + lean, y, w, 9, c[Math.floor(r() * 3)]); p.rect(x + lean, y, w, 1, side ? '#5a46a0' : '#e0a8b8')
      if (r() < 0.16) p.line(x + lean + 3, y + 1, x + lean + 8, y + 8, '#1a1050')
    }
  }
  const crack: [number, number][] = [[246, 62], [240, 78], [252, 92], [243, 108], [257, 126], [246, 144], [259, 166], [250, 196]]
  p.path(crack, '#140a40', 3); p.path(crack, '#ff9a6a')

  // Screens on masts, left and right
  const screens = [[34, 62, 78, 46], [368, 62, 78, 46], [132, 100, 42, 26], [306, 100, 42, 26]]
  for (const [x, y, w, h] of screens) { p.rect(x + w / 2 - 2, y + h, 4, 200 - y - h, '#140a40'); p.rect(x - 3, y - 3, w + 6, h + 6, '#140a40'); p.rect(x - 3, y - 3, w + 6, 1, '#7a5ac0') }

  // The crowd, row upon row
  const heads: [number, number, number][] = []
  for (let row = 0; row < 9; row++) {
    const y = 184 + row * row * 1.05 + row * 3, s = 1.6 + row * 0.85
    p.rect(0, y + s, 480, 270 - y, mixed('#2c1a72', '#080418', row / 8))
    for (let x = -4 + (row % 2) * s; x < 484; x += s * 2.7) {
      const hx = x + r() * s, hy = y + (r() - 0.5) * s
      const c = mixed('#34207e', '#0b0522', row / 8)
      p.oval(hx, hy, s, s * 1.15, c); p.oval(hx, hy + s * 2.5, s * 1.7, s * 1.6, c)
      p.rect(hx - s * 0.6, hy - s, s, 1, mixed('#c86a9a', '#3a2070', row / 8))
      heads.push([hx, hy, s])
    }
  }
  const phones = heads.filter(() => r() < 0.27).map(([x, y, s]) => ({ x: x + s, y: y - s * 2.4, s, o: r() * 9 }))
  const signs = [[86, 214, 'NO', 0], [196, 224, '?', 2], [318, 216, 'WHO?', 1], [414, 226, 'NOW', 3]] as const

  return (f, t) => {
    for (const [i, [x, y, w, h]] of screens.entries()) {   // dead air, and now and then a face
      const talking = (t * 0.2 + i * 0.3) % 1 < 0.35, n = rng(Math.floor(t * 12) * 31 + i)
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) f.set(x + k, y + j, n() < 0.5 ? '#2a1a6a' : n() < 0.5 ? '#8a7ad0' : '#e8dcff')
      if (talking) {
        f.rect(x, y, w, h, '#3a62c0')
        f.oval(x + w / 2, y + h * 0.42, h * 0.22, h * 0.3, '#e0a890'); f.rect(x + w * 0.28, y + h * 0.75, w * 0.44, h * 0.25, '#1a1440')
        f.rect(x + w / 2 - 2, y + h * 0.55, 4, 1 + (Math.floor(t * 6) % 2) * 2, '#5a1a2a')
      }
      const roll = (t * 30 + i * 20) % h; f.veil(x, y + Math.floor(roll), w, 2, '#ffffff', 0.4)
      f.glow(x + w / 2, y + h / 2, w * 0.9, '#8a7aff', 0.16)
    }
    for (const [o, x] of [[0, 90], [2.1, 390]]) {   // searchlights
      const a = -1.57 + Math.sin(t * 0.35 + o) * 0.55
      for (let d = 10; d < 200; d++) for (let k = -d * 0.06; k <= d * 0.06; k++) {
        const px = x + Math.cos(a) * d + k, py = 186 + Math.sin(a) * d
        if (((Math.round(px) + Math.round(py)) & 1) === 0) f.mix(px, py, '#e8d0ff', 0.24 * (1 - d / 200))
      }
    }
    for (let i = 0; i < 9; i++) {   // stones breaking off
      const k = (t * 0.22 + i * 0.113) % 1, s = i % 2 ? 1 : -1
      f.rect(244 + s * (6 + k * (40 + i * 6)), 60 + i * 5 + k * k * 120, 3 - (i % 2), 3 - (i % 2), '#a07ac0')
    }
    for (const q of phones) {
      const on = Math.sin(t * 1.5 + q.o * 5) > -0.4
      f.line(q.x, q.y + q.s * 2.4, q.x, q.y, '#0b0522', Math.max(1, Math.floor(q.s / 2)))
      f.rect(q.x - q.s * 0.4, q.y - q.s, Math.max(1, q.s * 0.9), Math.max(2, q.s * 1.4), on ? '#cfe8ff' : '#4a3aa0')
      if (on && q.s > 5) f.glow(q.x, q.y, q.s * 2.4, '#8ac8ff', 0.4)
    }
    for (let i = 0; i < 16; i++) {   // a message hopping between phones
      const a = phones[(i * 37 + Math.floor(t * 0.7 + i * 0.13) * 11) % phones.length], b = phones[(i * 53 + 7) % phones.length], k = (t * 0.7 + i * 0.13) % 1
      const px = a.x + (b.x - a.x) * k, py = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 46
      for (let q = 0; q < 5; q++) { const kk = Math.max(0, k - q * 0.018); f.mix(a.x + (b.x - a.x) * kk, a.y + (b.y - a.y) * kk - Math.sin(kk * Math.PI) * 46, '#7ae0ff', 0.8 - q * 0.15) }
      f.set(px, py, '#ffffff')
    }
    for (const [x, y, word, o] of signs) {
      const bob = Math.round(Math.sin(t * 2.4 + o) * 2), w = word.length * 8 + 8
      f.rect(x + w / 2 - 1, y + bob, 2, 40, '#1a0f30'); f.rect(x, y - 16 + bob, w, 18, '#f0dcc8'); f.rect(x, y + 1 + bob, w, 1, '#a07a80')
      f.text(x + 5, y - 12 + bob, word, '#b0203a', 2)
    }
  }
}
