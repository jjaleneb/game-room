// builds the cabin, the island and everything on it

import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { buildPlaces } from './places.js'
import { dressKnight } from './knight.js'
import { leaf, leafArt, petalArt, bloom, cup, threads, bud } from './leaves.js'
import { buildExtra } from './extra.js'
import { addLife } from './lived.js'
import { buildHangout } from './hangout.js'
import { buildOutside, inWater } from './outside.js'
import { surface } from './detail.js'
import { paint, boards, timber, rugArt, plaidArt, plateArt, webArt, moonArt, nightArt, glowArt, barkArt, ringArt, labelArt } from './art.js'

// where the camera goes for each game, and the box that catches clicks

export const spots = {
  'dead-air': { look: [-3.25, 1.1, -3.1], from: [0.45, 0.95, 1.9], dist: 3.1, tag: [-3.4, 1.55, -2.9], box: [2.5, 2.6, 1.4], at: [-3.3, 1.3, -2.9] },
  'crimson-wood': { look: [3.6, 1.15, -2.7], from: [0.1, 0.16, 1.9], dist: 4.2, tag: [3.6, 2.85, -3], box: [2.1, 2.6, 1.3], at: [3.6, 1.3, -2.9] },
  'hive-exe': { look: [-4.45, 1.3, -1.55], from: [1.9, 0.4, 0.75], dist: 2.5, tag: [-4.5, 0.6, -1.15], box: [0.7, 2, 1.1], at: [-4.5, 1, -1.55] },
  'pourdle': { look: [-4.4, 1.05, 2.9], from: [1.8, 0.4, 0.7], dist: 3, tag: [-4.3, 1.25, 3.1], box: [0.8, 2.1, 1.2], at: [-4.4, 1.05, 2.9] },
  'bloom-and-vine': { look: [6.4, 0.85, 2.7], from: [0.9, 0.3, 1.2], dist: 3.6, tag: [6.4, 2.1, 2.7], box: [1.4, 2.4, 1.2], at: [6.4, 0.9, 2.7] },
  'seven-graves': { look: [1.5, 0.28, 5.75], from: [-0.35, 0.5, 1.8], dist: 4.1, tag: [-0.6, 0.75, 6.2], box: [4.2, 1.3, 1.3], at: [0.7, 0.4, 5.95] },
  'mailbox': { look: [0.72, 0.72, 4.75], from: [0.75, 0.3, 1.1], dist: 2.1, tag: [0.72, 1.28, 4.75], box: [0.6, 1.5, 0.7], at: [0.72, 0.5, 4.75] },
  'about-me': { look: [-2.2, 0.75, -0.8], from: [0.55, 0.42, 1.2], dist: 3, tag: [-2.0, 1.3, -0.7], box: [1.6, 1.3, 1.1], at: [-2.25, 0.65, -0.8] },
  'skills': { look: [1.35, 2, -3.5], from: [0.16, 0.06, 1.2], dist: 3, tag: [0.9, 2.12, -3.5], box: [2.2, 1.4, 0.35], at: [1.35, 2.05, -3.5] },
  'workbench': { look: [1.35, 1.1, -3.2], from: [0.1, 0.5, 1.2], dist: 2.5, tag: [0.75, 0.75, -2.8], box: [2.1, 1.35, 0.8], at: [1.35, 0.68, -3.15] },
  'wood-stove': { look: [-0.75, 1.15, -2.8], from: [0.4, 0.22, 1.5], dist: 4, tag: [-0.85, 2.45, -3.2], box: [1.9, 2.8, 1.5], at: [-0.85, 1.4, -2.9] },
  'old-tv': { look: [-4.35, 1, 1.45], from: [1.9, 0.16, 0.35], dist: 2.3, tag: [-4.4, 1.75, 1.45], box: [0.75, 1.5, 1.2], at: [-4.4, 0.75, 1.45] },
  'inspirations': { look: [-4.5, 1.25, -0.15], from: [1.9, 0.22, 0.5], dist: 2.7, tag: [-4.5, 2.42, 0], box: [0.5, 2.2, 1.35], at: [-4.6, 1.1, -0.15] },
  'radio': { look: [-1.55, 0.68, 2.98], from: [1.3, 0.42, 0.66], dist: 1.9, tag: [-1.55, 1.12, 2.98], box: [0.8, 1.1, 0.7], at: [-1.55, 0.5, 2.98] },
  'model-stand': { look: [2.02, 0.6, 2.86], from: [0.6, 0.42, 1.2], dist: 2.6, tag: [2.02, 1.35, 2.86], box: [1.1, 1.2, 1.1], at: [2.02, 0.6, 2.86] },
  'photos': { look: [1.38, 2.8, -3.65], from: [0.1, -0.02, 1.2], dist: 1.9, tag: [0.5, 3.2, -3.6], box: [2.4, 0.45, 0.4], at: [1.38, 2.94, -3.6] },
  'record-player': { look: [4.15, 0.95, 0.35], from: [1, 0.42, 0.72], dist: 2.5, tag: [4, 1.82, 0], box: [1, 0.85, 1.3], at: [4.2, 1.14, 0.32] },
  'game-shelf': { look: [4.25, 0.46, 0.36], from: [1, 0.3, 0.64], dist: 2.1, tag: [4.75, 0.98, -0.1], box: [0.9, 0.72, 1.35], at: [4.2, 0.36, 0.32] },
  'corkboard': { look: [-4.75, 2.36, 1.4], from: [1.9, 0.02, 0.3], dist: 2.2, tag: [-4.7, 2.5, 2.1], box: [0.25, 0.82, 1.25], at: [-4.74, 2.36, 1.4] },
  'trunk': { look: [3.95, 0.45, 1.75], from: [0.3, 0.6, 1.2], dist: 2.7, tag: [4.05, 1.1, 1.75], box: [1.3, 1, 0.9], at: [3.95, 0.45, 1.75] },
  'code-highlights': { look: [-0.4, 0.5, 0.75], from: [0.35, 1.1, 1.1], dist: 2.1, tag: [-0.35, 0.85, 0.75], box: [1.6, 0.75, 0.9], at: [-0.35, 0.36, 0.75] }
}

// small helpers

let seed = 7
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const between = (a, b) => a + rand() * (b - a)
const std = (color, { kind, ...more } = {}) => surface(new T.MeshStandardMaterial({ color, roughness: 0.8, ...more }), kind || (more.metalness > 0.2 ? 'metal' : 'fine'))

function mesh(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new T.Mesh(geo, mat)
  m.position.set(...pos)
  m.rotation.set(...rot)
  m.castShadow = m.receiveShadow = true
  return m
}

const box = (w, h, d, mat, pos, rot) => mesh(new T.BoxGeometry(w, h, d), mat, pos, rot)
const soft = (w, h, d, r, mat, pos, rot) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, pos, rot)
const tube = (r1, r2, h, mat, pos, rot, n = 20) => mesh(new T.CylinderGeometry(r1, r2, h, n), mat, pos, rot)
const lathe = (pts, mat, pos, rot) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 24), mat, pos, rot)

// a piece of wood with the grain running along its longest side

function beam(w, h, d, mat, pos, rot) {
  const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(0.012, Math.min(w, h, d) * 0.24))
  const p = g.attributes.position
  const n = g.attributes.normal
  const long = w >= h && w >= d ? 0 : h >= d ? 1 : 2
  const shift = rand() * 3

  for (let i = 0; i < p.count; i++) {
    const at = [p.getX(i), p.getY(i), p.getZ(i)]
    const face = [n.getX(i), n.getY(i), n.getZ(i)].findIndex(v => Math.abs(v) > 0.5)
    const side = [0, 1, 2].filter(a => a !== face)
    const u = side.includes(long) ? long : side[0]
    const v = side.find(a => a !== u)
    g.attributes.uv.setXY(i, at[u] + shift, at[v] + shift)
  }

  return mesh(g, mat, pos, rot)
}

// load every model at once

const files = ['desk', 'mic_boom', 'mixing_board', 'desk_lamp', 'lava_lamp', 'studio_chair', 'record_crate', 'tape_deck', 'mug', 'line_panel', 'tree_pine', 'tree_bare', 'tower', 'lot_sign', 'fern', 'mushrooms', 'flask', 'knight', 'armchair', 'carved_bear', 'cushion', 'tuner']

const loader = new GLTFLoader()

async function loadModel(f) {
  const res = await fetch(`models/${f}.json`)
  if (!res.ok) throw new Error(`could not load ${f}`)

  const bytes = Uint8Array.from(atob((await res.json()).glb), c => c.charCodeAt(0))
  return loader.parseAsync(bytes.buffer, '')
}

async function loadModels(onProgress) {

  // plain image loading, which works in stricter browsers

  loader.register(parser => {
    parser.textureLoader = new T.TextureLoader(parser.options.manager)
    return { name: 'plain-textures' }
  })

  let done = 0
  const out = {}

  await Promise.all(files.map(async f => {
    const g = await loadModel(f)

    g.scene.traverse(o => {
      if (!o.isMesh) return
      o.castShadow = o.receiveShadow = true
    })

    out[f] = g
    onProgress(++done / files.length)
  }))

  return out
}

// join everything still into a few big meshes, so there is far less to draw

function merge(world) {
  world.updateMatrixWorld(true)
  const piles = new Map()

  // plain surfaces of the same kind can share a mesh, with their color kept in the corners

  const plain = m => m.isMeshStandardMaterial && m.type === 'MeshStandardMaterial' && m.userData.kind && !m.map && !m.bumpMap && !m.emissiveMap && !m.envMap && !m.transparent && !m.vertexColors && !m.polygonOffset && m.emissive.getHex() === 0
  const step = v => Math.round(v * 12) / 12

  const visit = o => {
    if (o.userData.live || o.isInstancedMesh || o.isSkinnedMesh || o.userData.model) return

    if (o.isMesh && o.visible && !Array.isArray(o.material) && !o.geometry.attributes.color) {
      const m = o.material
      const look = plain(m) ? [m.userData.kind, step(m.roughness), step(m.metalness), m.side, m.flatShading].join() : m.uuid
      const key = look + o.castShadow + o.receiveShadow
      if (!piles.has(key)) piles.set(key, [])
      piles.get(key).push(o)
    }

    o.children.forEach(visit)
  }

  visit(world)

  for (const pile of piles.values()) {
    if (pile.length < 2) continue

    const first = pile[0].material
    const mixed = pile.some(o => o.material !== first)

    const parts = pile.map(o => {
      const g = o.geometry.clone()
      const count = g.attributes.position.count
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      if (!g.index) g.setIndex([...Array(count).keys()])

      if (mixed) {
        const { r, g: green, b } = o.material.color
        const tint = new Float32Array(count * 3)
        for (let i = 0; i < count; i++) tint.set([r, green, b], i * 3)
        g.setAttribute('color', new T.BufferAttribute(tint, 3))
      }

      // a mirrored part needs its triangles turned back around

      if (o.matrixWorld.determinant() < 0) {
        const a = g.index.array
        for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]
      }

      return g.applyMatrix4(o.matrixWorld)
    })

    let mat = first

    if (mixed) {
      mat = surface(new T.MeshStandardMaterial({ roughness: first.roughness, metalness: first.metalness, side: first.side, flatShading: first.flatShading, vertexColors: true }), first.userData.kind)
    }

    const one = new T.Mesh(mergeGeometries(parts), mat)
    one.castShadow = pile[0].castShadow
    one.receiveShadow = pile[0].receiveShadow
    parts.forEach(g => g.dispose())
    pile.forEach(o => o.removeFromParent())
    world.add(one)
  }
}

