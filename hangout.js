// the corner to hang out in: a record player over my favorite games, a corkboard, tin cans, and things that react

import * as T from 'three'
import { paint } from './art.js'

// where each can stands, as steps along the rail

const canCount = 6

export const canSpot = { at: [5.35, -0.24, 5.35], turn: 0.8 }

export function buildHangout(kit, parts) {
  const { world, std, mesh, box, soft, tube, lathe, beam, log, brass, wood, darkWood, black, glow, live, ticks, leftX } = kit
  const toys = []

  const toy = (id, says, size, at) => {
    const hit = new T.Mesh(new T.BoxGeometry(...size))
    hit.position.set(...at)
    hit.visible = false
    hit.userData.toy = id
    hit.userData.says = says
    hit.updateMatrixWorld()
    world.add(hit)
    toys.push(hit)
  }

  // the cabinet, turned to face the open side of the cabin

  const den = new T.Group()
  den.position.set(4.2, 0, 0.32)
  den.rotation.y = 1
  world.add(den)

  for (const x of [-0.66, 0.66]) den.add(beam(0.045, 0.68, 0.42, wood, [x, 0.36, 0]))
  for (const [y, h] of [[0.09, 0.035], [0.36, 0.028], [0.7, 0.045]]) den.add(beam(h > 0.04 ? 1.44 : 1.3, h, h > 0.04 ? 0.47 : 0.4, h > 0.04 ? darkWood : wood, [0, y, 0]))
  den.add(box(1.3, 0.6, 0.015, darkWood, [0, 0.39, -0.195]))

  // sleeves on the bottom shelf

  const sleeves = ['#5a2a1c', '#31482f', '#8a6a3a', '#2a3844', '#6d5136', '#43301f']
  let x = -0.61

  for (let i = 0; x < 0.6; i++) {
    const w = 0.011 + (i * 7 % 5) * 0.003
    den.add(box(w, 0.215 - (i * 3 % 4) * 0.006, 0.25, std(sleeves[(i * 5 + 1) % 6], { roughness: 0.9 }), [x, 0.213, 0.02 + (i % 3) * 0.008], [0, 0, i % 11 === 6 ? -0.12 : 0]))
    x += w + 0.004 + (i % 11 === 5 ? 0.03 : 0)
  }

  // seven games, standing with their covers out. every cover is a plain little landscape

  const px = (c, color, ...r) => {
    c.fillStyle = color
    c.fillRect(...r)
  }

  const hills = (c, color, base, high, step) => {
    c.fillStyle = color
    for (let i = 0; i < 48; i++) {
      const h = Math.round((Math.sin(i * step) + Math.sin(i * step * 2.3 + 1)) * high)
      c.fillRect(i, base - h, 1, 72)
    }
  }

  const covers = [
    ['#b08a3c', '#2c2414', c => {
      hills(c, '#5c4820', 52, 3, 0.2)
      px(c, '#1c160c', 18, 28, 12, 26)
      px(c, '#1c160c', 15, 34, 4, 20)
      px(c, '#1c160c', 30, 32, 4, 22)
      px(c, '#f2d68a', 23, 40, 2, 3)
    }],
    ['#7fb0a0', '#d9c98c', c => {
      hills(c, '#4d7a5a', 44, 6, 0.14)
      hills(c, '#2f5238', 58, 3, 0.3)
      px(c, '#f4ecc8', 30, 12, 7, 7)
    }],
    ['#4c6a5c', '#c9d8a0', c => {
      for (const [a, b, w] of [[6, 24, 15], [26, 36, 16], [10, 50, 13]]) {
        px(c, '#8fae62', a, b, w, 3)
        px(c, '#5b4a34', a + 2, b + 3, w - 4, 3)
        px(c, '#43362a', a + 5, b + 6, w - 10, 3)
      }
    }],
    ['#88a8b8', '#6a8a48', c => {
      for (let i = 0; i < 6; i++) {
        const h = [1, 2, 4, 3, 2, 1][i] * 6
        px(c, '#5f8a3c', i * 8, 58 - h, 8, 4)
        px(c, '#6e5236', i * 8, 62 - h, 8, 40)
      }
    }],
    ['#d8a25c', '#6f8f4a', c => {
      px(c, '#6b4a2c', 0, 44, 48, 28)
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
        px(c, '#7fa84e', 5 + k * 11, 46 + i * 7, 4, 4)
        px(c, '#c2542f', 6 + k * 11, 49 + i * 7, 2, 2)
      }
    }],
    ['#a83c24', '#e0863c', c => {
      px(c, '#f2b25c', 16, 24, 16, 16)
      px(c, '#3c1410', 0, 46, 48, 30)
      px(c, '#3c1410', 4, 34, 12, 14)
      px(c, '#3c1410', 33, 30, 11, 18)
    }],
    ['#3a3a58', '#d0708a', c => {
      for (let i = 0; i < 8; i++) px(c, '#171a2c', i * 6, 34 + (i * 13 % 17), 5, 40)
      for (let i = 0; i < 14; i++) px(c, '#f0c878', i * 11 % 46, 44 + i * 5 % 24, 1, 1)
    }]
  ]

  covers.forEach(([sky, low, draw], i) => {
    const art = paint(48, 72, c => {
      const g = c.createLinearGradient(0, 0, 0, 60)
      g.addColorStop(0, sky)
      g.addColorStop(1, low)
      c.fillStyle = g
      c.fillRect(0, 0, 48, 72)
      draw(c)
      px(c, '#0c120c90', 0, 0, 48, 2)
      px(c, '#ffffff30', 0, 2, 1, 70)
    })
    const lean = (i * 5 % 3 - 1) * 0.03
    den.add(soft(0.152, 0.222, 0.022, 0.004, std('#1d2a1e', { roughness: 0.4 }), [-0.54 + i * 0.18, 0.488, 0.1], [-0.09, lean, 0]))
    den.add(mesh(new T.PlaneGeometry(0.142, 0.212), std('#fff', { map: art, roughness: 0.5 }), [-0.54 + i * 0.18, 0.489, 0.1125], [-0.09, lean, 0]))
  })

  // a warm strip under the top so the covers can be seen

  const strip = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#ffb25e', transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending })))
  strip.position.set(0, 0.5, 0.26)
  strip.scale.set(1.7, 0.6, 1)
  den.add(strip)

  // the record player: a wooden box, a platter that turns, and a brass horn

  const deck = new T.Group()
  deck.position.set(-0.2, 0.722, 0)
  den.add(deck)
  deck.add(soft(0.44, 0.13, 0.38, 0.012, wood, [0, 0.065, 0]))
  deck.add(soft(0.47, 0.022, 0.41, 0.008, darkWood, [0, 0.012, 0]))
  deck.add(soft(0.46, 0.018, 0.4, 0.008, darkWood, [0, 0.134, 0]))

  const disc = paint(128, 128, (c, w) => {
    const m = w / 2
    c.fillStyle = '#0b0909'
    c.fillRect(0, 0, w, w)
    for (let r = 25; r < 62; r += 3) {
      c.strokeStyle = r % 2 ? '#2b2624' : '#191514'
      c.beginPath()
      c.arc(m, m, r, 0, 7)
      c.stroke()
    }
    c.fillStyle = '#ffffff22'
    c.beginPath()
    c.moveTo(m, m)
    c.arc(m, m, 61, -0.3, 0.1)
    c.moveTo(m, m)
    c.arc(m, m, 61, 2.84, 3.24)
    c.fill()
    c.fillStyle = '#9c3b2c'
    c.beginPath()
    c.arc(m, m, 20, 0, 7)
    c.fill()
    c.fillStyle = '#e8d7a8'
    c.fillRect(m - 12, m - 11, 24, 3)
    c.fillRect(m - 8, m + 8, 16, 2)
    c.fillStyle = '#0b0909'
    c.fillRect(m - 2, m - 2, 4, 4)
  })

  const platter = live(new T.Group())
  platter.add(tube(0.165, 0.165, 0.012, brass, [0, 0, 0], [0, 0, 0], 40))
  platter.add(tube(0.158, 0.158, 0.008, std('#0b0909', { roughness: 0.3 }), [0, 0.01, 0], [0, 0, 0], 40))
  platter.add(mesh(new T.CircleGeometry(0.157, 40), std('#fff', { map: disc, roughness: 0.35 }), [0, 0.0146, 0], [-Math.PI / 2, 0, 0]))
  platter.position.set(-0.03, 0.152, 0.015)
  deck.add(platter)

  const arm = live(new T.Group())
  arm.position.set(0.18, 0.19, -0.13)
  arm.add(tube(0.016, 0.02, 0.06, brass, [0, -0.02, 0]))
  arm.add(tube(0.006, 0.006, 0.22, brass, [0, 0.012, 0.11], [Math.PI / 2, 0, 0], 8))
  arm.add(tube(0.02, 0.02, 0.014, black, [0, 0.004, 0.22], [0, 0, Math.PI / 2]))
  deck.add(arm)

  const horn = new T.Group()
  horn.position.set(0.15, 0.2, -0.15)
  const flare = Array.from({ length: 15 }, (_, i) => [0.013 + Math.pow(i / 14, 2.6) * 0.215, i / 14 * 0.5])
  horn.add(lathe(flare, std('#a8782f', { metalness: 0.75, roughness: 0.38, side: T.DoubleSide })))
  horn.add(mesh(new T.TorusGeometry(0.228, 0.006, 6, 36), brass, [0, 0.5, 0], [Math.PI / 2, 0, 0]))
  horn.rotation.set(0.95, 0, 0.18)
  deck.add(horn)
  deck.add(tube(0.011, 0.011, 0.11, brass, [0.15, 0.17, -0.15]))
  deck.add(tube(0.006, 0.006, 0.09, brass, [0.265, 0.07, 0.05], [0, 0, Math.PI / 2], 8))
  deck.add(tube(0.013, 0.013, 0.04, darkWood, [0.31, 0.09, 0.05], [0, 0, 0], 10))

  // a few loose records and a candle beside it

  for (let i = 0; i < 4; i++) den.add(box(0.235, 0.006, 0.235, std(sleeves[(i * 2 + 2) % 6], { roughness: 0.9 }), [0.4, 0.727 + i * 0.007, 0.02], [0, i * 0.23 - 0.2, 0]))
  den.add(tube(0.024, 0.026, 0.1, std('#f3e3c2', { emissive: '#ff9c4a', emissiveIntensity: 0.22 }), [0.62, 0.78, -0.09]))
  kit.fire([0.62, 0.855, -0.09], 1.15, den)

  let spin = 0
  let turning = false

  // music drifting out of the horn while a record plays

  const noteArt = paint(32, 32, c => {
    c.fillStyle = '#ffe2a0'
    c.fillRect(13, 5, 3, 18)
    c.fillRect(13, 5, 10, 4)
    c.fillRect(7, 20, 9, 7)
  })
  const floats = Array.from({ length: 5 }, (_, i) => {
    const s = live(new T.Sprite(new T.SpriteMaterial({ map: noteArt, transparent: true, opacity: 0, depthWrite: false })))
    s.scale.setScalar(0.1)
    den.add(s)
    return { s, at: i / 5 }
  })

  ticks.push((t, dt) => {
    spin += ((turning ? 1 : 0) - spin) * Math.min(1, dt * 2.4)
    platter.rotation.y -= dt * spin * 4.2
    arm.rotation.y += ((turning ? -0.62 : 0.05) - arm.rotation.y) * Math.min(1, dt * 3)
    arm.rotation.x = turning ? Math.sin(t * 9) * 0.004 : 0

    for (const f of floats) {
      f.at = (f.at + dt * 0.22) % 1
      f.s.position.set(0.02 + Math.sin(f.at * 7 + f.at * 3) * 0.09, 1.2 + f.at * 0.62, 0.28 + f.at * 0.2)
      f.s.material.opacity = spin * Math.sin(f.at * Math.PI) * 0.85
    }
  })

  // the corkboard over the tv

  const cork = paint(256, 160, (c, w, h) => {
    c.fillStyle = '#8f6238'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = ['#a5774a', '#7a5029', '#b98a58', '#694420'][i % 4]
      c.fillRect((i * 97) % w, (i * 61 + (i * i) % 37) % h, 1 + i % 3, 1 + i % 2)
    }
  })
  const board = new T.Group()
  board.position.set(leftX + 0.11, 2.36, 1.4)
  board.rotation.y = Math.PI / 2
  world.add(board)
  board.add(soft(1.2, 0.78, 0.045, 0.012, darkWood, [0, 0, 0]))
  board.add(mesh(new T.PlaneGeometry(1.1, 0.68), std('#fff', { map: cork, roughness: 1 }), [0, 0, 0.024]))

  const card = (w, h, color, at, turn, draw) => {
    const art = paint(64, Math.round(64 * h / w), (c, a, b) => {
      c.fillStyle = color
      c.fillRect(0, 0, a, b)
      draw(c, a, b)
    })
    board.add(mesh(new T.PlaneGeometry(w, h), std('#fff', { map: art, roughness: 0.95 }), [at[0], at[1], 0.028 + at[0] * 0.002 + 0.003], [0, 0, turn]))
    board.add(mesh(new T.SphereGeometry(0.013, 8, 6), std(['#b8402c', '#d9a441', '#4f8a58'][toys.length + Math.round(at[0] * 10 + 20) % 3] || '#b8402c', { roughness: 0.3 }), [at[0], at[1] + h / 2 - 0.025, 0.04]))
  }
  const lines = (c, color, from, n, gap, widths) => {
    c.fillStyle = color
    for (let i = 0; i < n; i++) c.fillRect(7, from + i * gap, widths[i % widths.length], 3)
  }

  card(0.27, 0.34, '#e4d7b0', [-0.37, 0.12], 0.05, c => {
    c.fillStyle = '#8a2a1c'
    c.fillRect(7, 10, 34, 6)
    for (let i = 0; i < 5; i++) {
      c.fillStyle = '#4a3a22'
      c.fillRect(7, 27 + i * 9, 5, 5)
      c.fillRect(16, 28 + i * 9, [36, 28, 40, 32, 24][i], 3)
    }
  })
  card(0.24, 0.19, '#b9c992', [-0.05, 0.2], -0.06, c => lines(c, '#2a3a1c', 13, 3, 11, [46, 38, 28]))
  card(0.24, 0.19, '#d9b36a', [-0.09, -0.1], 0.07, c => lines(c, '#4a2c10', 13, 3, 11, [40, 46, 22]))
  card(0.2, 0.2, '#c98a6a', [-0.4, -0.19], -0.08, c => lines(c, '#3c1a10', 14, 4, 11, [44, 34, 46, 20]))

  // a map of the cabin with things circled on it

  card(0.36, 0.42, '#d8cba0', [0.31, 0.02], -0.03, (c, w, h) => {
    c.strokeStyle = '#5a4426'
    c.lineWidth = 2
    c.strokeRect(9, 14, w - 18, h - 28)
    c.strokeStyle = '#a8321c'
    for (const [a, b] of [[18, 26], [42, 22], [30, 42], [46, 54], [17, 57]]) {
      c.beginPath()
      c.arc(a, b, 5, 0, 7)
      c.stroke()
    }
  })
  const yarn = new T.CatmullRomCurve3([new T.Vector3(-0.37, 0.26, 0.045), new T.Vector3(-0.2, 0.235, 0.05), new T.Vector3(-0.05, 0.27, 0.045), new T.Vector3(0.12, 0.19, 0.05), new T.Vector3(0.31, 0.2, 0.045)])
  board.add(mesh(new T.TubeGeometry(yarn, 30, 0.0035, 4), std('#a8321c', { roughness: 1 })))

  // a fence rail out in the grass with tin cans on it

  const range = new T.Group()
  range.position.set(...canSpot.at)
  range.rotation.y = canSpot.turn
  world.add(range)
  for (const s of [-1, 1]) log(0.065, 0.95, [s * 1.2, 0.4, 0], [0, 0, s * 0.04], range)
  log(0.07, 2.75, [0, 0.78, 0], [0, 0, Math.PI / 2 + 0.012], range)
  log(0.05, 2.6, [0, 0.36, 0.02], [0, 0, Math.PI / 2 - 0.05], range)

  const tins = ['#a8482c', '#c9a24a', '#4f7a58', '#8a9a94', '#b86a3a', '#5a7a8a'].map((color, i) => {
    const art = paint(64, 32, (c, w, h) => {
      px(c, '#9aa09a', 0, 0, w, h)
      px(c, color, 0, 5, w, 22)
      px(c, '#efe3c0', 0, 13, w, 5)
    })
    const can = live(new T.Group())
    can.add(tube(0.062, 0.062, 0.15, std('#fff', { map: art, roughness: 0.4, metalness: 0.25 }), [0, 0.075, 0], [0, 0, 0], 14))
    can.add(tube(0.056, 0.056, 0.004, std('#7c827c', { metalness: 0.6, roughness: 0.4 }), [0, 0.152, 0], [0, 0, 0], 14))
    const home = new T.Vector3(-1 + i * 2 / (canCount - 1), 0.85, 0)
    can.position.copy(home)
    range.add(can)
    return { can, home, v: new T.Vector3(), spin: new T.Vector3(), up: true, grow: 1 }
  })

  toy('cans', 'Shoot the tin cans', [2.9, 1.3, 0.6], [canSpot.at[0], 0.4, canSpot.at[2]])
  toys.at(-1).rotation.y = canSpot.turn
  toys.at(-1).updateMatrixWorld()

  ticks.push((t, dt) => {
    for (const c of tins) {
      if (c.up) {
        c.can.position.lerp(c.home, Math.min(1, dt * 20))
        c.can.rotation.set(0, c.can.rotation.y, 0)
        c.grow = Math.min(1, c.grow + dt * 7)
      } else {
        c.v.y -= dt * 9
        c.can.position.addScaledVector(c.v, dt)
        c.can.rotation.x += c.spin.x * dt
        c.can.rotation.z += c.spin.z * dt
        if (c.can.position.y < -0.6) c.grow = 0
      }
      c.can.scale.setScalar(Math.max(0.001, c.grow))
    }
  })

  // steam, sparkles and flashes for the things that react

  const puffs = Array.from({ length: 14 }, () => {
    const s = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#e8eee0', transparent: true, opacity: 0, depthWrite: false })))
    world.add(s)
    return { s, life: 9, v: new T.Vector3() }
  })

  const puff = (at, color, n, up, size) => {
    const free = puffs.filter(p => p.life > 1).slice(0, n)
    for (const p of free) {
      p.s.position.copy(at)
      p.s.material.color.set(color)
      p.life = -Math.random() * 0.4
      p.size = size
      p.v.set(Math.random() - 0.5, up * (0.7 + Math.random() * 0.6), Math.random() - 0.5)
    }
  }

  ticks.push((t, dt) => {
    for (const p of puffs) {
      p.life += dt * 0.8
      const k = p.life < 0 || p.life > 1 ? 0 : p.life
      if (k) p.s.position.addScaledVector(p.v, dt * 0.5)
      p.s.material.opacity = Math.sin(k * Math.PI) * 0.5
      p.s.scale.setScalar(p.size * (0.4 + k) || 0.001)
    }
  })

  // northern lights, for anyone who finds everything

  const aurora = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false,
    uniforms: { time: { value: 0 }, on: { value: 0 } },
    vertexShader: 'varying vec2 vUv; uniform float time; void main() { vUv = uv; vec3 p = position; p.z += sin(p.x * 0.32 + time * 0.22) * 1.5 + sin(p.x * 0.13 - time * 0.1) * 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform float time, on;
      void main() {
        float a = sin(vUv.x * 46.0 + time * 0.5 + sin(vUv.x * 13.0 - time * 0.3) * 2.0) * 0.5 + 0.5;
        float b = sin(vUv.x * 21.0 - time * 0.24) * 0.5 + 0.5;
        float low = smoothstep(0.0, 0.1 + b * 0.12, vUv.y);
        float tall = pow(1.0 - vUv.y, 1.5 + b);
        float ends = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
        vec3 col = mix(vec3(0.16, 0.95, 0.5), vec3(0.4, 0.28, 0.85), smoothstep(0.1, 0.8, vUv.y));
        gl_FragColor = vec4(col * (0.35 + a * 0.65), low * tall * ends * (0.3 + b * 0.5) * on);
      }`
  })
  const ribbons = live(new T.Group())
  for (const [x, y, z, turn, w, h] of [[-11, 1.5, -15, 0.56, 54, 13], [-15, 3, -19, 0.78, 60, 15]]) {
    const r = new T.Mesh(new T.PlaneGeometry(w, h, 90, 1), aurora)
    r.position.set(x, y, z)
    r.rotation.y = turn
    r.frustumCulled = false
    ribbons.add(r)
  }
  ribbons.visible = false
  world.add(ribbons)
  let lights = false

  ticks.push((t, dt) => {
    const u = aurora.uniforms
    u.time.value = t
    u.on.value += ((lights ? 1 : 0) - u.on.value) * (dt ? Math.min(1, dt * 0.8) : 1)
    ribbons.visible = u.on.value > 0.01
  })

  // the things already in the room

  const { guitar, chandelier, candles, hemi, sun, shade, lampLight, kettle, bear, shrooms } = parts
  let strum = 0
  let flash = 0
  let candle = 1
  let candleWant = 1
  let lamp = 1
  let lampWant = 1
  let nod = 0
  let swing = 0
  const hop = shrooms.map(() => 0)
  const lean = guitar.rotation.z
  const bearTurn = bear.rotation.y
  const tall = shrooms.map(s => s.scale.y)

  toy('guitar', 'Strum the guitar', [0.5, 1.25, 0.45], [2.95, 0.62, 1.12])
  toy('chandelier', 'Blow out the candles', [1.45, 0.5, 1.45], [0, 3.85, 1.35])
  toy('lamp', 'Switch the lamp', [0.42, 0.45, 0.42], [-1.52, 0.86, -1.05])
  toy('clock', 'Ask the clock', [0.46, 0.46, 0.2], [3.45, 3.12, -3.53])
  toy('window', 'Watch the storm', [1.05, 0.85, 0.2], [-3.25, 2, -3.62])
  toy('kettle', 'Check the kettle', [0.34, 0.36, 0.34], [kettle.x, kettle.y + 0.1, kettle.z])
  const b = bear.getWorldPosition(new T.Vector3())
  toy('bear', 'Pet the bear', [0.42, 0.34, 0.3], [b.x, b.y + 0.1, b.z])
  shrooms.forEach((s, i) => {
    toy('mushroom', 'Boop the mushrooms', [0.6, 0.5, 0.6], [s.position.x, s.position.y + 0.2, s.position.z])
    toys.at(-1).userData.which = i
  })

  ticks.push((t, dt) => {
    strum = Math.max(0, strum - dt * 1.4)
    guitar.rotation.z = lean + Math.sin(t * 30) * 0.012 * strum

    candle += (candleWant - candle) * Math.min(1, dt * 5)
    candles.intensity *= candle
    swing *= Math.exp(-dt * 0.7)
    chandelier.rotation.set(Math.sin(t * 2.3) * 0.09 * swing, 0, Math.cos(t * 2.1) * 0.07 * swing)

    lamp += (lampWant - lamp) * Math.min(1, dt * 12)
    shade.emissiveIntensity = 0.6 * lamp
    lampLight.intensity *= lamp

    // lightning: two quick flashes

    flash = Math.max(0, flash - dt * 1.5)
    const bolt = flash > 0.86 || flash > 0.6 && flash < 0.74 ? 1 : flash * 0.35
    hemi.intensity += bolt * 3.4
    sun.intensity += bolt * 5

    nod = Math.max(0, nod - dt * 0.8)
    bear.rotation.y = bearTurn + Math.sin(nod * 9) * 0.22 * nod

    shrooms.forEach((s, i) => {
      hop[i] = Math.max(0, hop[i] - dt * 1.5)
      s.scale.y = tall[i] * (1 + Math.sin(hop[i] * 16) * 0.32 * hop[i])
    })
  })

  return {
    toys,
    tins,
    range,

    set turning(v) { turning = v },
    get aurora() { return lights },
    set aurora(v) { lights = v },

    // what happens when something gets poked

    poke(id, which = 0) {
      if (id === 'guitar') strum = 1
      if (id === 'clock') puff(new T.Vector3(3.45, 3.2, -3.4), '#ffd98a', 4, 0.5, 0.3)
      if (id === 'window') flash = 1
      if (id === 'lamp') lampWant = 1 - lampWant
      if (id === 'kettle') puff(new T.Vector3(kettle.x - 0.12, kettle.y + 0.16, kettle.z), '#e8eee0', 9, 1.1, 0.34)
      if (id === 'bear') nod = 1
      if (id === 'mushroom') {
        hop[which] = 1
        puff(shrooms[which].position.clone().setY(0.15), '#a9f0b8', 6, 0.7, 0.2)
      }
      if (id === 'chandelier') {
        candleWant = 1 - candleWant
        swing = 1
        chandelier.traverse(o => {
          if (o !== chandelier && o.userData.live) o.visible = !!candleWant
        })
      }
    }
  }
}
