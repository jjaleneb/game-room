// leaves and moonflowers with real curves, veins and petals

import * as T from 'three'
import { paint } from './art.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// phones get leaves with fewer corners

const simple = innerWidth <= 760

// a leaf seen flat: pale ribs, darker patches between them, a few spots

export const leafArt = (base = '#2f5a30', rib = '#8fae6a') => paint(256, 256, (x, w) => {
  let s = 11
  const r = () => (s = s * 16807 % 2147483647) / 2147483647
  x.fillStyle = base
  x.fillRect(0, 0, w, w)

  for (let i = 0; i < 260; i++) {
    const [a, b, c] = [r() * w, r() * w, 6 + r() * 26]
    const g = x.createRadialGradient(a, b, 0, a, b, c)
    g.addColorStop(0, r() > 0.5 ? '#0a1c0c40' : '#86a04a2c')
    g.addColorStop(1, '#00000000')
    x.fillStyle = g
    x.fillRect(a - c, b - c, c * 2, c * 2)
  }

  // ribs fan out from the stem, with small ones between

  const line = (pts, wide, color) => {
    x.strokeStyle = color
    x.lineWidth = wide
    x.beginPath()
    pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b))
    x.stroke()
  }
  const vein = (x1, y1, x2, y2, wide) => {
    const n = 12
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n
      return [x1 + (x2 - x1) * k + Math.sin(k * 5) * 2, y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * 5]
    })
    line(pts.map(([a, b]) => [a + 1.5, b + 2]), wide + 2, '#0c1f0d70')
    line(pts, wide, rib)
  }

  const c = w / 2
  vein(c, w * 0.7, c, 4, 4)
  for (const e of [-1, 1]) {
    for (const [a, b] of [[0.46, 0.66], [0.44, 0.34], [0.24, 0.12], [0.36, 0.94]]) {
      vein(c, w * 0.69, c + e * a * w, b * w, 2.4)
    }
    for (let i = 0; i < 8; i++) vein(c, w * (0.62 - i * 0.07), c + e * w * (0.2 + r() * 0.1), w * (0.5 - i * 0.07), 1)
  }

  for (let i = 0; i < 36; i++) {
    x.fillStyle = '#3a2a1260'
    x.beginPath()
    x.arc(r() * w, r() * w, 0.6 + r() * 2, 0, 7)
    x.fill()
  }
})

// heart shaped for the moonflowers, five points for the ivy

