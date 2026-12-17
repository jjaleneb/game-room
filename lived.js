// the mess of daily life: papers, mugs, a guitar, a trunk, muddy prints and half-read books

import * as T from 'three'
import { paint, plaidArt, quiltArt, pillowArt, sketchArt, photoArt, bear } from './art.js'
import { surface } from './detail.js'

export function addLife(kit, data) {
  const { world, ticks, rand, between, std, mesh, box, soft, tube, lathe, beam, log, fire, wood, darkWood, brass, black, glow, live, sculpt, wallZ, leftX, put } = kit
  const iron = std('#1f1b19', { metalness: 0.5, roughness: 0.55 })
  const steel = std('#7b7a74', { metalness: 0.85, roughness: 0.36 })
  const cream = std('#b9a988', { roughness: 0.45 })
  const tartan = surface(new T.MeshStandardMaterial({ map: plaidArt(), roughness: 1, side: T.DoubleSide }), 'weave')
  const rope = std('#7a6040', { roughness: 1, kind: 'weave' })

  // lay a flat thing on the floor or a table

  const flat = (w, h, mat, x, y, z, turn, curl = 0.012) => {
    const g = new T.PlaneGeometry(w, h, 8, 8)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    const o = rand() * 6
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w * 2
      const v = p.getZ(i) / h * 2
      p.setY(i, Math.pow(Math.abs(u * v), 2) * curl * 1.6 + Math.max(0, Math.sin(u * 2 + v * 1.4 + o)) * curl * 0.35 + 0.002)
    }
    g.computeVertexNormals()
    world.add(mesh(g, mat, [x, y, z], [0, turn, 0]))
  }

  // a mug, with or without something left in it

  const mug = (x, y, z, color, turn, coffee = true) => {
    const g = new T.Group()
    const m = std(color, { roughness: 0.42 })
    g.add(lathe([[0, 0], [0.036, 0], [0.04, 0.008], [0.041, 0.09], [0.0385, 0.094], [0.036, 0.09], [0.035, 0.012], [0, 0.01]], m))
    g.add(mesh(new T.TorusGeometry(0.027, 0.007, 8, 18, 3.5), m, [0.04, 0.048, 0], [0, 0, -1.75]))
    if (coffee) g.add(tube(0.0355, 0.0355, 0.002, std('#1a0d06', { roughness: 0.12 }), [0, 0.07, 0]))
    g.position.set(x, y, z)
    g.rotation.y = turn
    world.add(g)
  }

  // crumpled paper

  const ball = (x, y, z, r) => {
    const g = new T.IcosahedronGeometry(r, 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const k = 1 + Math.sin(p.getX(i) * 210 + x * 9) * Math.cos(p.getY(i) * 190) * 0.2 + Math.sin(p.getZ(i) * 260) * 0.1
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k)
    }
    g.computeVertexNormals()
    world.add(mesh(g, paperBall, [x, y + r * 0.8, z], [rand() * 3, rand() * 3, 0]))
  }

  const paperBall = std('#b3a585', { roughness: 1, flatShading: true })
  const pages = [0, 1, 2].map(k => surface(new T.MeshStandardMaterial({ map: sketchArt(k), roughness: 1, side: T.DoubleSide }), 'fine'))

  // sketches around the low table, on it, and by the bench

  for (const [x, y, z, t, k] of [[0.25, 0.48, 0.62, 0.5, 0], [0.12, 0.483, 0.86, -0.35, 1], [-0.95, 0.017, 1.75, 0.7, 2], [-0.55, 0.017, 1.95, -0.4, 0], [-0.75, 0.02, 1.62, 2.2, 1], [1.95, 0.004, -1.9, 0.9, 1], [2.25, 0.004, -2.15, -0.5, 0], [0.82, 0.004, 0.1, 1.2, 2]]) flat(0.21, 0.28, pages[k], x, y, z, t)
  for (const [x, z, r] of [[0.42, -1.85, 0.042], [0.2, -1.72, 0.036], [0.62, -2.2, 0.045], [-1.35, -1.95, 0.04], [2.0, -1.6, 0.038]]) ball(x, 0, z, r)

  // wastebasket that missed most of them

  const bin = new T.Group()
  bin.position.set(0.28, 0, -2.2)
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2
    const b = tube(0.0035, 0.0035, 0.34, iron, [Math.cos(a) * 0.128, 0.17, Math.sin(a) * 0.128], [Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1], 5)
    bin.add(b)
  }
  for (const [y, r] of [[0.01, 0.112], [0.18, 0.13], [0.335, 0.146]]) bin.add(mesh(new T.TorusGeometry(r, 0.006, 6, 28), iron, [0, y, 0], [Math.PI / 2, 0, 0]))
  world.add(bin)
  for (const [x, y, z] of [[0.25, 0.04, -2.17], [0.33, 0.07, -2.24], [0.26, 0.13, -2.25], [0.31, 0.16, -2.16], [0.24, 0.21, -2.2], [0.34, 0.24, -2.22], [0.28, 0.28, -2.18]]) ball(x, y, z, 0.05)

  // where the bed was: an old trunk with folded blankets

  const trunk = new T.Group()
  trunk.position.set(3.95, 0, 1.75)
  trunk.rotation.y = -0.5
  world.add(trunk)
  const hide = std('#3a2416', { roughness: 0.6, kind: 'leather' })
  trunk.add(soft(1.16, 0.4, 0.6, 0.02, hide, [0, 0.24, 0]))
  const lid = new T.CylinderGeometry(0.335, 0.335, 1.16, 28, 1, false, 0, Math.PI)
  lid.rotateZ(Math.PI / 2)
  lid.scale(1, 0.5, 0.9)
  const top = mesh(lid, hide, [0, 0.45, 0])
  trunk.add(top)
  for (const x of [-0.55, -0.2, 0.2, 0.55]) {
    const slat = new T.CylinderGeometry(0.343, 0.343, 0.06, 28, 1, true, 0, Math.PI)
    slat.rotateZ(Math.PI / 2)
    slat.scale(1, 0.505, 0.9)
    trunk.add(mesh(slat, wood, [x, 0.452, 0]))
    trunk.add(beam(0.06, 0.4, 0.02, wood, [x, 0.24, 0.306]))
  }
  for (const y of [0.06, 0.425]) trunk.add(beam(1.18, 0.035, 0.018, iron, [0, y, 0.31]))
  for (const x of [-1, 1]) for (const y of [0.08, 0.4]) trunk.add(soft(0.08, 0.08, 0.64, 0.012, brass, [x * 0.555, y, 0]))
  for (const x of [-0.38, 0.38]) for (const y of [0.15, 0.24, 0.33]) trunk.add(mesh(new T.SphereGeometry(0.008, 8, 6), brass, [x, y, 0.303]))
  trunk.add(soft(0.1, 0.13, 0.025, 0.01, brass, [0, 0.41, 0.318]))
  trunk.add(tube(0.012, 0.012, 0.01, black, [0, 0.385, 0.333], [Math.PI / 2, 0, 0], 12))

  const quilt = surface(new T.MeshStandardMaterial({ map: quiltArt(), roughness: 1 }), 'knit')
  const folded = (y, w, d, h, mat, turn) => {
    const g = new T.SphereGeometry(1, 40, 18)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const q = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e)
      const [a, b, c] = [q(p.getX(i), 0.3), q(p.getY(i), 0.55), q(p.getZ(i), 0.3)]
      p.setXYZ(i, a * w / 2, b * h / 2 + Math.sin(a * 5 + c * 3 + y * 40) * 0.006, c * d / 2)
      g.attributes.uv.setXY(i, a * 0.32 + 0.5, c * 0.2 + b * 0.04 + 0.5)
    }
    g.computeVertexNormals()
    trunk.add(mesh(g, mat, [-0.18, y, 0], [0, turn, 0]))
  }
  folded(0.645, 0.62, 0.46, 0.085, std('#4a3a2a', { roughness: 1, kind: 'knit' }), 0.05)
  folded(0.72, 0.6, 0.45, 0.085, quilt, -0.06)
  folded(0.795, 0.58, 0.43, 0.075, quilt, 0.04)

  // a pillow that slid down beside it

  const pg = new T.SphereGeometry(1, 34, 24)
  const pp = pg.attributes.position
  for (let i = 0; i < pp.count; i++) {
    const q = v => Math.sign(v) * Math.pow(Math.abs(v), 0.5)
    const [a, b] = [q(pp.getX(i)), q(pp.getY(i))]
    pp.setXYZ(i, a * 0.26, b * 0.19, pp.getZ(i) * 0.1 * (1 + Math.sin(a * 5) * 0.08) + Math.sin(a * 9 + b * 7) * 0.005)
    pg.attributes.uv.setXY(i, a / 2 + 0.5, b / 2 + 0.5)
  }
  pg.computeVertexNormals()
  trunk.add(mesh(pg, surface(new T.MeshStandardMaterial({ map: pillowArt('#33291c', '#8f7852', 'bear'), roughness: 1 }), 'weave'), [0.36, 0.78, -0.02], [-0.75, -0.25, 0.1]))

  // acoustic guitar leaning on a stand

  const guitar = new T.Group()
  guitar.position.set(2.95, 0.06, 1.2)
  guitar.rotation.set(-0.2, 0.35, 0)
  world.add(live(guitar))
  const body = new T.Shape()
  body.moveTo(0, 0)
  body.bezierCurveTo(0.2, -0.01, 0.235, 0.16, 0.17, 0.25)
  body.bezierCurveTo(0.135, 0.3, 0.165, 0.34, 0.165, 0.4)
  body.bezierCurveTo(0.16, 0.49, 0.07, 0.5, 0, 0.485)
  body.bezierCurveTo(-0.07, 0.5, -0.16, 0.49, -0.165, 0.4)
  body.bezierCurveTo(-0.165, 0.34, -0.135, 0.3, -0.17, 0.25)
  body.bezierCurveTo(-0.235, 0.16, -0.2, -0.01, 0, 0)
  const shell = new T.ExtrudeGeometry(body, { depth: 0.075, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 20 })
  guitar.add(mesh(shell, std('#3b1d0d', { roughness: 0.25, kind: 'wood' })))
  const face = new T.ShapeGeometry(body, 20)
  face.scale(0.965, 0.965, 1)
  guitar.add(mesh(face, std('#8a5a2c', { roughness: 0.28, kind: 'wood' }), [0, 0.008, 0.0825]))
  guitar.add(mesh(new T.CircleGeometry(0.048, 28), std('#0c0705'), [0, 0.315, 0.084]))
  guitar.add(mesh(new T.RingGeometry(0.052, 0.062, 32), std('#2a170b'), [0, 0.315, 0.084]))
  guitar.add(soft(0.16, 0.026, 0.014, 0.004, darkWood, [0, 0.13, 0.09]))
  guitar.add(beam(0.05, 0.56, 0.026, darkWood, [0, 0.72, 0.078]))
  guitar.add(soft(0.072, 0.15, 0.018, 0.006, darkWood, [0, 1.06, 0.068], [-0.2, 0, 0]))
  for (let i = 0; i < 12; i++) guitar.add(box(0.05, 0.002, 0.002, steel, [0, 0.5 + i * 0.037 + i * i * 0.0006, 0.092]))
  for (let i = 0; i < 6; i++) guitar.add(box(0.0012, 0.87, 0.0012, steel, [-0.018 + i * 0.0072, 0.56, 0.0975]))
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) guitar.add(tube(0.007, 0.007, 0.034, steel, [s * 0.046, 1.02 + i * 0.04, 0.064], [0, 0, Math.PI / 2], 8))
  for (const s of [-1, 1]) {
    world.add(tube(0.009, 0.009, 0.62, iron, [2.9 + s * 0.15, 0.26, 1.04], [0.35, 0, s * 0.18], 7))
    world.add(tube(0.009, 0.009, 0.2, iron, [2.99 + s * 0.13, 0.055, 1.24], [Math.PI / 2 - 0.1, 0, -0.35], 7))
  }

  // cushion by the fire, with a blanket and a book left open

  sculpt('cushion', std('#43301f', { roughness: 1, kind: 'weave' }), [0.75, 0, -1.3], 0.4, 0.95)
  const heap = new T.PlaneGeometry(0.95, 0.72, 44, 34)
  heap.rotateX(-Math.PI / 2)
  const hp = heap.attributes.position
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i)
    const z = hp.getZ(i)
    const edge = Math.min(1, (0.5 - Math.abs(x)) * 5) * Math.min(1, (0.39 - Math.abs(z)) * 5)
    const wave = Math.abs(Math.sin(x * 11 + z * 6)) * 0.045 + Math.abs(Math.sin(z * 14 - x * 7)) * 0.035
    const over = Math.max(0, 1 - Math.hypot(x + 0.34, (z + 0.02) * 1.1) / 0.42)
    hp.setXYZ(i, x * (0.86 + Math.sin(z * 9) * 0.07), 0.012 + wave * edge + Math.pow(over, 0.7) * 0.2, z * (0.9 + Math.sin(x * 8) * 0.09))
    heap.attributes.uv.setXY(i, x, z)
  }
  heap.computeVertexNormals()
  world.add(mesh(heap, tartan, [1.3, 0, -1.12], [0, 0.5, 0]))

  // open book, spine up

  const openBook = (x, y, z, turn, color) => {
    const g = new T.Group()
    const c = std(color, { roughness: 0.8 })
    for (const s of [-1, 1]) {
      g.add(soft(0.12, 0.006, 0.18, 0.002, c, [s * 0.056, 0.032, 0], [0, 0, -s * 0.5]))
      g.add(soft(0.112, 0.012, 0.17, 0.003, cream, [s * 0.053, 0.024, 0], [0, 0, -s * 0.5]))
    }
    g.position.set(x, y, z)
    g.rotation.y = turn
    world.add(g)
  }
  openBook(0.28, 0.003, -1.02, 0.7, '#3f2016')
  mug(1.12, 0.003, -1.72, '#6a5a44', 1.2)

  // floor seat in front of the tv, a controller and something to eat

  sculpt('cushion', std('#2c3226', { roughness: 1, kind: 'weave' }), [-2.95, 0, 1.75], 1.4, 1)
  const pad = new T.Group()
  pad.position.set(-2.42, 0.018, 1.62)
  pad.rotation.y = -1.1
  const shellMat = std('#2a2825', { roughness: 0.5 })
  pad.add(soft(0.13, 0.026, 0.062, 0.012, shellMat))
  for (const s of [-1, 1]) {
    pad.add(soft(0.042, 0.028, 0.082, 0.013, shellMat, [s * 0.053, -0.002, 0.026], [0, -s * 0.28, 0]))
    pad.add(tube(0.011, 0.009, 0.014, black, [s * 0.024, 0.018, 0.018], [0, 0, 0], 12))
  }
  for (let i = 0; i < 4; i++) pad.add(tube(0.0045, 0.0045, 0.005, std(['#6d2a1c', '#7d6234', '#3f5238', '#39465a'][i]), [0.046 + Math.cos(i * 1.57) * 0.012, 0.015, -0.006 + Math.sin(i * 1.57) * 0.012], [0, 0, 0], 8))
  world.add(pad)

  const wire = (pts, r = 0.0055) => world.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 60, r, 5), black))
  wire([[-2.46, 0.018, 1.58], [-2.62, 0.008, 1.42], [-2.9, 0.008, 1.22], [-3.1, 0.008, 1.0], [-3.45, 0.008, 1.12], [-3.6, 0.008, 1.4], [-3.85, 0.008, 1.55], [-4.1, 0.02, 1.4], [-4.28, 0.2, 1.22]])
  wire([[1.1, 0.95, -3.45], [0.98, 0.7, -3.52], [0.86, 0.2, -3.5], [0.6, 0.012, -3.3], [0.35, 0.012, -2.75], [0.3, 0.012, -3.2], [0.22, 0.06, -3.52]])
  world.add(soft(0.3, 0.04, 0.05, 0.01, std('#5d5648', { roughness: 0.6 }), [0.36, 0.022, -2.72], [0, 0.4, 0]))

  // bowl of popcorn

  world.add(lathe([[0, 0], [0.05, 0], [0.1, 0.05], [0.115, 0.09], [0.11, 0.09], [0.094, 0.052], [0, 0.02]], std('#5f4a33', { roughness: 0.5 }), [-2.6, 0.003, 1.15]))
  const corn = std('#c9b27c', { roughness: 1 })
  for (let i = 0; i < 46; i++) {
    const a = rand() * 7
    const r = Math.sqrt(rand()) * 0.088
    const spill = i > 40
    world.add(mesh(new T.IcosahedronGeometry(between(0.011, 0.017), 0), corn, spill ? [-2.6 + between(-0.22, 0.22), 0.012, 1.15 + between(0.1, 0.24)] : [-2.6 + Math.cos(a) * r, 0.082 + between(0, 0.03), 1.15 + Math.sin(a) * r], [rand() * 3, rand() * 3, 0]))
  }

  // magazines slid across the floor

  for (const [x, z, t, c] of [[-2.2, 2.15, 0.5, '#4a2a1c'], [-2.08, 2.1, 1.1, '#2f3a30'], [-2.28, 2.28, -0.2, '#3b3a44']]) {
    world.add(soft(0.2, 0.008, 0.27, 0.002, std(c, { roughness: 0.45 }), [x, 0.008 + rand() * 0.012, z], [0, t, 0]))
  }

  // slippers kicked off by the armchair

  for (const [x, z, t] of [[-1.82, 0.02, 0.5], [-1.58, 0.17, 1.35]]) {
    const s = new T.Group()
    const felt = std('#5a4029', { roughness: 1, kind: 'weave' })
    s.add(soft(0.1, 0.022, 0.26, 0.01, darkWood, [0, 0.011, 0]))
    const toe = mesh(new T.SphereGeometry(0.058, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), felt, [0, 0.016, 0.05])
    toe.scale.set(0.92, 1.05, 1.5)
    s.add(toe)
    s.add(mesh(new T.TorusGeometry(0.044, 0.011, 8, 20, Math.PI), cream, [0, 0.028, 0.0], [-Math.PI / 2, 0, 0]))
    s.position.set(x, 0.014, z)
    s.rotation.y = t
    world.add(s)
  }

  // reading glasses and a book on the side table, a stack on the floor

  openBook(-2.81, 0.738, -0.32, 0.62, '#23301f')
  for (let i = 0; i < 6; i++) {
    const c = std(['#4a1f15', '#2d3324', '#6a4c26', '#26221d', '#533018', '#39281a'][i], { roughness: 0.85 })
    const g = new T.Group()
    const [w, d, h] = [between(0.2, 0.26), between(0.15, 0.18), between(0.03, 0.048)]
    for (const s of [-1, 1]) g.add(soft(w, 0.005, d, 0.002, c, [0, s * (h / 2), 0]))
    g.add(box(w - 0.012, h - 0.004, d - 0.012, cream, [0.002, 0, 0]))
    g.add(soft(0.008, h + 0.004, d, 0.003, c, [-w / 2, 0, 0]))
    g.position.set(-3.35 + between(-0.015, 0.015), 0.03 + i * 0.047, -0.05 + between(-0.015, 0.015))
    g.rotation.y = between(-0.35, 0.35)
    world.add(g)
  }
  mug(-3.34, 0.295, -0.05, '#49382a', 2.1)

  // jacket over the spindle chair

  const coat = std('#3b444d', { roughness: 1, side: T.DoubleSide, kind: 'weave' })
  const seatPos = [1.35 - 0.5, 0, wallZ + 1.3]
  const jacket = new T.Group()
  jacket.position.set(...seatPos)
  jacket.rotation.y = 2.75
  const cg = new T.PlaneGeometry(0.52, 1, 30, 46)
  const cp = cg.attributes.position
  const hang = new T.CatmullRomCurve3([[0.4, -0.35], [0.62, -0.335], [0.86, -0.325], [0.985, -0.315], [1.01, -0.27], [0.975, -0.215], [0.8, -0.165], [0.64, -0.135], [0.56, -0.125]].map(([y, z]) => new T.Vector3(0, y, z)))

  for (let i = 0; i < cp.count; i++) {
    const k = cp.getY(i) + 0.5
    const x = cp.getX(i)
    const c = hang.getPointAt(k)
    const d = hang.getTangentAt(k)
    const f = 0.012 + (Math.sin(x * 34 + k * 4) * 0.009 + Math.sin(x * 15 + 2) * 0.007) * (0.3 + Math.abs(k - 0.55) * 1.6)

    // shoulders slope down with the curve of the chair

    const slope = Math.min(0.19, Math.pow(Math.abs(x) / 0.2, 2) * 0.145) * Math.min(1, Math.max(0, (c.y - 0.5) / 0.4))
    cp.setXYZ(i, x * (0.94 + Math.abs(k - 0.6) * 0.16), c.y + d.z * f - slope, c.z - d.y * f)
  }

  cg.computeVertexNormals()
  jacket.add(mesh(cg, coat))

  for (const s of [-1, 1]) {
    const arm = new T.CatmullRomCurve3([[0.09, 0.9, -0.285], [0.215, 0.81, -0.285], [0.275, 0.66, -0.31], [0.272, 0.5, -0.335], [0.262, 0.36, -0.325]].map(([x, y, z]) => new T.Vector3(s * x, y, z)))
    const g = new T.TubeGeometry(arm, 40, 0.05, 16)
    const p = g.attributes.position

    // creases at the elbow

    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      const c = Math.sin(y * 90 + p.getX(i) * 40) * 0.004 * Math.exp(-Math.pow((y - 0.62) * 6, 2))
      p.setX(i, p.getX(i) + c)
      p.setZ(i, p.getZ(i) + c)
    }

    g.computeVertexNormals()
    jacket.add(mesh(g, coat))
    jacket.add(mesh(new T.TorusGeometry(0.047, 0.008, 8, 20), coat, [s * 0.262, 0.365, -0.325], [Math.PI / 2, 0, 0]))
  }

  world.add(jacket)

  // rolled posters in a tall basket

  const tall = [2.42, 0, -2.45]
  for (let i = 0; i < 13; i++) world.add(mesh(new T.TorusGeometry(0.125 + Math.sin(i * 0.5) * 0.006, 0.0175, 7, 26), rope, [tall[0], 0.018 + i * 0.0325, tall[2]], [Math.PI / 2, 0, 0]))
  for (const [x, z, h, a, b] of [[-0.05, 0.02, 0.78, 0.06, 0.1], [0.04, -0.04, 0.9, -0.08, -0.06], [0.03, 0.05, 0.7, 0.1, -0.1], [-0.04, -0.05, 0.84, -0.1, 0.05]]) {
    world.add(mesh(new T.CylinderGeometry(0.026, 0.026, h, 18, 1, true), std('#a39474', { roughness: 1, side: T.DoubleSide }), [tall[0] + x, h / 2 + 0.03, tall[2] + z], [a, 0, b]))
    world.add(mesh(new T.CylinderGeometry(0.015, 0.015, h * 0.995, 14, 1, true), std('#8c7c5e', { roughness: 1, side: T.DoubleSide }), [tall[0] + x, h / 2 + 0.03, tall[2] + z], [a, 0, b]))
  }

  // records pulled out of the crate

  for (let i = 0; i < 4; i++) {
    const art = paint(128, 128, (x, w) => {
      x.fillStyle = ['#3a2418', '#2a2f2c', '#54381f', '#231d1b'][i]
      x.fillRect(0, 0, w, w)
      x.fillStyle = ['#8a6238', '#6d6a52', '#231710', '#6a2a1c'][i]
      if (i % 2) x.fillRect(18, 24, 92, 46)
      else {
        x.beginPath()
        x.arc(64, 58, 34, 0, 7)
        x.fill()
      }
      x.fillStyle = '#b8a27a'
      x.fillRect(20, 100, 60, 5)
      x.fillRect(20, 110, 40, 4)
    })
    const s = mesh(new T.BoxGeometry(0.31, 0.31, 0.005), std('#fff', { map: art, roughness: 0.75 }), [-1.96 + i * 0.045, 0.15, -1.86 + i * 0.035], [-0.28, 0.25 + i * 0.1, 0])
    world.add(s)
  }
  world.add(tube(0.15, 0.15, 0.003, std('#0d0b0a', { roughness: 0.3 }), [-1.5, 0.006, -1.72], [0, 0, 0], 48))
  world.add(tube(0.05, 0.05, 0.0035, std('#5d2618'), [-1.5, 0.0065, -1.72], [0, 0, 0], 28))

  // photos clipped to a string above the tools

  const string = new T.CatmullRomCurve3([new T.Vector3(0.3, 3.0, wallZ + 0.22), new T.Vector3(0.95, 2.96, wallZ + 0.23), new T.Vector3(1.75, 2.96, wallZ + 0.23), new T.Vector3(2.45, 3.0, wallZ + 0.22)])
  world.add(mesh(new T.TubeGeometry(string, 40, 0.003, 4), rope))
  for (let i = 0; i < 7; i++) {
    const p = string.getPoint(0.08 + i * 0.14)
    const g = new T.Group()
    g.position.copy(p)
    g.rotation.z = between(-0.13, 0.13)
    const art = photoArt(i)

    // swap in a real screenshot once it has loaded

    const pic = new Image()
    pic.onload = () => {
      const c = art.image
      const x = c.getContext('2d')
      const s = Math.min(pic.width / 108, pic.height / 102)
      x.drawImage(pic, (pic.width - 108 * s) / 2, (pic.height - 102 * s) / 2, 108 * s, 102 * s, 10, 10, 108, 102)
      art.needsUpdate = true
    }
    pic.src = `shots/${['dead-air-board', 'crimson-warden', 'bloom-home', 'graves-farm', 'hive-pyreworm', 'pourdle-guesses', 'dead-air-desk'][i]}.webp`

    g.add(mesh(new T.PlaneGeometry(0.14, 0.165), surface(new T.MeshStandardMaterial({ map: art, roughness: 0.6, side: T.DoubleSide }), 'fine'), [0, -0.09, 0.006], [between(-0.12, 0.02), 0, 0]))
    g.add(box(0.012, 0.04, 0.012, wood, [0, -0.005, 0.01]))
    world.add(g)
  }

  // sticky notes over the bench

  const inks = ['#a08a4a', '#8c7442', '#9c8f66', '#7d6b3e']
  for (let i = 0; i < 7; i++) {
    const note = paint(64, 64, (x, w) => {
      x.fillStyle = inks[i % 4]
      x.fillRect(0, 0, w, w)
      x.fillStyle = '#2a1c10'
      for (let k = 0; k < 4; k++) x.fillRect(9, 13 + k * 11, between(20, 46), 3)
    })
    world.add(mesh(new T.PlaneGeometry(0.075, 0.075), std('#fff', { map: note, side: T.DoubleSide }), [2.1 + (i % 4) * 0.088, 1.27 - Math.floor(i / 4) * 0.095, wallZ + 0.092], [0.12, 0, between(-0.12, 0.12)]))
  }
  mug(0.62, 0.925, wallZ + 0.62, '#5a2a1c', 0.6)
  mug(-0.02, 0.48, 0.5, '#75664c', 2.6, false)

  // rings left by cups

  const ringArt = paint(128, 128, x => {
    x.strokeStyle = '#140a0599'
    x.lineWidth = 5
    x.beginPath()
    x.arc(64, 64, 46, 0.3, 5.9)
    x.stroke()
    x.lineWidth = 2
    x.beginPath()
    x.arc(66, 63, 50, 2, 6)
    x.stroke()
  })
  const stain = new T.MeshBasicMaterial({ map: ringArt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  for (const [x, y, z] of [[0.05, 0.482, 0.98], [-0.95, 0.482, 0.95], [0.9, 0.927, wallZ + 0.7], [1.75, 0.927, wallZ + 0.74]]) {
    const m = live(new T.Mesh(new T.PlaneGeometry(0.1, 0.1), stain))
    m.rotation.set(-Math.PI / 2, 0, rand() * 6)
    m.position.set(x, y, z)
    world.add(m)
  }

  // wet boot prints from the porch, drying as they go

  const sole = paint(64, 160, (x, w, h) => {
    x.fillStyle = '#0a0604'
    x.beginPath()
    x.ellipse(32, 48, 23, 42, 0, 0, 7)
    x.fill()
    x.fillRect(16, 104, 32, 40)
    x.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 9; i++) x.fillRect(0, 14 + i * 15, w, 4)
    for (let i = 0; i < 60; i++) x.fillRect(rand() * w, rand() * h, 3, 3)
  })
  for (let i = 0; i < 11; i++) {
    const m = new T.MeshBasicMaterial({ map: sole, transparent: true, opacity: 0.62 - i * 0.048, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    const p = live(new T.Mesh(new T.PlaneGeometry(0.11, 0.28), m))
    p.rotation.set(-Math.PI / 2, 0, 0.28 + (i % 2 ? 0.14 : -0.1))
    p.position.set(-1.55 - i * 0.12 + (i % 2 ? 0.1 : -0.1), i < 5 ? 0.006 : 0.023, 3.45 - i * 0.38)
    if (i > 8) p.position.y = 0.006
    world.add(p)
  }

  // leaves that blew in

  const leafShape = new T.Shape()
  leafShape.moveTo(0, 0)
  leafShape.bezierCurveTo(0.035, 0.015, 0.03, 0.055, 0, 0.085)
  leafShape.bezierCurveTo(-0.03, 0.055, -0.035, 0.015, 0, 0)
  const dry = ['#5a3417', '#6e4a20', '#43301a', '#703019'].map(c => std(c, { roughness: 1, side: T.DoubleSide }))
  for (let i = 0; i < 46; i++) {
    const g = new T.ShapeGeometry(leafShape, 4)
    const p = g.attributes.position
    for (let k = 0; k < p.count; k++) p.setZ(k, Math.abs(p.getX(k)) * 0.5 + Math.sin(p.getY(k) * 30) * 0.004)
    g.computeVertexNormals()
    const inside = i < 26
    world.add(mesh(g, dry[i % 4], inside ? [between(-4.4, 4.6), 0.008, 3.55 - Math.pow(rand(), 2) * 1.3] : [between(-3.2, 0), -0.02, between(3.9, 4.8)], [-Math.PI / 2 + between(-0.25, 0.25), between(-0.25, 0.25), rand() * 6]))
  }

  // broom left against the corner post

  world.add(tube(0.012, 0.014, 1.35, wood, [-4.62, 0.86, 3.42], [0.1, 0, 0.1], 9))
  const straw = std('#8a6d3c', { roughness: 1 })
  for (let i = 0; i < 70; i++) {
    const u = between(-1, 1)
    world.add(tube(0.0025, 0.0035, 0.34, straw, [-4.555 + u * 0.06, 0.17, 3.49 + between(-0.022, 0.022)], [between(-0.05, 0.12), 0, u * 0.34 + 0.08], 4))
  }
  world.add(soft(0.11, 0.05, 0.05, 0.014, rope, [-4.565, 0.33, 3.475], [0, 0, 0.1]))

  // hanging plant under the rafters

  const pot = new T.Group()
  pot.position.set(-3.75, 2.62, 2.2)
  world.add(pot)
  pot.add(lathe([[0, 0], [0.085, 0], [0.12, 0.06], [0.135, 0.15], [0.145, 0.155], [0.14, 0.175], [0.125, 0.17], [0.12, 0.14], [0, 0.14]], std('#5b3826', { roughness: 1, kind: 'stone' })))
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.4
    const cord = new T.CatmullRomCurve3([new T.Vector3(0, -0.06, 0), new T.Vector3(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1), new T.Vector3(Math.cos(a) * 0.15, 0.15, Math.sin(a) * 0.15), new T.Vector3(Math.cos(a) * 0.06, 0.55, Math.sin(a) * 0.06), new T.Vector3(0, 0.98, 0)])
    pot.add(mesh(new T.TubeGeometry(cord, 26, 0.006, 5), rope))
  }
  const green = ['#2c4526', '#3a5630', '#24381f'].map(c => std(c, { roughness: 0.75, side: T.DoubleSide }))
  for (let v = 0; v < 20; v++) {
    const a = rand() * 7
    const far = between(0.16, 0.36)
    const low = between(0.08, 0.42)
    const vine = new T.CatmullRomCurve3([new T.Vector3(0, 0.15, 0), new T.Vector3(Math.cos(a) * 0.13, 0.27, Math.sin(a) * 0.13), new T.Vector3(Math.cos(a) * far, 0.12, Math.sin(a) * far), new T.Vector3(Math.cos(a) * far * 1.06, 0.12 - low, Math.sin(a) * far * 1.06)])
    pot.add(mesh(new T.TubeGeometry(vine, 18, 0.0035, 4), green[2]))
    for (let i = 0; i < 12; i++) {
      const p = vine.getPoint(0.15 + i / 14)
      const g = new T.ShapeGeometry(leafShape, 3)
      const s = between(0.8, 1.35)
      g.scale(s, s, 1)
      const q = g.attributes.position
      for (let k = 0; k < q.count; k++) q.setZ(k, Math.abs(q.getX(k)) * 0.45)
      g.computeVertexNormals()
      pot.add(mesh(g, green[i % 3], [p.x, p.y, p.z], [between(0.3, 1.5), rand() * 6, between(-0.8, 0.8)]))
    }
  }

  // a clock that tells the visitor's own time

  const dial = paint(256, 256, (x, w) => {
    const c = w / 2
    x.fillStyle = '#b8a47c'
    x.fillRect(0, 0, w, w)
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2
      x.strokeStyle = '#22150c'
      x.lineWidth = i % 5 ? 2 : 5
      x.beginPath()
      x.moveTo(c + Math.cos(a) * 112, c + Math.sin(a) * 112)
      x.lineTo(c + Math.cos(a) * (i % 5 ? 105 : 98), c + Math.sin(a) * (i % 5 ? 105 : 98))
      x.stroke()
    }
    x.fillStyle = '#22150c'
    x.font = '700 29px "VCR OSD Mono", sans-serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    for (let i = 1; i <= 12; i++) x.fillText(i, c + Math.sin(i * Math.PI / 6) * 78, c - Math.cos(i * Math.PI / 6) * 78 + 2)
    x.fillStyle = '#3a241440'
    bear(x, c, c + 34, 0.4)
  })
  const clock = new T.Group()
  clock.position.set(3.45, 3.12, wallZ + 0.11)
  clock.add(tube(0.2, 0.21, 0.05, darkWood, [0, 0, 0], [Math.PI / 2, 0, 0], 36))
  clock.add(mesh(new T.TorusGeometry(0.175, 0.012, 8, 40), brass, [0, 0, 0.027]))
  clock.add(mesh(new T.CircleGeometry(0.172, 36), std('#fff', { map: dial, roughness: 0.8 }), [0, 0, 0.027]))
  world.add(clock)

  const hands = [[0.012, 0.09], [0.008, 0.135]].map(([w, l]) => {
    const h = live(new T.Group())
    h.add(mesh(new T.BoxGeometry(w, l, 0.004).translate(0, l / 2 - 0.012, 0), black))
    h.position.set(3.45, 3.12, wallZ + 0.145)
    world.add(h)
    return h
  })

  ticks.push(() => {
    const now = new Date()
    const m = now.getMinutes() + now.getSeconds() / 60
    hands[0].rotation.z = -((now.getHours() % 12) + m / 60) / 12 * Math.PI * 2
    hands[1].rotation.z = -m / 60 * Math.PI * 2
  })

  return { guitar }
}
