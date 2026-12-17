// the glowing map of notes that floats around the island

import * as T from 'three'

export const colors = {
  'dead-air': '#8fdcb4',
  'crimson-wood': '#4fb86a',
  'seven-graves': '#b7bf62',
  'hive-exe': '#5cc9b8',
  'pourdle': '#c9e87c',
  'bloom-and-vine': '#8fcf74'
}

export const ideaColor = '#e6f2c0'
export const placeColor = '#a9d58c'
export const colorOf = n => n.type === 'place' ? placeColor : colors[n.game] || ideaColor

// hubs sit in a ring, in an order that keeps related games close

const order = ['dead-air', 'seven-graves', 'bloom-and-vine', 'pourdle', 'hive-exe', 'crimson-wood']

// games with more notes get more space

export const reach = {}

function arrange(nodes, links) {
  const at = {}

  order.forEach((game, g) => {
    const hub = nodes.find(n => n.type === 'game' && n.game === game)
    if (!hub) return

    const a = g / order.length * Math.PI * 2 + 0.5

    // the far side sits higher so the room doesn't cover it

    const center = new T.Vector3(Math.cos(a) * 15.5, 4.6 - Math.cos(a - 1) * 4.6, Math.sin(a) * 15.5)
    at[hub.id] = center

    // notes spread evenly over a small sphere around their game

    const mine = nodes.filter(n => n.game === game && n !== hub)

    const wide = reach[game] = 2.3 + Math.sqrt(mine.length) * 0.66

    mine.forEach((n, i) => {
      const y = mine.length > 1 ? 1 - 2 * (i + 0.5) / mine.length : 0.3
      const r = Math.sqrt(1 - y * y)
      const t = i * 2.39996 + g
      at[n.id] = center.clone().add(new T.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(wide * (0.82 + (i % 3) * 0.13)))
    })
  })

  // shared ideas float between the games that use them

  const ideas = nodes.filter(n => !at[n.id])

  ideas.forEach((n, i) => {
    const near = links.filter(l => l.source === n.id || l.target === n.id).map(l => at[l.source === n.id ? l.target : l.source]).filter(Boolean)
    const p = near.reduce((s, v) => s.add(v), new T.Vector3()).divideScalar(near.length || 1)
    const out = new T.Vector3(p.x, 0, p.z)
    if (out.length() < 0.5) out.set(Math.cos(i * 2), 0, Math.sin(i * 2))

    out.setLength(8.6 + (i % 2) * 2.6)
    at[n.id] = new T.Vector3(out.x, 10.4 + (i % 3) * 1.5, out.z)
  })

  // push crowded notes apart

  const ids = Object.keys(at)

  for (let k = 0; k < 60; k++) {
    for (const a of ids) {
      for (const b of ids) {
        if (a >= b) continue

        const d = at[a].clone().sub(at[b])
        const len = d.length() || 0.01
        if (len < 2.2) {
          d.multiplyScalar((2.2 - len) / len * 0.25)
          at[a].add(d)
          at[b].sub(d)
        }
      }
    }
  }

  return at
}

