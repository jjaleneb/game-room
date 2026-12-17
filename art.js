// everything painted on a canvas: wood, rug, quilt, curtains and pictures

import * as T from 'three'

let seed = 11
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const between = (a, b) => a + rand() * (b - a)
const pick = list => list[Math.floor(rand() * list.length)]

export function paint(w, h, draw, tile) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)

  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8

  // tiled art is measured in meters, so every plank matches

  if (tile) {
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.repeat.set(1 / tile, 1 / tile)
  }

  return t
}

// wood

function knot(x, cx, cy, r) {
  for (let i = 5; i > 0; i--) {
    x.strokeStyle = `rgba(24, 10, 4, ${0.12 + (5 - i) * 0.09})`
    x.lineWidth = 2
    x.beginPath()
    x.ellipse(cx, cy, r * (0.6 + i * 0.4), r * (0.3 + i * 0.16), 0, 0, 7)
    x.stroke()
  }

  x.fillStyle = '#1f0d06'
  x.beginPath()
  x.ellipse(cx, cy, r * 0.75, r * 0.45, 0, 0, 7)
  x.fill()
}

function grain(x, at, y, len, high, tone) {
  x.fillStyle = tone
  x.fillRect(at, y, len, high)
  x.save()
  x.beginPath()
  x.rect(at, y, len, high)
  x.clip()

  for (let g = 0; g < high / 5; g++) {
    const gy = y + rand() * high
    const bow = between(-9, 9)
    x.strokeStyle = rand() > 0.35 ? `rgba(28, 13, 6, ${between(0.08, 0.3)})` : `rgba(214, 142, 84, ${between(0.06, 0.2)})`
    x.lineWidth = between(0.6, 2.6)
    x.beginPath()
    x.moveTo(at, gy)
    x.bezierCurveTo(at + len * 0.3, gy + bow, at + len * 0.65, gy - bow, at + len, gy + bow * 0.3)
    x.stroke()
  }

  for (let k = 0; k < len / 330; k++) if (rand() > 0.35) knot(x, at + rand() * len, y + high * between(0.25, 0.75), between(5, 10))
  x.restore()
}

export const boards = (tones, rows, tile) => paint(1024, 1024, (x, w, h) => {
  const high = h / rows
  const strip = document.createElement('canvas')
  strip.width = w
  strip.height = high
  const s = strip.getContext('2d')

  for (let r = 0; r < rows; r++) {
    const joint = w * between(0.35, 0.65)
    grain(s, 0, 0, joint, high, pick(tones))
    grain(s, joint, 0, w - joint, high, pick(tones))
    s.fillStyle = '#140903'
    s.fillRect(0, 0, 2, high)
    s.fillRect(joint, 0, 2, high)

    // slide each row by its own amount so the joints never line up

    const slide = Math.floor(rand() * w)
    x.drawImage(strip, slide, r * high)
    x.drawImage(strip, slide - w, r * high)

    // the groove between boards, with light catching the lip

    x.fillStyle = '#0f0602'
    x.fillRect(0, r * high, w, 5)
    x.fillStyle = '#d9965830'
    x.fillRect(0, r * high + 5, w, 2)
  }
}, tile)

export const timber = tone => paint(1024, 1024, (x, w, h) => grain(x, 0, 0, w, h, tone), 1.2)

// log bark, with deep ridges running along the log

export const barkArt = () => paint(512, 512, (x, w, h) => {
  x.fillStyle = '#2a1c14'
  x.fillRect(0, 0, w, h)

  for (let i = 0; i < 620; i++) {
    const px = rand() * w
    const py = rand() * h
    const long = between(40, 150)
    const wide = between(5, 15)
    x.fillStyle = pick(['#4a3526', '#5a4231', '#3c2a1e', '#6a5240', '#463a2c'])
    x.beginPath()
    x.moveTo(px, py)
    x.bezierCurveTo(px + wide, py + long * 0.3, px + wide * 0.7, py + long * 0.7, px + between(-4, 4), py + long)
    x.bezierCurveTo(px - wide, py + long * 0.7, px - wide * 0.8, py + long * 0.3, px, py)
    x.fill()
    x.strokeStyle = '#120a06'
    x.lineWidth = 1.6
    x.stroke()
  }

  // lichen

  for (let i = 0; i < 70; i++) {
    x.fillStyle = pick(['#6b725440', '#7d836a38', '#4f5a3c50'])
    x.beginPath()
    x.ellipse(rand() * w, rand() * h, between(3, 16), between(3, 12), 0, 0, 7)
    x.fill()
  }
}, 1)

