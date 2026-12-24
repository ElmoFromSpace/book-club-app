import { mixed, rng, shade, type Pix, type SceneArt } from './px'

// Crime and Punishment: a stifling yellow evening on a Petersburg canal. One window is lit, up
// under the roof, and someone in a long coat is standing on the bridge.
export const crimeAndPunishment: SceneArt = (p) => {
  const r = rng(66)
  p.grad(0, 0, 480, 150, ['#3a3a22', '#6b6430', '#a3913f', '#cdb458', '#e4d182'])
  p.oval(356, 92, 15, 15, '#f7ecb0')
  for (let i = 0; i < 9; i++) for (let k = 0; k < 90; k++) p.mix(20 + i * 52 + k, 30 + i * 9 % 60 + Math.sin(k / 9 + i) * 2, '#8a7d3c', 0.5)
  // Far cathedral dome and spire
  p.oval(300, 106, 20, 22, '#8a8044'); p.rect(280, 106, 41, 44, '#8a8044'); p.rect(299, 72, 2, 16, '#8a8044'); p.oval(300, 104, 13, 17, '#a3964e')
  p.poly([[404, 150], [410, 58], [416, 150]], '#8a8044')

  // Roofs in the haze across the water
  p.rect(0, 150, 480, 24, '#8a8044')
  for (let x = 280; x < 430; x += 13) { const h = 6 + r() * 16; p.rect(x, 150 - h, 12, h + 22, '#7d7440'); p.rect(x + 3, 156, 2, 3, '#c9b65a'); p.rect(x + 8, 163, 2, 3, '#5d5530') }

  // Tenements crowding both banks
  const house = (x: number, w: number, top: number, face: string, dark: string, seed: number) => {
    const q = rng(seed)
    for (let y = top; y < 172; y++) for (let i = 0; i < w; i++) p.set(x + i, y, q() < 0.07 ? mixed(face, dark, 0.6) : shade([dark, face], 1.1 - i / w * 0.6 - (y - top) / 260, x + i, y))
    p.poly([[x - 3, top], [x + 6, top - 12], [x + w - 6, top - 12], [x + w + 3, top]], '#2b2a1e'); p.rect(x - 3, top, w + 6, 3, dark)
    p.rect(x + w * 0.7, top - 24, 8, 16, '#3b3524'); p.rect(x + w * 0.7 - 1, top - 25, 10, 3, '#1d1c14')
    for (let y = top + 10; y < 156; y += 19) for (let i = 7; i < w - 9; i += 14) {
      p.rect(x + i - 1, y - 1, 9, 13, dark); p.rect(x + i, y, 7, 11, q() < 0.13 ? '#e8b64a' : '#23241c')
      p.rect(x + i + 3, y, 1, 11, dark); p.rect(x + i, y + 4, 7, 1, dark); p.rect(x + i - 2, y + 12, 11, 1, '#d3c28a')
    }
    for (let i = 0; i < 5; i++) { const sx = x + q() * w; for (let j = 0; j < 20 + q() * 30; j++) p.mix(sx, top + 4 + j, '#23200f', 0.35) }
  }
  house(262, 34, 104, '#9a8a4c', '#5d5530', 3); house(424, 60, 82, '#a08c4a', '#5a4f2a', 4)
  house(200, 66, 76, '#8f7440', '#4d4124', 5); house(136, 68, 54, '#a5904e', '#5a4c2a', 6)
  house(72, 68, 66, '#7d6a3c', '#403720', 7); house(-6, 82, 36, '#8c7a45', '#3d3520', 8)
  // Raskolnikov's garret, a coffin of a room right under the roof
  p.poly([[16, 26], [32, 8], [48, 26]], '#1f1e15'); p.rect(20, 18, 24, 14, '#1f1e15'); p.rect(26, 17, 12, 13, '#ffd76a')

  // Embankment
  for (let y = 172; y < 188; y++) for (let x = 0; x < 480; x++) p.set(x, y, (y - 172) % 6 === 5 || (x + Math.floor((y - 172) / 6) * 11) % 24 === 0 ? '#2f2b1c' : r() < 0.2 ? '#6d6338' : '#5a5230')
  p.rect(0, 171, 480, 2, '#a3965a')

  const lamps = [58, 186, 446]
  const man = ['  hhhhhh  ', '   hhhh   ', ' hhhhhhhh ', '   ffff   ', '   ffbb   ', '    bb    ', '  cccccc  ', ' cccccccc ', ' cccccccc ', 'ccccccccc ', 'ccdccccccc', 'cc cccccdc', 'cc cccccdc', 'cc cccccdc', 'ff cccccdc', '   cccccd ', '   ccdccc ', '  cccdccc ', '  cccdccc ', '  cccdcccc', '  cccdcccc', ' ccccdcccc', '   bb bb  ', '   bb bb  ', '  bbb bbb ']

  return (f, t) => {
    const pace = Math.sin(t * 0.7) * 7   // someone pacing across the lit window
    f.glow(32, 23, 24, '#ffc94a', 0.4 + 0.08 * Math.sin(t * 7)); f.rect(26, 17, 12, 13, '#ffd76a')
    f.rect(Math.max(26, Math.min(35, 31 + pace)), 21, 3, 9, '#4a3a1a'); f.rect(26, 23, 12, 1, '#1f1e15'); f.rect(31, 17, 1, 13, '#1f1e15')
    for (const x of lamps) {
      f.rect(x, 132, 2, 40, '#17160f'); f.rect(x - 4, 122, 10, 11, '#17160f'); f.rect(x - 2, 124, 6, 8, '#fff0a0'); f.rect(x - 2, 120, 6, 2, '#17160f')
      f.glow(x + 1, 128, 34, '#ffe27a', 0.42 + 0.07 * Math.sin(t * 8 + x) + (Math.sin(t * 2.3 + x) > 0.97 ? -0.3 : 0))
    }
    f.water(188, 82, t, '#2b2a16', { wobble: 4, near: 0.3, far: 0.75, squeeze: 1.7 })
    for (let i = 0; i < 46; i++) { const y = 192 + (i * 37) % 76, x = (i * 97 + t * 5) % 480; f.rect(x, y, 5 + (i % 4) * 4, 1, i % 3 ? '#8f8344' : '#d9c670') }

    // The bridge: a stone arch with iron railings, across the right of the picture
    const deck = (x: number) => 196 - 22 * Math.sin(((x - 236) / 244) * Math.PI)
    for (let x = 236; x < 480; x++) {
      const y = deck(x), arch = 268 - Math.sqrt(Math.max(0, 1 - ((x - 358) / 88) ** 2)) * 66
      for (let j = Math.round(y); j < 270; j++) if (Math.abs(x - 358) > 88 || j < arch) f.set(x, j, j - y < 4 ? '#8d8250' : (j - Math.round(y)) % 9 === 0 || (x + Math.floor((j - y) / 9) * 9) % 19 === 0 ? '#27241a' : shade(['#3a3524', '#544c30', '#6d6340'], 0.5 + (y - j) / 120, x, j))
      f.set(x, y - 17, '#14130d'); f.set(x, y - 16, '#14130d'); f.set(x, y - 3, '#14130d')
      if (x % 6 === 0) f.rect(x, y - 16, 1, 16, '#14130d')
      if (x % 48 === 22) { f.rect(x - 2, y - 21, 5, 21, '#14130d'); f.oval(x, y - 23, 3, 3, '#14130d') }
    }
    const my = Math.round(deck(326)) - 47
    man.forEach((row, j) => { const w = j > 14 ? Math.round(Math.sin(t * 2 + j / 4) * 0.8) : 0; for (const k of [0, 1]) [...row].forEach((c, i) => { if (c !== ' ') f.rect(316 + i * 2 + w, my + j * 2 + k, 2, 1, { h: '#0f0e0a', f: '#c9a36a', b: '#1a150e', c: '#1b1911', d: '#36301f' }[c]!) }) })
    f.line(332, my + 27, 332, my + 38, '#5a4526', 2); f.rect(329, my + 36, 7, 4, '#a9ab9a')   // what the coat doesn't quite hide
    for (let x = 306; x < 346; x += 6) f.rect(x, deck(x) - 16, 1, 16, '#14130d')
    for (let i = 0; i < 7; i++) for (let k = 0; k < 120; k++) {   // evening haze
      const x = (((i * 90 + t * (3 + i)) % 620) - 120) + k
      f.mix(x, 150 + i * 8 + Math.sin(k / 13 + i) * 3, '#d9c878', 0.22 * Math.sin((k / 120) * Math.PI))
    }
    f.fall(t, 26, 5, (x, y, i) => f.mix(x, y, '#efe0a0', i % 2 ? 0.5 : 0.25), { vx: 5, vy: -3 })
  }
}