export function buildNotes(scene, graph, glow, stars = []) {
  // the cabin's own corners aren't part of the map

  const nodes = graph.nodes.filter(n => n.type !== 'place')
  const ids = new Set(nodes.map(n => n.id))
  const links = graph.links.filter(l => ids.has(l.source) && ids.has(l.target))
  const group = new T.Group()
  const at = arrange(nodes, links)
  const ball = new T.IcosahedronGeometry(1, 3)
  const items = {}
  scene.add(group)

  for (const n of nodes) {
    const color = new T.Color(colorOf(n))
    const size = n.type === 'game' ? 0.6 : n.type === 'idea' ? 0.34 : 0.2
    const core = new T.Mesh(ball, new T.MeshBasicMaterial({ color: color.clone().lerp(new T.Color('#fff'), 0.28), transparent: true }))
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
    core.position.copy(at[n.id])
    halo.position.copy(at[n.id])
    group.add(core, halo)
    items[n.id] = { n, core, halo, size, pos: at[n.id], level: 1, want: 1 }
  }

  // links bow outward so they go around the island

  const curveOf = l => {
    const a = at[l.source]
    const b = at[l.target]
    const mid = a.clone().add(b).multiplyScalar(0.5)
    const out = new T.Vector3(mid.x, 0.4, mid.z).normalize()
    return new T.QuadraticBezierCurve3(a, mid.addScaledVector(out, a.distanceTo(b) * 0.22), b)
  }

  const curves = links.map(curveOf)
  const pts = []
  const cols = []

  links.forEach((l, i) => {
    const p = curves[i].getPoints(24)
    const a = new T.Color(colorOf(items[l.source].n))
    const b = new T.Color(colorOf(items[l.target].n))

    for (let k = 0; k < 24; k++) {
      pts.push(p[k], p[k + 1])

      for (const q of [k / 24, (k + 1) / 24]) {
        const c = a.clone().lerp(b, q)
        cols.push(c.r, c.g, c.b)
      }
    }
  })

  const geo = new T.BufferGeometry().setFromPoints(pts)
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }))
  group.add(lines)

  // small stars: one for each commit, drink and item, in a loose cloud around their game

  let seed = 41
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const starColors = { commit: new T.Color('#dfe9c8'), drink: new T.Color('#e0b04c'), item: new T.Color('#e0705c'), record: new T.Color('#8fdcb4'), model: new T.Color('#a8c8d8'), world: new T.Color('#d98a9a') }
  const spots = stars.map(s => {
    const hub = nodes.find(n => n.type === 'game' && n.game === s.game)
    const y = rand() * 2 - 1
    const a = rand() * Math.PI * 2
    const r = reach[s.game] * (0.62 + Math.pow(rand(), 0.7) * 0.85)
    const q = Math.sqrt(1 - y * y)
    return at[hub.id].clone().add(new T.Vector3(Math.cos(a) * q, y * 0.86, Math.sin(a) * q).multiplyScalar(r))
  })
  const starGeo = new T.BufferGeometry().setFromPoints(spots)
  const tint = new Float32Array(stars.length * 3)
  starGeo.setAttribute('color', new T.BufferAttribute(tint, 3))
  const starMat = new T.PointsMaterial({ size: 0.46, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })
  const cloud = new T.Points(starGeo, starMat)
  group.add(cloud)

  // a faint thread from each star to its game

  const spokes = new T.BufferGeometry().setFromPoints(stars.flatMap((s, i) => [spots[i], at[nodes.find(n => n.type === 'game' && n.game === s.game).id]]))
  const spokeTint = new Float32Array(stars.length * 6)
  spokes.setAttribute('color', new T.BufferAttribute(spokeTint, 3))
  const spokeMat = new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })
  group.add(new T.LineSegments(spokes, spokeMat))

  // some lights up only the stars that pass, game dims every other cloud

  const paintStars = (some, game) => {
    stars.forEach((s, i) => {
      const c = starColors[s.kind]
      const k = some ? (some(s) ? 1.7 : 0.1) : game ? (s.game === game ? 1 : 0.18) : 0.85
      c.clone().multiplyScalar(k).toArray(tint, i * 3)
      c.clone().multiplyScalar(k * 0.13).toArray(spokeTint, i * 6)
      c.clone().multiplyScalar(k * 0.02).toArray(spokeTint, i * 6 + 3)
    })
    starMat.size = some ? 1.15 : 0.5
    starGeo.attributes.color.needsUpdate = spokes.attributes.color.needsUpdate = true
  }

  paintStars()

  // thicker lines for whatever is open

  const bright = new T.Group()
  group.add(bright)

  const near = id => new Set(links.flatMap(l => l.source === id ? [l.target] : l.target === id ? [l.source] : []))
  let shown = 0
  let quiet = 1

  return {
    group, items, near, spots, paintStars,

    // light up one note and its neighbors, or a set of search matches

    pick(id, matches) {
      const around = id ? near(id) : null
      quiet = id || matches ? 0.22 : 1

      for (const [k, it] of Object.entries(items)) {
        it.want = matches ? (matches.has(k) ? 1.25 : 0.2) : !id ? 1 : k === id ? 1.5 : around.has(k) ? 1.1 : 0.28
      }

      for (const m of [...bright.children]) {
        m.geometry.dispose()
        m.material.dispose()
        bright.remove(m)
      }

      if (!id) return

      links.forEach((l, i) => {
        if (l.source !== id && l.target !== id) return

        const other = items[l.source === id ? l.target : l.source].n
        bright.add(new T.Mesh(new T.TubeGeometry(curves[i], 30, 0.028, 5), new T.MeshBasicMaterial({ color: colorOf(other), transparent: true, depthWrite: false })))
      })
    },

    tick(t, dt, on) {
      shown += ((on ? 1 : 0) - shown) * (1 - Math.exp(-dt * 3.5))
      group.visible = shown > 0.01
      if (!group.visible) return

      let i = 0

      for (const it of Object.values(items)) {
        it.level += (it.want - it.level) * (1 - Math.exp(-dt * 6))
        const breathe = 1 + Math.sin(t * 1.3 + i++ * 1.7) * 0.06
        const s = it.size * shown * breathe * (0.75 + it.level * 0.25)
        it.core.scale.setScalar(s)
        it.core.material.opacity = Math.min(1, it.level + 0.15) * shown
        it.halo.scale.setScalar(s * (it.n.type === 'game' ? 8.5 : 7))
        it.halo.material.opacity = Math.min(1, it.level * 0.75) * shown
      }

      starMat.opacity = shown
      spokeMat.opacity = shown
      lines.material.opacity += (0.62 * quiet * shown - lines.material.opacity) * (1 - Math.exp(-dt * 6))
      bright.children.forEach(m => m.material.opacity = shown)
    }
  }
}