// the cut end of a log

export const ringArt = () => paint(256, 256, (x, w) => {
  const c = w / 2
  x.fillStyle = '#1f140d'
  x.fillRect(0, 0, w, w)
  x.fillStyle = '#93693f'
  x.beginPath()
  x.arc(c, c, c * 0.92, 0, 7)
  x.fill()

  for (let r = c * 0.9; r > 2; r -= between(2.5, 6.5)) {
    x.strokeStyle = `rgba(62, 34, 15, ${between(0.25, 0.75)})`
    x.lineWidth = between(0.8, 2.4)
    x.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = i / 40 * Math.PI * 2
      const q = r * (1 + Math.sin(t * 3 + r * 0.05) * 0.025)
      x.lineTo(c + 5 + Math.cos(t) * q * 0.97, c - 4 + Math.sin(t) * q * 0.97)
    }
    x.stroke()
  }

  x.strokeStyle = '#22120a'

  for (let i = 0; i < 6; i++) {
    const t = rand() * 7
    const far = between(0.4, 0.9) * c
    x.lineWidth = between(1, 3)
    x.beginPath()
    x.moveTo(c + 5, c - 4)
    x.lineTo(c + Math.cos(t) * far * 0.5 + between(-5, 5), c + Math.sin(t) * far * 0.5)
    x.lineTo(c + Math.cos(t) * far, c + Math.sin(t) * far)
    x.stroke()
  }
})

// loose pages covered in level maps, flow charts and notes

export const sketchArt = kind => paint(256, 340, (x, w, h) => {
  x.fillStyle = '#c4b28f'
  x.fillRect(0, 0, w, h)

  for (let i = 0; i < 9; i++) {
    x.fillStyle = '#6b4a2410'
    x.beginPath()
    x.arc(rand() * w, rand() * h, between(20, 80), 0, 7)
    x.fill()
  }

  x.strokeStyle = x.fillStyle = '#2b2019'
  x.lineWidth = 2
  const line = (...p) => {
    x.beginPath()
    p.forEach(([a, b]) => x.lineTo(a + between(-1.5, 1.5), b + between(-1.5, 1.5)))
    x.stroke()
  }

  if (kind === 0) {
    for (const [a, b, c, d] of [[30, 40, 80, 60], [130, 30, 90, 80], [40, 130, 60, 90], [130, 140, 95, 60], [80, 250, 110, 55]]) line([a, b], [a + c, b], [a + c, b + d], [a, b + d], [a, b])
    line([110, 70], [130, 70])
    line([175, 110], [175, 140])
    line([100, 175], [130, 170])
    line([140, 200], [140, 250])
    x.fillStyle = '#7a2c1e'
    x.fillRect(165, 60, 14, 14)
  } else if (kind === 1) {
    for (const [a, b] of [[90, 30], [30, 120], [150, 120], [90, 220]]) line([a, b], [a + 76, b], [a + 76, b + 44], [a, b + 44], [a, b])
    line([128, 74], [68, 120])
    line([128, 74], [188, 120])
    line([68, 164], [128, 220])
    line([188, 164], [128, 220])
    for (let i = 0; i < 3; i++) line([40, 290 + i * 13], [between(130, 220), 290 + i * 13])
  } else {
    for (let i = 0; i < 12; i++) if (i % 4 !== 3) line([28, 40 + i * 17], [between(130, 225), 40 + i * 17])
    pine(x, 70, 320, 75)
    bear(x, 170, 290, 0.8)
  }

  // a fold down the middle

  x.fillStyle = '#00000018'
  x.fillRect(0, h / 2, w, 3)
})

// little photos for the string on the wall

export const photoArt = kind => paint(512, 600, x => {
  const w = 128
  const h = 150
  x.scale(4, 4)
  x.fillStyle = '#cdbf9f'
  x.fillRect(0, 0, w, h)
  const sky = x.createLinearGradient(0, 10, 0, 112)
  const [a, b] = [['#2a3040', '#8a7c66'], ['#4b3a2a', '#b08a58'], ['#1c222c', '#4d5664'], ['#3c4436', '#8f8a68']][kind % 4]
  sky.addColorStop(0, a)
  sky.addColorStop(1, b)
  x.fillStyle = sky
  x.fillRect(10, 10, w - 20, 102)
  x.save()
  x.beginPath()
  x.rect(10, 10, w - 20, 102)
  x.clip()
  x.fillStyle = '#17130f'
  if (kind % 3 === 0) for (let i = 0; i < 5; i++) pine(x, 12 + i * 27, 114, between(50, 90))
  if (kind % 3 === 1) bear(x, 62, 84, 0.85)
  if (kind % 3 === 2) {
    x.fillRect(34, 66, 60, 48)
    x.beginPath()
    x.moveTo(26, 68)
    x.lineTo(64, 34)
    x.lineTo(102, 68)
    x.fill()
    x.fillStyle = '#d99a4a'
    x.fillRect(46, 78, 12, 14)
    x.fillRect(70, 78, 12, 14)
  }
  x.fillStyle = '#17130f'
  x.fillRect(10, 106, w, 10)
  x.restore()
})