// The Brothers Karamazov: snow over the monastery at night. Three brothers stand together by
// the birches, and a fourth keeps his distance.
export const brothersKaramazov: SceneArt = (p) => {
  const r = rng(1880)
  p.grad(0, 0, 480, 200, ['#070b20', '#0d1638', '#182a58', '#2c4478', '#4f6a9a'])
  for (let i = 0; i < 150; i++) p.set(r() * 480, r() * 130, r() < 0.2 ? '#ffffff' : '#6a80b8')
  p.oval(92, 46, 17, 17, (x, y) => shade(['#c9cfe0', '#eef0f4', '#fffdf0'], 0.9 - Math.hypot(x - 87, y - 41) / 34, x, y)); p.glow(92, 46, 60, '#a8bce8', 0.35)
  p.hills(21, 176, 40, 60, '#1a2c54'); p.hills(22, 186, 26, 34, '#22365f')
  for (let i = 0; i < 90; i++) { const x = r() * 480, h = 10 + r() * 16; for (let j = 0; j < h; j++) p.rect(x - j / 4, 186 - h + j, 1 + j / 2, 1, j % 5 ? '#122245' : '#7f97c0') }

  // Monastery: white walls, five onion domes, lit windows
  const tower = (x: number, w: number, top: number, dome: string[]) => {
    p.rect(x, top, w, 204 - top, '#7e8fb8'); p.grad(x, top, w, 204 - top, ['#c5cfe4', '#97a6ca', '#6f80ad'], 'x')
    p.rect(x - 2, top, w + 4, 3, '#dfe6f4'); p.rect(x - 1, top + 26, w + 2, 2, '#dfe6f4')
    const cx = x + w / 2, R = w * 0.62   // onion: bulges, then draws in to a point
    for (let j = 0; j < R * 2.3; j++) {
      const k = j / (R * 2.3), half = R * (k < 0.55 ? Math.sin(0.75 + k * 2.6) : Math.pow(1 - (k - 0.55) / 0.45, 1.8) * 0.82)
      for (let i = -half; i <= half; i++) p.set(cx + i, top - 1 - j, shade(dome, 0.62 - i / R * 0.45 + (Math.floor((i + j) / 3) % 2) * 0.08, cx + i, top - j))
    }
    const tip = top - R * 2.3; p.rect(cx, tip - 11, 1, 12, '#f0d27a'); p.rect(cx - 3, tip - 8, 7, 1, '#f0d27a'); p.rect(cx - 1, tip - 5, 4, 1, '#f0d27a')
    p.oval(cx - R * 0.35, top - R * 1.05, R * 0.4, 2, '#eef4ff')
  }
  const gold = ['#6d4414', '#b57a1e', '#e9b840', '#ffeaa0'], blue = ['#101c50', '#1f3a86', '#3f66bc', '#9ac0f0'], green = ['#0d3530', '#1b5a4c', '#3b8a6c', '#9ad8b0']
  tower(198, 20, 116, green); tower(306, 20, 116, green); tower(222, 22, 102, blue); tower(280, 22, 102, blue); tower(244, 36, 92, gold)
  p.grad(176, 146, 172, 58, ['#aab8d8', '#8494bc', '#6a7aa8']); p.rect(172, 143, 180, 4, '#eef4ff')
  for (let x = 184; x < 344; x += 18) { p.rect(x, 158, 8, 18, '#2a2234'); p.oval(x + 4, 158, 4, 4, '#2a2234'); p.rect(x + 1, 157, 6, 18, '#ffcf6a'); p.rect(x + 4, 155, 1, 20, '#7a4a20') }
  p.rect(252, 170, 20, 34, '#2a1a1c'); p.oval(262, 170, 10, 10, '#2a1a1c'); p.rect(255, 172, 14, 32, '#ffb84a'); p.oval(262, 172, 7, 7, '#ffb84a')
  p.rect(116, 176, 292, 28, '#7c8cb6'); for (let x = 116; x < 408; x += 12) p.rect(x, 171, 7, 6, '#7c8cb6')
  p.rect(116, 176, 292, 2, '#eef4ff'); p.rect(246, 170, 32, 34, '#8494bc'); p.rect(252, 176, 20, 28, '#ffb84a'); p.oval(262, 177, 10, 8, '#ffb84a')

  // Snowfield, with a trodden path to the gate
  p.hills(31, 206, 10, 70, (x, y, top) => (y - top < 2 ? '#f4f8ff' : shade(['#5d74a8', '#8ba2cc', '#c2d2ea', '#eaf1fb'], 0.95 - (y - 200) / 90 + 0.12 * Math.sin(x / 23 + y / 7), x, y)))
  for (let y = 203; y < 270; y++) { const k = (y - 203) / 67, cx = 262 - k * 60 + Math.sin(k * 5) * 16, w = 8 + k * 32; for (let x = cx - w; x < cx + w; x++) if (r() < 0.7) p.set(x, y, shade(['#4a6096', '#7f97c4', '#a8bada'], 0.3 + r() * 0.5, x, y)) }

  // Birches
  const birch = (x: number, w: number, top: number, bottom: number) => {
    for (let y = top; y < bottom; y++) for (let i = 0; i < w; i++) p.set(x + i + Math.sin(y / 34 + x) * 2, y, i > w * 0.65 ? '#7788a8' : i < 1 ? '#ffffff' : '#d9e0ec')
    for (let y = top; y < bottom; y += 5 + r() * 9) p.rect(x + Math.sin(y / 34 + x) * 2 + (r() < 0.5 ? 0 : w / 2), y, w / 2 + r() * 2, 1 + r() * 2, '#1a1e30')
    for (let i = 0; i < 9; i++) { const y = top + r() * 90, s = r() < 0.5 ? -1 : 1, l = 14 + r() * 22; p.line(x + w / 2, y, x + w / 2 + s * l, y - l * 0.7, '#2a3148'); p.line(x + w / 2 + s * l * 0.5, y - l * 0.35, x + w / 2 + s * l * 0.7, y - l, '#2a3148'); p.line(x + w / 2 + 1, y - 1, x + w / 2 + s * l, y - l * 0.7 - 1, '#c2d2ea') }
  }
  birch(20, 9, 0, 246); birch(52, 7, 0, 236); birch(434, 10, 0, 252); birch(466, 8, 0, 240); birch(404, 5, 30, 226)

  const brother = (f: Pix, x: number, y: number, coat: string, light: string, o: { hat?: string; robe?: boolean; beard?: string } = {}) => {
    f.oval(x + 7, y + 46, 12, 3, '#6a80b0')
    f.poly([[x + 2, y + 12], [x + 12, y + 12], [x + (o.robe ? 16 : 15), y + 46], [x - (o.robe ? 2 : 1), y + 46]], coat)
    f.rect(x, y + 13, 3, 18, coat); f.rect(x + 12, y + 13, 3, 18, coat); f.line(x + 2, y + 12, x - 1, y + 45, light)
    f.oval(x + 7, y + 7, 4, 5, '#d8a888'); if (o.beard) f.oval(x + 7, y + 10, 4, 3, o.beard)
    if (o.hat) { f.rect(x + 2, y, 10, 5, o.hat); f.rect(x + 2, y, 10, 1, '#dfe8f8') } else f.oval(x + 7, y + 3, 5, 3, '#3a2418')
    f.rect(x + 2, y + 12, 11, 1, '#dfe8f8')
  }

  return (f, t) => {
    const g = 0.5 + 0.08 * Math.sin(t * 6) + 0.05 * Math.sin(t * 13)
    f.glow(262, 184, 60, '#ffb84a', g); f.glow(262, 212, 70, '#ffb84a', g * 0.7, 0.25)
    for (let x = 184; x < 344; x += 18) if (Math.sin(t * 5 + x * 3) > 0.7) f.rect(x + 1, 157, 6, 18, '#ffe59a')
    const swing = Math.sin(t * 1.6) * 2   // the bell
    f.rect(255, 98, 14, 16, '#1a2040'); f.poly([[260 + swing, 100], [264 + swing, 100], [267 + swing * 1.5, 110], [257 + swing * 1.5, 110]], '#e9b840')
    for (let i = 0; i < 7; i++) { const k = (t * 0.13 + i / 7) % 1; f.glow(338 + Math.sin(k * 7) * 7 + k * 26, 138 - k * 70, 5 + k * 13, '#b8c6e2', 0.35 * (1 - k)) }

    brother(f, 122, 194, '#5a1f24', '#a84a44', { hat: '#2a1418', beard: '#2a1a14' })   // Dmitri
    brother(f, 146, 190, '#1f2a3c', '#5a6e92')                                        // Ivan
    brother(f, 170, 195, '#0d0d14', '#3a3f58', { robe: true, hat: '#0d0d14' })         // Alyosha
    brother(f, 362, 200, '#3c4028', '#6f7648', { hat: '#23240f' })                    // Smerdyakov, apart
    const fx = 181, fy = 211   // Alyosha's candle
    f.rect(fx, fy, 2, 6, '#f4ead0'); f.set(fx + Math.round(Math.sin(t * 7) * 0.6), fy - 2, '#ffd76a'); f.set(fx, fy - 1, '#fff3c0'); f.glow(fx, fy, 26, '#ffc75a', 0.55 + 0.1 * Math.sin(t * 9))
    for (const [x, y] of [[136, 203], [160, 199], [184, 204]]) { const k = (t * 0.35 + x) % 1; f.glow(x + k * 7, y - k * 4, 2 + k * 5, '#dfe8f8', 0.5 * (1 - k)) }
    f.fall(t, 190, 12, (x, y, i) => { f.set(x, y, i % 3 ? '#a9bcde' : '#ffffff'); if (i % 9 === 0) { f.set(x + 1, y, '#ffffff'); f.set(x, y + 1, '#ffffff'); f.set(x + 1, y + 1, '#dfe8f8') } }, { vy: 15, vx: -6 })
  }
}
