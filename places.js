// the corners of the cabin that aren't games: stove, bench, tv, shelf, journal and chair

import * as T from 'three'
import { paint, plaidArt, bear, pine } from './art.js'
import { surface } from './detail.js'
import { leaf as ivyLeaf, leafArt } from './leaves.js'

export function buildPlaces(kit, data) {
  const { world, ticks, rand, between, std, mesh, box, soft, tube, lathe, beam, log, fire, wood, darkWood, bark, cutEnd, brass, black, glow, live, sculpt, wallZ, leftX, H, peak } = kit
  const iron = std('#26211f', { roughness: 0.55, metalness: 0.45 })
  const steel = std('#9a9c98', { roughness: 0.3, metalness: 0.85 })
  const wool = std('#7c2c1c', { roughness: 1, kind: 'weave' })

  // wood stove on a stone hearth

  const sx = -0.85
  const hearth = new T.Group()
  hearth.position.set(sx, 0, wallZ)
  world.add(hearth)

  const tones = ['#5f574e', '#524a43', '#6d6358', '#474039', '#5a4f45', '#4f4c48'].map(c => std(c, { roughness: 0.95, kind: 'stone' }))
  const mortar = std('#17110e', { roughness: 1, kind: 'dirt' })
  const top = peak - 0.15
  hearth.add(box(1.9, H, 0.16, mortar, [0, H / 2, 0.1]))
  hearth.add(box(1.25, top - H, 0.16, mortar, [0, (H + top) / 2 - 0.25, 0.1]))

  // rows of rough stones, narrower above the wall line

  for (let y = 0.1; y < top - 0.4; y += 0.235) {
    const half = y < H ? 0.95 : 0.62
    let x = -half

    while (x < half - 0.08) {
      const w = Math.min(between(0.24, 0.46), half - x)
      const g = new T.SphereGeometry(0.5, 18, 12)
      const p = g.attributes.position
      const o = rand() * 20

      // square the ball off, then knock lumps into it

      for (let i = 0; i < p.count; i++) {
        const q = v => Math.sign(v) * Math.pow(Math.abs(v) * 2, 0.56) / 2
        const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)]
        const k = 1 + Math.sin(a * 7 + o) * Math.cos(b * 6 + o * 2) * 0.07 + Math.sin(a * 15 + b * 13 + o) * 0.035
        p.setXYZ(i, q(a) * k, q(b) * k, q(c) * (k + Math.sin(a * 9 + o * 3) * 0.12))
      }

      g.computeVertexNormals()
      const s = mesh(g, tones[Math.floor(rand() * tones.length)], [x + w / 2, y + between(-0.012, 0.012), 0.17 + between(0, 0.025)], [0, 0, between(-0.05, 0.05)])
      s.scale.set(w * 0.95, 0.222, between(0.14, 0.27))
      hearth.add(s)
      x += w
    }
  }

  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) hearth.add(soft(0.43, 0.1, 0.41, 0.035, tones[(i * 2 + j) % tones.length], [-0.88 + i * 0.44, 0.045, 0.36 + j * 0.42]))

  // mantel with a few things on it

  hearth.add(beam(2, 0.12, 0.36, darkWood, [0, 1.92, 0.34]))
  for (const s of [-1, 1]) hearth.add(beam(0.12, 0.26, 0.2, darkWood, [s * 0.78, 1.74, 0.28]))

  for (const [x, h] of [[-0.82, 0.17], [-0.68, 0.11], [0.84, 0.14]]) {
    hearth.add(tube(0.035, 0.035, 0.015, brass, [x, 1.99, 0.36]))
    hearth.add(tube(0.02, 0.022, h, std('#f0dfbd'), [x, 1.99 + h / 2, 0.36]))
    fire([x, 2.005 + h, 0.36], 1, hearth)
  }

  // a small carved bear

  const carving = sculpt('carved_bear', std('#4d2d16', { roughness: 0.6, kind: 'wood' }), [0.48, 1.985, 0.36], 0.25, 0.95, hearth)

  // the stove: feet, belly, top plate, door and pipe

  const stove = new T.Group()
  stove.position.set(0, 0.09, 0.82)
  hearth.add(stove)
  for (const x of [-0.31, 0.31]) for (const z of [-0.19, 0.19]) stove.add(mesh(new T.CylinderGeometry(0.035, 0.022, 0.2, 8), iron, [x, 0.1, z], [z * 0.6, 0, -x * 0.5]))
  stove.add(soft(0.82, 0.68, 0.56, 0.05, iron, [0, 0.53, 0]))
  stove.add(soft(0.94, 0.06, 0.66, 0.025, iron, [0, 0.89, 0]))
  stove.add(soft(0.9, 0.05, 0.62, 0.02, iron, [0, 0.21, 0]))
  stove.add(soft(0.6, 0.46, 0.05, 0.03, black, [0, 0.55, 0.285]))
  stove.add(tube(0.013, 0.013, 0.15, brass, [0.25, 0.55, 0.335]))
  for (let i = 0; i < 5; i++) stove.add(box(0.05, 0.016, 0.02, brass, [-0.14 + i * 0.07, 0.275, 0.29]))

  // hinges, rivets, an ash drawer and a damper

  for (const y of [0.4, 0.7]) {
    stove.add(soft(0.1, 0.035, 0.02, 0.006, iron, [-0.33, y, 0.3]))
    stove.add(tube(0.016, 0.016, 0.06, iron, [-0.305, y, 0.318], [0, 0, 0], 10))
  }

  for (const x of [-0.37, 0.37]) for (let i = 0; i < 7; i++) stove.add(mesh(new T.SphereGeometry(0.009, 8, 6), iron, [x, 0.26 + i * 0.09, 0.283]))
  for (let i = 0; i < 9; i++) stove.add(mesh(new T.SphereGeometry(0.008, 8, 6), iron, [-0.4 + i * 0.1, 0.905, 0.333]))

  stove.add(soft(0.36, 0.07, 0.03, 0.01, iron, [0, 0.225, 0.315]))
  stove.add(tube(0.008, 0.008, 0.12, brass, [0, 0.235, 0.345], [0, 0, Math.PI / 2], 8))
  for (const r of [[0.62, 0.48, 0.022], [0.5, 0.36, 0.03]]) for (const s of [-1, 1]) {
    stove.add(soft(r[0], 0.022, r[2], 0.006, iron, [0, 0.55 + s * r[1] / 2, 0.305]))
    stove.add(soft(0.022, r[1], r[2], 0.006, iron, [s * r[0] / 2, 0.55, 0.305]))
  }
  stove.add(soft(0.018, 0.36, 0.012, 0.004, iron, [0, 0.55, 0.322]))
  stove.add(tube(0.006, 0.006, 0.14, brass, [0.12, 1.28, -0.12], [0, 0, Math.PI / 2], 6))
  for (const [x, z] of [[-0.24, 0.1], [0.24, 0.1]]) stove.add(tube(0.15, 0.15, 0.012, iron, [x, 0.925, z], [0, 0, 0], 28))

  // the fire behind the glass is drawn fresh every frame

  const heat = { value: 1 }
  const blaze = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, heat },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float time, heat;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 p = vUv;
        float lick = noise(vec2(p.x * 5.0, p.y * 3.0 - time * 2.2)) * 0.6 + noise(vec2(p.x * 11.0, p.y * 6.0 - time * 3.6)) * 0.4;
        float tall = (0.55 + 0.4 * heat) * (1.0 - pow(abs(p.x - 0.5) * 1.9, 2.0));
        float f = smoothstep(0.0, 0.5, tall * (0.35 + lick) - p.y * 0.72);

        // glowing logs along the bottom

        float logs = smoothstep(0.2, 0.1, p.y + 0.03 * sin(p.x * 22.0));
        vec3 col = mix(vec3(0.12, 0.015, 0.0), vec3(2.6, 0.75, 0.1), f);
        col = mix(col, vec3(4.0, 2.4, 0.8), smoothstep(0.55, 1.0, f));
        col = mix(col, vec3(0.9, 0.16, 0.02) * (0.5 + noise(p * 20.0 + time * 0.2)), logs);
        gl_FragColor = vec4(col * (0.7 + 0.45 * heat), 1.0);
      }`
  })
  stove.add(live(new T.Mesh(new T.PlaneGeometry(0.46, 0.32), blaze)))
  stove.children.at(-1).position.set(0, 0.56, 0.313)

  // pipe through the roof, with a kettle keeping warm

  stove.add(tube(0.1, 0.1, 0.05, iron, [0, 0.94, -0.12]))
  stove.add(tube(0.082, 0.082, peak + 0.4, iron, [0, 0.9 + (peak + 0.4) / 2, -0.12]))
  for (const y of [1.6, 2.6, 3.7, peak]) stove.add(tube(0.092, 0.092, 0.035, iron, [0, y, -0.12]))
  stove.add(mesh(new T.ConeGeometry(0.2, 0.13, 20), iron, [0, peak + 1.46, -0.12]))
  const enamel = std('#3d5a45', { roughness: 0.3 })
  stove.add(lathe([[0, 0], [0.11, 0], [0.125, 0.04], [0.1, 0.13], [0.045, 0.165], [0.02, 0.17], [0.018, 0.19], [0, 0.195]], enamel, [-0.28, 0.92, 0.08]))
  stove.add(tube(0.012, 0.024, 0.13, enamel, [-0.4, 1.01, 0.08], [0, 0, 0.8]))
  stove.add(mesh(new T.TorusGeometry(0.09, 0.009, 6, 20, Math.PI), black, [-0.28, 1.06, 0.08]))

  // split logs waiting beside it

  for (let i = 0; i < 9; i++) log(0.05, 0.4, [0.78 + (i % 3) * 0.1 + Math.floor(i / 3) * 0.04, 0.14 + Math.floor(i / 3) * 0.092, 0.9], [Math.PI / 2, 0, 0], hearth)

  const glowLight = new T.PointLight('#ff8a35', 9, 7.5, 1.6)
  const emberBox = new Float32Array(26 * 3)
  const embers = Array.from({ length: 26 }, () => ({ age: 9, x: 0, z: 0, v: 1 }))
  const emberGeo = new T.BufferGeometry()
  emberGeo.setAttribute('position', new T.BufferAttribute(emberBox, 3))
  const sparks = live(new T.Points(emberGeo, new T.PointsMaterial({ color: '#ffb14a', size: 0.035, map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending })))
  sparks.frustumCulled = false
  stove.add(sparks)

  const stoke = () => {
    heat.value = 2.1
    for (const e of embers) Object.assign(e, { age: -Math.random() * 0.4, x: (Math.random() - 0.5) * 0.4, z: 0.33 + Math.random() * 0.15, v: 0.6 + Math.random() * 0.9 })
  }

  ticks.push((t, dt) => {
    blaze.uniforms.time.value = t
    heat.value += (1 - heat.value) * (1 - Math.exp(-dt * 0.9))
    glowLight.intensity = kit.dim() * 8 * heat.value * (1 + Math.sin(t * 9) * 0.07 + Math.sin(t * 17.3) * 0.06)

    embers.forEach((e, i) => {
      e.age += dt
      const on = e.age > 0 && e.age < 1.6
      emberBox[i * 3] = e.x + Math.sin(e.age * 6 + i) * 0.04
      emberBox[i * 3 + 1] = on ? 0.5 + e.age * e.v : -9
      emberBox[i * 3 + 2] = e.z + Math.max(0, e.age) * 0.15
    })
    emberGeo.attributes.position.needsUpdate = true
  })

  // smoke drifting off the chimney

  const puffs = []

  for (let i = 0; i < 7; i++) {
    const p = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#b9a48f', transparent: true, opacity: 0, depthWrite: false })))
    world.add(p)
    puffs.push(p)
  }

  ticks.push(t => puffs.forEach((p, i) => {
    const k = (t * 0.085 + i / puffs.length) % 1
    p.position.set(sx + Math.sin(k * 5 + i) * 0.18 + k * 0.9, peak + 1.75 + k * 2.3, wallZ + 0.7)
    p.scale.setScalar(0.5 + k * 1.7)
    p.material.opacity = Math.sin(k * Math.PI) * 0.17 * kit.dim()
  }))

  // red tartan, shared by the blankets

  const tartan = surface(new T.MeshStandardMaterial({ map: plaidArt(), roughness: 1, side: T.DoubleSide }), 'weave')

  // workbench, with the latest commits on the laptop

  const bx = 1.35
  const bench = new T.Group()
  bench.position.set(bx, 0, wallZ + 0.46)
  world.add(bench)
  bench.add(beam(2, 0.09, 0.72, wood, [0, 0.88, 0]))
  bench.add(beam(1.8, 0.05, 0.6, wood, [0, 0.24, 0]))
  bench.add(beam(1.9, 0.15, 0.05, darkWood, [0, 0.76, 0.3]))
  for (const x of [-0.9, 0.9]) for (const z of [-0.28, 0.28]) bench.add(beam(0.1, 0.84, 0.1, wood, [x, 0.42, z]))

  const screen = paint(640, 400, (x, w, h) => {
    x.fillStyle = '#1a0f0a'
    x.fillRect(0, 0, w, h)
    x.textBaseline = 'top'
    x.font = '700 24px "VCR OSD Mono", monospace'
    x.fillStyle = '#ffb257'
    x.fillText('git log', 26, 20)
    x.font = '700 18px "VCR OSD Mono", monospace'

    data.commits.recent.slice(0, 10).forEach((c, i) => {
      x.fillStyle = '#9fd27c'
      x.fillText(c.sha.slice(0, 7), 26, 66 + i * 32)
      x.fillStyle = '#f9ead0'
      x.fillText(c.text.length > 42 ? c.text.slice(0, 41) + '…' : c.text, 128, 66 + i * 32)
    })
  })
  const lit = (map, k = 0.9) => new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#fff', emissiveIntensity: k, roughness: 0.4 })
  const laptop = new T.Group()
  laptop.position.set(-0.3, 0.925, 0.02)
  laptop.rotation.y = 0.16
  laptop.add(soft(0.56, 0.02, 0.38, 0.008, steel, [0, 0.012, 0.04]))
  laptop.add(box(0.46, 0.004, 0.17, black, [0, 0.024, 0.01]))
  const lid = new T.Group()
  lid.position.set(0, 0.02, -0.15)
  lid.rotation.x = -0.2
  lid.add(soft(0.56, 0.36, 0.016, 0.007, steel, [0, 0.18, 0]))
  lid.add(mesh(new T.PlaneGeometry(0.52, 0.325), lit(screen), [0, 0.18, 0.0095]))
  laptop.add(lid)
  bench.add(laptop)

  // a peg for every day, brighter when more was committed

  const weeks = 9
  const board = new T.Group()
  board.position.set(0.5, 0.925, -0.12)
  board.rotation.set(-0.22, -0.12, 0)
  board.add(soft(0.62, 0.46, 0.035, 0.012, darkWood, [0, 0.23, 0]))
  const newest = data.commits.live ? new Date().toLocaleDateString('en-CA') : Object.keys(data.commits.days).sort().at(-1)
  const end = new Date(newest + 'T12:00:00Z')
  const pegs = ['#1f3324', '#3f7048', '#74ad5a', '#cdec86'].map((c, i) => std(c, { emissive: c, emissiveIntensity: i * 0.22, roughness: 0.5 }))

  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(end - (weeks * 7 - 1 - i) * 864e5).toISOString().slice(0, 10)
    const n = data.commits.days[d] || 0
    const level = n === 0 ? 0 : n < 4 ? 1 : n < 10 ? 2 : 3
    board.add(tube(0.02, 0.022, level ? 0.035 : 0.014, pegs[level], [-0.24 + Math.floor(i / 7) * 0.06, 0.4 - (i % 7) * 0.056, 0.022], [Math.PI / 2, 0, 0], 8))
  }

  bench.add(board)

  // a vise, a half-built toy station and some shavings

  bench.add(soft(0.1, 0.1, 0.16, 0.015, iron, [0.88, 0.98, 0.26]))
  bench.add(soft(0.14, 0.12, 0.04, 0.01, iron, [0.88, 1, 0.4]))
  bench.add(tube(0.01, 0.01, 0.22, steel, [0.88, 0.97, 0.46], [0, 0, Math.PI / 2], 8))
  bench.add(tube(0.045, 0.04, 0.1, enamel, [0.22, 0.975, 0.2]))
  for (let i = 0; i < 4; i++) bench.add(tube(0.006, 0.006, 0.19, std(['#e2683c', '#e8c24a', '#79d6e6', '#f9ead0'][i]), [0.2 + i * 0.014, 1.05, 0.2 + (i % 2) * 0.02], [between(-0.2, 0.2), 0, between(-0.25, 0.25)], 6))
  for (let i = 0; i < 9; i++) bench.add(mesh(new T.TorusGeometry(0.018, 0.004, 4, 9, 4.6), cutEnd, [between(-0.85, 0.85), 0.935, between(0.1, 0.32)], [Math.PI / 2, 0, rand() * 6]))

  // slatted crates under the bench, full of rags and paint tins

  const tin = std('#6b675e', { metalness: 0.75, roughness: 0.45 })

  for (const [x, c, turn] of [[-0.56, '#4a3320', 0.04], [0, '#5a3d24', -0.05], [0.56, '#3d2a1b', 0.02]]) {
    const crate = new T.Group()
    const slat = std(c, { roughness: 0.85, kind: 'wood' })
    crate.position.set(x, 0.265, 0.03)
    crate.rotation.y = turn
    crate.add(box(0.4, 0.02, 0.36, darkWood, [0, 0.012, 0]))

    for (let i = 0; i < 3; i++) {
      const y = 0.045 + i * 0.088
      for (const s of [-1, 1]) {
        crate.add(beam(0.43, 0.07, 0.013, slat, [between(-0.003, 0.003), y, s * 0.19], [0, 0, between(-0.012, 0.012)]))
        crate.add(beam(0.013, 0.07, 0.38, slat, [s * 0.208, y, 0]))
      }
      for (const s of [-1, 1]) crate.add(mesh(new T.SphereGeometry(0.005, 6, 5), iron, [s * 0.185, y, 0.198]))
    }

    for (const a of [-1, 1]) for (const b of [-1, 1]) crate.add(beam(0.03, 0.255, 0.03, darkWood, [a * 0.188, 0.135, b * 0.168]))

    for (let i = 0; i < 4; i++) {
      const px = -0.13 + i * 0.088
      const pz = between(-0.06, 0.1)
      if ((i + x * 10 | 0) % 2) {
        crate.add(tube(0.042, 0.042, 0.24, tin, [px, 0.14, pz], [0, 0, 0], 20))
        crate.add(mesh(new T.TorusGeometry(0.041, 0.004, 6, 22), tin, [px, 0.26, pz], [Math.PI / 2, 0, 0]))
      } else {
        const rag = soft(0.1, 0.22, 0.17, 0.035, std(['#6b5a43', '#4b4a3a', '#5a3326', '#75664f'][i], { roughness: 1, kind: 'weave' }), [px, 0.13, pz], [between(-0.1, 0.1), between(-0.4, 0.4), between(-0.16, 0.16)])
        crate.add(rag)
      }
    }

    bench.add(crate)
  }


  // task lamp, shining on the laptop

  const neck = new T.CatmullRomCurve3([new T.Vector3(-0.82, 0.93, -0.1), new T.Vector3(-0.86, 1.2, -0.12), new T.Vector3(-0.72, 1.46, -0.04), new T.Vector3(-0.54, 1.4, 0.06)])
  bench.add(tube(0.075, 0.085, 0.025, iron, [-0.82, 0.935, -0.1]))
  bench.add(mesh(new T.TubeGeometry(neck, 24, 0.011, 7), iron))
  const hood = mesh(new T.CylinderGeometry(0.03, 0.1, 0.14, 20, 1, true), std('#211b18', { roughness: 0.4, metalness: 0.4, side: T.DoubleSide }), [-0.5, 1.36, 0.08], [0.25, 0, 0.45])
  bench.add(hood)
  bench.add(mesh(new T.SphereGeometry(0.038, 14, 10), std('#ffe2ae', { emissive: '#ffb45a', emissiveIntensity: 2 }), [-0.478, 1.32, 0.092]))

  // red toolbox

  const red = std('#5c1a12', { roughness: 0.45, metalness: 0.3 })
  bench.add(soft(0.4, 0.17, 0.2, 0.015, red, [0.62, 0.71, 0.5]))
  bench.children.at(-1).position.set(0.55, 1.01, 0.18)
  bench.add(tube(0.01, 0.01, 0.22, steel, [0.55, 1.14, 0.18], [0, 0, Math.PI / 2], 8))
  for (const s of [-1, 1]) bench.add(box(0.03, 0.04, 0.008, brass, [0.55 + s * 0.11, 1.04, 0.283]))

  // spindle-back chair pulled out from the bench

  const seat = new T.Group()
  seat.position.set(bx - 0.5, 0, wallZ + 1.3)
  seat.rotation.y = 2.75
  world.add(seat)
  seat.add(soft(0.44, 0.045, 0.42, 0.02, wood, [0, 0.46, 0]))
  for (const x of [-0.16, 0.16]) for (const z of [-0.15, 0.15]) seat.add(mesh(new T.CylinderGeometry(0.018, 0.014, 0.47, 8), wood, [x * 1.12, 0.23, z * 1.12], [z * 0.75, 0, -x * 0.75]))
  for (let i = 0; i < 6; i++) seat.add(tube(0.008, 0.01, 0.48, wood, [-0.16 + i * 0.064, 0.71, -0.21], [-0.14, 0, 0], 6))
  const bend = new T.CatmullRomCurve3([new T.Vector3(-0.2, 0.47, -0.17), new T.Vector3(-0.2, 0.82, -0.24), new T.Vector3(0, 0.97, -0.27), new T.Vector3(0.2, 0.82, -0.24), new T.Vector3(0.2, 0.47, -0.17)])
  seat.add(mesh(new T.TubeGeometry(bend, 28, 0.014, 7), wood))

  // kindling basket and fire tools by the hearth

  const wicker = std('#6b4a2a', { roughness: 1 })
  const bx2 = sx - 1.22
  for (let i = 0; i < 7; i++) world.add(mesh(new T.TorusGeometry(0.15 + i * 0.006, 0.018, 6, 24), wicker, [bx2, 0.03 + i * 0.037, wallZ + 1.25], [Math.PI / 2, 0, 0]))
  for (let i = 0; i < 9; i++) log(0.022, 0.46, [bx2 + between(-0.08, 0.08), 0.32, wallZ + 1.25 + between(-0.08, 0.08)], [between(-0.3, 0.3), 0, between(-0.3, 0.3)])
  for (let i = 0; i < 3; i++) {
    world.add(tube(0.008, 0.008, 0.78, iron, [bx2 + 0.02 + i * 0.07, 0.45, wallZ + 0.75], [0.08, 0, (i - 1) * 0.07], 6))
    world.add(mesh(new T.TorusGeometry(0.025, 0.007, 6, 14), iron, [bx2 + 0.02 + i * 0.07 - (i - 1) * 0.028, 0.86, wallZ + 0.782]))
  }
  world.add(tube(0.13, 0.14, 0.02, iron, [bx2 + 0.09, 0.05, wallZ + 0.75]))

  // tool wall: one tool for each language and engine

  const wall = new T.Group()
  wall.position.set(bx, 2.02, wallZ + 0.1)
  world.add(wall)
  for (let i = 0; i < 5; i++) wall.add(beam(2.06, 0.255, 0.04, darkWood, [0, -0.52 + i * 0.26, 0]))
  for (const s of [-1, 1]) wall.add(beam(0.08, 1.36, 0.07, wood, [s * 1.03, 0, 0.01]))
  wall.add(beam(2.2, 0.08, 0.09, wood, [0, 0.7, 0.01]))

  const grip = (w, h, pos, rot, at) => at.add(soft(w, h, 0.03, 0.012, wood, pos, rot))
  const makers = {
    axe(g) {
      grip(0.035, 0.42, [0, 0, 0], [0, 0, 0], g)
      const s = new T.Shape([[-0.03, 0.05], [0.12, 0.09], [0.14, 0], [0.12, -0.09], [-0.03, -0.05]].map(p => new T.Vector2(...p)))
      g.add(mesh(new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), steel, [0, 0.14, 0]))
    },
    hammer(g) {
      grip(0.035, 0.36, [0, -0.03, 0], [0, 0, 0], g)
      g.add(soft(0.2, 0.065, 0.05, 0.012, steel, [0, 0.16, 0.005]))
    },
    saw(g) {
      const s = new T.Shape()
      s.moveTo(-0.14, 0.1)
      s.lineTo(0.22, 0.04)
      s.lineTo(0.22, -0.02)
      for (let i = 0; i < 12; i++) {
        s.lineTo(0.22 - i * 0.03 - 0.015, -0.045 - i * 0.0035)
        s.lineTo(0.19 - i * 0.03, -0.022 - i * 0.0035)
      }
      g.add(mesh(new T.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false }), steel, [0.02, 0.03, 0.005]))
      g.add(mesh(new T.TorusGeometry(0.06, 0.02, 8, 18), wood, [-0.17, 0.04, 0.01]))
    },
    chisel(g) {
      g.add(tube(0.02, 0.026, 0.17, wood, [0, 0.1, 0.01]))
      g.add(box(0.032, 0.2, 0.01, steel, [0, -0.08, 0.01]))
      g.add(tube(0.027, 0.027, 0.02, brass, [0, 0.02, 0.01]))
    },
    wrench(g) {
      g.add(soft(0.036, 0.3, 0.02, 0.008, steel, [0, -0.02, 0]))
      g.add(mesh(new T.TorusGeometry(0.045, 0.018, 8, 18, 4.6), steel, [0, 0.16, 0.005], [0, 0, 2.4]))
      g.add(mesh(new T.TorusGeometry(0.03, 0.014, 8, 18), steel, [0, -0.19, 0.005]))
    },
    square(g) {
      g.add(box(0.04, 0.34, 0.012, steel, [-0.08, 0, 0]))
      g.add(box(0.22, 0.04, 0.03, wood, [0.02, -0.16, 0.005]))
    },
    plane(g) {
      g.add(soft(0.28, 0.07, 0.07, 0.012, wood, [0, -0.04, 0.02]))
      g.add(mesh(new T.SphereGeometry(0.026, 12, 8), darkWood, [-0.1, 0.025, 0.025]))
      g.add(soft(0.03, 0.1, 0.03, 0.012, darkWood, [0.08, 0.04, 0.025], [0, 0, -0.35]))
      g.add(box(0.012, 0.1, 0.05, steel, [0, 0.02, 0.025], [0, 0, 0.5]))
    },
    brush(g) {
      g.add(tube(0.012, 0.018, 0.2, wood, [0, 0.08, 0.01]))
      g.add(soft(0.08, 0.05, 0.025, 0.006, brass, [0, -0.03, 0.01]))
      g.add(soft(0.075, 0.1, 0.02, 0.006, std('#e9d3a2'), [0, -0.1, 0.01]))
    },
    drill(g) {
      g.add(mesh(new T.TorusGeometry(0.07, 0.011, 8, 18, Math.PI), steel, [0.015, 0.04, 0.01], [0, 0, -Math.PI / 2]))
      g.add(tube(0.011, 0.011, 0.24, steel, [0.015, -0.07, 0.01]))
      g.add(mesh(new T.SphereGeometry(0.032, 12, 8), wood, [0.015, 0.14, 0.01]))
      g.add(tube(0.016, 0.016, 0.05, wood, [0.086, 0.04, 0.01]))
    },
    pliers(g) {
      for (const s of [-1, 1]) {
        g.add(soft(0.022, 0.2, 0.018, 0.008, std('#b5351f', { roughness: 0.5 }), [s * 0.035, -0.07, 0.005], [0, 0, s * 0.17]))
        g.add(soft(0.026, 0.09, 0.02, 0.006, steel, [s * 0.013, 0.08, 0.005], [0, 0, s * -0.1]))
      }
      g.add(tube(0.017, 0.017, 0.03, steel, [0, 0.03, 0.01], [Math.PI / 2, 0, 0]))
    }
  }

  const plate = name => paint(256, 64, (x, w, h) => {
    x.fillStyle = '#e6c58c'
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#2b140a'
    x.font = `700 ${name.length > 9 ? 29 : 36}px "VCR OSD Mono", sans-serif`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(name, w / 2, h / 2 + 2)
  })

  const hung = [['C++', 'axe'], ['GDScript', 'hammer'], ['JavaScript', 'saw'], ['GML', 'chisel'], ['GLSL', 'brush'], ['Godot', 'wrench'], ['GameMaker', 'plane'], ['raylib', 'drill'], ['Blender', 'square'], ['Git', 'pliers']]

  hung.forEach(([name, kind], i) => {
    const g = new T.Group()
    g.position.set(-0.82 + (i % 5) * 0.41, i < 5 ? 0.39 : -0.24, 0.045)
    makers[kind](g)
    wall.add(g)
    wall.add(mesh(new T.PlaneGeometry(0.3, 0.075), new T.MeshStandardMaterial({ map: plate(name), roughness: 0.8 }), [g.position.x, g.position.y - 0.27, 0.03]))
  })

  // bookcase of inspirations along the left wall

  const bc = new T.Group()
  bc.position.set(leftX + 0.27, 0, -0.15)
  bc.rotation.y = Math.PI / 2
  world.add(bc)

  // back boards, each a little different, with gaps between

  const backs = [darkWood, surface(new T.MeshStandardMaterial({ map: darkWood.map, color: '#b59a86', roughness: 0.8 }), 'wood')]
  for (let i = 0; i < 11; i++) bc.add(beam(0.117, 2.06, 0.022, backs[i % 3 ? 0 : 1], [-0.6 + i * 0.12, 1.05, -0.165 - (i % 2) * 0.005]))

  for (const s of [-1, 1]) {
    bc.add(beam(0.05, 2.1, 0.36, wood, [s * 0.665, 1.05, 0]))

    // the outside of each end has a sunken panel in a raised frame

    const out = s * 0.696
    for (const z of [-0.15, 0.15]) bc.add(beam(0.018, 2.0, 0.05, wood, [out, 1.06, z]))
    for (const y of [0.14, 1.06, 2.02]) bc.add(beam(0.018, 0.08, 0.27, wood, [out, y, 0]))

    // front posts with grooves cut down them

    bc.add(beam(0.075, 2.02, 0.03, wood, [s * 0.655, 1.07, 0.19]))
    for (const x of [-0.018, 0, 0.018]) bc.add(box(0.005, 1.72, 0.004, darkWood, [s * 0.655 + x, 1.1, 0.2055]))
    for (const y of [0.2, 2.0]) bc.add(beam(0.085, 0.06, 0.04, darkWood, [s * 0.655, y, 0.192]))
  }

  // shelves with a rounded lip, a shadow line under it, and pegs underneath

  for (const y of [0.1, 0.6, 1.1, 1.58, 2.1]) {
    bc.add(beam(1.3, 0.036, 0.36, wood, [0, y + 0.004, 0]))
    bc.add(soft(1.25, 0.05, 0.03, 0.012, wood, [0, y, 0.188]))
    bc.add(box(1.24, 0.008, 0.02, darkWood, [0, y - 0.03, 0.182]))
    if (y > 0.2 && y < 2) for (const s of [-1, 1]) for (const z of [-0.11, 0.11]) bc.add(tube(0.008, 0.008, 0.03, brass, [s * 0.63, y - 0.024, z], [0, 0, Math.PI / 2], 8))
  }

  // stepped crown, carved teeth along it, and a heavy base

  bc.add(soft(1.46, 0.035, 0.44, 0.01, wood, [0, 2.135, 0.015]))
  bc.add(soft(1.42, 0.03, 0.42, 0.012, darkWood, [0, 2.105, 0.012]))
  bc.add(soft(1.38, 0.04, 0.4, 0.014, wood, [0, 2.072, 0.01]))
  for (let i = 0; i < 27; i++) bc.add(box(0.026, 0.026, 0.016, wood, [-0.65 + i * 0.05, 2.036, 0.205]))
  bc.add(soft(1.42, 0.1, 0.42, 0.012, darkWood, [0, 0.05, 0.008]))
  bc.add(soft(1.38, 0.022, 0.41, 0.01, wood, [0, 0.11, 0.01]))

  // iron corners

  for (const s of [-1, 1]) for (const y of [0.16, 1.1, 2.0]) {
    bc.add(soft(0.07, 0.07, 0.006, 0.002, black, [s * 0.655, y === 1.1 ? y : y, 0.2125]))
    for (const [a, b] of [[-0.022, -0.022], [0.022, 0.022], [-0.022, 0.022], [0.022, -0.022]]) bc.add(mesh(new T.SphereGeometry(0.0055, 8, 6), brass, [s * 0.655 + a, y + b, 0.2155]))
  }

  // worn cloth or leather, rubbed pale at the ends and along the hinges

  const worn = (x, w, h, back, seed) => {
    let s = seed * 7919 + 3
    const r = () => (s = s * 16807 % 2147483647) / 2147483647
    x.fillStyle = back
    x.fillRect(0, 0, w, h)

    for (let i = 0; i < 200; i++) {
      x.fillStyle = r() > 0.5 ? `rgba(0,0,0,${r() * 0.16})` : `rgba(255,225,180,${r() * 0.07})`
      x.fillRect(r() * w, r() * h, 1 + r() * 9, 1 + r() * 24)
    }

    const round = x.createLinearGradient(0, 0, w, 0)
    round.addColorStop(0, '#000000a8')
    round.addColorStop(0.16, '#00000020')
    round.addColorStop(0.42, '#ffe9c830')
    round.addColorStop(0.8, '#00000024')
    round.addColorStop(1, '#000000a8')
    x.fillStyle = round
    x.fillRect(0, 0, w, h)

    for (let i = 0; i < 130; i++) {
      const end = r() > 0.5
      const d = Math.pow(r(), 3) * h * 0.1
      x.fillStyle = `rgba(214,178,128,${0.1 + r() * 0.34})`
      x.fillRect(r() * w, end ? h - d - 3 : d, 1 + r() * 5, 1 + r() * 3)
    }

    for (let i = 0; i < 9; i++) {
      x.strokeStyle = `rgba(225,195,150,${0.08 + r() * 0.2})`
      x.lineWidth = 0.7 + r()
      x.beginPath()
      const [a, b] = [r() * w, r() * h]
      x.moveTo(a, b)
      x.lineTo(a + (r() - 0.5) * 26, b + (r() - 0.5) * 60)
      x.stroke()
    }
  }

  // small gold flower pressed into the cover

  const stamp = (x, a, b, r) => {
    for (let i = 0; i < 8; i++) {
      x.save()
      x.translate(a, b)
      x.rotate(i * Math.PI / 4)
      x.beginPath()
      x.ellipse(0, r * 0.62, r * (i % 2 ? 0.12 : 0.22), r * 0.4, 0, 0, 7)
      x.fill()
      x.restore()
    }
    x.beginPath()
    x.arc(a, b, r * 0.16, 0, 7)
    x.fill()
  }

  const spine = (title, back, ink) => paint(128, 512, (x, w, h) => {
    worn(x, w, h, back, title.length)
    x.fillStyle = x.strokeStyle = ink
    x.globalAlpha = 0.9
    for (const y of [20, 28, h - 30, h - 22]) x.fillRect(6, y, w - 12, y === 20 || y === h - 22 ? 4 : 2)
    for (const y of [56, h - 58]) stamp(x, w / 2, y, 19)
    x.lineWidth = 2
    x.strokeRect(14, 88, w - 28, h - 178)
    x.globalAlpha = 1
    x.translate(w / 2, h / 2)
    x.rotate(Math.PI / 2)
    x.font = `700 ${title.length > 14 ? 35 : 45}px "VCR OSD Mono", sans-serif`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.shadowColor = '#000000a0'
    x.shadowOffsetX = x.shadowOffsetY = 2
    x.fillText(title, 0, 2, h - 190)
  })

  // the unnamed ones get gold tooling, and some get a paper or leather label

  const oldSpine = (back, seed) => paint(96, 512, (x, w, h) => {
    worn(x, w, h, back, seed)
    x.fillStyle = x.strokeStyle = '#b8924a'
    x.globalAlpha = 0.72
    const bands = [0.14, 0.32, 0.68, 0.86]

    for (const k of bands) for (const d of [-13, 13]) x.fillRect(5, h * (1 - k) + d, w - 10, 2)

    const label = seed % 3
    if (label < 2) {
      x.globalAlpha = 0.95
      x.fillStyle = label ? '#c9b88c' : '#2a0f0a'
      x.fillRect(5, h * 0.36, w - 10, h * 0.11)
      x.fillStyle = x.strokeStyle = label ? '#33210f' : '#c79b4c'
      x.lineWidth = 2
      x.strokeRect(9, h * 0.36 + 4, w - 18, h * 0.11 - 8)
      for (let i = 0; i < 3; i++) x.fillRect(w / 2 - 22 + i * 4, h * 0.385 + i * 12, 44 - i * 8, 4)
      x.fillStyle = '#b8924a'
      x.globalAlpha = 0.72
    }
    for (const k of seed % 2 ? [0.07, 0.23, 0.77, 0.93] : [0.23, 0.5, 0.77]) if (label > 1 || Math.abs(k - 0.585) > 0.1) stamp(x, w / 2, h * (1 - k), 15)
  })

  // page edges: hundreds of thin lines, browner toward the outside

  const leavesArt = paint(128, 256, (x, w, h) => {
    x.fillStyle = '#b5a379'
    x.fillRect(0, 0, w, h)
    for (let i = 0; i < w; i += 1.5) {
      x.fillStyle = `rgba(${rand() > 0.5 ? '60,40,20' : '240,225,185'},${rand() * 0.34})`
      x.fillRect(i, 0, 1, h)
    }
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(90,60,25,${rand() * 0.13})`
      x.fillRect(rand() * w, rand() * h, 4 + rand() * 24, 4 + rand() * 40)
    }
  })

  const named = [
    [['Elden Ring', '#2d2a1c', '#e3bb55'], ['3D drawn as text', '#141414', '#e0565f']],
    [['Red Dead 2', '#8f1d15', '#f7dfb0'], ['Puppet Combo', '#1c1a2c', '#e8e3d2'], ['God of War', '#3c4a52', '#e9e2cf']],
    [['Wordle', '#4f8a4c', '#fff6e0'], ['Travle', '#2f6378', '#fff6e0'], ['Elementle', '#b98a24', '#26180c']]
  ]
  const hides = ['#5d2415', '#37422a', '#7a5d2e', '#2c2822', '#6b3a1b', '#42281a', '#4a3a28', '#6a3024', '#26333a', '#54202a']
  const plainBooks = hides.map(c => std(c, { roughness: 0.75, kind: 'leather' }))
  const backsOf = hides.map((c, i) => [0, 1].map(k => surface(new T.MeshStandardMaterial({ map: oldSpine(c, i * 2 + k + 1), roughness: 0.66 }), 'leather')))
  const pages = std('#ffffff', { map: leavesArt, roughness: 1 })

  const book = (x, y, w, h, mat, face, lean = 0, deep = 0.215, into = 0) => {
    const one = new T.Group()
    one.position.set(x, y, 0.012 - into)
    one.rotation.z = lean

    // boards a touch bigger than the pages, so there's a lip to see

    for (const s of [-1, 1]) one.add(soft(0.0065, h, deep, 0.0025, mat, [s * (w / 2 - 0.003), h / 2, 0]))
    one.add(box(w - 0.012, h - 0.02, deep - 0.016, pages, [0, h / 2, -0.004]))

    // rounded spine, with cords under the leather

    const round = (r, tall, flat) => {
      const g = new T.CylinderGeometry(r, r, tall, 14, 1, true, -Math.PI / 2, Math.PI)
      g.scale(1, 1, flat)
      return g
    }
    one.add(mesh(round(w / 2, h, 0.46), face, [0, h / 2, deep / 2 - 0.002]))
    for (const k of w > 0.08 ? [0.05, 0.95] : [0.14, 0.32, 0.68, 0.86]) one.add(mesh(new T.TorusGeometry(w / 2 - 0.0005, 0.0034, 6, 14, Math.PI), mat, [0, h * k, deep / 2 - 0.002], [Math.PI / 2, 0, 0]))

    // striped cloth where the pages meet the spine

    for (const k of [0.004, h - 0.006]) one.add(mesh(round(w / 2 - 0.004, 0.007, 0.36), k < 0.1 ? plainBooks[0] : pages, [0, k, deep / 2 - 0.004]))
    for (const o of one.children) if (o.geometry.type === 'TorusGeometry') o.scale.set(1, 0.47, 1)
    bc.add(one)
    return one
  }

  named.forEach((row, r) => {
    const y = [1.605, 1.125, 0.625][r]
    let x = -0.58

    for (const [title, back, ink] of row) {
      const h = between(0.37, 0.41)
      book(x + 0.05, y, 0.094, h, std(back, { roughness: 0.75, kind: 'leather' }), surface(new T.MeshStandardMaterial({ map: spine(title, back, ink), roughness: 0.62 }), 'leather'), 0, 0.235)
      x += 0.102
    }

    // pushed in to different depths, with a few that slumped over

    const end = r === 0 ? 0.12 : r === 1 ? 0.2 : 0.46
    let tilt = 0

    while (x < end) {
      const w = between(0.032, 0.066)
      const h = between(0.25, 0.385)
      const c = Math.floor(rand() * hides.length)
      const last = x + w + 0.05 > end
      tilt = last ? 0.17 : 0
      book(x + w / 2 + (last ? h * 0.085 : 0), y + (last ? w * 0.08 : 0), w, h, plainBooks[c], backsOf[c][rand() > 0.5 ? 1 : 0], tilt, between(0.17, 0.225), between(0, 0.032))
      x += w + 0.003
    }
  })

  // a sword in a stone, a toy horse and a letter tile

  const sword = new T.Group()
  const boulder = new T.IcosahedronGeometry(0.095, 5)
  const bo = boulder.attributes.position

  for (let i = 0; i < bo.count; i++) {
    const [a, b, c] = [bo.getX(i) * 30, bo.getY(i) * 30, bo.getZ(i) * 30]
    const k = 1 + Math.sin(a + 1) * Math.cos(b * 1.3) * 0.13 + Math.sin(c * 2.1 + a) * 0.07 + Math.sin(a * 4 + b * 5) * 0.025
    bo.setXYZ(i, bo.getX(i) * k * 1.12, bo.getY(i) * k * 0.72, bo.getZ(i) * k)
  }

  boulder.computeVertexNormals()
  sword.add(mesh(boulder, std('#5b5a55', { kind: 'stone' }), [0, 0.055, 0]))

  // moss on top, and cracks running from the blade

  const moss = std('#3c4a22', { roughness: 1, kind: 'knit' })
  for (let i = 0; i < 16; i++) {
    const a = rand() * 6.28
    const r = between(0.02, 0.075)
    const m = mesh(new T.SphereGeometry(between(0.01, 0.022), 9, 6), moss, [Math.cos(a) * r, 0.118 - r * 0.5, Math.sin(a) * r])
    m.scale.y = 0.42
    sword.add(m)
  }

  // a blade with a ridge, a curved guard, a wrapped grip

  const edgeShape = new T.Shape([[-0.013, 0], [0, 0.0042], [0.013, 0], [0, -0.0042]].map(p => new T.Vector2(...p)))
  const blade = new T.ExtrudeGeometry(edgeShape, { depth: 0.185, bevelEnabled: false })
  blade.rotateX(-Math.PI / 2)
  sword.add(mesh(blade, std('#b9bcc0', { metalness: 0.9, roughness: 0.26 }), [0, 0.1, 0]))
  const guard = new T.CatmullRomCurve3([[-0.058, 0.272], [-0.036, 0.283], [0, 0.287], [0.036, 0.283], [0.058, 0.272]].map(([a, b]) => new T.Vector3(a, b, 0)))
  sword.add(mesh(new T.TubeGeometry(guard, 20, 0.0068, 8), brass))
  for (const s of [-1, 1]) sword.add(mesh(new T.SphereGeometry(0.0105, 12, 9), brass, [s * 0.06, 0.271, 0]))
  sword.add(tube(0.0085, 0.0095, 0.072, darkWood, [0, 0.326, 0], [0, 0, 0], 12))
  for (let i = 0; i < 9; i++) sword.add(mesh(new T.TorusGeometry(0.0095, 0.0019, 6, 16), black, [0, 0.297 + i * 0.0074, 0], [Math.PI / 2 + 0.2, 0, 0]))
  sword.add(lathe([[0, 0], [0.009, 0.002], [0.016, 0.011], [0.016, 0.018], [0.008, 0.026], [0, 0.028]], brass, [0, 0.362, 0]))
  sword.rotation.set(0.04, 0.5, -0.07)
  sword.position.set(0.4, 1.602, 0.05)
  bc.add(sword)

  // a carved rocking horse, worn smooth

  const horse = new T.Group()
  const oak = std('#8a5a30', { roughness: 0.5, kind: 'wood' })
  const mane = std('#3a2212', { roughness: 0.95, kind: 'weave' })
  const lump = (r, scale, at, turn = [0, 0, 0], mat = oak) => {
    const m = mesh(new T.SphereGeometry(r, 22, 16), mat, at, turn)
    m.scale.set(...scale)
    horse.add(m)
  }
  const bone = (pts, r1, r2, mat = oak) => {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)))
    const g = new T.TubeGeometry(curve, 18, 1, 12)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const k = Math.floor(i / 13) / 18
      const c = curve.getPointAt(k)
      const r = r1 + (r2 - r1) * k
      p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r)
    }
    g.computeVertexNormals()
    horse.add(mesh(g, mat))
  }
  lump(0.05, [1.7, 0.86, 0.76], [0, 0.165, 0])
  lump(0.046, [1, 1.05, 0.84], [-0.055, 0.172, 0])
  lump(0.042, [0.95, 1.1, 0.84], [0.055, 0.172, 0])
  bone([[0.062, 0.18, 0], [0.09, 0.225, 0], [0.104, 0.268, 0]], 0.034, 0.022)
  lump(0.026, [1.15, 0.95, 0.8], [0.114, 0.275, 0], [0, 0, -0.5])
  bone([[0.12, 0.272, 0], [0.142, 0.255, 0], [0.158, 0.24, 0]], 0.019, 0.0145)
  lump(0.0155, [1, 0.95, 0.9], [0.158, 0.24, 0])
  for (const s of [-1, 1]) {
    horse.add(mesh(new T.ConeGeometry(0.0075, 0.026, 8), oak, [0.1, 0.303, s * 0.012], [s * 0.2, 0, 0.2]))
    horse.add(mesh(new T.SphereGeometry(0.0036, 8, 6), black, [0.13, 0.277, s * 0.0195]))
    bone([[0.062, 0.16, s * 0.022], [0.08, 0.11, s * 0.028], [0.092, 0.052, s * 0.03]], 0.02, 0.0095)
    bone([[-0.062, 0.165, s * 0.022], [-0.078, 0.112, s * 0.028], [-0.092, 0.052, s * 0.03]], 0.023, 0.0095)
    for (const x of [-0.092, 0.092]) horse.add(tube(0.0115, 0.0135, 0.014, black, [x, 0.047, s * 0.03], [0, 0, 0], 12))
    const rocker = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new T.Vector3(-0.17 + i * 0.0425, 0.012 + Math.pow((i - 4) / 4, 2) * 0.052, s * 0.03)))
    horse.add(mesh(new T.TubeGeometry(rocker, 34, 0.0085, 8), darkWood))
  }
  for (const x of [-0.07, 0, 0.07]) horse.add(tube(0.006, 0.006, 0.06, darkWood, [x, 0.02, 0], [Math.PI / 2, 0, 0], 8))
  for (let i = 0; i < 10; i++) bone([[0.088 - i * 0.0052, 0.3 - i * 0.0125, 0], [0.072 - i * 0.0054, 0.296 - i * 0.0135, 0.016], [0.064 - i * 0.004, 0.268 - i * 0.012, 0.03]], 0.0075, 0.003, mane)
  bone([[-0.096, 0.19, 0], [-0.13, 0.195, 0.004], [-0.15, 0.15, 0.01], [-0.148, 0.095, 0.012]], 0.011, 0.005, mane)
  lump(0.036, [1.05, 0.36, 1.08], [0.0, 0.205, 0], [0, 0, 0], std('#5d1d16', { kind: 'leather', roughness: 0.6 }))
  horse.add(mesh(new T.TorusGeometry(0.0435, 0.0034, 6, 28), brass, [0.0, 0.165, 0], [0, Math.PI / 2, 0]))
  horse.position.set(0.42, 1.12, 0.05)
  horse.rotation.y = -0.35
  bc.add(horse)

  // a candle stub and a small bottle for company

  bc.add(lathe([[0, 0], [0.045, 0], [0.05, 0.008], [0.046, 0.012], [0.018, 0.014], [0.016, 0.03], [0, 0.03]], brass, [0.21, 1.602, 0.09]))
  bc.add(lathe([[0, 0], [0.014, 0], [0.0135, 0.05], [0.0115, 0.056], [0, 0.052]], std('#d8c79c', { roughness: 0.5 }), [0.21, 1.622, 0.09]))

  for (let i = 0; i < 5; i++) {
    const c = (i * 3) % hides.length
    const pile = book(0, 0, 0.047, 0.34 - i * 0.012, plainBooks[c], backsOf[c][i % 2], 0, 0.235 - i * 0.006)
    pile.rotation.set(0, between(-0.12, 0.12), Math.PI / 2, 'YXZ')
    pile.position.set(-0.17 + between(-0.02, 0.02), 0.145 + i * 0.048, 0.01)
  }

  // woven basket with balls of yarn

  const cane = std('#6f4f2d', { roughness: 1, kind: 'weave' })
  for (let i = 0; i < 9; i++) {
    const ring = mesh(new T.TorusGeometry(0.15 + i * 0.0035, 0.0165, 7, 40), cane, [0.3, 0.145 + i * 0.027, 0.02], [Math.PI / 2, 0, i * 0.4])
    ring.scale.set(1.42, 0.78, 1)
    ring.rotation.z = 0
    bc.add(ring)
  }
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2
    bc.add(tube(0.007, 0.007, 0.235, darkWood, [0.3 + Math.cos(a) * 0.248, 0.25, 0.02 + Math.sin(a) * 0.137], [Math.sin(a) * 0.08, 0, -Math.cos(a) * 0.12], 6))
  }
  for (const [x, z, r, c] of [[0.2, 0.05, 0.075, '#6a2a1e'], [0.34, 0.06, 0.07, '#7d6a48'], [0.42, 0.0, 0.066, '#39452f'], [0.27, -0.03, 0.07, '#4b3524']]) {
    const yarn = std(c, { roughness: 1, kind: 'weave' })
    bc.add(mesh(new T.SphereGeometry(r * 0.95, 18, 14), yarn, [x, 0.375, z]))
    for (let i = 0; i < 12; i++) bc.add(mesh(new T.TorusGeometry(r * 0.955, 0.0035, 5, 26), yarn, [x, 0.375, z], [rand() * 3, rand() * 3, 0]))
  }


  // a globe on top and ivy trailing down the side

  const globe = new T.Group()
  globe.add(mesh(new T.SphereGeometry(0.13, 24, 16), std('#7d6a45', { roughness: 0.5 }), [0, 0.22, 0]))
  globe.add(mesh(new T.TorusGeometry(0.15, 0.007, 6, 32, 3.6), brass, [0, 0.22, 0], [0, 0, -1.2]))
  globe.add(tube(0.07, 0.085, 0.03, darkWood, [0, 0.015, 0]))
  globe.add(tube(0.012, 0.012, 0.07, brass, [0, 0.06, 0]))
  globe.position.set(-0.36, 2.125, 0)
  bc.add(globe)

  bc.add(tube(0.1, 0.075, 0.15, std('#5b3322'), [0.4, 2.2, 0]))
  const ivy = std('#4a3a22', { roughness: 1 })
  const ivyLeaves = [leafArt('#24451f', '#7f9d63'), leafArt('#3b5e2c', '#a3b87c')].map(map => surface(new T.MeshStandardMaterial({ map, roughness: 0.62, side: T.DoubleSide }), 'fine'))

  for (let v = 0; v < 9; v++) {
    const out = between(-0.12, 0.24)
    const drop = between(0.4, 1.25)
    const strand = new T.CatmullRomCurve3([new T.Vector3(0.4, 2.28, 0), new T.Vector3(0.42 + out * 0.6, 2.34, 0.14), new T.Vector3(0.47 + out, 2.14, 0.265), new T.Vector3(0.49 + out + 0.02, 2.12 - drop * 0.5, 0.245), new T.Vector3(0.46 + out * 0.9, 2.12 - drop, 0.25)])
    bc.add(mesh(new T.TubeGeometry(strand, 30, 0.0042, 5), ivy))

    for (let i = 0; i < 17; i++) {
      const k = 0.08 + i / 18.5
      const p = strand.getPoint(k)
      const side = i % 2 ? 1 : -1
      const l = mesh(ivyLeaf(between(0.036, 0.062) * (1.1 - k * 0.35), { points: true, droop: 0.45, fold: 0.3, twist: side * 0.3 }), ivyLeaves[rand() > 0.4 ? 0 : 1], [p.x + side * 0.006, p.y, p.z + 0.006], [between(-0.45, 0.1), side * between(0.1, 0.65), Math.PI + side * between(0.5, 1.2), 'ZYX'])
      bc.add(l)
    }
  }

  // the old tv and its stand

  const set = new T.Group()
  set.position.set(leftX + 0.42, 0, 1.45)
  set.rotation.y = Math.PI / 2 - 0.16
  world.add(set)
  set.add(beam(1.2, 0.06, 0.5, wood, [0, 0.5, 0]))
  set.add(beam(1.1, 0.04, 0.44, wood, [0, 0.18, 0]))
  for (const x of [-0.54, 0.54]) for (const z of [-0.19, 0.19]) set.add(beam(0.07, 0.5, 0.07, wood, [x, 0.25, z]))

  set.add(soft(1.02, 0.74, 0.46, 0.06, wood, [0, 0.93, -0.02]))
  set.add(soft(0.95, 0.67, 0.04, 0.03, black, [0, 0.93, 0.205]))
  set.add(soft(0.22, 0.58, 0.02, 0.01, std('#b9ad93', { metalness: 0.4, roughness: 0.4 }), [0.345, 0.93, 0.228]))
  for (const y of [1.11, 0.95]) {
    set.add(tube(0.05, 0.055, 0.035, black, [0.345, y, 0.25], [Math.PI / 2, 0, 0], 20))
    set.add(box(0.012, 0.075, 0.014, steel, [0.345, y, 0.273], [0, 0, y > 1 ? 0.7 : -0.5]))
  }
  for (let i = 0; i < 6; i++) set.add(box(0.15, 0.009, 0.008, black, [0.345, 0.82 - i * 0.026, 0.24]))
  set.add(mesh(new T.SphereGeometry(0.055, 16, 10), black, [0, 1.31, -0.08]))
  for (const s of [-1, 1]) set.add(tube(0.004, 0.006, 0.62, steel, [s * 0.17, 1.59, -0.08], [0, 0, -s * 0.58], 6))

  // curved glass

  const bulge = new T.PlaneGeometry(0.66, 0.53, 24, 18)
  const gp = bulge.attributes.position

  for (let i = 0; i < gp.count; i++) {
    const u = gp.getX(i) / 0.33
    const v = gp.getY(i) / 0.265
    gp.setXYZ(i, gp.getX(i) * (1 - v * v * 0.035), gp.getY(i) * (1 - u * u * 0.035), 0.05 * (1 - u * u * 0.5) * (1 - v * v * 0.5))
  }

  bulge.computeVertexNormals()
  const blank = paint(8, 8, (x, w, h) => {
    x.fillStyle = '#6b5a48'
    x.fillRect(0, 0, w, h)
  })
  const tube2 = new T.ShaderMaterial({
    uniforms: { pic: { value: blank }, time: { value: 0 }, snow: { value: 1 }, wide: { value: 1.42 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D pic;
      uniform float time, snow, wide;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 uv = vUv;

        // crop the wide picture to the old square screen

        uv.x = 0.5 + (uv.x - 0.5) / wide;
        uv.x += sin(uv.y * 90.0 + time * 6.0) * 0.0012;
        vec3 col = vec3(texture2D(pic, uv + vec2(0.002, 0)).r, texture2D(pic, uv).g, texture2D(pic, uv - vec2(0.002, 0)).b);
        float n = hash(floor(vUv * vec2(150.0, 110.0)) + floor(time * 18.0));

        // video comes in as screen color, so turn it back into light

        col = pow(col, vec3(1.9));

        // lift dark games and hold back bright ones

        col *= 2.0 / (1.0 + max(col.r, max(col.g, col.b)) * 1.6);
        col = mix(col, vec3(n * 0.55), snow);
        col += (n - 0.5) * 0.05;
        col *= 0.82 + 0.18 * sin(vUv.y * 480.0);
        float band = smoothstep(0.08, 0.0, abs(fract(vUv.y + time * 0.07) - 0.5));
        col += band * 0.035;
        vec2 d = abs(vUv - 0.5) * 2.0;
        col *= smoothstep(1.04, 0.86, max(d.x, d.y));
        gl_FragColor = vec4(col * 1.25, 1.0);
      }`
  })
  const screenGlass = live(new T.Mesh(bulge, tube2))
  screenGlass.position.set(-0.115, 0.935, 0.212)
  set.add(screenGlass)
  let goal = 1

  ticks.push((t, dt) => {
    tube2.uniforms.time.value = t
    tube2.uniforms.snow.value += (goal - tube2.uniforms.snow.value) * (1 - Math.exp(-dt * 5))
  })

  // tapes under the tv

  for (let i = 0; i < 9; i++) set.add(soft(0.032, 0.19, 0.12, 0.006, std(['#1d1814', '#3a2a20', '#6c2b1a', '#24211f'][i % 4]), [-0.42 + i * 0.037, 0.3, 0.05]))
  set.add(soft(0.42, 0.09, 0.3, 0.012, black, [0.25, 0.25, 0.02]))
  set.add(box(0.2, 0.025, 0.006, std('#3c3733'), [0.2, 0.26, 0.172]))

  // journal on the low table

  const table = new T.Group()
  table.position.set(-0.35, 0, 0.75)
  table.rotation.y = 0.18
  world.add(table)
  table.add(beam(1.5, 0.1, 0.72, wood, [0, 0.43, 0]))
  for (const x of [-0.6, 0.6]) for (const z of [-0.24, 0.24]) table.add(mesh(new T.CylinderGeometry(0.045, 0.055, 0.42, 10), wood, [x, 0.2, z], [z * 0.6, 0, -x * 0.22]))

  const page = flip => paint(512, 640, (x, w, h) => {
    x.fillStyle = '#c9b288'
    x.fillRect(0, 0, w, h)
    const shade = x.createLinearGradient(flip ? 0 : w, 0, flip ? 90 : w - 90, 0)
    shade.addColorStop(0, '#7a552a90')
    shade.addColorStop(1, '#7a552a00')
    x.fillStyle = shade
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#3a2010'
    x.font = '700 33px "VCR OSD Mono", monospace'
    x.fillText(flip ? 'parry()' : 'brightness', 54, 74)

    // lines of code, short and long

    const lines = flip ? [[0, 250], [0, 330], [1, 240], [1, 290], [1, 270], [0, 30], [0, 190], [1, 300], [1, 210], [0, 30]] : [[0, 310], [0, 260], [0, 220]]
    lines.forEach(([dent, long], i) => {
      x.fillStyle = ['#8c3b20', '#3a2010', '#4b5c2c'][i % 3]
      x.fillRect(54 + dent * 44, 112 + i * 40, long * 0.35, 12)
      x.fillStyle = '#3a2010b0'
      x.fillRect(62 + dent * 44 + long * 0.35, 112 + i * 40, long * 0.65, 12)
    })

    // a sketch of the knight's character ramp

    if (!flip) {
      x.font = '700 36px "Courier New", monospace'
      x.fillStyle = '#3a2010'
      ;['..::oe8Q', '$&#%@@@@'].forEach((s, i) => x.fillText(s, 54, 290 + i * 46))
      for (let i = 0; i < 8; i++) {
        x.fillStyle = `rgba(58, 32, 16, ${(i + 1) / 8})`
        x.fillRect(54 + i * 49, 370, 49, 70)
      }
      pine(x, 130, 600, 130)
      bear(x, 330, 560, 1.3)
    }
  })

  const leaf = (flip, map) => {
    const g = new T.PlaneGeometry(0.27, 0.37, 16, 1)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position

    for (let i = 0; i < p.count; i++) {
      const k = p.getX(i) / 0.27 + 0.5
      const out = flip ? k : 1 - k
      p.setXYZ(i, (flip ? 1 : -1) * out * 0.265, 0.012 + Math.sin(out * Math.PI) * 0.026 + (1 - out) * 0.016, p.getZ(i))
    }

    g.computeVertexNormals()
    return mesh(g, new T.MeshStandardMaterial({ map, roughness: 0.95, emissive: '#ffb257', emissiveIntensity: 0.06, side: T.DoubleSide }))
  }

  const journal = new T.Group()
  journal.position.set(-0.05, 0.485, 0.02)
  journal.rotation.y = 0.12
  journal.add(soft(0.6, 0.022, 0.41, 0.008, std('#5a2415', { roughness: 0.7 }), [0, 0.008, 0]))
  journal.add(leaf(false, page(false)), leaf(true, page(true)))
  journal.add(box(0.018, 0.004, 0.46, wool, [0.015, 0.038, 0.05], [0.02, 0, 0]))
  table.add(journal)
  table.add(tube(0.006, 0.008, 0.2, brass, [0.42, 0.495, 0.12], [Math.PI / 2, 0, 0.9], 8))
  table.add(tube(0.06, 0.05, 0.02, brass, [-0.55, 0.49, -0.12]))
  table.add(tube(0.026, 0.028, 0.16, std('#f0dfbd'), [-0.55, 0.58, -0.12]))
  fire([-0.55, 0.7, -0.12], 1.2, table)

  // armchair with a plaid blanket

  const cloth = tartan
  const leather = std('#4a2717', { roughness: 0.62, kind: 'leather' })
  const chair = new T.Group()
  chair.position.set(-2.55, 0, -0.75)
  chair.rotation.y = 0.62
  world.add(chair)
  sculpt('armchair', leather, [0, 0, 0], 0, 1, chair)
  for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) chair.add(lathe([[0, 0], [0.018, 0], [0.026, 0.03], [0.02, 0.045], [0.034, 0.08], [0.036, 0.16], [0, 0.16]], darkWood, [s * 0.4, 0, z]))

  // buttons sunk into the back, and nail heads around the arms

  const lean = new T.Matrix4().makeRotationX(-0.16)
  ;[-0.1, 0.07, 0.24].forEach((y, i) => {
    for (const x of i % 2 ? [-0.173, 0, 0.173] : [-0.26, -0.087, 0.087, 0.26]) {
      const at = new T.Vector3(x, y, 0.066).applyMatrix4(lean)
      chair.add(mesh(new T.SphereGeometry(0.013, 10, 8), leather, [at.x, at.y + 0.78, at.z - 0.35]))
    }
  })

  const studs = std('#8a6a38', { metalness: 0.8, roughness: 0.35 })
  for (const s of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const a = -0.5 + i / 17 * 4.14
      chair.add(mesh(new T.SphereGeometry(0.0075, 8, 6), studs, [s * 0.455 + Math.cos(a) * 0.084, 0.632 + Math.sin(a) * 0.084, 0.478]))
    }
    for (let i = 0; i < 8; i++) chair.add(mesh(new T.SphereGeometry(0.0075, 8, 6), studs, [s * 0.518, 0.2 + i * 0.045, 0.41]))
  }

  // a blanket thrown over the back, down the seat and off the front

  const drop = new T.CatmullRomCurve3([[0.78, -0.5], [1.02, -0.5], [1.17, -0.535], [1.245, -0.42], [1.222, -0.24], [1.13, -0.172], [1.0, -0.192], [0.85, -0.222], [0.745, -0.228], [0.718, -0.13], [0.715, 0.14], [0.717, 0.36], [0.66, 0.457], [0.5, 0.455], [0.34, 0.438]].map(([y, z]) => new T.Vector3(0, y, z)))
  const throwG = new T.PlaneGeometry(0.5, 1, 26, 90)
  const tp = throwG.attributes.position

  for (let i = 0; i < tp.count; i++) {
    const k = 0.5 - tp.getY(i)
    const x = tp.getX(i)
    const c = drop.getPointAt(k)
    const d = drop.getTangentAt(k)
    const fold = (Math.sin(x * 31 + k * 5) * 0.011 + Math.sin(x * 13 - k * 9) * 0.013 + Math.sin(k * 40 + x * 9) * 0.004) + 0.016
    const squeeze = 1 - 0.2 * Math.sin(k * 3.1) + 0.08 * Math.sin(k * 11)
    tp.setXYZ(i, x * squeeze - 0.13 + k * 0.12 + Math.sin(k * 6) * 0.02, c.y + d.z * fold, c.z - d.y * fold)
    throwG.attributes.uv.setXY(i, x, k * 2.1)
  }

  throwG.computeVertexNormals()
  chair.add(mesh(throwG, cloth))

  // fringe along the bottom

  const yarn = std('#4a1813', { roughness: 1 })
  for (let i = 0; i < 26; i++) chair.add(tube(0.0035, 0.002, 0.06, yarn, [-0.01 + (i / 25 - 0.5) * 0.41 - 0.005, 0.315, 0.452 + Math.sin(i * 1.3) * 0.008], [between(-0.2, 0.2), 0, between(-0.25, 0.25)], 5))

  // side table with a lamp, a framed picture and a mug

  const stump = new T.Group()
  stump.position.set(-1.72, 0, -0.95)
  world.add(stump)
  stump.add(beam(0.62, 0.045, 0.5, wood, [0.06, 0.5, 0]))
  stump.add(beam(0.54, 0.1, 0.42, darkWood, [0.06, 0.43, 0]))
  stump.add(beam(0.54, 0.03, 0.42, wood, [0.06, 0.16, 0]))
  stump.add(mesh(new T.SphereGeometry(0.014, 8, 6), brass, [0.06, 0.43, 0.22]))
  for (const x of [-0.22, 0.34]) for (const z of [-0.2, 0.2]) stump.add(beam(0.045, 0.48, 0.045, wood, [x, 0.24, z]))
  for (let i = 0; i < 3; i++) stump.add(soft(0.26, 0.04, 0.19, 0.008, plainBooks[(i * 2 + 1) % 8], [0.04, 0.197 + i * 0.042, 0], [0, between(-0.2, 0.2), 0]))

  // pleated lamp

  stump.add(lathe([[0, 0], [0.08, 0], [0.085, 0.015], [0.03, 0.03], [0.022, 0.08], [0.05, 0.14], [0.022, 0.21], [0.012, 0.28], [0, 0.29]], brass, [0.2, 0.523, -0.1]))
  const pleats = new T.CylinderGeometry(0.1, 0.19, 0.23, 72, 1, true)
  const lp = pleats.attributes.position
  for (let i = 0; i < lp.count; i++) {
    const k = i % 2 ? 1.02 : 0.98
    lp.setX(i, lp.getX(i) * k)
    lp.setZ(i, lp.getZ(i) * k)
  }
  pleats.computeVertexNormals()
  const shade = std('#d9a765', { emissive: '#ff9d45', emissiveIntensity: 0.6, side: T.DoubleSide, roughness: 1 })
  stump.add(mesh(pleats, shade, [0.2, 0.9, -0.1]))

  const portrait = paint(320, 384, (x, w, h) => {
    const sky = x.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#12301f')
    sky.addColorStop(1, '#e08a3c')
    x.fillStyle = sky
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#0d1a10'
    for (let i = 0; i < 7; i++) pine(x, i * 54, 330, between(120, 190))
    x.fillRect(0, 318, w, 80)
    x.fillStyle = '#ffe2b0'
    x.font = '700 108px "VCR OSD Mono", sans-serif'
    x.textAlign = 'center'
    x.fillText('JB', w / 2, 205)
  })
  const frame = new T.Group()
  frame.position.set(-0.1, 0.523, -0.05)
  frame.rotation.set(-0.16, 0.5, 0)
  frame.add(soft(0.27, 0.32, 0.025, 0.01, brass, [0, 0.165, 0]))
  frame.add(mesh(new T.PlaneGeometry(0.225, 0.27), lit(portrait, 0.25), [0, 0.165, 0.0135]))
  stump.add(frame)
  stump.add(tube(0.04, 0.035, 0.085, std('#e9dcc0', { roughness: 0.4 }), [0.12, 0.566, 0.14]))
  stump.add(mesh(new T.TorusGeometry(0.028, 0.007, 6, 16), std('#e9dcc0', { roughness: 0.4 }), [0.165, 0.566, 0.14]))

  world.updateMatrixWorld(true)

  return {
    glowLight, stoke, shade,
    bear: live(carving),
    kettle: stove.localToWorld(new T.Vector3(-0.28, 0.98, 0.08)),

    // show a picture or video on the tv, or snow when there is none

    tune(texture, wide = 1.42) {
      goal = 1
      tube2.uniforms.snow.value = 1
      if (!texture) return

      tube2.uniforms.pic.value = texture
      tube2.uniforms.wide.value = wide
      goal = 0
    }
  }
}
