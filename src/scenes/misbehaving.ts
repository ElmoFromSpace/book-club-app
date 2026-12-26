import { H, W, mixed, rng, shade, type Color, type Pix, type SceneArt } from './px'

// Misbehaving: on the left, the world in the textbooks, where everyone is identical and always
// right. On the right, a dinner party full of actual people, and the bowl of cashews that started
// it all: the host takes it away, and the guests are grateful. One Econ has come to look.
const WALL = 138, ROOM = 152   // the wall between the two worlds, and where the party begins
const PARTY = 24               // seconds from one bowl of cashews to the next

interface Look { skin: Color; hair: Color; top: Color; dark: Color; legs?: Color; long?: boolean }

// The little font squeezes these two into three dots, which is too few at banner size
const WIDE: Record<string, string[]> = {
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##', '##...##', '##...##', '##...##'],
  N: ['##...##', '###..##', '####.##', '#######', '##.####', '##..###', '##...##', '##...##', '##...##'],
}

const ease = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k) }

function bubble(f: Pix, x: number, y: number, words: string, c: Color = '#3a2018') {
  const w = words.length * 4 + 5, left = Math.round(x - w / 2)
  f.rect(left + 1, y, w - 2, 11, '#fff8e4'); f.rect(left, y + 1, w, 9, '#fff8e4')
  f.poly([[x - 2, y + 11], [x + 3, y + 11], [x, y + 15]], '#fff8e4')
  f.text(left + 3, y + 3, words, c)
}

// Econs: the same person, over and over
function econ(f: Pix, x: number, y: number, s: number, stride: number, tint: number) {
  const c = (k: Color) => mixed(k, '#16305c', tint), v = (n: number) => n * s
  const suit = c('#5c86b4'), dark = c('#38587f'), face = c('#dcecf8')
  f.line(x, y - v(24), x - v(stride * 8), y - 1, dark, Math.max(2, v(5)))
  f.line(x, y - v(24), x + v(stride * 8), y - 1, suit, Math.max(2, v(5)))
  f.poly([[x - v(8), y - v(47)], [x + v(8), y - v(47)], [x + v(7), y - v(20)], [x - v(7), y - v(20)]], suit)
  f.poly([[x - v(8), y - v(47)], [x - v(3), y - v(47)], [x - v(3), y - v(20)], [x - v(7), y - v(20)]], dark)
  f.poly([[x + v(1), y - v(47)], [x + v(7), y - v(47)], [x + v(4), y - v(37)]], face)
  f.line(x + v(4), y - v(46), x + v(4), y - v(38), c('#ffd45a'))
  f.oval(x + v(1), y - v(55), v(6), v(7.5), face)
  f.line(x - v(1), y - v(43), x - v(1), y - v(27), dark, Math.max(1, v(4)))
  f.rect(x - v(7), y - v(27), v(14), v(10), c('#1c3358')); f.rect(x - v(2), y - v(29), v(4), v(2), c('#1c3358'))
}

// Humans: no two alike. `y` is the floor, `dir` is 1 when facing right.
function person(f: Pix, x: number, y: number, dir: number, o: Look, step = 0) {
  const X = (v: number) => x + v * dir
  if (o.legs) {
    f.line(X(-3), y - 24, X(-3 - step * 8), y - 2, o.legs, 5); f.line(X(3), y - 24, X(3 + step * 8), y - 2, mixed(o.legs, '#ffffff', 0.12), 5)
    for (const k of [-3 - step * 8, 3 + step * 8]) f.rect(X(k) - 3 + dir, y - 2, 7, 3, '#24140f')
  }
  f.poly([[x - 8, y - 48], [x + 8, y - 48], [x + 9, y - 22], [x - 9, y - 22]], (a, b) => shade([o.dark, o.top], 0.72 + ((a - x) * dir) / 26 - (b - y + 48) / 90, a, b))
  f.rect(x - 2, y - 51, 5, 4, mixed(o.skin, '#5a2418', 0.25))
  if (o.long) f.poly([[x - 7, y - 62], [x + 7, y - 62], [x + 8, y - 44], [x - 8, y - 44]], o.hair)
  f.oval(X(1), y - 57, 6, 7, o.skin); f.oval(X(-1), y - 62, 7, 4, o.hair); f.oval(X(-4), y - 58, 3, 5, o.hair)
  f.rect(X(4), y - 58, 1, 2, '#24140f')
}