// plain aged labels for the bar

export const labelArt = kind => paint(160, 120, (x, w, h) => {
  x.fillStyle = ['#b8a27a', '#8f7a58', '#a89473'][kind % 3]
  x.fillRect(0, 0, w, h)
  x.strokeStyle = x.fillStyle = '#2a1b10'
  x.lineWidth = 3
  x.strokeRect(7, 7, w - 14, h - 14)
  x.fillRect(30, 70, 100, 4)
  x.fillRect(44, 82, 72, 3)
  x.fillRect(52, 92, 56, 3)
  if (kind % 2) pine(x, 80, 64, 46)
  else bear(x, 78, 42, 0.62)
})

// forest shapes used on the rug, quilt, pillows and plates

export function bear(x, cx, cy, s, way = 1) {
  x.save()
  x.translate(cx, cy)
  x.scale(s * way, s)
  x.beginPath()
  x.moveTo(-48, -6)
  x.bezierCurveTo(-46, -34, -18, -32, 2, -34)
  x.bezierCurveTo(14, -42, 24, -36, 32, -31)
  x.lineTo(35, -38)
  x.lineTo(41, -30)
  x.bezierCurveTo(50, -26, 54, -20, 62, -15)
  x.lineTo(60, -8)
  x.bezierCurveTo(50, -5, 42, -6, 36, -1)
  x.lineTo(38, 28)
  x.lineTo(22, 28)
  x.lineTo(19, 6)
  x.bezierCurveTo(6, 10, -8, 9, -16, 6)
  x.lineTo(-17, 28)
  x.lineTo(-33, 28)
  x.lineTo(-34, 8)
  x.lineTo(-40, 28)
  x.lineTo(-52, 28)
  x.closePath()
  x.fill()
  x.restore()
}

export function pine(x, cx, base, s) {
  x.beginPath()

  for (let i = 0; i < 4; i++) {
    const y = base - s * (0.1 + i * 0.22)
    const r = s * (0.34 - i * 0.07)
    x.moveTo(cx - r, y)
    x.lineTo(cx, y - s * 0.36)
    x.lineTo(cx + r, y)
  }

  x.rect(cx - s * 0.04, base - s * 0.12, s * 0.08, s * 0.12)
  x.fill()
}

// braided rug with bears and pines in the middle

export const rugArt = () => paint(1200, 820, (x, w, h) => {
  const bands = ['#1d120c', '#5e1f17', '#3a2317', '#7a2c1e', '#241610', '#8a5a34', '#4a1813', '#2d2a22', '#6a2419', '#1d120c']
  const rings = 24

  for (let i = 0; i < rings; i++) {
    const k = 1 - i / rings * 0.52
    const a = w / 2 * k
    const b = h / 2 * (1 - i / rings * 0.6)
    x.fillStyle = i > rings - 3 ? '#1d120c' : bands[i % bands.length]
    x.beginPath()
    x.ellipse(w / 2, h / 2, a, b, 0, 0, 7)
    x.fill()

    // twisted wool, two tones to a ring

    const n = Math.round((a + b) / 7)

    for (let j = 0; j < n; j++) {
      const t = j / n * Math.PI * 2
      x.strokeStyle = j % 2 ? '#0b060455' : '#e0a06a38'
      x.lineWidth = 5
      x.beginPath()
      x.moveTo(w / 2 + Math.cos(t) * a * 0.995, h / 2 + Math.sin(t) * b * 0.995)
      x.lineTo(w / 2 + Math.cos(t + 0.028) * (a - 13), h / 2 + Math.sin(t + 0.028) * (b - 10))
      x.stroke()
    }
  }

  const a = w / 2 * 0.47
  const b = h / 2 * 0.39
  x.fillStyle = '#a68a62'
  x.beginPath()
  x.ellipse(w / 2, h / 2, a, b, 0, 0, 7)
  x.fill()

  // woven flecks

  for (let i = 0; i < 2600; i++) {
    const t = rand() * 7
    const r = Math.sqrt(rand())
    x.fillStyle = rand() > 0.5 ? '#5e452a40' : '#e3cfa638'
    x.fillRect(w / 2 + Math.cos(t) * r * a, h / 2 + Math.sin(t) * r * b, 8, 2)
  }

  x.fillStyle = '#1d1a14'
  pine(x, w / 2, h / 2 + 104, 200)
  bear(x, w / 2 - 122, h / 2 + 28, 1.25, -1)
  bear(x, w / 2 + 122, h / 2 + 28, 1.25, 1)
  pine(x, w / 2 - 232, h / 2 + 58, 110)
  pine(x, w / 2 + 232, h / 2 + 58, 110)
})

