// notes that float beside the thing they belong to

import * as T from 'three'
import { colorOf } from './notes.js'

// a new note without a place here still shows up on the map

export const homes = {
  'night-director': [-3.5, 1.28, -2.95],
  'dead-air-meter': [-3.98, 1.32, -2.85],
  'am-radio-sound': [-2.32, 1.42, -3.1],
  'seated-camera': [-3.05, 1.22, -1.95],
  'vhs-shader': [-4.32, 1.62, 0.95],
  'parry-timing': [3.62, 1.35, -2.2],
  'hit-feel': [2.5, 1.75, -2.35],
  'pose-blending': [3.2, 0.5, -1.95],
  'enemy-thinking': [3.1, 2.3, -2.45],
  'ascii-renderer': [4.2, 2.15, -3.2],
  'modelling-cal': [2.25, 0.72, 5.95],
  'ps1-look': [0.35, 0.6, 6.25],
  'cutting-scope': [-4.3, 1.95, -1.95],
  'two-bosses': [-4.15, 1.62, -1.5],
  'team-repo': [-4.3, 1.95, -1.12],
  'what-i-built-on-hive-exe': [-4.1, 2.12, -1.52],
  'six-levels': [-4.3, 1.5, -1.95],
  'basic-enemies': [-4.3, 1.5, -1.08],
  'adding-a-drink': [-4.15, 1.3, 2.62],
  'scoring-a-guess': [-4.5, 2.08, 2.75],
  'same-drink-for-everyone': [-4.1, 0.62, 3.2],
  'borrowing-from-1999': [5.95, 1.15, 3.35],
  'the-website-is-the-level': [6.95, 1.65, 2.75],
  'godot': [0.6, 2.1, -3.25],
  'gamemaker': [0.98, 2.1, -3.25],
  'blender': [1.75, 2.1, -3.25],
  'shaders': [4.35, 1.1, -3.1],
  'horror': [-4.55, 1.95, -2.7],
  'data-driven-design': [-4.3, 1.75, 0.2],
  'web-games': [0.95, 1.5, -2.95],

  // newer notes, spread around the cabin

  'two-pictures-at-once': [4.75, 1.65, -2.7],
  'smaller-letters-for-people': [3.72, 1.75, -3.2],
  'three-hit-combo': [2.62, 2.05, -2.7],
  'four-weapons': [2.75, 0.95, -2.15],
  'poise': [3.55, 0.85, -2.1],
  'taming-a-horse': [-4.2, 1.5, -0.55],
  'one-recording-twenty-footsteps': [-1.75, 0.55, 4.3],
  'glow-over-text': [0.2, 3.1, 1.2],
  'a-forest-in-groves': [4.9, 1.2, 4.6],
  'reflections-from-underground': [-2.7, 0.35, 5.9],
  'four-lines-and-a-hold-button': [-4.15, 1.12, -2.6],
  'the-program-log': [-2.75, 1.15, -2.75],
  'records-that-duck': [-1.8, 0.8, -2.05],
  'a-phone-ring-from-two-notes': [-3.85, 1.5, -3.15],
  'posters-drawn-in-python': [-3.25, 2.35, -3.3],
  'letters-with-a-voice': [-2.95, 1.5, -3.2],
  'streaks-without-an-account': [-4.45, 1.5, 3.3],
  'bottles-drawn-in-code': [-4.1, 1.12, 2.95],
  'a-hint-you-have-to-earn': [-4.05, 0.95, 3.35],
  'eight-nights-of-chat': [6.1, 1.75, 3.05],
  'clues-that-play-fair': [6.6, 0.75, 3.3],
  'music-with-no-files': [7.05, 1.05, 2.55],
  'made-by-rules': [1.5, 1.35, -2.95],
  'sound-from-code': [2.95, 1.15, 1.35],
  'remembering-players': [3.6, 1.1, 1.75],
  'nerve-and-ink': [1.25, 0.95, 6.15],
  'gunfights': [1.35, 0.2, 6.55]
}

export function buildOrbs(scene, graph, glow) {
  const ball = new T.IcosahedronGeometry(1, 2)
  const group = new T.Group()
  const items = {}
  scene.add(group)

  for (const n of graph.nodes) {
    const at = homes[n.id]
    if (!at) continue

    const color = new T.Color(colorOf(n))
    const core = new T.Mesh(ball, new T.MeshBasicMaterial({ color: color.clone().lerp(new T.Color('#fff'), 0.3), transparent: true }))
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
    group.add(core, halo)
    items[n.id] = { n, core, halo, home: new T.Vector3(...at), pos: new T.Vector3(...at), level: 0.5 }
  }

  // threads from the open note to the ones it links to

  const threads = new T.Group()
  scene.add(threads)
  let shown = 1

  return {
    items,

    pick(id) {
      for (const m of [...threads.children]) {
        m.geometry.dispose()
        m.material.dispose()
        threads.remove(m)
      }

      const me = items[id]
      if (!me) return

      for (const l of graph.links) {
        const other = items[l.source === id ? l.target : l.target === id ? l.source : null]
        if (!other) continue

        const mid = me.home.clone().add(other.home).multiplyScalar(0.5)
        mid.y = Math.max(me.home.y, other.home.y) + me.home.distanceTo(other.home) * 0.16
        const curve = new T.QuadraticBezierCurve3(me.home, mid, other.home)
        threads.add(new T.Mesh(new T.TubeGeometry(curve, 40, 0.0035, 5), new T.MeshBasicMaterial({ color: colorOf(other.n), transparent: true, opacity: 0.75, depthWrite: false })))
      }
    },

    tick(t, dt, on, lit, from) {
      shown += ((on ? 1 : 0) - shown) * (1 - Math.exp(-dt * 5))
      group.visible = threads.visible = shown > 0.02
      if (!group.visible) return

      let i = 0

      for (const [id, it] of Object.entries(items)) {
        const want = lit(id, it)
        it.level += (want - it.level) * (1 - Math.exp(-dt * 7))
        it.pos.copy(it.home)
        it.pos.y += Math.sin(t * 1.1 + i * 1.9) * 0.025
        it.core.position.copy(it.pos)
        it.halo.position.copy(it.pos)


        // keep them small when the view is right up close

        const near = T.MathUtils.clamp(it.pos.distanceTo(from) / 7, 0.3, 1.2)
        const s = near * (0.017 + it.level * 0.017) * shown * (1 + Math.sin(t * 1.7 + i++ * 2.3) * 0.08)
        it.core.scale.setScalar(s)
        it.halo.scale.setScalar(s * 8)
        it.halo.material.opacity = (0.28 + it.level * 0.5) * shown
      }
    }
  }
}