export const misbehaving: SceneArt = (p) => {
  const r = rng(87)

  // The textbook: graph paper, two perfect curves, one perfect answer
  p.grad(0, 0, WALL, 150, ['#0a1a3c', '#102a58', '#1a4078', '#2c5c98'])
  for (let k = 6; k < WALL; k += 12) for (let y = 0; y < 150; y++) p.mix(k, y, '#7ab0e8', k % 60 === 6 ? 0.34 : 0.16)
  for (let y = 6; y < 150; y += 12) for (let x = 0; x < WALL; x++) p.mix(x, y, '#7ab0e8', y % 60 === 6 ? 0.34 : 0.16)
  p.rect(18, 26, 2, 98, '#dcecf8'); p.rect(18, 122, 106, 2, '#dcecf8'); p.poly([[15, 28], [19, 20], [23, 28]], '#dcecf8'); p.poly([[122, 119], [130, 123], [122, 127]], '#dcecf8')
  p.text(9, 24, 'P', '#dcecf8'); p.text(124, 130, 'Q', '#dcecf8')
  for (let k = 0; k <= 84; k++) {
    const rise = 112 - 74 * (k / 84) ** 1.5, drop = 38 + 74 * (1 - (1 - k / 84) ** 1.5)
    p.rect(28 + k, rise, 2, 3, '#ffd45a'); p.rect(28 + k, drop, 2, 3, '#7ae0d0')
  }
  p.text(116, 36, 'S', '#ffd45a'); p.text(116, 110, 'D', '#7ae0d0')
  p.text(39, 9, 'HOMO ECONOMICUS', '#a8ccf0')
  // Its floor, ruled to a single vanishing point
  p.grad(0, 150, WALL, H - 150, ['#1c4478', '#2a5c94', '#4680b8'])
  for (let i = -14; i < 24; i++) p.line(70 + i * 5, 150, 70 + i * 30, H, '#6aa4d8')
  for (let i = 0; i < 9; i++) p.rect(0, 150 + i * i * 1.9, WALL, 1, '#6aa4d8')
  p.rect(0, 149, WALL, 2, '#a8d0f0')

  // The party: wallpaper that somebody loved once, and a floor with some history
  for (let y = 0; y < 196; y++) for (let x = ROOM; x < W; x++) {
    const stripe = Math.floor((x - ROOM) / 11) % 2, flower = (x - ROOM) % 22 > 14 && (x - ROOM) % 22 < 19 && (y + (Math.floor((x - ROOM) / 22) % 2) * 10) % 20 < 4
    p.set(x, y, shade(['#3c1a1e', '#6c2f28', '#a04e34', '#cc7c48'], 0.6 + stripe * 0.1 + (flower ? 0.22 : 0) - Math.abs(y - 130) / 330 - Math.abs(x - 330) / 700, x, y))
  }
  p.rect(ROOM, 0, W, 5, '#2c1418'); p.rect(ROOM, 5, W, 2, '#d89a5c')
  p.rect(ROOM, 194, W, 8, '#e8c08a'); p.rect(ROOM, 194, W, 1, '#fff0c8'); p.rect(ROOM, 201, W, 1, '#6a3420')
  for (let y = 202; y < H; y++) {
    const row = Math.floor((y - 202) / 9)
    for (let x = ROOM; x < W; x++) {
      const seam = (y - 202) % 9 === 0 || (x + row * 37) % 74 === 0
      p.set(x, y, shade(['#2c1410', '#5a2c1a', '#8c4c28', '#b87038'], 0.62 - Math.abs(x - 316) / 480 + ((row * 29) % 5) * 0.03 + (r() - 0.5) * 0.12 - (seam ? 0.3 : 0), x, y))
    }
  }

  // The List, and next to it the curve that explains most of it: losing hurts more than winning
  p.rect(162, 50, 106, 76, '#6a3a20'); p.rect(162, 50, 106, 1, '#d89a5c'); p.rect(165, 53, 100, 70, '#1c3a30')
  for (let i = 0; i < 260; i++) p.mix(166 + r() * 98, 54 + r() * 68, '#a8c8b8', 0.1 + r() * 0.12)
  p.rect(162, 126, 106, 3, '#8a5430'); p.rect(176, 124, 9, 2, '#fff8e4'); p.rect(190, 124, 5, 2, '#ffd45a'); p.rect(240, 122, 13, 4, '#c8b8a0')
  p.text(169, 57, 'THE LIST', '#fff8e4'); p.line(168, 65, 201, 64, '#ffd45a')
  for (const [i, words] of ['CASHEWS', 'MUGS', 'OLD WINE', 'SHOVELS', 'SUNK COST'].entries()) {
    p.rect(169, 73 + i * 10, 2, 2, '#ffd45a'); p.text(174, 71 + i * 10, words, i % 2 ? '#c8dcd0' : '#eef4e8')
  }
  const CX = 238, CY = 84
  const value = (v: number): [number, number] => [CX + v * 21, CY - (v > 0 ? 15 * v ** 0.55 : -31 * (-v) ** 0.55)]
  p.rect(CX - 23, CY, 47, 1, '#8ab0a0'); p.rect(CX, CY - 24, 1, 59, '#8ab0a0')
  for (let v = -100; v < 100; v++) p.line(...value(v / 100), ...value((v + 1) / 100), v < 0 ? '#ff8a6a' : '#8af0a8')

  // The window: a hardware store across the street, the morning after a blizzard
  const GX = 284, GY = 50, GW = 70, GH = 72
  p.rect(GX - 5, GY - 5, GW + 10, GH + 10, '#e8c08a'); p.rect(GX - 5, GY - 5, GW + 10, 1, '#fff0c8'); p.rect(GX - 8, GY + GH + 4, GW + 16, 4, '#fff0c8'); p.rect(GX - 8, GY + GH + 7, GW + 16, 1, '#8a5430')
  p.grad(GX, GY, GW, GH, ['#1c2448', '#3a4a78', '#7484ac'])
  p.rect(GX + 8, GY + 18, 54, 42, '#743a38'); for (let y = 3; y < 42; y += 4) for (let k = (y % 8) - 3; k < 54; k += 8) p.rect(GX + 8 + Math.max(0, k), GY + 18 + y, 4, 1, '#562a30')
  p.rect(GX + 5, GY + 14, 60, 5, '#f4f8ff'); p.rect(GX + 5, GY + 18, 60, 1, '#a8b8dc')
  p.rect(GX + 14, GY + 22, 42, 9, '#1c3a30'); p.text(GX + 19, GY + 24, 'HARDWARE', '#ffe8a0')
  p.grad(GX + 12, GY + 35, 25, 18, ['#ffe08a', '#f0a850']); p.rect(GX + 42, GY + 35, 14, 25, '#3a2028'); p.rect(GX + 44, GY + 37, 10, 12, '#f0b860')
  for (let i = 0; i < 3; i++) { p.rect(GX + 15 + i * 7, GY + 37, 1, 10, '#7a4a2c'); p.rect(GX + 14 + i * 7, GY + 46, 4, 5, '#4a5a78') }   // shovels
  p.hills(23, GY + 63, 6, 17, (x, y, top) => (y === top ? '#ffffff' : shade(['#8494c4', '#c8d4f0', '#f4f8ff'], 0.95 - (y - top) / 14, x, y)), GY + GH, GX, GX + GW)
  const mullions = (f: Pix) => { f.rect(GX + 34, GY, 2, GH, '#e8c08a'); f.rect(GX, GY + 33, GW, 2, '#e8c08a') }
  mullions(p)
  for (const [x, d] of [[GX - 12, 1], [GX + GW + 12, -1]]) {   // curtains
    p.poly([[x - 6 * d, GY - 8], [x + 13 * d, GY - 8], [x + 6 * d, GY + 34], [x + 9 * d, GY + 84], [x - 6 * d, GY + 84]], (a, b) => shade(['#1c4a4c', '#2c7470', '#58a898'], 0.5 + 0.4 * Math.sin(a * 1.3) - (b - GY) / 400, a, b))
  }
  p.rect(GX - 22, GY - 10, GW + 44, 3, '#ffd45a'); p.oval(GX - 22, GY - 9, 3, 3, '#ffd45a'); p.oval(GX + GW + 22, GY - 9, 3, 3, '#ffd45a')

  // Money that is all the same money, kept in jars that say it isn't
  const SX = 386, SW = 66
  for (const y of [76, 100, 130]) { p.rect(SX - 3, y, SW + 6, 3, '#8a5430'); p.rect(SX - 3, y, SW + 6, 1, '#e8b070'); p.rect(SX - 3, y + 3, SW + 6, 2, '#4a2018') }
  for (const [i, words] of ['RENT', 'FOOD', 'FUN'].entries()) {
    const x = SX + 1 + i * 22, full = [16, 10, 3][i]
    p.rect(x, 53, 19, 23, '#7a8a90'); p.rect(x + 1, 54, 17, 22, '#4a5a64'); p.rect(x + 1, 51, 17, 3, '#c89a44')
    for (let y = 0; y < full; y++) for (let k = 0; k < 17; k++) p.set(x + 1 + k, 75 - y, r() < 0.5 ? '#ffd45a' : r() < 0.5 ? '#c88a2c' : '#8a5a1c')
    p.rect(x + 1, 61, 17, 9, '#fff8e4'); p.text(x + (words.length === 4 ? 2 : 4), 63, words, '#7a2430'); p.rect(x + 16, 55, 1, 5, '#dcecf8')
  }
  const mug = (f: Pix, x: number, y: number, c: Color = '#c2302c') => { f.rect(x, y - 8, 8, 8, c); f.rect(x, y - 8, 8, 1, '#ffb090'); f.rect(x + 2, y - 5, 3, 3, '#fff8e4'); f.ring(x + 9, y - 4, 2, c, 1.4) }
  for (let i = 0; i < 5; i++) mug(p, SX + 2 + i * 13, 100)
  // Wine bought for $10. Worth a hundred now. He won't sell it, and he'd never pay that for it.
  for (let i = 0; i < 6; i++) { const x = SX + 2 + i * 11, c = ['#1c3a28', '#3a1420', '#1c3a28', '#2a2440', '#3a1420', '#1c3a28'][i]; p.rect(x, 115, 7, 15, c); p.rect(x + 2, 108, 3, 8, c); p.rect(x + 2, 107, 3, 3, '#a8382c'); p.rect(x, 120, 7, 6, '#f0e0b8'); p.rect(x + 1, 116, 1, 4, '#8aa890') }
  p.line(SX + 27, 112, SX + 31, 134, '#fff8e4'); p.rect(SX + 23, 134, 19, 9, '#fff8e4'); p.text(SX + 25, 136, '$100', '#7a2430')

  // October 1987, hung a little crooked
  p.poly([[459, 57], [479, 54], [481, 80], [462, 83]], '#c89a44'); p.poly([[461, 59], [479, 56], [480, 78], [463, 81]], '#fff8e4')
  p.path([[463, 68], [466, 65], [469, 66], [472, 61], [474, 63], [476, 76], [480, 74]], '#c2302c')

  // Rug, and the lamp by the sofa
  p.oval(312, 249, 82, 17, '#7a2430'); p.oval(312, 249, 78, 15, '#d8a04a'); p.oval(312, 249, 74, 13, '#2c5c60'); p.oval(312, 249, 52, 8, '#d8a04a'); p.oval(312, 249, 49, 7, '#7a2430')
  p.rect(371, 148, 2, 68, '#c89a44'); p.oval(372, 217, 9, 3, '#8a6428')
  // Sofa
  const plush = (x: number, y: number) => shade(['#12363c', '#1f5c60', '#3a8c86'], 0.75 - (y - 160) / 80 + (((x * 3 + y * 5) % 13) === 0 ? 0.2 : 0), x, y)
  p.oval(312, 226, 62, 6, '#3c1c14'); p.poly([[262, 164], [266, 160], [358, 160], [362, 164], [362, 214], [262, 214]], plush)
  p.rect(262, 198, 100, 15, '#2a7272'); p.rect(262, 198, 100, 1, '#6ab8a8'); p.rect(311, 199, 1, 14, '#12363c')
  for (const x of [252, 358]) { p.poly([[x, 186], [x + 14, 186], [x + 14, 222], [x, 222]], plush); p.oval(x + 7, 185, 7, 5, '#4aa098'); p.rect(x + 2, 222, 4, 4, '#3c1c14') }

  // The wall itself, cut clean through
  for (let y = 0; y < H; y++) for (let x = WALL; x < ROOM; x++) p.set(x, y, y % 7 === 0 || (x + Math.floor(y / 7) * 6 - WALL) % 12 === 0 ? '#c8a890' : shade(['#7a3428', '#a04c38'], 0.5 + (r() - 0.5) * 0.7, x, y))
  p.rect(WALL, 0, 2, H, '#6aa4d8'); p.rect(ROOM - 2, 0, 2, H, '#4a2018')

  // Copies columns of the finished still back over whatever has moved there
  const restore = (f: Pix, from: number, to: number) => { for (let y = 0; y < H; y++) f.data.set(p.data.subarray(y * W + from, y * W + to), y * W + from) }

  const guests: (Look & { x: number })[] = [
    { x: 281, skin: '#8a5438', hair: '#1c1218', top: '#f0a83c', dark: '#a85c20' },
    { x: 312, skin: '#f0c4a0', hair: '#a8482c', top: '#8a4a8c', dark: '#4c2858', long: true },
    { x: 343, skin: '#d8a078', hair: '#2c2028', top: '#e8e0cc', dark: '#a89a88' },
  ]
  const host: Look = { skin: '#ecbc9c', hair: '#d8d4d0', top: '#4a7ab0', dark: '#28446c', legs: '#4a4038' }
  const keeper: Look = { skin: '#c88a64', hair: '#3a2018', top: '#4c8c50', dark: '#28542c', legs: '#2c3450' }
  const buyer: Look = { skin: '#f0c8a8', hair: '#e0b050', top: '#d85a6a', dark: '#8c2c44', legs: '#3a2c48', long: true }

  const nuts = (f: Pix, x: number, y: number, full: number) => {
    for (let i = 0; i < 22 * full; i++) { const a = ((i * 7) % 19) - 9; f.rect(x + a, y - 7 - (1 - Math.abs(a) / 11) * 5 * full * ((i % 4) / 3), 3, 2, i % 3 ? '#f0cc88' : '#c89048') }
    f.poly([[x - 12, y - 7], [x + 13, y - 7], [x + 7, y], [x - 6, y]], (a, b) => shade(['#2c5c9c', '#5a9cd8', '#c8e8ff'], 0.75 - (a - x + 12) / 34, a, b)); f.rect(x - 13, y - 7, 27, 1, '#e8f8ff')
  }

  return (f, t) => {
    // Everyone in step, forever
    const eq = (Math.sin(t * 1.6) + 1) / 2
    f.glow(71, 87, 17 + eq * 5, '#ffffff', 0.5); f.oval(71, 87, 3, 3, '#ffffff')
    for (const [y, s, gap, tint] of [[178, 0.55, 30, 0.45], [207, 0.78, 42, 0.2], [252, 1.1, 60, 0]]) {
      const shift = (t * 13 * s) % gap
      for (let x = shift - gap; x < WALL + gap; x += gap) {
        econ(f, x, y, s, Math.sin(t * 2.6), tint)
        if (s > 1) { f.rect(Math.round(x) - 12, y - 83, 25, 11, '#10244a'); f.text(Math.round(x) - 9, y - 80, 'MAX U', '#dcecf8') }
      }
    }
    restore(f, WALL, W)

    // The shovels were $15 yesterday
    const storm = Math.floor(t / 6) % 2 === 1
    f.rect(GX + 13, GY + 52, 23, 9, storm ? '#c2302c' : '#fff8e4'); f.text(GX + 19, GY + 54, storm ? '$20' : '$15', storm ? '#ffffff' : '#2a2028')
    for (const [i, c] of (['#4a7ab0', '#d89a3c', '#58a060'] as const).entries()) {
      const x = GX + 43 + i * 8, y = GY + 68 - (storm ? Math.abs(Math.sin(t * 7 + i * 2)) * 2 : 0)
      f.rect(x, y - 8, 5, 8, c); f.oval(x + 2, y - 11, 2, 2, '#e8b898'); f.rect(x, y - 14, 5, 2, '#7a2430')
      if (storm) f.line(x + 4, y - 7, x + 6, y - 13 + Math.sin(t * 9 + i), c)
    }
    for (let i = 0; i < 46; i++) {
      const k = (t * (0.16 + (i % 4) * 0.05) + i * 0.217) % 1, x = (((i * 41 - k * 26 + Math.sin(t + i) * 3) % GW) + GW) % GW
      f.rect(GX + Math.min(GW - 1, x), GY + k * (GH - 1), i % 5 ? 1 : 2, 1, '#ffffff')
    }
    mullions(f); f.rect(GX + GW, GY, 2, GH, '#e8c08a')

    // How it feels, going up and coming down
    const [vx, vy] = value(Math.sin(t * 0.7)); f.glow(vx, vy, 8, '#fff8e4', 0.6); f.rect(vx - 1, vy - 1, 3, 3, '#ffffff')

    // The banner. Not every letter is cooperating.
    const cord = (x: number) => 12 + Math.sin(((x - ROOM) / (W - ROOM)) * Math.PI) * 9 + Math.sin(t * 0.9 + x / 60) * 0.8
    for (let x = ROOM; x < W; x++) f.set(x, cord(x), '#fff0c8')
    ;[...'MISBEHAVING'].forEach((ch, i) => {
      const x = 163 + i * 28, y = cord(x + 10), swing = Math.sin(t * 1.3 + i) * 1.2, loose = i === 5 ? 6 : 0
      const c = ['#c2302c', '#2c7a78', '#d8902c', '#5a4a8c'][i % 4]
      f.poly([[x, y], [x + 21, y + loose], [x + 20 + swing - loose / 2, y + 17 + loose], [x + 10 + swing, y + 23 + loose / 2], [x + 1 + swing, y + 17]], c)
      const lx = Math.round(x + 6 + swing), ly = Math.round(y + 2 + loose * 0.6)
      if (WIDE[ch]) WIDE[ch].forEach((row, b) => [...row].forEach((dot, a) => { if (dot === '#') f.rect(lx - 2 + a * 2, ly + b * 2, 2, 2, '#fff8e4') }))
      else f.text(lx, ly, ch, '#fff8e4', 3)
    })

    f.poly([[361, 150], [383, 150], [378, 134], [366, 134]], '#ffe8a8'); f.rect(361, 149, 22, 1, '#d89a5c'); f.glow(372, 150, 74 + Math.sin(t * 4) * 0.8, '#ffc870', 0.34)

    // Whose turn is it: 0-9 everyone eats, 9 the host has seen enough, 14 relief, 18.5 here we go again
    const now = t % PARTY, bowlHere = now < 9.6
    const cheers = ease((now - 11.5) / 1) * ease((19 - now) / 1), full = bowlHere ? 1 - 0.75 * (now / 9.6) : now < 16 ? 0.25 : 1
    guests.forEach((g, i) => { const bob = Math.sin(t * 2.2 + i * 2) * 0.6 - cheers * Math.abs(Math.sin(t * 5 + i)) * 2; person(f, g.x, 222 + bob, i === 2 ? -1 : 1, g) })
    // Coffee table, laps hidden behind it
    f.rect(270, 219, 84, 4, '#a86a38'); f.rect(270, 219, 84, 1, '#f0b878'); f.rect(272, 223, 80, 3, '#5c301c'); f.rect(275, 226, 4, 22, '#7a4426'); f.rect(345, 226, 4, 22, '#7a4426')
    f.rect(290, 217, 7, 2, '#fff8e4'); f.rect(334, 215, 6, 4, '#c2302c')
    if (bowlHere) nuts(f, 312, 219, full)
    guests.forEach((g, i) => {
      const d = i === 2 ? -1 : 1, reach = bowlHere ? Math.max(0, Math.sin(t * 1.9 + i * 2.1)) : now < 11 ? 1 - ease((now - 10) / 1) : 0
      const near = i === 1 ? 0 : d * -10, sx = g.x + d * 7, hx = sx + (312 + near - sx) * reach, hy = 206 + reach * 5 - (reach > 0 && reach < 1 ? Math.sin(reach * Math.PI) * 6 : 0)
      f.line(sx, 178, (sx + hx) / 2 + d * 2, 194, g.top, 4); f.line((sx + hx) / 2 + d * 2, 194, hx, hy, g.top, 4); f.rect(hx - 2, hy - 1, 4, 4, g.skin)
      // The other hand has a glass in it
      const ox = g.x - d * 8, up = cheers * 32; f.line(ox, 178, ox - d * 4, 196 - up * 0.6, g.dark, 4); f.rect(ox - d * 4 - 2, 194 - up, 4, 4, g.skin); f.rect(ox - d * 4 - 2, 186 - up, 5, 8, '#dcecf8'); f.rect(ox - d * 4 - 1, 189 - up, 3, 4, i === 1 ? '#a8283c' : '#f0b840')
    })
    if (now > 9.6 && now < 11.4) for (const g of guests) bubble(f, g.x, 143, '!', '#c2302c')
    if (now > 12.2 && now < 17.6) bubble(f, 312, 139, 'THANK YOU!')

    // The host, who can't trust himself either
    const away = ease((now - 9.8) / 4.6), back = ease((now - 18.5) / 4.2), HX = 384 + (now < 18.5 ? away : 1 - back) * 128 - ease((now - 8.4) / 1) * ease((10.2 - now) / 0.6) * 16 - ease((now - 22.7) / 0.7) * ease((24 - now) / 0.6) * 16
    const leaving = now > 10 && now < 18.5, walking = (now > 9.8 && now < 14.4) || (now > 18.5 && now < 22.7), dir = leaving ? 1 : -1, step = walking ? Math.sin(t * 7) : 0
    f.oval(HX, 247, 13, 3, '#4a2014'); person(f, HX, 246, dir, host, step)
    f.ring(HX + dir * 4, 189, 2, '#2a2028', 1); f.rect(HX - 1, 200, 3, 3, '#ffffff')   // glasses, collar
    if (!bowlHere) {
      const put = ease((now - 22.9) / 0.9), bx = HX + dir * 17, by = 217 + Math.abs(step)
      nuts(f, bx + (312 - bx) * put, by + (219 - by) * put, full)
      f.line(HX + dir * 3, 203, HX + dir * 14 + (326 - HX - dir * 14) * put, 215, host.dark, 5)
    } else if (now > 8.4) f.line(HX - 3, 203, HX - 3 - ease((now - 8.4) / 1) * 38, 213, host.top, 5)
    else { f.line(HX - 6, 204, HX - 11, 213, host.dark, 5); f.line(HX - 11, 213, HX - 5, 196, host.top, 4); f.rect(HX - 7, 193, 4, 4, host.skin) }   // thinking about it
    if (now > 5.5 && now < 8.8) bubble(f, HX, 164, 'HMM...')

    // It's his mug. It has been his mug for four minutes.
    const asks = Math.floor(t / 3) % 2 === 0, hug = Math.sin(t * 1.4)
    f.oval(188, 251, 13, 3, '#4a2014'); f.oval(228, 253, 13, 3, '#4a2014')
    person(f, 188, 250, 1, keeper); f.line(181, 206, 184, 220, keeper.dark, 4); f.line(184, 220, 193, 224, keeper.top, 4); f.line(196, 206, 200, 217, keeper.top, 4); f.line(200, 217, 194, 220, keeper.top, 4); mug(f, 189 + hug * 0.6, 219); f.rect(187 + hug * 0.6, 215, 3, 4, keeper.skin); f.rect(194 + hug * 0.6, 218, 4, 3, keeper.skin)
    person(f, 228, 252, -1, buyer); const offer = asks ? 0 : Math.sin(t * 3) * 1.5; f.line(222, 208, 217, 219, buyer.top, 4); f.line(217, 219, 209, 214 + offer, buyer.top, 3); f.rect(203, 211 + offer, 8, 4, '#8ac07a'); f.rect(206, 212 + offer, 2, 2, '#3c6c38')
    if (asks) bubble(f, 188, 169, '$5.25'); else bubble(f, 228, 171, '$2.25')

    // Nobody told the dog about self-control
    const DX = 418, look = Math.max(-1, Math.min(1, ((bowlHere ? 312 : HX) - DX) / 40)), wag = Math.sin(t * 9) * 3
    f.line(DX + 10, 257, DX + 18, 250 + wag, '#c8803c', 3); f.oval(DX + 3, 254, 10, 7, '#c8803c'); f.oval(DX - 2, 250, 6, 9, '#e0a058'); f.rect(DX - 6, 257, 3, 6, '#e0a058'); f.rect(DX, 257, 3, 6, '#c8803c'); f.rect(DX + 6, 260, 7, 3, '#a86030')
    f.oval(DX - 2 + look, 239, 6, 6, '#e0a058'); f.oval(DX - 2 + look * 6, 241, 4, 3, '#f8e0b8'); f.rect(DX - 3 + look * 9, 239, 2, 2, '#24140f'); f.rect(DX - 3 + look * 3, 236, 2, 2, '#24140f'); f.oval(DX - 2 - look * 5, 239, 2, 5, '#8a4a28')
    f.rect(DX - 6, 246, 9, 2, '#c2302c')

    // And one visitor from the textbook, leaning round the wall
    const lean = ease(Math.sin(t * 0.45) + 0.6) * 9
    econ(f, 148 + lean, 252, 1.1, 0.15, 0); f.rect(152 + lean, 189, 2, 3, '#1c3358'); f.rect(156 + lean, 189, 1, 3, '#1c3358')
    if (lean > 7) bubble(f, 163, 164, '?', '#1c3358')
    restore(f, WALL, ROOM)
  }
}