export function leaf(size, { points = false, droop = 0.3, fold = 0.35, twist = 0 } = {}) {
  const around = simple ? 20 : 30
  const out = simple ? 3 : 5
  const p = [0, 0, 0]
  const uv = [0.5, 0.3]
  const ix = []

  for (let j = 1; j <= out; j++) {
    for (let i = 0; i < around; i++) {
      const a = i / around * Math.PI * 2 + Math.PI / 2
      const k = j / out
      const side = Math.cos(a)
      const up = Math.sin(a)
      const notch = Math.exp(-Math.pow(Math.atan2(side, -up) / 0.34, 2))
      const r = points
        ? (0.5 + 0.34 * Math.pow(Math.abs(Math.cos(2.5 * (a - Math.PI / 2))), 1.6) + 0.16 * Math.max(0, up)) * (1 - notch * 0.5)
        : (0.56 + 0.46 * Math.pow(Math.max(0, up), 6) + 0.05 * Math.abs(side)) * (1 - notch * 0.62)
      const x = side * r * k * (points ? 1 : 0.95)
      const y = (up * r + 0.16) * k

      // fold along the middle, sag at the tip, ripple at the edge

      const z = Math.abs(x) * fold - Math.pow(Math.max(0, y), 2) * droop + Math.sin(a * 7 + size * 90) * 0.035 * k * k + x * y * twist
      p.push(x * size, y * size, z * size)
      uv.push(x * 0.8 + 0.5, 0.3 + y * 0.62)
    }
  }

  for (let i = 0; i < around; i++) {
    const n = (i + 1) % around
    ix.push(0, 1 + i, 1 + n)
    for (let j = 0; j < out - 1; j++) {
      const [a, b, c, d] = [1 + j * around + i, 1 + j * around + n, 1 + (j + 1) * around + i, 1 + (j + 1) * around + n]
      ix.push(a, c, b, b, c, d)
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

// petals seen from the front: a green throat, a pale star, and fine lines

export const petalArt = () => paint(512, 512, (x, w) => {
  const c = w / 2
  let s = 5
  const r = () => (s = s * 16807 % 2147483647) / 2147483647
  const g = x.createRadialGradient(c, c, 4, c, c, c)
  g.addColorStop(0, '#8f9a3c')
  g.addColorStop(0.1, '#c9cf8a')
  g.addColorStop(0.24, '#ece9d2')
  g.addColorStop(0.62, '#f1eee8')
  g.addColorStop(0.9, '#d9d6e6')
  g.addColorStop(1, '#b4aecb')
  x.fillStyle = g
  x.fillRect(0, 0, w, w)

  for (let i = 0; i < 420; i++) {
    const a = r() * Math.PI * 2
    const from = c * (0.16 + r() * 0.4)
    const to = from + c * (0.15 + r() * 0.45)
    x.strokeStyle = r() > 0.4 ? '#9a94b82e' : '#ffffff58'
    x.lineWidth = 0.6 + r() * 1.5
    x.beginPath()
    x.moveTo(c + Math.cos(a) * from, c + Math.sin(a) * from)
    x.quadraticCurveTo(c + Math.cos(a + 0.03) * (from + to) / 2, c + Math.sin(a + 0.03) * (from + to) / 2, c + Math.cos(a) * to, c + Math.sin(a) * to)
    x.stroke()
  }

  // the star that runs down the middle of each petal

  for (let i = 0; i < 5; i++) {
    x.save()
    x.translate(c, c)
    x.rotate(i / 5 * Math.PI * 2)
    const l = x.createLinearGradient(0, 0, c, 0)
    l.addColorStop(0, '#a9b25c')
    l.addColorStop(0.55, '#cdd0a0c0')
    l.addColorStop(1, '#d8d4c000')
    x.fillStyle = l
    x.beginPath()
    x.moveTo(8, 0)
    x.quadraticCurveTo(c * 0.4, -c * 0.085, c * 0.97, 0)
    x.quadraticCurveTo(c * 0.4, c * 0.085, 8, 0)
    x.fill()
    x.strokeStyle = '#8d93608c'
    x.lineWidth = 1.6
    x.beginPath()
    x.moveTo(10, 0)
    x.lineTo(c * 0.92, 0)
    x.stroke()
    x.restore()
  }
})

// five joined petals: a deep throat that flares, with creases and a ruffled rim

export function bloom(size) {
  const around = 80
  const out = 14
  const p = []
  const uv = []
  const ix = []

  for (let j = 0; j <= out; j++) {
    const k = j / out

    for (let i = 0; i <= around; i++) {
      const a = i / around * Math.PI * 2
      const mid = Math.cos(a * 5)
      const r = k * (0.93 + 0.07 * Math.pow((mid + 1) / 2, 0.6) - 0.05 * Math.pow((1 - mid) / 2, 6) * k)
      const throat = -0.62 * Math.pow(1 - k, 3.2)
      const curl = -0.2 * Math.pow(Math.max(0, k - 0.62) / 0.38, 2)
      const crease = 0.045 * Math.pow((mid + 1) / 2, 14) * k * (1.15 - k) * 2.2
      const valley = -0.05 * Math.pow((1 - mid) / 2, 9) * k
      const ruffle = Math.sin(a * 15 + 1) * 0.03 * Math.pow(k, 5) + Math.sin(a * 8) * 0.02 * k * k
      p.push(Math.cos(a) * r * size, Math.sin(a) * r * size, (throat + curl + crease + valley + ruffle) * size)
      uv.push(Math.cos(a) * k * 0.5 + 0.5, Math.sin(a) * k * 0.5 + 0.5)
    }
  }

  for (let j = 0; j < out; j++) for (let i = 0; i < around; i++) {
    const a = j * (around + 1) + i
    ix.push(a, a + around + 1, a + 1, a + 1, a + around + 1, a + around + 2)
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

// the tube and green cup behind a flower

export function cup(size) {
  const tube = new T.LatheGeometry([[0.05, -1.35], [0.075, -1.2], [0.07, -0.9], [0.1, -0.62], [0.2, -0.4]].map(([r, y]) => new T.Vector2(r * size, y * size)), 12)
  tube.rotateX(Math.PI / 2)
  const parts = [tube]

  for (let i = 0; i < 5; i++) {
    const s = new T.ConeGeometry(0.06 * size, 0.42 * size, 5)
    s.scale(1, 1, 0.4)
    s.translate(0, 0.12 * size, 0.085 * size)
    s.rotateX(0.12)
    s.rotateY(i / 5 * Math.PI * 2)
    s.rotateX(Math.PI / 2)
    s.translate(0, 0, -1.2 * size)
    parts.push(s)
  }

  return mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g))
}

// five threads with pollen on the ends

export function threads(size) {
  const parts = []

  for (let i = 0; i < 6; i++) {
    const a = i / 5 * Math.PI * 2
    const r = i < 5 ? 0.06 : 0
    const l = i < 5 ? 0.4 : 0.5
    const s = new T.CylinderGeometry(0.009 * size, 0.011 * size, l * size, 5)
    s.rotateX(Math.PI / 2)
    s.translate(Math.cos(a) * r * size, Math.sin(a) * r * size, (l / 2 - 0.52) * size)
    const tip = new T.SphereGeometry((i < 5 ? 0.032 : 0.04) * size, 7, 5)
    tip.scale(0.8, 0.8, 1.5)
    tip.translate(Math.cos(a) * r * size, Math.sin(a) * r * size, (l - 0.52) * size)
    parts.push(s, tip)
  }

  return mergeGeometries(parts)
}

// a bud still twisted shut

export function bud(size) {
  const g = new T.CylinderGeometry(0.001, 0.001, 1, 15, 22)
  const p = g.attributes.position

  for (let i = 0; i < p.count; i++) {
    const k = p.getY(i) + 0.5
    const a = Math.atan2(p.getZ(i), p.getX(i)) + k * 3.4
    const r = Math.pow(Math.sin(Math.PI * Math.pow(k, 0.72) * 0.97 + 0.04), 0.9) * 0.2 * (1 + Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 5) * 0.17)
    p.setXYZ(i, Math.cos(a) * r * size, k * 1.35 * size, Math.sin(a) * r * size)
  }

  g.computeVertexNormals()
  return g
}