// patchwork quilt

export const quiltArt = () => paint(768, 1152, (x, w, h) => {
  const tones = ['#4b1813', '#3a2317', '#23201a', '#6a4526', '#2f3323', '#6a2419']
  const n = 6
  const s = w / n

  for (let r = 0; r < h / s; r++) {
    for (let c = 0; c < n; c++) {
      const px = c * s
      const py = r * s
      const special = (r + c) % 2 === 0
      x.fillStyle = special ? '#a68a62' : pick(tones)
      x.fillRect(px, py, s, s)

      if (special) {
        x.fillStyle = '#2a1a10'
        if ((r * 2 + c) % 3) pine(x, px + s / 2, py + s * 0.87, s * 0.8)
        else bear(x, px + s * 0.48, py + s * 0.53, s / 135, c > 2 ? -1 : 1)
      } else {
        x.fillStyle = '#ffffff12'

        for (let i = 0; i < 4; i++) {
          x.fillRect(px + i * s / 4, py, s / 10, s)
          x.fillRect(px, py + i * s / 4, s, s / 10)
        }
      }

      // quilting thread

      x.strokeStyle = '#f2dcae55'
      x.setLineDash([7, 6])
      x.lineWidth = 2
      x.strokeRect(px + 8, py + 8, s - 16, s - 16)
      x.setLineDash([])
      x.strokeStyle = '#1c1009'
      x.lineWidth = 4
      x.strokeRect(px, py, s, s)
    }
  }
})

export const pillowArt = (back, ink, shape) => paint(384, 256, (x, w, h) => {
  x.fillStyle = back
  x.fillRect(0, 0, w, h)
  x.fillStyle = ink
  if (shape === 'bear') bear(x, w / 2 - 6, h / 2 + 10, 2.1)
  else for (const [px, s] of [[90, 130], [192, 190], [294, 130]]) pine(x, px, h - 34, s)
})

// red and black tartan, for curtains, and the blankets

export const plaidArt = () => paint(256, 256, (x, w, h) => {
  x.fillStyle = '#5d1a13'
  x.fillRect(0, 0, w, h)

  for (const [c, at, size] of [['#0c0706a0', 0, 60], ['#0c0706a0', 128, 60], ['#c08a4a60', 88, 6], ['#c08a4a60', 216, 6], ['#1d2a2480', 104, 14]]) {
    x.fillStyle = c
    x.fillRect(at, 0, size, h)
    x.fillRect(0, at, w, size)
  }

  // twill

  x.strokeStyle = '#00000022'

  for (let i = -h; i < w; i += 6) {
    x.beginPath()
    x.moveTo(i, 0)
    x.lineTo(i + h, h)
    x.stroke()
  }
}, 0.42)

// a framed bear at sundown

export const pictureArt = () => paint(512, 384, (x, w, h) => {
  const sky = x.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#2a2623')
  sky.addColorStop(0.7, '#a88a64')
  x.fillStyle = sky
  x.fillRect(0, 0, w, h)
  x.fillStyle = '#d9c49c'
  x.beginPath()
  x.arc(370, 205, 46, 0, 7)
  x.fill()
  x.fillStyle = '#4a3b2c'
  for (let i = 0; i < 12; i++) pine(x, i * 48, 290, between(90, 170))
  x.fillStyle = '#14100c'
  x.fillRect(0, 282, w, h)
  bear(x, 215, 222, 2.3)
})

export const plateArt = shape => paint(256, 256, (x, w) => {
  x.fillStyle = '#e2cfa4'
  x.fillRect(0, 0, w, w)
  x.strokeStyle = '#8a5a2c'
  x.lineWidth = 7
  x.beginPath()
  x.arc(w / 2, w / 2, 106, 0, 7)
  x.stroke()
  x.fillStyle = '#4a2c18'
  if (shape === 'bear') bear(x, w / 2 - 4, w / 2 + 8, 1.25)
  else for (const [px, s] of [[86, 82], [128, 124], [172, 82]]) pine(x, px, 182, s)
})