export async function buildRoom(scene, data, onProgress) {
  const models = await loadModels(onProgress)
  const world = new T.Group()
  const ticks = []
  scene.add(world)

  const put = (name, pos, turn = 0, scale = 1, parent = world) => {
    const o = models[name].scene.clone()
    o.position.set(...pos)
    o.rotation.y = turn
    o.scale.multiplyScalar(scale)
    o.userData.model = true
    parent.add(o)
    return o
  }

  // sculpted models come in plain, so give them real sizes and a material

  const sculpt = (name, mat, pos, turn = 0, scale = 1, parent = world) => {
    const root = models[name].scene
    root.updateMatrixWorld(true)
    let part
    root.traverse(o => part ||= o.isMesh && o)

    const g = new T.BufferGeometry()
    const at = part.geometry.attributes

    for (const k of ['position', 'normal']) {
      const flat = new Float32Array(at[k].count * 3)
      for (let i = 0; i < at[k].count; i++) flat.set([at[k].getX(i), at[k].getY(i), at[k].getZ(i)], i * 3)
      g.setAttribute(k, new T.BufferAttribute(flat, 3))
    }

    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(at.position.count * 2), 2))
    g.setIndex(part.geometry.index.clone())
    g.applyMatrix4(part.matrixWorld)
    const m = mesh(g, mat, pos, [0, turn, 0])
    m.scale.setScalar(scale)
    parent.add(m)
    return m
  }

  // materials used in more than one place

  const wooden = (map, more) => surface(new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 2.2, roughness: 0.66, ...more }), 'wood')
  const wallWood = ['#5f412c', '#6b4a33', '#513523', '#735038', '#5a3d29'].map(c => wooden(timber(c)))
  const floorWood = ['#4a2b1a', '#54321f', '#3f2415', '#5c3823'].map(c => wooden(timber(c), { roughness: 0.34 }))
  const backing = std('#120b07', { roughness: 1 })
  const wood = wooden(timber('#65401f'))
  const darkWood = wooden(timber('#38210f'))
  const barkMap = barkArt()
  const bark = surface(new T.MeshStandardMaterial({ map: barkMap, bumpMap: barkMap, bumpScale: 5, roughness: 1 }), 'dirt')
  const cutEnd = surface(new T.MeshStandardMaterial({ map: ringArt(), roughness: 0.95 }), 'wood')
  const brass = std('#c98f3f', { metalness: 0.85, roughness: 0.32 })
  const black = std('#1b1512', { roughness: 0.6 })
  const flame = std('#ffd28a', { emissive: '#ff9c3c', emissiveIntensity: 5 })
  const glow = glowArt()

  // things that move are marked, so they stay out of the big merge at the end

  const live = o => {
    o.userData.live = true
    return o
  }

  // a round log: bark outside, pale rings at the ends

  const log = (r, len, pos, rot, parent = world) => {
    const g = new T.Group()
    g.position.set(...pos)
    g.rotation.set(...rot)
    const side = new T.CylinderGeometry(r, r * 1.04, len, 16, Math.max(2, Math.ceil(len / 0.09)), true)
    const sp = side.attributes.position
    const off = rand() * 9

    for (let i = 0; i < sp.count; i++) {
      const a = Math.atan2(sp.getZ(i), sp.getX(i))
      const y = sp.getY(i)
      const k = 1 + Math.sin(a * 5 + off + y * 6) * 0.028 + Math.sin(a * 9 - y * 11 + off) * 0.022 + Math.sin(a * 2 + y * 17) * 0.018
      sp.setX(i, sp.getX(i) * k)
      sp.setZ(i, sp.getZ(i) * k)
      side.attributes.uv.setXY(i, side.attributes.uv.getX(i) * Math.max(1, Math.round(r * 9)), y * 1.6 + off)
    }

    side.computeVertexNormals()
    g.add(mesh(side, bark))
    for (const s of [-1, 1]) g.add(mesh(new T.CircleGeometry(r * (s > 0 ? 1.01 : 1.05), 18), cutEnd, [0, s * len / 2, 0], [-s * Math.PI / 2, 0, 0]))
    parent.add(g)
  }

  // a flickering flame with a halo around it

  const fires = []
  const fire = (pos, size, parent = world) => {
    const f = live(new T.Mesh(new T.SphereGeometry(0.016, 8, 8), flame))
    f.scale.set(1, 2.3, 1).multiplyScalar(size)
    f.position.set(...pos)

    const halo = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#ff8f3a', transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false })))
    halo.position.copy(f.position)
    halo.scale.setScalar(0.34 * size)
    parent.add(f, halo)
    fires.push({ f, halo, size })
  }

  ticks.push(t => fires.forEach(({ f, halo, size }, i) => {
    const k = 1 + Math.sin(t * 9 + i * 4) * 0.08 + Math.sin(t * 23 + i * 7) * 0.05
    f.scale.y = 2.3 * size * k
    halo.scale.setScalar(0.34 * size * k)
  }))

  const nail = std('#17110d', { metalness: 0.5, roughness: 0.5 })

  // floor, on a footing of rough stones

  world.add(beam(9.9, 0.24, 7.5, darkWood, [0, -0.125, 0]))
  world.add(box(9.7, 0.01, 7.3, backing, [0, -0.02, 0]))

  // boards laid one at a time, each sitting a little differently

  for (let z = -3.55; z < 3.6; z += 0.203) {
    let x = -4.85 - between(0, 1.6)

    while (x < 4.85) {
      const len = between(1.3, 2.9)
      const l = Math.max(-4.85, x)
      const r = Math.min(4.85, x + len)

      if (r - l > 0.05) {
        const b = beam(r - l - 0.006, 0.03, 0.197, floorWood[Math.floor(rand() * 4)], [(l + r) / 2, -0.015 - between(0, 0.0045), z], [between(-0.006, 0.006), 0, between(-0.0012, 0.0012)])
        b.castShadow = false
        world.add(b)

        // nail heads at the ends

        for (const e of [l + 0.05, r - 0.05]) for (const s of [-0.055, 0.055]) world.add(mesh(new T.CircleGeometry(0.0055, 6), nail, [e, 0.0022, z + s], [-Math.PI / 2, 0, 0]))
      }

      x += len
    }
  }

  const pebble = std('#565049', { flatShading: true, roughness: 1 })

  for (let i = 0; i < 40; i++) {
    const front = i < 23
    const m = mesh(new T.IcosahedronGeometry(between(0.14, 0.22), 0), pebble, front ? [-4.85 + i * 0.44, -0.24, 3.78] : [4.98, -0.24, 3.4 - (i - 23) * 0.42], [rand() * 3, rand() * 3, 0])
    m.scale.y = 0.75
    world.add(m)
  }

  const braid = new T.RingGeometry(0.0001, 1, 150, 74)
  const bp2 = braid.attributes.position

  for (let i = 0; i < bp2.count; i++) {
    const x = bp2.getX(i)
    const y = bp2.getY(i)
    const r = Math.hypot(x, y)
    const a = Math.atan2(y, x)
    const ring = Math.abs(Math.sin(r * Math.PI * 24))
    const twist = Math.sin(a * 130 + Math.floor(r * 24) * 2.4) * 0.0022
    bp2.setXYZ(i, x * 2.35, y * 1.6, r > 0.985 ? 0 : 0.005 + ring * 0.011 + twist + Math.sin(x * 5 + y * 3) * 0.003)
  }

  braid.computeVertexNormals()
  const rug = mesh(braid, surface(new T.MeshStandardMaterial({ map: rugArt(), roughness: 1 }), 'knit'), [-0.35, 0.006, 0.6], [-Math.PI / 2, 0, 0])
  rug.castShadow = false
  world.add(rug)

  // back wall with a pointed gable and a window over the radio desk

  const H = 3
  const peak = 5.1
  const wallZ = -3.67
  const leftX = -4.87
  const win = { l: -4.1, r: -2.4, b: 1.32, t: 2.35 }
  const side = { l: 2.2, r: 3.15, b: 1.3, t: 2.3 }

  const wall = (points, hole) => {
    const shape = new T.Shape(points.map(p => new T.Vector2(...p)))
    shape.holes.push(new T.Path([[hole.l, hole.b], [hole.l, hole.t], [hole.r, hole.t], [hole.r, hole.b]].map(p => new T.Vector2(...p))))
    return mesh(new T.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), backing)
  }

  const back = wall([[-4.94, 0], [4.94, 0], [4.94, H], [0, peak], [-4.94, H]], win)
  back.position.z = wallZ - 0.07
  world.add(back)

  const left = wall([[-3.7, 0], [3.67, 0], [3.67, H], [-3.7, H]], side)
  left.rotation.y = Math.PI / 2
  left.position.x = leftX - 0.07
  world.add(left)

  // wall boards, fitted around the window and under the roof

  const panel = (parent, half, hole, gable) => {
    for (let y = 0; y < (gable ? peak : H) - 0.05; y += 0.2) {
      const room = y + 0.2 <= H ? half : (peak - y - 0.1) / (peak - H) * 4.94
      let x = -half - between(0, 1.4)

      while (x < half) {
        const len = between(1.1, 2.6)
        const cuts = y + 0.19 > hole.b && y + 0.01 < hole.t ? [[-room, hole.l], [hole.r, room]] : [[-room, room]]

        for (const [a, b] of cuts) {
          const l = Math.max(a, x)
          const r = Math.min(b, x + len)
          if (r - l < 0.04) continue

          parent.add(beam(r - l - 0.005, 0.192, 0.05, wallWood[Math.floor(rand() * 5)], [(l + r) / 2, y + 0.1, 0.045 + between(-0.007, 0.007)], [between(-0.014, 0.014), 0, between(-0.0015, 0.0015)]))
        }

        x += len
      }
    }
  }

  const northBoards = new T.Group()
  northBoards.position.z = wallZ
  panel(northBoards, 4.92, win, true)
  world.add(northBoards)

  const westBoards = new T.Group()
  westBoards.rotation.y = Math.PI / 2
  westBoards.position.x = leftX
  panel(westBoards, 3.66, side, false)
  world.add(westBoards)

  // trim, corner posts and the open roof frame

  world.add(beam(9.7, 0.14, 0.05, darkWood, [0, 0.07, wallZ + 0.1]))
  world.add(beam(0.05, 0.14, 7.3, darkWood, [leftX + 0.095, 0.07, 0]))
  world.add(beam(9.7, 0.15, 0.12, darkWood, [0, H - 0.02, wallZ + 0.1]))
  world.add(beam(0.18, 0.18, 7.7, darkWood, [leftX + 0.01, H + 0.04, 0.05]))

  const pitch = Math.atan2(peak - H, 4.94)
  const reach = Math.hypot(peak - H, 4.94) + 0.35

  for (const z of [wallZ, -1.9, -0.1, 1.7, 3.6]) {
    world.add(beam(reach, 0.19, 0.16, darkWood, [-2.6, (H + peak) / 2 + 0.06, z], [0, 0, pitch]))
  }

  world.add(beam(reach, 0.19, 0.24, darkWood, [2.6, (H + peak) / 2 + 0.06, wallZ], [0, 0, -pitch]))
  world.add(beam(0.22, 0.26, 7.9, darkWood, [0, peak + 0.12, 0.05]))

  // slim rails across the rafters

  for (const k of [0.25, 0.5, 0.75]) world.add(beam(0.09, 0.07, 7.7, darkWood, [-4.94 * (1 - k), H + (peak - H) * k + 0.19, 0.05]))

  // crossed log ends on the open corners

  const stack = (x, z, along) => {
    for (let i = 0; i < 15; i++) {
      const out = i % 2 === 0
      const turn = out === along ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]
      log(0.105, 0.5, [x, 0.1 + i * 0.2, z], turn)
    }
  }

  stack(leftX + 0.02, 3.72, true)
  stack(4.93, wallZ, false)

  // a porch out front

  const deck = new T.Group()
  deck.position.set(-1.6, -0.06, 4.3)
  world.add(deck)
  for (let i = 0; i < 6; i++) deck.add(beam(3.4, 0.05, 0.155, wood, [0, between(-0.004, 0.004), -0.42 + i * 0.165]))
  for (const x of [-1.62, 1.62]) log(0.07, 0.95, [x, 0.36, 0.42], [0, 0, 0], deck)
  for (const x of [-1.62, -0.75]) log(0.06, 0.95, [x, 0.36, 0.42], [0, 0, 0], deck)
  deck.add(tube(0.035, 0.035, 0.9, wood, [-1.18, 0.74, 0.42], [0, 0, Math.PI / 2], 10))
  deck.add(tube(0.03, 0.03, 0.9, wood, [-1.18, 0.4, 0.42], [0, 0, Math.PI / 2], 10))
  deck.add(beam(1.3, 0.05, 0.3, wood, [0.6, -0.11, 0.62]))

  // rocking chair and a lantern on the post

  const rocker = new T.Group()
  rocker.position.set(1.05, 0.03, -0.05)
  rocker.rotation.y = 0.35
  for (const s of [-1, 1]) {
    const bow = new T.CatmullRomCurve3([new T.Vector3(s * 0.22, 0.09, -0.36), new T.Vector3(s * 0.22, 0.015, -0.05), new T.Vector3(s * 0.22, 0.03, 0.2), new T.Vector3(s * 0.22, 0.08, 0.36)])
    rocker.add(mesh(new T.TubeGeometry(bow, 16, 0.016, 6), wood))
    rocker.add(tube(0.016, 0.016, 0.62, wood, [s * 0.22, 0.34, 0.18], [0, 0, 0], 8))
    rocker.add(tube(0.018, 0.018, 1.05, wood, [s * 0.22, 0.56, -0.24], [-0.12, 0, 0], 8))
    rocker.add(beam(0.05, 0.022, 0.5, wood, [s * 0.23, 0.63, -0.02]))
  }
  rocker.add(beam(0.48, 0.03, 0.44, wood, [0, 0.38, -0.02]))
  for (let i = 0; i < 5; i++) rocker.add(tube(0.01, 0.01, 0.6, wood, [-0.15 + i * 0.075, 0.72, -0.27], [-0.12, 0, 0], 6))
  rocker.add(beam(0.5, 0.09, 0.03, wood, [0, 1.03, -0.31], [-0.12, 0, 0]))
  deck.add(rocker)

  // two pairs of boots by the step

  for (const [x, c, z] of [[-0.35, '#5c3419', 0.1], [-0.15, '#5c3419', 0.14], [-1.3, '#3a3f2c', -0.1], [-1.1, '#3a3f2c', -0.06]]) {
    const b = std(c, { roughness: 0.6, kind: 'leather' })
    const boot = new T.Group()
    boot.position.set(x, 0.025, z)
    boot.rotation.y = between(-0.25, 0.25)
    deck.add(boot)

    // sole and heel, a rounded toe, and a shaft that slumps open

    boot.add(soft(0.094, 0.022, 0.222, 0.01, black, [0, 0.011, 0.042]))
    boot.add(soft(0.086, 0.024, 0.07, 0.008, black, [0, 0.004, -0.04]))

    const foot = new T.SphereGeometry(1, 24, 16)
    const fp = foot.attributes.position
    for (let i = 0; i < fp.count; i++) {
      const [a, e, f] = [fp.getX(i), fp.getY(i), fp.getZ(i)]
      fp.setXYZ(i, a * 0.048 * (1 + f * 0.08), Math.max(-0.3, e) * 0.068 * (1 - f * 0.22), f * 0.125)
    }
    foot.computeVertexNormals()
    boot.add(mesh(foot, b, [0, 0.042, 0.05]))

    const shaft = lathe([[0.04, 0.03], [0.044, 0.07], [0.043, 0.12], [0.049, 0.19], [0.054, 0.245], [0.0555, 0.25], [0.049, 0.245], [0.044, 0.19], [0.036, 0.1], [0, 0.07]], b, [0, 0, -0.025])
    shaft.rotation.set(-0.06, 0, between(-0.06, 0.06))
    boot.add(shaft)

    const lace = std('#8a7350', { roughness: 1 })
    for (let i = 0; i < 5; i++) boot.add(tube(0.0026, 0.0026, 0.052, lace, [0, 0.105 + i * 0.026, 0.024 + i * 0.002 - Math.max(0, 1 - i) * -0.012], [0, 0, Math.PI / 2 + (i % 2 ? 0.3 : -0.3)], 5))
  }

  // windows: frames, the wet forest outside and tartan curtains

  const leaves = new T.MeshBasicMaterial({ map: nightArt() })
  leaves.color.setScalar(2.1)
  const cloth = surface(new T.MeshStandardMaterial({ map: plaidArt(), roughness: 1, side: T.DoubleSide }), 'weave')

  const drape = (w, h, flip) => {
    const g = new T.PlaneGeometry(w, h, 28, 6)
    const p = g.attributes.position

    // folds, gathered toward the side at the bottom

    for (let i = 0; i < p.count; i++) {
      const down = 0.5 - p.getY(i) / h
      const tuck = Math.sin(down * Math.PI * 0.62) * 0.34
      const x = p.getX(i) / w + 0.5
      p.setX(i, flip * ((x * (1 - tuck)) * w))
      p.setZ(i, Math.sin(x * 26) * 0.022)
    }

    // measure the cloth in meters so the checks stay square

    for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, g.attributes.uv.getX(i) * w * 1.3, g.attributes.uv.getY(i) * h)

    g.computeVertexNormals()
    return mesh(g, cloth)
  }

  const glaze = (hole, parent) => {
    const w = hole.r - hole.l
    const h = hole.t - hole.b
    const x = (hole.l + hole.r) / 2
    const y = (hole.b + hole.t) / 2
    const g = new T.Group()
    g.position.set(x, y, 0)
    const view = new T.Mesh(new T.PlaneGeometry(w, h), leaves)
    view.position.z = -0.06
    g.add(view)
    g.add(beam(w + 0.2, 0.08, 0.08, wood, [0, h / 2 + 0.03, 0.09]))
    g.add(beam(w + 0.3, 0.06, 0.16, wood, [0, -h / 2 - 0.03, 0.12]))
    for (const s of [-1, 1]) g.add(beam(0.08, h, 0.08, wood, [s * (w / 2 + 0.03), 0, 0.09]))
    g.add(beam(0.035, h, 0.04, wood, [0, 0, 0.03]))
    g.add(beam(w, 0.035, 0.04, wood, [0, 0, 0.03]))
    g.add(tube(0.012, 0.012, w + 0.36, black, [0, h / 2 + 0.11, 0.17], [0, 0, Math.PI / 2]))

    for (const s of [-1, 1]) {
      const c = drape(w * 0.42, h + 0.2, s)
      c.position.set(-s * (w / 2 + 0.1), 0.01, 0.17)
      g.add(c)
    }

    parent.add(g)
  }

  glaze(win, world.add(Object.assign(new T.Group(), { name: 'back' })).getObjectByName('back'))
  world.getObjectByName('back').position.z = wallZ

  const west = new T.Group()
  west.rotation.y = Math.PI / 2
  west.position.x = leftX
  world.add(west)
  glaze(side, west)

  // moonlight coming through the side window

  const shaft = paint(64, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#7f97c8')
    g.addColorStop(1, '#000')
    x.fillStyle = g
    x.fillRect(0, 0, w, h)

    // fade the sides so the beam has no hard edge

    const s = x.createLinearGradient(0, 0, w, 0)
    s.addColorStop(0, '#000')
    s.addColorStop(0.5, '#0000')
    s.addColorStop(1, '#000')
    x.fillStyle = s
    x.fillRect(0, 0, w, h)
  })
  const shaftMat = new T.MeshBasicMaterial({ map: shaft, transparent: true, opacity: 0.08, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })

  for (let i = 0; i < 4; i++) {
    const z = -3.05 + i * 0.23
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute([-4.78, 2.25, z, -4.78, 1.4, z, -2.1, 0.75, z + 1.15, -2.5, 0.02, z + 1.05], 3))
    g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2))
    g.setIndex([0, 1, 2, 1, 3, 2])
    world.add(new T.Mesh(g, shaftMat))
  }

  // snowshoes and arrows up on the gable

  const web = new T.MeshStandardMaterial({ map: webArt(), alphaTest: 0.4, side: T.DoubleSide, roughness: 0.9 })

  const snowshoe = (x, y, z, turn) => {
    const g = new T.Group()
    const w = 0.34
    const h = 0.98
    const rim = []

    for (let i = 0; i <= 10; i++) rim.push(new T.Vector3(-Math.cos(i / 10 * Math.PI) * w * 0.48, h * (0.13 + Math.sin(i / 10 * Math.PI) * 0.35), 0))
    rim.push(new T.Vector3(w * 0.36, -h * 0.17, 0), new T.Vector3(w * 0.12, -h * 0.36, 0), new T.Vector3(0.008, -h * 0.5, 0), new T.Vector3(0, -h * 0.66, 0), new T.Vector3(-0.008, -h * 0.5, 0), new T.Vector3(-w * 0.12, -h * 0.36, 0), new T.Vector3(-w * 0.36, -h * 0.17, 0))
    g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 90, 0.013, 6, true), wood))
    g.add(mesh(new T.PlaneGeometry(w, h), web))
    g.position.set(x, y, z)
    g.rotation.z = turn
    world.add(g)
  }

  snowshoe(1.45, 3.62, wallZ + 0.12, -0.55)
  snowshoe(1.8, 3.56, wallZ + 0.17, 0.5)

  const arrow = (x, y, turn) => {
    const g = new T.Group()
    g.add(tube(0.009, 0.009, 1, wood, [0, 0, 0], [0, 0, Math.PI / 2], 6))
    g.add(mesh(new T.ConeGeometry(0.028, 0.08, 4), pebble, [0.53, 0, 0], [0, 0, -Math.PI / 2]))
    for (const s of [-1, 1]) g.add(box(0.15, 0.04, 0.004, std(s > 0 ? '#e6d4ae' : '#8c3b20'), [-0.42, s * 0.024, 0], [0, 0, s * 0.15]))
    g.position.set(x, y, wallZ + 0.12)
    g.rotation.z = turn
    world.add(g)
  }

  arrow(-2.5, 3.42, 0.3)
  arrow(-2.46, 3.4, Math.PI - 0.3)

  // plates over the mirror and a bear above the shelf

  for (const [x, y, r, shape] of [[2.98, 2.5, 0.13, 'pine'], [4.2, 2.55, 0.17, 'bear'], [3.4, 2.66, 0.13, 'pine']]) {
    world.add(tube(r * 1.08, r * 0.8, 0.03, wood, [x, y, wallZ + 0.1], [Math.PI / 2, 0, 0], 32))
    world.add(mesh(new T.CircleGeometry(r, 32), new T.MeshStandardMaterial({ map: plateArt(shape), roughness: 0.5 }), [x, y, wallZ + 0.121]))
  }

  // oil lantern with a brass reflector

  const sconce = new T.Group()
  sconce.position.set(-2.02, 1.72, wallZ + 0.1)
  sconce.add(tube(0.15, 0.13, 0.015, brass, [0, 0.08, 0.02], [Math.PI / 2, 0, 0], 28))
  sconce.add(box(0.03, 0.03, 0.16, black, [0, -0.1, 0.07]))
  sconce.add(lathe([[0, 0], [0.065, 0.01], [0.075, 0.05], [0.03, 0.085], [0.03, 0.1]], black, [0, -0.11, 0.15]))
  sconce.add(lathe([[0.032, 0], [0.055, 0.055], [0.03, 0.13], [0.026, 0.22]], std('#ffe3b5', { transparent: true, opacity: 0.35, roughness: 0.05, side: T.DoubleSide, depthWrite: false }), [0, -0.01, 0.15]))
  fire([0, 0.05, 0.15], 1.5, sconce)
  world.add(sconce)

  // iron candle chandelier

  const chandelier = new T.Group()
  chandelier.position.set(0, 3.75, 1.35)
  chandelier.scale.setScalar(1.4)
  chandelier.add(mesh(new T.TorusGeometry(0.46, 0.014, 8, 48), black, [0, 0, 0], [Math.PI / 2, 0, 0]))
  chandelier.add(tube(0.01, 0.01, 0.45, black, [0, 0.76, 0]))

  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2
    const x = Math.cos(a) * 0.46
    const z = Math.sin(a) * 0.46
    const arm = new T.CatmullRomCurve3([new T.Vector3(0, 0.56, 0), new T.Vector3(x * 0.4, 0.4, z * 0.4), new T.Vector3(x, 0, z)])
    chandelier.add(mesh(new T.TubeGeometry(arm, 14, 0.008, 5), black))
    chandelier.add(lathe([[0, -0.05], [0.03, -0.045], [0.05, 0], [0.056, 0.02], [0.02, 0.015]], brass, [x, 0.02, z]))
    chandelier.add(tube(0.022, 0.024, 0.12, std('#f3e3c2', { emissive: '#ff9c4a', emissiveIntensity: 0.25 }), [x, 0.09, z], [0, 0, 0], 10))
    fire([x, 0.19, z], 1.25, chandelier)
  }

  // a heavy iron band with rivets

  chandelier.add(mesh(new T.CylinderGeometry(0.475, 0.475, 0.07, 48, 1, true), std('#1b1512', { roughness: 0.5, metalness: 0.5, side: T.DoubleSide }), [0, 0, 0]))
  for (let i = 0; i < 18; i++) chandelier.add(mesh(new T.SphereGeometry(0.009, 6, 5), brass, [Math.cos(i / 18 * 6.283) * 0.48, 0, Math.sin(i / 18 * 6.283) * 0.48]))

  world.add(live(chandelier))

  // dead air: the radio desk

  const radio = new T.Group()
  radio.position.set(-1.9, 0, -1.4)
  world.add(radio)
  const dt = 0.775
  put('desk', [-1.35, 0, -1.68], 0, 1, radio)
  put('mixing_board', [-1.45, dt, -1.52], 0, 1, radio)
  put('tape_deck', [-0.42, dt, -1.75], -0.25, 1, radio)
  put('line_panel', [-2.08, dt, -1.5], 0.3, 1, radio)
  put('desk_lamp', [-2.4, dt, -1.75], 0.9, 1, radio)
  put('mic_boom', [-1.0, dt, -1.98], 0.55, 1, radio)
  put('mug', [-0.78, dt, -1.4], -0.6, 1, radio)
  put('studio_chair', [-1.15, 0, -0.55], 2.65, 1, radio)
  put('record_crate', [0.1, 0, -0.7], -0.12, 1, radio)

  const onAir = paint(512, 200, (x, w, h) => {
    x.fillStyle = '#b3261c'
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#fff3df'
    x.font = '700 108px "VCR OSD Mono", sans-serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText('ON AIR', w / 2, h / 2 + 6)
  })
  const airMat = new T.MeshStandardMaterial({ map: onAir, emissiveMap: onAir, emissive: '#fff', emissiveIntensity: 1 })
  world.add(soft(0.74, 0.31, 0.11, 0.03, darkWood, [-3.25, 2.74, -3.52]))
  const airFace = mesh(new T.PlaneGeometry(0.66, 0.24), airMat, [-3.25, 2.74, -3.46])
  airFace.castShadow = false
  world.add(live(airFace))

  // a tired old tube: it dips now and then

  ticks.push(t => {
    const dip = Math.sin(t * 1.7) * Math.sin(t * 0.63) > 0.93
    airMat.emissiveIntensity = dip ? 0.5 + 0.3 * Math.sin(t * 60) : 1
  })

  // crimson wood: the knight on a stone slab

  const stone = std('#5f6663', { flatShading: true, roughness: 1, kind: 'stone' })
  world.add(tube(0.55, 0.62, 0.14, stone, [3.1, 0.07, -2.7], [0, 0.3, 0], 9))

  const knight = models.knight.scene
  knight.position.set(3.1, 0.15, -2.7)
  knight.rotation.y = 0.25
  knight.scale.multiplyScalar(0.94)
  world.add(live(knight))

  dressKnight(knight, scene.environment)

  const mixer = new T.AnimationMixer(knight)
  const clip = name => models.knight.animations.find(a => a.name === name)
  const idle = mixer.clipAction(clip('Idle'))
  const slash = mixer.clipAction(clip('Slash'))
  idle.play()
  slash.setLoop(T.LoopOnce)
  slash.clampWhenFinished = true

  mixer.addEventListener('finished', () => {
    idle.reset().play()
    idle.crossFadeFrom(slash, 0.35, false)
  })

  const swing = () => {
    if (slash.isRunning()) return
    slash.reset().play()
    slash.crossFadeFrom(idle, 0.12, false)
  }

  // the parry game drives the swing by hand: how far in, how fast, and when to hold

  const knightAt = knight.position.clone()
  let rate = 1
  let push = 0

  const fighter = {
    strike(speed) {
      rate = speed
      slash.stop()
      slash.reset().play()
      slash.setEffectiveWeight(1)
      slash.crossFadeFrom(idle, 0.1, false)
    },
    rest() {
      rate = 1
      if (!idle.isRunning() || slash.isRunning()) {
        idle.reset().play()
        idle.crossFadeFrom(slash, 0.25, false)
      }
    },
    get at() { return slash.time },
    get busy() { return slash.isRunning() },
    hold: v => rate = v,
    stagger: v => push = v,

    tick(dt) {
      push *= Math.exp(-dt * 3.4)
      knight.position.set(knightAt.x - 0.25 * push * 0.5, knightAt.y, knightAt.z - push * 0.5)
      knight.rotation.x = -push * 0.32
    },
    reset() {
      push = 0
      fighter.rest()
      fighter.tick(0)
    }
  }

  put('flask', [3.75, 0, -2.2], 0, 0.8)

  // the mirror redraws the knight in characters, like the game does
  // layer 1 holds only the knight and his own light

  knight.traverse(o => {
    o.layers.enable(1)
    o.frustumCulled = false
  })

  const mirrorLight = new T.DirectionalLight('#fff', 4)
  mirrorLight.position.set(5.1, 5, 2.6)
  mirrorLight.target = knight
  mirrorLight.layers.set(1)
  scene.add(mirrorLight)

  const mirrorCam = new T.PerspectiveCamera(32, 0.52, 0.1, 20)
  mirrorCam.layers.set(1)
  mirrorCam.position.set(3.1 + 1.15, 1.35, -2.7 + 3.6)
  mirrorCam.lookAt(3.1, 1.18, -2.7)

  const cells = new T.Vector2(44, 62)
  const shot = new T.WebGLRenderTarget(cells.x * 2, cells.y * 2, { type: T.HalfFloatType })

  // same brightness ramp the game uses for metal

  const ramp = '..::oe8Q$&#%@@@@'
  const glyphs = paint(16 * 32, 46, (x, w, h) => {
    x.fillStyle = '#000'
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#fff'
    x.font = '700 42px "Courier New", monospace'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    ;[...ramp].forEach((c, i) => x.fillText(c, i * 32 + 16, h / 2))
  })

  const ascii = new T.ShaderMaterial({
    uniforms: { shot: { value: shot.texture }, glyphs: { value: glyphs }, cells: { value: cells } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D shot, glyphs;
      uniform vec2 cells;
      varying vec2 vUv;
      void main() {
        vec2 cell = floor(vUv * cells);
        vec2 local = fract(vUv * cells);
        vec4 s = texture2D(shot, (cell + 0.5) / cells);
        float lum = pow(clamp(dot(s.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0), 0.5);

        // pick a character by brightness

        float g = floor(clamp(pow(lum, 1.3), 0.0, 0.999) * 16.0);
        float ink = texture2D(glyphs, vec2((g + local.x) / 16.0, local.y)).r;

        // the empty forest behind him is scattered red marks

        float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
        float dust = texture2D(glyphs, vec2((floor(h * 6.0) + local.x) / 16.0, local.y)).r;
        float there = step(0.02, s.a);
        float trees = step(0.62, h + 0.28 * sin(cell.x * 0.9) * sin(cell.x * 0.37 + 1.0));
        vec3 bg = vec3(0.5, 0.035, 0.05) * dust * trees * (0.35 + vUv.y);
        vec3 col = mix(bg, (s.rgb * 1.5 + 0.12) * ink, there);
        gl_FragColor = vec4(vec3(0.018, 0.006, 0.01) + col, 1.0);
      }`
  })

  const mirror = new T.Group()
  mirror.position.set(4.18, 1.1, wallZ + 0.17)
  for (const s of [-1, 1]) {
    log(0.055, 2.12, [s * 0.51, 0, 0], [0, 0, 0], mirror)
    log(0.055, 1.3, [0, s * 0.96, 0.02], [0, 0, Math.PI / 2], mirror)
  }

  const glass = new T.Mesh(new T.PlaneGeometry(0.96, 1.86), ascii)
  glass.position.z = 0.045
  mirror.add(live(glass))
  world.add(mirror)

  // hive.exe: the robot on his shelf

  const shelfTop = 1.13
  const shelf = new T.Group()
  shelf.position.set(leftX + 0.3, 0, -1.55)

  for (const z of [-0.5, 0.5]) shelf.add(beam(0.4, 1.12, 0.05, wood, [0, 0.56, z]))
  for (const y of [0.12, 0.6, 1.1]) shelf.add(beam(0.42, 0.045, 1.08, wood, [0, y, 0]))

  // old books and a basket of kindling

  const covers = ['#6c2b1a', '#3f4a2c', '#8a6a34', '#2e2a22', '#7c4420', '#4a2d1a']
  let bookZ = -0.42

  for (let i = 0; i < 11; i++) {
    const w = between(0.04, 0.075)
    const h = between(0.24, 0.34)
    shelf.add(box(0.22, h, w, std(covers[i % 6]), [0.04, 0.625 + h / 2, bookZ + w / 2], [i === 10 ? -0.18 : 0, 0, 0]))
    bookZ += w + 0.006
  }

  for (let i = 0; i < 7; i++) log(0.045, 0.36, [0.02, 0.19 + Math.floor(i / 4) * 0.085, -0.3 + (i % 4) * 0.1 + Math.floor(i / 4) * 0.05], [0, 0, Math.PI / 2], shelf)
  world.add(shelf)

  const bot = new T.Group()
  const shell = std('#e7ece8', { roughness: 0.35, metalness: 0.1 })
  const trim = std('#e2683c', { roughness: 0.4 })
  bot.add(soft(0.25, 0.2, 0.18, 0.05, shell, [0, 0.19, 0]))
  bot.add(soft(0.1, 0.07, 0.02, 0.01, trim, [0, 0.2, 0.09]))

  for (const s of [-1, 1]) {
    bot.add(soft(0.07, 0.11, 0.1, 0.02, trim, [s * 0.07, 0.055, 0.01]))
    bot.add(soft(0.055, 0.15, 0.07, 0.025, shell, [s * 0.16, 0.19, 0.01], [0, 0, s * 0.25]))
    bot.add(tube(0.035, 0.035, 0.04, trim, [s * 0.19, 0.42, 0], [0, 0, Math.PI / 2]))
  }

  const face = document.createElement('canvas')
  face.width = 128
  face.height = 88
  const faceArt = new T.CanvasTexture(face)
  faceArt.colorSpace = T.SRGBColorSpace

  const drawFace = shut => {
    const x = face.getContext('2d')
    x.fillStyle = '#0b2329'
    x.fillRect(0, 0, 128, 88)
    x.fillStyle = '#7df0ff'
    for (const ex of [32, 80]) x.fillRect(ex, shut ? 42 : 26, 16, shut ? 5 : 28)
    x.fillRect(52, 64, 24, 6)
    faceArt.needsUpdate = true
  }

  drawFace(false)
  const head = new T.Group()
  head.position.y = 0.42
  head.add(soft(0.35, 0.25, 0.23, 0.07, shell))
  const screen = mesh(new T.PlaneGeometry(0.26, 0.17), new T.MeshStandardMaterial({ map: faceArt, emissiveMap: faceArt, emissive: '#fff', emissiveIntensity: 1.3 }), [0, 0, 0.117])
  screen.castShadow = false
  head.add(screen)
  head.add(tube(0.008, 0.008, 0.1, black, [0, 0.17, 0]))
  head.add(mesh(new T.SphereGeometry(0.024, 12, 10), std('#ff5a3c', { emissive: '#ff5a3c', emissiveIntensity: 1.6 }), [0, 0.23, 0]))
  bot.add(head)
  bot.position.set(-4.53, shelfTop, -1.58)
  bot.rotation.y = Math.PI / 2 - 0.35
  world.add(live(bot))

  let blinking = false

  ticks.push(t => {
    head.rotation.y = Math.sin(t * 0.6) * 0.3
    head.rotation.z = Math.sin(t * 0.9) * 0.05

    const shut = t % 3.7 < 0.13
    if (shut !== blinking) drawFace(blinking = shut)
  })

  // his two regions, one frozen and one burning

  const crystals = (color, glow, pos) => {
    const mat = std(color, { flatShading: true, emissive: glow, emissiveIntensity: 0.9, roughness: 0.25 })

    for (let i = 0; i < 4; i++) {
      const h = between(0.1, 0.24)
      world.add(mesh(new T.ConeGeometry(0.045, h, 5), mat, [pos[0] + between(-0.07, 0.07), pos[1] + h / 2, pos[2] + between(-0.06, 0.06)], [between(-0.25, 0.25), rand() * 3, between(-0.25, 0.25)]))
    }
  }

  crystals('#a9e8f2', '#2596b0', [-4.53, shelfTop, -1.2])
  crystals('#e5532b', '#d8340c', [-4.53, shelfTop, -1.94])

  // pourdle: an old bar cart in dark wood and tarnished metal

  const cart = new T.Group()
  const tarnish = std('#5a4830', { metalness: 0.75, roughness: 0.48 })
  const rod = (a, b, r = 0.011, mat = tarnish) => {
    const m = new T.Vector3(...a)
    const n = new T.Vector3(...b)
    const o = tube(r, r, m.distanceTo(n), mat, m.clone().add(n).multiplyScalar(0.5).toArray(), [0, 0, 0], 8)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n.sub(m).normalize())
    cart.add(o)
  }

  for (const y of [0.27, 0.74]) {
    cart.add(beam(0.92, 0.03, 0.44, darkWood, [0, y, 0]))
    for (const z of [-0.225, 0.225]) cart.add(beam(0.94, 0.05, 0.016, wood, [0, y + 0.006, z]))
    for (const x of [-0.465, 0.465]) cart.add(beam(0.016, 0.05, 0.45, wood, [x, y + 0.006, 0]))

    // rail and its little posts

    const rail = y + 0.115
    rod([-0.46, rail, -0.222], [0.46, rail, -0.222], 0.008)
    if (y < 0.5) rod([-0.46, rail, 0.222], [0.46, rail, 0.222], 0.008)
    for (const x of [-0.46, 0.46]) rod([x, rail, -0.222], [x, rail, 0.222], 0.008)
    for (let i = 1; i < 6; i++) rod([-0.46 + i * 0.153, y + 0.02, -0.222], [-0.46 + i * 0.153, rail, -0.222], 0.005)
  }

  for (const x of [-0.46, 0.46]) {
    for (const z of [-0.222, 0.222]) {
      rod([x, x < 0 ? 0.16 : 0.08, z], [x, 0.9, z], 0.014)
      for (const y of [0.25, 0.5, 0.72]) cart.add(mesh(new T.SphereGeometry(0.022, 12, 8), tarnish, [x, y, z]))
      cart.add(mesh(new T.SphereGeometry(0.023, 14, 10), tarnish, [x, 0.915, z]))
    }
  }

  // two spoked wheels, two casters and a push handle

  for (const z of [-0.262, 0.262]) {
    cart.add(mesh(new T.TorusGeometry(0.148, 0.013, 8, 36), black, [-0.4, 0.16, z]))
    cart.add(mesh(new T.TorusGeometry(0.136, 0.008, 6, 36), tarnish, [-0.4, 0.16, z]))
    cart.add(tube(0.026, 0.026, 0.05, tarnish, [-0.4, 0.16, z], [Math.PI / 2, 0, 0], 14))
    for (let i = 0; i < 10; i++) rod([-0.4, 0.16, z], [-0.4 + Math.cos(i * 0.628) * 0.135, 0.16 + Math.sin(i * 0.628) * 0.135, z], 0.0045)
    cart.add(mesh(new T.TorusGeometry(0.034, 0.013, 8, 18), black, [0.46, 0.046, z * 0.85]))
  }

  rod([-0.4, 0.16, -0.26], [-0.4, 0.16, 0.26], 0.01)
  for (const z of [-0.2, 0.2]) rod([0.46, 0.86, z], [0.6, 0.93, z], 0.011)
  rod([0.6, 0.93, -0.21], [0.6, 0.93, 0.21], 0.017, darkWood)

  // smoked glass with something dark inside, aged labels and wax

  const smoke = (color, o = 0.5) => std(color, { transparent: true, opacity: o, roughness: 0.07, metalness: 0.05, depthWrite: false })
  const drinks = { rye: ['#3c230f', '#2a1406'], rum: ['#2a170c', '#160a04'], port: ['#1c1612', '#0f0807'], herb: ['#23291a', '#12150c'] }
  const glassy = Object.fromEntries(Object.entries(drinks).map(([k, [g, l]]) => [k, [smoke(g, 0.62), std(l, { roughness: 0.15 })]]))
  const labels = [0, 1, 2].map(k => std('#fff', { map: labelArt(k), roughness: 0.9 }))
  const wax = std('#1d1310', { roughness: 0.5 })
  const cork = std('#7d5f3e', { roughness: 1 })

  const shapes = {
    tall: [[0, 0], [0.04, 0], [0.045, 0.008], [0.045, 0.2], [0.036, 0.235], [0.017, 0.265], [0.0155, 0.345], [0.02, 0.347], [0.02, 0.362], [0, 0.362]],
    round: [[0, 0], [0.05, 0], [0.066, 0.02], [0.072, 0.075], [0.058, 0.135], [0.03, 0.165], [0.018, 0.185], [0.017, 0.245], [0.022, 0.247], [0.022, 0.262], [0, 0.262]],
    jug: [[0, 0], [0.056, 0], [0.06, 0.01], [0.06, 0.15], [0.05, 0.185], [0.024, 0.212], [0.02, 0.25], [0.025, 0.252], [0.025, 0.268], [0, 0.268]]
  }

  const bottle = (x, y, z, shape, drink, label, full = 0.6, top = wax) => {
    const b = new T.Group()
    const pts = shapes[shape]
    const tallest = pts.at(-1)[1]
    b.add(lathe(pts, glassy[drink][0]))

    // the drink fills the same shape, a hair smaller

    const level = tallest * full * 0.72
    const inner = pts.filter(p => p[1] < level).map(([r, h]) => [Math.max(0, r - 0.005), h + 0.006])
    b.add(lathe([...inner, [inner.at(-1)[0], level], [0, level]], glassy[drink][1]))

    const wide = pts[3][0]
    if (label >= 0) {
      const tag = new T.CylinderGeometry(wide + 0.0012, wide + 0.0012, tallest * 0.27, 24, 1, true, -0.95, 1.9)
      b.add(mesh(tag, labels[label], [0, tallest * 0.32, 0]))
    }

    b.add(tube(0.0205, 0.0215, 0.045, top, [0, tallest - 0.012, 0], [0, 0, 0], 14))
    b.position.set(x, y, z)
    b.rotation.y = between(-0.5, 0.5)
    cart.add(b)
  }

  const t1 = 0.756
  const t2 = 0.286
  bottle(-0.37, t1, -0.12, 'tall', 'rye', 0, 0.85)
  bottle(-0.25, t1, -0.13, 'jug', 'rum', 1, 0.5)
  bottle(-0.13, t1, -0.14, 'tall', 'port', 2, 0.9)
  bottle(-0.345, t1, 0.03, 'round', 'rum', -1, 0.55, cork)
  bottle(0.01, t1, -0.13, 'round', 'herb', 1, 0.7, cork)
  bottle(-0.32, t2, -0.08, 'tall', 'port', 2, 0.9)
  bottle(-0.21, t2, -0.1, 'tall', 'herb', 0, 0.9)
  bottle(-0.1, t2, -0.07, 'jug', 'rye', 2, 0.8)

  // square decanter with a glass stopper

  const decant = new T.Group()
  decant.add(soft(0.1, 0.13, 0.1, 0.014, smoke('#8c8372', 0.34), [0, 0.066, 0]))
  decant.add(soft(0.086, 0.07, 0.086, 0.01, std('#3a1d0b', { roughness: 0.12 }), [0, 0.04, 0]))
  decant.add(tube(0.02, 0.034, 0.045, smoke('#8c8372', 0.4), [0, 0.152, 0]))
  decant.add(mesh(new T.IcosahedronGeometry(0.026, 0), smoke('#a89f8c', 0.55), [0, 0.195, 0]))
  decant.position.set(0.16, t1, -0.1)
  decant.rotation.y = 0.3
  cart.add(decant)

  // tumblers, one half finished, and a small clear drink

  const clear = smoke('#b8b6a8', 0.26)
  const tumbler = (x, y, z, full) => {
    cart.add(lathe([[0, 0], [0.032, 0], [0.036, 0.085], [0.0335, 0.085], [0.03, 0.012], [0, 0.012]], clear, [x, y, z]))
    if (full) cart.add(tube(0.0325, 0.0305, full, std('#4a260e', { roughness: 0.1 }), [x, y + 0.013 + full / 2, z], [0, 0, 0], 18))
  }
  tumbler(0.0, t1, 0.08, 0.026)
  tumbler(0.09, t1, 0.12, 0)
  tumbler(-0.1, t1, 0.11, 0)
  cart.add(tube(0.047, 0.047, 0.006, cork, [0.0, t1 - 0.001, 0.08], [0, 0, 0], 20))
  cart.add(lathe([[0, 0.004], [0.048, 0], [0.005, 0.01], [0.005, 0.1], [0.074, 0.175]], smoke('#b8b6a8', 0.3), [0.24, t1, 0.08]))
  cart.add(mesh(new T.ConeGeometry(0.056, 0.058, 24), smoke('#c9c6b0', 0.5), [0.24, t1 + 0.133, 0.08], [Math.PI, 0, 0]))
  cart.add(mesh(new T.SphereGeometry(0.011, 12, 10), std('#545a34'), [0.255, t1 + 0.155, 0.08]))
  cart.add(tube(0.0015, 0.0015, 0.1, tarnish, [0.262, t1 + 0.17, 0.08], [0, 0, -0.7], 5))

  // shaker, dented ice bucket and a folded cloth

  const pewter = std('#6d6a64', { metalness: 0.85, roughness: 0.38 })
  cart.add(lathe([[0, 0], [0.037, 0], [0.047, 0.13], [0.047, 0.137], [0.034, 0.175], [0.026, 0.182], [0.026, 0.212], [0.015, 0.222], [0, 0.224]], pewter, [0.34, t1, -0.1]))
  cart.add(lathe([[0, 0], [0.075, 0], [0.082, 0.02], [0.094, 0.15], [0.1, 0.155], [0.095, 0.16], [0.088, 0.15], [0.076, 0.02], [0, 0.015]], pewter, [0.16, t2, 0]))
  for (const s of [-1, 1]) cart.add(mesh(new T.TorusGeometry(0.024, 0.005, 6, 16), pewter, [0.16 + s * 0.102, t2 + 0.115, 0], [0, Math.PI / 2, 0]))
  for (let i = 0; i < 9; i++) cart.add(soft(0.034, 0.034, 0.034, 0.006, smoke('#c5cbcb', 0.55), [0.16 + between(-0.045, 0.045), t2 + 0.13 + between(0, 0.02), between(-0.045, 0.045)], [rand() * 3, rand() * 3, 0]))
  const linen = std('#8f8066', { roughness: 1, kind: 'weave' })
  for (let i = 0; i < 4; i++) cart.add(soft(0.17, 0.014, 0.12, 0.006, linen, [0.35, t2 + 0.008 + i * 0.013, 0.04], [0, between(-0.06, 0.06), 0]))

  // a cloth over the handle

  const rag = new T.PlaneGeometry(0.2, 0.46, 10, 20)
  const rp2 = rag.attributes.position
  for (let i = 0; i < rp2.count; i++) {
    const u = rp2.getX(i)
    const k = rp2.getY(i) / 0.46 + 0.5
    const bend = (k - 0.42) * 0.46
    const ripple = Math.sin(u * 46 + 1) * 0.008 * (0.4 + Math.abs(k - 0.42) * 2)
    rp2.setXYZ(i, 0.6 + (Math.abs(bend) < 0.03 ? bend * 0.6 : Math.sign(bend) * 0.021) + ripple, 0.952 - Math.max(0, Math.abs(bend) - 0.02), u)
  }
  rag.computeVertexNormals()
  cart.add(mesh(rag, std('#6d5f4a', { roughness: 1, side: T.DoubleSide, kind: 'weave' })))

  // a finished guess, leaning on the wall above

  const guess = paint(640, 150, (x, w, h) => {
    x.fillStyle = '#1c120b'
    x.fillRect(0, 0, w, h)
    const colors = ['#4d5638', '#80673a', '#4d5638', '#3b332b', '#80673a', '#4d5638', '#4d5638']
    ;[...'POURDLE'].forEach((c, i) => {
      x.fillStyle = colors[i]
      x.fillRect(20 + i * 87, 36, 78, 78)
      x.fillStyle = '#d9c8a2'
      x.font = '700 59px "VCR OSD Mono", sans-serif'
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText(c, 59 + i * 87, 79)
    })
  })
  const boardMat = surface(new T.MeshStandardMaterial({ map: guess, roughness: 0.8 }), 'wood')
  world.add(soft(0.05, 0.34, 1.16, 0.015, wood, [leftX + 0.1, 1.75, 2.9]))
  const board = mesh(new T.PlaneGeometry(1.05, 0.246), boardMat, [leftX + 0.128, 1.75, 2.9], [0, Math.PI / 2, 0])
  board.castShadow = false
  world.add(board)

  cart.position.set(-4.42, 0, 2.88)
  cart.rotation.y = Math.PI / 2
  world.add(cart)

  // bloom & vine: moonflowers on a trellis

  const garden = new T.Group()
  garden.position.set(6.45, -0.24, 2.7)
  garden.rotation.y = 0.62
  garden.scale.setScalar(0.95)
  const twig = std('#4d3827', { roughness: 1, kind: 'wood' })
  for (const y of [0.06, 0.17, 0.28]) for (const z of [-0.16, 0.16]) log(0.058, 1.32, [0, y, z], [0, 0, Math.PI / 2], garden)
  for (const x of [-0.6, 0.6]) for (const y of [0.1, 0.22]) log(0.05, 0.4, [x, y, 0], [Math.PI / 2, 0, 0], garden)

  // turned soil with roots and moss in it

  const soilGeo = new T.PlaneGeometry(1.2, 0.3, 60, 16)
  soilGeo.rotateX(-Math.PI / 2)
  const so = soilGeo.attributes.position
  for (let i = 0; i < so.count; i++) {
    const [a, b] = [so.getX(i), so.getZ(i)]
    so.setY(i, 0.035 * Math.cos(b * 9) + Math.sin(a * 31 + b * 17) * 0.008 + Math.sin(a * 67) * Math.cos(b * 71) * 0.009)
  }
  soilGeo.computeVertexNormals()
  garden.add(mesh(soilGeo, std('#23160e', { roughness: 1, kind: 'dirt' }), [0, 0.305, 0]))
  const mossy = std('#37461f', { roughness: 1, kind: 'knit' })
  const clod = std('#2d1d12', { roughness: 1, kind: 'dirt' })
  for (let i = 0; i < 46; i++) {
    const m = mesh(new T.SphereGeometry(between(0.01, 0.034), 8, 6), i % 3 ? mossy : clod, [between(-0.57, 0.57), 0.335, between(-0.13, 0.13)])
    m.scale.y = 0.45
    garden.add(m)
  }

  // moss creeping over the logs too

  for (let i = 0; i < 40; i++) {
    const m = mesh(new T.SphereGeometry(between(0.018, 0.042), 9, 6), mossy, [between(-0.64, 0.64), between(0.1, 0.34), 0.212 + between(-0.012, 0.004)])
    m.scale.set(1.5, 0.7, 0.3)
    garden.add(m)
  }

  // a frame of crooked sticks, tied where they cross

  const stick = (a, b, r) => {
    const n = 7
    const pts = Array.from({ length: n }, (_, i) => new T.Vector3(...a).lerp(new T.Vector3(...b), i / (n - 1)).add(new T.Vector3(between(-0.009, 0.009), between(-0.007, 0.007), between(-0.006, 0.006))))
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 34, r, 9)
    const p = g.attributes.position
    const q = g.attributes.normal
    for (let i = 0; i < p.count; i++) {
      const bumpy = Math.sin(p.getY(i) * 90 + p.getX(i) * 110) * 0.0016 + Math.sin(i * 2.4) * 0.0009
      p.setXYZ(i, p.getX(i) + q.getX(i) * bumpy, p.getY(i) + q.getY(i) * bumpy, p.getZ(i) + q.getZ(i) * bumpy)
    }
    g.computeVertexNormals()
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * 2.4)
    garden.add(mesh(g, bark))
  }

  const twine = std('#8d7448', { roughness: 1, kind: 'weave' })
  const ups = [-0.52, -0.26, 0, 0.26, 0.52]
  const rungs = [0.62, 0.92, 1.22, 1.52, 1.82, 2.06]
  for (const x of ups) stick([x, 0.28, 0], [x + between(-0.02, 0.02), 2.14 + between(-0.03, 0.06), 0], between(0.0145, 0.019))
  for (const y of rungs) stick([-0.62, y + between(-0.015, 0.015), 0.022], [0.62, y + between(-0.015, 0.015), 0.022], between(0.011, 0.015))
  for (const x of ups) for (const y of rungs) for (const s of [-1, 1]) garden.add(mesh(new T.TorusGeometry(0.0225, 0.0032, 5, 14), twine, [x, y, 0.011], [0, Math.PI / 2 + s * 0.75, 0.3]))

  const stem = std('#4a5a30', { roughness: 0.9 })
  const leafMats = [['#2f6138', '#9cbf86'], ['#43743a', '#b3cb8e'], ['#5f8a45', '#c8d69c']].map(c => surface(new T.MeshStandardMaterial({ map: leafArt(...c), roughness: 0.58, side: T.DoubleSide }), 'fine'))
  const blooms = []
  const shut = std('#d5d8bd', { roughness: 0.7, emissive: '#5d6a6a', emissiveIntensity: 0.12 })
  const green = std('#5d7338', { roughness: 0.8 })

  for (let v = 0; v < 7; v++) {
    // each vine winds around one of the sticks on its way up

    const post = ups[v % 5]
    const tall = between(1.35, 1.85)
    const off = rand() * 6
    const wander = between(-0.1, 0.1)
    const pts = []

    for (let i = 0; i <= 40; i++) {
      const k = i / 40
      const a = off + k * 11
      const wide = 0.026 + Math.sin(k * 5 + v) * 0.024 * k
      pts.push(new T.Vector3(post + Math.cos(a) * wide + wander * k, 0.31 + k * tall, Math.sin(a) * 0.03 + 0.006))
    }

    const curve = new T.CatmullRomCurve3(pts)
    const g = new T.TubeGeometry(curve, 110, 0.0085, 6)
    garden.add(mesh(g, stem))

    // leaves on their own stalks, biggest low down, all reaching for light

    for (let i = 0; i < 27; i++) {
      const k = 0.03 + i / 28
      const p = curve.getPoint(k)
      const way = i * 2.4 + v
      const reach = between(0.035, 0.1)
      const tip = p.clone().add(new T.Vector3(Math.cos(way) * reach * 1.25, between(0.005, 0.04), Math.abs(Math.sin(way)) * reach * 0.75 + 0.015))
      const bend = new T.QuadraticBezierCurve3(p, p.clone().lerp(tip, 0.5).add(new T.Vector3(0, 0.025, 0)), tip)
      garden.add(mesh(new T.TubeGeometry(bend, 6, 0.0028, 4), stem))

      const size = between(0.085, 0.145) * (1.12 - k * 0.5)
      const l = mesh(leaf(size, { droop: between(0.25, 0.6), fold: between(0.2, 0.5), twist: between(-0.4, 0.4) }), leafMats[k > 0.75 ? 2 : rand() > 0.45 ? 0 : 1], tip.toArray())
      l.rotation.set(between(-0.75, -0.1), Math.cos(way) * between(0.2, 0.8), Math.PI - Math.cos(way) * between(0.3, 1.1), 'YZX')
      garden.add(l)
    }

    // curling tendrils and buds still twisted shut

    for (let i = 0; i < 3; i++) {
      const p = curve.getPoint(between(0.35, 0.98))
      const s = rand() > 0.5 ? 1 : -1
      const curl = new T.CatmullRomCurve3(Array.from({ length: 22 }, (_, j) => {
        const k = j / 21
        return new T.Vector3(p.x + s * (0.02 + k * 0.07) + Math.cos(k * 19) * 0.014 * k, p.y + k * 0.05 + Math.sin(k * 19) * 0.014 * k, p.z + 0.02 + k * 0.03)
      }))
      garden.add(mesh(new T.TubeGeometry(curl, 46, 0.0018, 4), green))
    }

    const b = curve.getPoint(between(0.6, 0.96))
    const turn = [between(0.5, 1.1), between(-0.5, 0.5), between(-0.7, 0.7)]
    garden.add(mesh(bud(between(0.075, 0.11)), shut, [b.x, b.y, b.z + 0.03], turn))
    garden.add(mesh(new T.SphereGeometry(0.013, 10, 8), green, [b.x, b.y, b.z + 0.03]))

    if (v < 5) blooms.push(curve.getPoint(between(0.5, 0.97)), curve.getPoint(between(0.22, 0.48)))
  }

  // the flowers turn toward whoever is looking

  const petalMap = petalArt()
  const petalMat = surface(new T.MeshStandardMaterial({ map: petalMap, bumpMap: petalMap, bumpScale: 1.4, side: T.DoubleSide, roughness: 0.72, emissive: '#b9c9e8', emissiveMap: petalMap, emissiveIntensity: 0.2 }), 'fine')
  const eyeMat = std('#e0bf52', { emissive: '#a87a10', emissiveIntensity: 0.35 })
  const petal = bloom(0.1)
  const behind = cup(0.1)
  const middle = threads(0.1)

  const flowers = blooms.map(p => {
    const f = new T.Group()
    f.add(mesh(petal, petalMat), mesh(behind, green), mesh(middle, eyeMat))
    f.position.copy(p)
    f.position.z += 0.225
    f.scale.setScalar(between(0.92, 1.32))
    f.children[0].rotation.z = rand() * 6
    garden.add(live(f))
    return f
  })

  // a few petals that already fell

  const fallen = new T.CircleGeometry(0.05, 14, 0, 1.9)
  const fp = fallen.attributes.position
  for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.hypot(fp.getX(i), fp.getY(i)) ** 2 * 5)
  fallen.computeVertexNormals()
  const dropped = std('#cfcbd6', { roughness: 0.8, side: T.DoubleSide })
  for (let i = 0; i < 12; i++) garden.add(mesh(fallen, dropped, [between(-0.75, 0.75), i < 4 ? 0.345 : 0.03, i < 4 ? between(-0.08, 0.1) : between(0.25, 0.6)], [-Math.PI / 2 + between(-0.3, 0.3), 0, rand() * 6]))

  world.add(garden)
  garden.updateMatrixWorld(true)
  const aim = new T.Object3D()
  garden.add(aim)

  const watch = (point, dt) => {
    for (const f of flowers) {
      aim.position.copy(f.position)
      aim.lookAt(point)
      f.quaternion.slerp(aim.quaternion, 1 - Math.exp(-dt * 2.2))
    }
  }

  // the island: grass on top, rock underneath

  const top3 = new T.Color('#343a22')
  const edge = new T.Color('#1f2417')
  const rim = a => 8.3 + Math.sin(a * 3 + 0.6) * 0.35 + Math.sin(a * 5 + 2) * 0.22 + Math.sin(a * 9) * 0.1
  const grass = new T.RingGeometry(0.01, 1, 96, 20)
  grass.rotateX(-Math.PI / 2)
  const gp = grass.attributes.position
  const gc = []

  for (let i = 0; i < gp.count; i++) {
    const a = Math.atan2(gp.getZ(i), gp.getX(i))
    const r = Math.hypot(gp.getX(i), gp.getZ(i))
    const R = r * rim(a)
    const x = Math.cos(a) * R
    const z = Math.sin(a) * R
    const under = Math.abs(x) < 5.3 && Math.abs(z) < 4.1
    gp.setXYZ(i, x, -0.22 + (under ? 0 : Math.sin(x * 2.1) * Math.cos(z * 1.9) * 0.05) - Math.max(0, r - 0.9) * 1.6, z)
    const c = top3.clone().lerp(edge, r * r * 0.8 + rand() * 0.18)
    gc.push(c.r, c.g, c.b)
  }

  grass.setAttribute('color', new T.Float32BufferAttribute(gc, 3))
  grass.computeVertexNormals()
  const ground = mesh(grass, std('#fff', { vertexColors: true, roughness: 1 }))
  ground.castShadow = false
  world.add(ground)

  const rock = new T.CylinderGeometry(1, 0.06, 1, 40, 9, true)
  const rp = rock.attributes.position
  const rc = []
  const soil = new T.Color('#33251c')
  const deep = new T.Color('#1a1b20')

  for (let i = 0; i < rp.count; i++) {
    const k = 0.5 - rp.getY(i)
    const a = Math.atan2(rp.getZ(i), rp.getX(i))
    const jag = 1 + (k > 0.02 ? Math.sin(a * 7 + k * 9) * 0.07 + Math.sin(a * 13 + k * 21) * 0.05 : 0)
    const R = rim(a) * Math.pow(1 - k, 0.72) * jag + 0.05
    rp.setXYZ(i, Math.cos(a) * R, -0.36 - k * 6.6 - Math.sin(a * 4) * 0.25 * k, Math.sin(a) * R)
    const c = soil.clone().lerp(deep, Math.min(1, k * 1.5))
    rc.push(c.r, c.g, c.b)
  }

  rock.setAttribute('color', new T.Float32BufferAttribute(rc, 3))
  rock.computeVertexNormals()
  world.add(mesh(rock, std('#fff', { vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })))

  // loose rocks drifting below

  const bits = []

  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28
    const b = mesh(new T.IcosahedronGeometry(between(0.15, 0.55), 0), std('#55443f', { flatShading: true }), [Math.cos(a) * between(5.6, 8), between(-5.8, -2.8), Math.sin(a) * between(5.6, 8)], [rand() * 3, rand() * 3, 0])
    b.userData.y = b.position.y
    bits.push(b)
    world.add(live(b))
  }

  ticks.push(t => bits.forEach((b, i) => {
    b.position.y = b.userData.y + Math.sin(t * 0.5 + i * 2) * 0.12
    b.rotation.y = t * 0.1 + i
  }))

  // grass blades

  const blade = new T.ConeGeometry(0.022, 0.2, 3)
  blade.translate(0, 0.1, 0)
  const blades = new T.InstancedMesh(blade, std('#9a9a55'), 3400)
  const place = new T.Object3D()

  for (let i = 0; i < 3400; i++) {
    let x, z

    do {
      const a = rand() * 6.28
      const r = Math.sqrt(rand()) * (rim(a) - 0.35)
      x = Math.cos(a) * r
      z = Math.sin(a) * r
    } while (Math.abs(x) < 5.1 && z < 3.9 && z > -3.9 || (x > -3.4 && x < 0.2 && z > 0 && z < 4.95))

    place.position.set(x, -0.24, z)
    place.rotation.set(between(-0.35, 0.35), rand() * 6, between(-0.35, 0.35))
    place.scale.setScalar(between(0.5, 1.35) * (inWater(x, z, rim, 0.12) ? 0 : 1))
    place.updateMatrix()
    blades.setMatrixAt(i, place.matrix)
    blades.setColorAt(i, new T.Color().setHSL(between(0.12, 0.24), 0.3, between(0.16, 0.32)))
  }

  blades.receiveShadow = true
  world.add(blades)

  // trees, the station sign and its tower

  models.tree_pine.scene.traverse(o => o.material?.color.set('#8fa58f').multiplyScalar(2))

  for (const [x, z, size] of [[-6.1, -3.6, 0.55], [-5.4, -5.3, 0.46], [-7.3, -1.6, 0.4], [-6.9, 0.7, 0.3], [-3.4, -6.3, 0.48], [-1.2, -7, 0.38], [2.1, -6.4, 0.55], [4.3, -5.7, 0.45], [6.1, -4.3, 0.5], [7.4, -1.9, 0.36], [-6.7, 3.6, 0.3], [-7.6, 2.1, 0.22], [7.6, 0.4, 0.24]]) {
    put('tree_pine', [x, -0.3, z], rand() * 6, size)
  }

  put('tree_bare', [-5.2, -0.25, 5.3], 0.6, 0.38)
  put('tower', [-2.6, -0.25, -5.6], 0.2, 0.36)
  put('lot_sign', [-6.3, -0.24, 2.6], 0.85, 0.56)

  for (const [x, z] of [[5.5, 0.7], [7, 1.3], [-5.6, 3.3], [4.9, 4.9], [-5.7, 1.5], [7.3, 3.9], [5.7, -2.4], [3.6, 6.6], [-4.5, 6.3], [-4, 4.6]]) put('fern', [x, -0.25, z], rand() * 6, between(0.6, 1))
  const shrooms = []
  for (const [x, z] of [[5.4, 1.9], [-5.3, 4.4], [3.6, 6.9], [7.3, 2.2], [-1.75, 7.2]]) shrooms.push(put('mushrooms', [x, -0.24, z], rand() * 6, between(0.9, 1.5)))

  // firewood, and a stump with the axe still in it

  for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - r; i++) log(0.105, 0.72, [5.75 + r * 0.11 + i * 0.22, -0.13 + r * 0.185, -0.85], [Math.PI / 2, 0, between(-0.05, 0.05)])

  log(0.23, 0.36, [5.75, -0.1, 1.2], [0, 0, 0])
  world.add(mesh(new T.CylinderGeometry(0.016, 0.02, 0.6, 8), wood, [5.9, 0.34, 1.2], [0, 0, -0.65]))
  world.add(beam(0.17, 0.1, 0.035, std('#8b8f8e', { metalness: 0.7, roughness: 0.35 }), [5.71, 0.12, 1.2], [0, 0, -0.65]))

  // fireflies over the grass

  const flies = []

  for (let i = 0; i < 9; i++) {
    const f = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#ffcf7a', transparent: true, blending: T.AdditiveBlending, depthWrite: false })))
    const a = between(-0.9, 3.4)
    f.userData.at = [Math.cos(a) * between(6, 7.6), between(0.15, 1.3), Math.sin(a) * between(5.2, 7.2)]
    f.scale.setScalar(0.13)
    world.add(f)
    flies.push(f)
  }

  ticks.push(t => flies.forEach((f, i) => {
    const [x, y, z] = f.userData.at
    f.position.set(x + Math.sin(t * 0.4 + i) * 0.5, y + Math.sin(t * 0.7 + i * 2) * 0.2, z + Math.cos(t * 0.33 + i * 3) * 0.5)
    f.material.opacity = Math.pow(Math.max(0, Math.sin(t * 1.1 + i * 2.4)), 2)
  }))

  const beacon = new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#ff3b2a', blending: T.AdditiveBlending, depthWrite: false }))
  beacon.position.set(-2.6, 7.05, -5.6)
  world.add(live(beacon))
  ticks.push(t => beacon.scale.setScalar(0.25 + 0.95 * Math.pow(Math.max(0, Math.sin(t * 2.2)), 3)))

  // seven graves: seven wooden crosses and one hat

  const plank = std('#5d4d3d', { roughness: 1 })
  const dirt = std('#2c2119', { roughness: 1, flatShading: true })
  let last

  for (let i = 0; i < 7; i++) {
    const k = i / 6
    const x = -1.2 + k * 3.8
    const z = 6.2 - Math.pow(k - 0.3, 2) * 1.5
    const g = new T.Group()
    g.add(box(0.055, 0.62, 0.035, plank, [0, 0.3, 0]))
    g.add(box(0.32, 0.055, 0.035, plank, [0, 0.43, 0.012], [0, 0, between(-0.12, 0.12)]))
    const mound = mesh(new T.SphereGeometry(0.22, 9, 6), dirt, [0, 0, 0.26])
    mound.scale.set(0.85, 0.3, 1.5)
    g.add(mound)
    g.position.set(x, -0.25, z)
    g.rotation.set(between(-0.06, 0.06), between(-0.2, 0.2), between(-0.13, 0.13))
    world.add(g)
    last = g
  }

  const felt = std('#4a2c1a', { roughness: 0.95, side: T.DoubleSide })
  const hat = new T.Group()
  const brim = new T.RingGeometry(0.07, 0.2, 40, 5)
  brim.rotateX(-Math.PI / 2)
  const bp = brim.attributes.position

  for (let i = 0; i < bp.count; i++) {
    bp.setXYZ(i, bp.getX(i) * 0.94, Math.pow(Math.abs(bp.getX(i)) / 0.2, 2.4) * 0.085, bp.getZ(i) * 1.2)
  }

  brim.computeVertexNormals()
  hat.add(mesh(brim, felt))
  const crown = new T.CylinderGeometry(0.078, 0.098, 0.15, 28, 6)
  const cp = crown.attributes.position

  for (let i = 0; i < cp.count; i++) {
    const up = (cp.getY(i) + 0.075) / 0.15
    const pinch = Math.max(0, up - 0.45) * (cp.getZ(i) > 0 ? 0.7 : 0.25)
    const dent = up > 0.95 && Math.abs(cp.getX(i)) < 0.03 ? 0.035 : 0
    cp.setXYZ(i, cp.getX(i) * (1 - pinch), cp.getY(i) + 0.072 - dent, cp.getZ(i) * 1.22)
  }

  crown.computeVertexNormals()
  hat.add(mesh(crown, felt))
  const band = tube(0.0965, 0.1, 0.026, std('#9c3b2c'), [0, 0.018, 0], [0, 0, 0], 28)
  band.scale.z = 1.22
  hat.add(band)
  hat.position.set(0, 0.6, 0)
  hat.rotation.set(0.16, 0.5, 0.1)
  hat.scale.setScalar(1.15)
  last.add(hat)

  // a lantern left beside the last one

  const lamp = new T.Group()
  lamp.add(tube(0.06, 0.07, 0.03, black, [0, 0.015, 0]))
  lamp.add(tube(0.045, 0.045, 0.12, std('#ffd28a', { emissive: '#ffa445', emissiveIntensity: 2.6 }), [0, 0.09, 0]))
  lamp.add(tube(0.025, 0.062, 0.04, black, [0, 0.17, 0]))
  lamp.add(mesh(new T.TorusGeometry(0.05, 0.006, 6, 20), black, [0, 0.21, 0]))
  lamp.position.set(2.2, -0.24, 6)
  world.add(lamp)

  // lights

  const lights = []
  const light = (l, pos, day = 0.55) => {
    l.position.set(...pos)
    lights.push({ l, full: l.intensity, now: l.intensity, day })
    scene.add(l)
    return l
  }

  const hemi = light(new T.HemisphereLight('#8ea3cc', '#4a2c18', 0.62), [0, 5, 0], 2.7)

  const sun = light(new T.DirectionalLight('#9db4e6', 1.35), [8, 10.5, 9.5], 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 36 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.035
  sun.shadow.radius = 4

  // moonlight through branches, thrown faintly across the walls

  const patches = light(new T.SpotLight('#a9bdf0', 330, 0, 0.37, 0.5, 2), [10.4, 6.2, 9.6], 1.7)
  patches.map = moonArt()
  patches.castShadow = true
  patches.shadow.mapSize.set(1024, 1024)
  patches.shadow.bias = -0.0005
  patches.shadow.normalBias = 0.03
  patches.target.position.set(-2, 1.25, -1.3)
  scene.add(patches.target)

  // chandelier, radio desk, armchair lamp, bench lamp, knight and graves

  const candles = light(new T.PointLight('#ffa552', 13, 12, 1.4), [0, 3.35, 1.2])
  // phones skip the small fill lights

  const small = innerWidth <= 760
  if (!small) light(new T.PointLight('#ffb05c', 3, 4.2, 1.6), [-3.6, 1.75, -2.5])
  const lampLight = light(new T.PointLight('#ffb45f', 3, 4.6, 1.6), [-1.6, 1.35, -0.7])
  if (!small) light(new T.PointLight('#ffb866', 2.4, 4, 1.6), [1.1, 1.75, -2.6])
  light(new T.PointLight('#ffa552', 5, 4.8, 1.6), [3.9, 2.5, -1.9])
  if (!small) light(new T.PointLight('#ffab58', 3.6, 4.8, 1.6), [-3.4, 1.9, 2])
  light(new T.PointLight('#ff9a40', 6, 4.6, 1.7), [2.15, 0.25, 6.15])
  ticks.push(t => candles.color.setHSL(0.08 + Math.sin(t * 7) * 0.003, 1, 0.66))

  // the other corners of the cabin

  let dim = 1
  const places = buildPlaces({ world, ticks, rand, between, std, mesh, box, soft, tube, lathe, beam, log, fire, wood, darkWood, bark, cutEnd, brass, black, glow, live, sculpt, wallZ, leftX, H, peak, dim: () => dim }, data)
  const { guitar } = addLife({ world, ticks, rand, between, std, mesh, box, soft, tube, lathe, beam, log, fire, wood, darkWood, bark, cutEnd, brass, black, glow, live, sculpt, wallZ, leftX, H, peak, put }, data)

  const stand = buildExtra({ world, std, mesh, tube, log, brass, wood, darkWood, glow, live, ticks, put }, f => models[f] || loadModel(f))

  const hangout = buildHangout({ world, std, mesh, box, soft, tube, lathe, beam, log, fire, brass, wood, darkWood, black, glow, live, ticks, leftX }, { guitar, chandelier, candles, hemi, sun, shade: places.shade, lampLight, kettle: places.kettle, bear: places.bear, shrooms })

  const outside = buildOutside({ world, ticks, mesh, std, glow, live, rim, rand, between })

  places.glowLight.position.set(-0.85, 0.75, wallZ + 1.55)
  scene.add(places.glowLight)

  // light rain, only where there is open sky

  const drops = 320
  const wet = new Float32Array(drops * 6)
  const fall = Array.from({ length: drops }, () => {
    let x, z

    do {
      x = between(-9, 9)
      z = between(-8, 8)
    } while (Math.abs(x) < 5.2 && z < 5 && z > -4)

    return [x, z, between(0, 9), between(6, 8.5)]
  })
  const rainGeo = new T.BufferGeometry()
  rainGeo.setAttribute('position', new T.BufferAttribute(wet, 3))
  const rain = live(new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#a9bde0', transparent: true, opacity: 0.2, depthWrite: false })))
  rain.frustumCulled = false
  world.add(rain)

  ticks.push(t => {
    fall.forEach(([x, z, o, v], i) => {
      const y = 8.5 - (t * v + o) % 9
      wet.set([x, y, z, x + 0.02, y + 0.26, z], i * 6)
    })
    rainGeo.attributes.position.needsUpdate = true
  })

  // low fog drifting through the graves and pines

  const banks = []

  for (const [x, z, s] of [[-2.4, 6.9, 3.6], [0.4, 7.3, 4], [2.6, 7, 3.4], [4.8, 6, 3.2], [-5.4, 5, 3.6], [6.8, 4.4, 3], [-6.6, 0.8, 3.4], [6.9, -3, 3.8], [-1.5, 5.3, 2.6], [1.6, 5.2, 2.6]]) {
    const f = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#8fa2c4', transparent: true, opacity: 0.1, depthWrite: false })))
    f.scale.set(s * 2.1, s * 0.6, 1)
    f.userData.at = [x, z]
    world.add(f)
    banks.push(f)
  }

  ticks.push(t => banks.forEach((f, i) => f.position.set(f.userData.at[0] + Math.sin(t * 0.12 + i * 2) * 0.6, 0.15 + (i % 3) * 0.08, f.userData.at[1])))

  // dust turning in the light

  const motes = new Float32Array(140 * 3)
  const home = Array.from({ length: 140 }, () => [between(-4.6, 4), between(0.3, 3.4), between(-3.3, 3.2), between(0, 6)])
  const moteGeo = new T.BufferGeometry()
  moteGeo.setAttribute('position', new T.BufferAttribute(motes, 3))
  const dust = live(new T.Points(moteGeo, new T.PointsMaterial({ color: '#ffd9a0', size: 0.024, map: glow, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending })))
  dust.frustumCulled = false
  world.add(dust)

  ticks.push(t => {
    home.forEach(([x, y, z, o], i) => {
      motes[i * 3] = x + Math.sin(t * 0.13 + o) * 0.4
      motes[i * 3 + 1] = y + Math.sin(t * 0.19 + o * 2) * 0.25
      motes[i * 3 + 2] = z + Math.cos(t * 0.11 + o * 3) * 0.4
    })
    moteGeo.attributes.position.needsUpdate = true
  })

  // night turns to a misty morning: warmer light, no rain, brighter windows

  const nightColors = { sky: new T.Color('#8ea3cc'), moon: new T.Color('#9db4e6'), beam: new T.Color('#a9bdf0'), glass: new T.Color(2.1, 2.1, 2.1), fog: new T.Color('#8fa2c4') }
  const dayColors = { sky: new T.Color('#dfe6d2'), moon: new T.Color('#ffe0b0'), beam: new T.Color('#ffd9a0'), glass: new T.Color(9, 10, 8), fog: new T.Color('#e8dfc4') }

  const setDay = v => {
    const mix = (c, k) => c.lerpColors(nightColors[k], dayColors[k], v)
    mix(hemi.color, 'sky')
    mix(sun.color, 'moon')
    mix(patches.color, 'beam')
    mix(leaves.color, 'glass')
    for (const f of banks) mix(f.material.color, 'fog')
    for (const s of lights) s.now = s.full * T.MathUtils.lerp(1, s.day, v)
    rain.material.opacity = 0.2 * (1 - v)
    rain.visible = v < 0.95
    outside.setDay(v)
  }

  // mailbox by the porch, stuffed with letters

  const mail = new T.Group()
  mail.position.set(0.72, -0.24, 4.75)
  mail.rotation.y = 0.62
  world.add(mail)
  log(0.055, 0.92, [0, 0.44, 0], [0, 0, 0.03], mail)
  mail.add(beam(0.07, 0.07, 0.5, wood, [0, 0.86, 0.02]))
  mail.add(beam(0.045, 0.3, 0.045, wood, [0, 0.74, 0.13], [0.8, 0, 0]))
  mail.add(beam(0.24, 0.025, 0.5, darkWood, [0, 0.905, 0.04]))

  // a tin box with a round top, hollow at the front

  const tin = std('#31482f', { metalness: 0.45, roughness: 0.5, side: T.DoubleSide })
  const inside = std('#0c100b', { side: T.DoubleSide, roughness: 1 })
  const hoop = (r, h) => {
    const s = new T.Shape()
    s.moveTo(-r, 0)
    s.lineTo(-r, h)
    s.absarc(0, h, r, Math.PI, 0, true)
    s.lineTo(r, 0)
    s.closePath()
    return s
  }
  const skin = hoop(0.105, 0.1)
  skin.holes.push(new T.Path(hoop(0.098, 0.103).getPoints(20).map(p => new T.Vector2(p.x, p.y + 0.006))))
  mail.add(mesh(new T.ExtrudeGeometry(skin, { depth: 0.42, bevelEnabled: false, curveSegments: 20 }), tin, [0, 0.918, -0.17]))
  mail.add(mesh(new T.ShapeGeometry(hoop(0.104, 0.1), 20), inside, [0, 0.918, -0.1]))
  mail.add(mesh(new T.ShapeGeometry(hoop(0.105, 0.1), 20), tin, [0, 0.918, -0.171]))
  for (const z of [-0.165, 0.245]) {
    const rimGeo = new T.ExtrudeGeometry(hoop(0.111, 0.1), { depth: 0.012, bevelEnabled: false, curveSegments: 20 })
    if (z < 0) mail.add(mesh(rimGeo, tin, [0, 0.915, z]))
  }
  const lip = new T.CatmullRomCurve3([[-0.103, 0], [-0.103, 0.05], [-0.103, 0.1], [-0.073, 0.173], [0, 0.203], [0.073, 0.173], [0.103, 0.1], [0.103, 0.05], [0.103, 0]].map(([x, y]) => new T.Vector3(x, 0.92 + y, 0.25)))
  mail.add(mesh(new T.TubeGeometry(lip, 50, 0.007, 8), tin))

  // the door hangs open

  mail.add(mesh(new T.ExtrudeGeometry(hoop(0.103, 0.095), { depth: 0.006, bevelEnabled: false, curveSegments: 20 }), tin, [0, 0.922, 0.256], [1.95, 0, 0]))
  mail.add(mesh(new T.SphereGeometry(0.011, 12, 10), brass, [0, 0.862, 0.425]))

  // red flag, up

  const flagRed = std('#8a2a1c', { roughness: 0.55 })
  mail.add(box(0.008, 0.17, 0.02, flagRed, [0.115, 1.06, 0.05]))
  mail.add(box(0.008, 0.055, 0.085, flagRed, [0.115, 1.12, 0.09]))
  mail.add(mesh(new T.SphereGeometry(0.012, 10, 8), brass, [0.116, 0.985, 0.05]))

  // letters sticking out, one with a wax seal

  const papers = ['#d8c9a2', '#c9b88e', '#e2d6b6', '#b9a67c'].map(c => std(c, { roughness: 1 }))
  for (let i = 0; i < 7; i++) mail.add(box(0.155, 0.0045, 0.22, papers[i % 4], [between(-0.012, 0.012), 0.932 + i * 0.011, 0.17 + between(-0.03, 0.05)], [between(-0.03, 0.03), between(-0.14, 0.14), 0]))
  mail.add(box(0.15, 0.004, 0.21, papers[2], [0.005, 1.022, 0.2], [0.1, 0.16, 0.05]))
  mail.add(tube(0.016, 0.017, 0.006, std('#6d1d15', { roughness: 0.35 }), [0.012, 1.022, 0.23], [0.1, 0, 0], 16))

  // painted on the side, so it reads from the path

  const nameArt = paint(256, 96, (x, w, h) => {
    x.clearRect(0, 0, w, h)
    x.fillStyle = '#d9c9a0'
    x.font = '700 53px "VCR OSD Mono", sans-serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText('BURRELL', w / 2, h / 2 + 4)
  })
  const nameMat = new T.MeshStandardMaterial({ map: nameArt, transparent: true, roughness: 0.9, depthWrite: false })
  for (const s of [-1, 1]) {
    const n = live(new T.Mesh(new T.PlaneGeometry(0.22, 0.082), nameMat))
    n.position.set(s * 0.1075, 0.972, -0.05)
    n.rotation.y = s * Math.PI / 2
    mail.add(n)
  }

  // soft shade where heavy things meet the floor

  const shadeArt = paint(128, 128, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 8, w / 2, w / 2, w / 2)
    g.addColorStop(0, '#000000c0')
    g.addColorStop(0.55, '#00000070')
    g.addColorStop(1, '#00000000')
    x.fillStyle = g
    x.fillRect(0, 0, w, w)
  })
  const shadeMat = new T.MeshBasicMaterial({ map: shadeArt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })

  for (const [x, z, w, d] of [[-3.25, -3.05, 3.4, 1.7], [-4.55, -1.55, 1.1, 1.6], [-4.6, -0.15, 1.1, 1.8], [-4.45, 1.45, 1.2, 1.7], [-4.4, 2.9, 1.1, 1.5], [1.35, -3.15, 2.7, 1.4], [3.1, -2.7, 1.8, 1.6], [3.95, 1.75, 1.7, 1.2], [-0.35, 0.75, 2.1, 1.2], [-2.5, -0.75, 1.5, 1.4], [-1.72, -0.95, 0.7, 0.7], [-1.55, 2.98, 1, 1], [2.02, 2.86, 1.6, 1.6], [0.75, -1.3, 1.2, 1.1], [4.2, 0.32, 1.2, 1.6]]) {
    const m = live(new T.Mesh(new T.PlaneGeometry(w, d), shadeMat))
    m.rotation.x = -Math.PI / 2
    m.position.set(x, 0.019, z)
    m.renderOrder = 1
    world.add(m)
  }

  merge(world)

  // boxes that catch clicks

  const targets = []

  for (const [id, s] of Object.entries(spots)) {
    const hit = new T.Mesh(new T.BoxGeometry(...s.box))
    hit.position.set(...s.at)
    hit.visible = false
    hit.userData.id = id
    hit.updateMatrixWorld()
    targets.push(hit)
    world.add(hit)
  }

  return {
    world, lights, targets, swing, watch, glow, sun, patches, places, stand, hangout, setDay, fallAt: outside.edge,
    fighter,
    swinging: () => slash.isRunning() || push > 0.01,
    setDim: v => dim = v,

    tick(t, dt, fight = dt) {
      mixer.update(fight * (slash.isRunning() ? rate : 1))
      ticks.forEach(f => f(t, dt))
    },

    // the mirror only needs a few frames a second

    reflect(renderer) {
      const shadows = renderer.shadowMap.autoUpdate
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(shot)
      renderer.setClearColor(0, 0)
      renderer.clear()
      renderer.render(scene, mirrorCam)
      renderer.setRenderTarget(null)
      renderer.shadowMap.autoUpdate = shadows
    }
  }
}
