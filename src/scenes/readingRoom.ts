import { rng, shade, type SceneArt } from './px'

// The default: a reading room on a winter night. Snow outside, a fire inside.
export const readingRoom: SceneArt = (p) => {
  const r = rng(4)
  // Wall with faint panels
  p.grad(0, 0, 480, 200, ['#2a1a20', '#3a2329', '#472b2c'])
  for (const x of [124, 266, 367]) { p.rect(x, 0, 1, 196, '#24161c'); p.rect(x + 1, 0, 1, 196, '#4c3034') }

  // Bookshelves on both sides
  const spines = ['#7a2e2e', '#2f4a5a', '#8a6a2f', '#3f5a3a', '#5a3a5a', '#a8855a', '#26323f', '#93492f', '#c2a878']
  const shelf = (x: number, w: number) => {
    p.rect(x, 0, w, 204, '#1d1114')
    for (let y = 2; y < 196; y += 39) {
      p.rect(x + 4, y, w - 8, 35, '#140c0f')
      let bx = x + 5
      while (bx < x + w - 8) {
        const bw = 3 + Math.floor(r() * 5), bh = 20 + Math.floor(r() * 12), c = spines[Math.floor(r() * spines.length)]
        if (r() < 0.09) { bx += 6; continue }
        p.rect(bx, y + 35 - bh, bw, bh, c)
        p.veil(bx, y + 35 - bh, 1, bh, '#ffffff', 0.25)
        p.rect(bx + bw - 1, y + 35 - bh, 1, bh, '#1a0f12')
        if (bw > 4) { p.rect(bx + 1, y + 39 - bh, bw - 2, 1, '#d9b86a'); p.rect(bx + 1, y + 28, bw - 2, 1, '#d9b86a') }
        bx += bw
      }
      p.rect(x, y + 35, w, 4, '#4a2c22'); p.rect(x, y + 35, w, 1, '#7a4a33')
    }
    p.rect(x, 0, 4, 204, '#3d241d'); p.rect(x + w - 4, 0, 4, 204, '#3d241d'); p.rect(x + w - 4, 0, 1, 204, '#6a4030')
  }
  shelf(0, 112); shelf(372, 108)

  // Tall window
  p.rect(140, 14, 118, 148, '#5a3626'); p.rect(142, 16, 114, 144, '#7d4e36')
  p.grad(147, 21, 104, 134, ['#0b1430', '#13224a', '#24406e', '#4a6c93'])
  for (let i = 0; i < 40; i++) p.set(147 + r() * 104, 21 + r() * 60, i % 4 ? '#6f86b5' : '#e8efff')
  p.oval(226, 44, 9, 9, '#f2efd8'); p.oval(222, 42, 8, 8, '#1a2c56')
  p.hills(3, 128, 26, 38, '#1c3358', 155, 147, 251); p.hills(5, 142, 16, 24, '#dfe9f5', 155, 147, 251)
  for (const [x, h] of [[156, 34], [170, 24], [236, 30], [246, 40], [204, 18]]) {
    for (let j = 0; j < h; j++) p.rect(x - (j % 7) * 0.5 - j / 5, 146 - h + j, 1 + (j % 7) + j / 2.6, 1, j % 7 < 2 ? '#dfe9f5' : '#122642')
  }

  // Fireplace
  p.rect(276, 84, 84, 120, '#4b3b3c')
  for (let y = 88; y < 204; y += 8) for (let x = 276 + ((y / 8) % 2) * 6; x < 360; x += 12) p.rect(x, y, 11, 7, r() < 0.5 ? '#6b4a44' : '#7d574c')
  p.rect(270, 78, 96, 8, '#3a2119'); p.rect(270, 78, 96, 2, '#8a5a3c')
  p.rect(292, 122, 52, 82, '#120a0a'); p.oval(318, 122, 26, 14, '#120a0a')
  p.rect(280, 64, 6, 14, '#d8cba8'); p.rect(350, 60, 6, 18, '#d8cba8')   // candles
  p.rect(304, 52, 28, 26, '#8a6a2f'); p.rect(306, 54, 24, 22, '#20364a'); p.poly([[306, 76], [316, 62], [324, 76]], '#e6eef5')

  // Floor and rug
  for (let y = 204; y < 270; y++) for (let x = 0; x < 480; x++) {
    const plank = Math.floor((y - 204) / 11)
    p.set(x, y, (y - 204) % 11 === 0 ? '#1e1110' : shade(['#3a211a', '#5a3526', '#6e4430'], 0.3 + 0.4 * rng(plank * 60 + Math.floor((x + plank * 37) / 70))() + 0.1 * r(), x, y))
  }
  p.oval(262, 238, 134, 22, '#5e1f28'); p.oval(262, 238, 126, 19, '#a5503c'); p.oval(262, 238, 120, 17, '#6d2530'); p.oval(262, 238, 60, 8, '#8a3a38')

  // Armchair, with a lamp and a pile of books
  p.blob([[180, 168, 22], [206, 168, 22], [193, 186, 26]], ['#1d2f2b', '#2b4a40', '#3f6a55', '#5a8a6a'], [0.8, -0.5])
  p.rect(166, 190, 56, 30, '#2b4a40'); p.rect(170, 188, 48, 10, '#4f7d62')
  p.blob([[164, 196, 11], [165, 210, 10]], ['#1d2f2b', '#2b4a40', '#3f6a55'], [0.8, -0.5]); p.blob([[224, 196, 11], [223, 210, 10]], ['#2b4a40', '#3f6a55', '#6a9a76'], [0.8, -0.5])
  p.rect(168, 220, 4, 8, '#22120e'); p.rect(214, 220, 4, 8, '#22120e')
  p.rect(138, 128, 2, 98, '#1a1010'); p.rect(131, 226, 16, 3, '#1a1010')
  p.poly([[130, 128], [148, 128], [143, 110], [135, 110]], '#f3cf83')
  ;[['#7a2e2e', 26], ['#c2a878', 22], ['#2f4a5a', 24], ['#8a6a2f', 18]].forEach(([c, w], i) => { p.rect(240 - Number(w) / 2 + (i % 2) * 2, 224 - i * 5, Number(w), 5, c); p.rect(240 - Number(w) / 2 + (i % 2) * 2, 228 - i * 5, Number(w), 1, '#1a1010') })

  return (f, t) => {
    f.fall(t, 420, 8, (x, y, i) => {   // snow, only seen through the glass
      if (x > 146 && x < 251 && y > 20 && y < 155) f.set(x, y, i % 3 ? '#b9cbe6' : '#ffffff')
    }, { vy: 11 })
    f.rect(197, 21, 3, 134, '#7d4e36'); f.rect(147, 64, 104, 3, '#7d4e36'); f.rect(147, 110, 104, 3, '#7d4e36')
    f.rect(138, 158, 122, 5, '#8a5a3c'); f.rect(147, 154, 104, 2, '#eef4fb')

    const flick = 0.5 + 0.12 * Math.sin(t * 9) + 0.1 * Math.sin(t * 5.3)
    f.rect(298, 196, 40, 5, '#3b1d12'); f.rect(302, 191, 32, 5, '#55291a')
    for (let x = -18; x <= 18; x++) {   // flames
      const h = Math.max(0, (1 - (x / 19) ** 2) * (24 + 10 * Math.sin(t * 7 + x * 0.7) + 7 * Math.sin(t * 11 - x * 0.45)))
      for (let j = 0; j < h; j++) f.set(318 + x, 193 - j, shade(['#fff3b0', '#ffcf4a', '#ff8a24', '#d63a16', '#6d1a10'], j / h + Math.abs(x) / 40, x + 30, j))
    }
    for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i / 6) % 1; f.set(318 + Math.sin(i * 9 + t * 2) * 12, 176 - k * 44, k < 0.6 ? '#ffb347' : '#b5411a') }
    f.glow(318, 186, 120, '#ff8a3a', flick * 0.55, 0.7)
    f.glow(318, 226, 110, '#ff9a4a', flick * 0.45, 0.25)
    f.glow(139, 124, 62, '#ffd58a', 0.5)
    for (const [x, y] of [[283, 60], [353, 56]]) {
      const s = Math.round(Math.sin(t * 6 + x))
      f.rect(x - 1, y - 1, 2, 4, '#ffdf80'); f.set(x - 1 + s * 0.5, y - 2, '#ff9d3a'); f.glow(x, y, 16, '#ffcf70', 0.5)
    }
  }
}