// snowshoe webbing, with see-through gaps

export const webArt = () => paint(256, 512, (x, w, h) => {
  x.beginPath()
  x.ellipse(w / 2, h * 0.37, w * 0.46, h * 0.35, 0, Math.PI, 0)
  x.bezierCurveTo(w * 0.95, h * 0.66, w * 0.62, h * 0.82, w / 2, h * 0.97)
  x.bezierCurveTo(w * 0.38, h * 0.82, w * 0.05, h * 0.66, w * 0.04, h * 0.37)
  x.clip()
  x.strokeStyle = '#d9ad6c'
  x.lineWidth = 5

  for (let i = -h; i < w + h; i += 25) {
    x.beginPath()
    x.moveTo(i, 0)
    x.lineTo(i + h * 0.6, h)
    x.moveTo(i, 0)
    x.lineTo(i - h * 0.6, h)
    x.stroke()
  }

  x.fillStyle = '#5c3117'
  x.fillRect(0, h * 0.26, w, 14)
  x.fillRect(0, h * 0.52, w, 14)
})

// moonlight through window panes and branches

export const moonArt = () => paint(512, 512, (x, w, h) => {
  x.fillStyle = '#10131a'
  x.fillRect(0, 0, w, h)
  x.filter = 'blur(6px)'
  x.fillStyle = '#e6eeff'

  for (const [ox, oy] of [[30, 150], [275, 95]]) {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) x.fillRect(ox + i * 92, oy + j * 92, 80, 78)
  }

  x.fillStyle = '#000000c0'

  for (let i = 0; i < 90; i++) {
    x.beginPath()
    x.ellipse(rand() * w, rand() * h, between(6, 26), between(4, 11), rand() * 3, 0, 7)
    x.fill()
  }
})

// wet forest at night outside the windows

export const nightArt = () => paint(512, 384, (x, w, h) => {
  const sky = x.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#1b2740')
  sky.addColorStop(0.7, '#3a4a66')
  sky.addColorStop(1, '#1a2232')
  x.fillStyle = sky
  x.fillRect(0, 0, w, h)

  for (const [c, n, low, s] of [['#2c3a54', 11, 330, 230], ['#141b2a', 6, 372, 250], ['#080b12', 3, 400, 270]]) {
    x.fillStyle = c
    for (let i = 0; i < n; i++) pine(x, (i + rand()) * w / n, low, s * between(0.7, 1.1))
  }

  // rain running down the glass

  x.strokeStyle = '#a9c0e838'

  for (let i = 0; i < 90; i++) {
    const px = rand() * w
    const py = rand() * h
    x.lineWidth = between(0.8, 2.2)
    x.beginPath()
    x.moveTo(px, py)
    x.lineTo(px + between(-3, 3), py + between(10, 46))
    x.stroke()
  }
})

// a strip of distant pines that repeats sideways

export const treesArt = (count, size) => {
  const t = paint(2048, 512, (x, w, h) => {
    x.fillStyle = '#fff'

    for (let i = 0; i < count; i++) {
      const cx = (i + between(-0.35, 0.35)) * w / count
      const s = size * between(0.6, 1.15)

      // draw twice near the ends so the seam disappears

      for (const o of [-w, 0, w]) {
        x.beginPath()

        for (let k = 0; k < 9; k++) {
          const y = h - s * k * 0.108
          const r = s * 0.2 * (1 - k / 9.4)
          x.moveTo(cx + o - r, y + s * 0.015)
          x.quadraticCurveTo(cx + o - r * 0.3, y - s * 0.03, cx + o, y - s * 0.17)
          x.quadraticCurveTo(cx + o + r * 0.3, y - s * 0.03, cx + o + r, y + s * 0.015)
        }

        x.fill()
      }
    }

    x.fillRect(0, h - size * 0.14, w, size)
  })

  t.wrapS = T.RepeatWrapping
  return t
}

// shared glow circle for lights and notes

export const glowArt = () => paint(128, 128, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
  g.addColorStop(0, '#ffffffff')
  g.addColorStop(0.25, '#ffffff70')
  g.addColorStop(0.6, '#ffffff18')
  g.addColorStop(1, '#ffffff00')
  x.fillStyle = g
  x.fillRect(0, 0, w, w)
})
