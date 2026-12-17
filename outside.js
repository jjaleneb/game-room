// the pond, the waterfall off the edge of the island, and the change from night to day

import * as T from 'three'

const turn = 2
const pondAt = [-2.72, 5.92]

// is this spot under water

export function inWater(x, z, rim, room = 0) {
  if (Math.hypot((x - pondAt[0]) / 0.66, (z - pondAt[1]) / 0.52) < 1 + room) return true

  const along = x * Math.cos(turn) + z * Math.sin(turn)
  const across = -x * Math.sin(turn) + z * Math.cos(turn)
  return along > 6.4 && along < rim(turn) + 0.4 && Math.abs(across) < 0.24 + room * 0.3
}

const noise = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }`

export function buildOutside({ world, ticks, mesh, std, glow, live, rim, rand, between }) {
  const uniforms = { time: { value: 0 }, day: { value: 0 } }
  const edge = rim(turn)
  const out = [Math.cos(turn), Math.sin(turn)]
  const side = [-out[1], out[0]]

  const water = (body, more) => new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time, day; varying vec2 vUv; ${noise} void main() { ${body} gl_FragColor = vec4(c, a); }`,
    ...more
  })

  // still water with the moon in it

  const pond = live(new T.Mesh(new T.CircleGeometry(1, 48), water(`
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p) + (noise(p * 4.0 + 3.0) - 0.5) * 0.16;
    float n = noise(p * 5.0 + vec2(time * 0.25, time * 0.1)) * 0.6 + noise(p * 13.0 - time * 0.35) * 0.4;
    vec3 c = mix(vec3(0.012, 0.03, 0.045), vec3(0.11, 0.2, 0.2), day);
    c += mix(vec3(0.1, 0.17, 0.28), vec3(0.4, 0.46, 0.4), day) * smoothstep(0.58, 0.8, n);
    c += vec3(0.2, 0.28, 0.36) * smoothstep(0.1, 0.0, abs(r - 0.9)) * 0.3;
    float a = smoothstep(1.0, 0.9, r) * 0.94;`)))
  pond.rotation.x = -Math.PI / 2
  pond.position.set(pondAt[0], -0.168, pondAt[1])
  pond.scale.set(0.74, 0.6, 1)
  world.add(pond)

  // the stream, then the drop

  const path = []
  for (let i = 0; i <= 14; i++) {
    const r = 6.55 + (edge - 6.5) * i / 14
    const k = r / edge
    path.push([r, -0.163 - Math.max(0, k - 0.9) * 1.6])
  }
  for (let i = 1; i <= 34; i++) {
    const k = i / 34
    path.push([edge + 0.05 + Math.sqrt(k) * 0.55, -0.335 - k * k * 5.4 - k * 0.15])
  }

  const wide = 10
  const g = new T.PlaneGeometry(1, 1, wide, path.length - 1)
  const p = g.attributes.position
  let long = 0

  path.forEach(([r, y], j) => {
    if (j) long += Math.hypot(r - path[j - 1][0], y - path[j - 1][1])
    const fall = Math.max(0, (j - 14) / 34)

    for (let i = 0; i <= wide; i++) {
      const u = i / wide * 2 - 1
      const w = u * (0.2 + fall * 0.16 + Math.sin(j * 0.8) * 0.012)

      // the sheet curves back at its sides, so it reads from any angle

      const back = u * u * 0.2 * Math.min(1, fall * 5)
      p.setXYZ(j * (wide + 1) + i, out[0] * (r - back) + side[0] * w, y, out[1] * (r - back) + side[1] * w)
      g.attributes.uv.setXY(j * (wide + 1) + i, i / wide, long)
    }
  })

  const drop = live(new T.Mesh(g, water(`
    float n = noise(vec2(vUv.x * 9.0, vUv.y * 2.4 - time * 2.8)) * 0.55 + noise(vec2(vUv.x * 24.0, vUv.y * 4.5 - time * 4.6)) * 0.45;
    float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float fall = smoothstep(1.5, 2.2, vUv.y);
    vec3 c = mix(vec3(0.03, 0.065, 0.1), vec3(0.2, 0.31, 0.32), day);
    c = mix(c, mix(vec3(0.3, 0.42, 0.56), vec3(0.8, 0.86, 0.84), day), smoothstep(0.42, 0.78, n) * (0.35 + fall * 0.65));
    float a = edge * mix(0.85, 0.5 + n * 0.5, fall) * smoothstep(${(long - 0.3).toFixed(2)}, ${(long * 0.45).toFixed(2)}, vUv.y);`)))
  drop.frustumCulled = false
  world.add(drop)

  // stones around the bank

  const stones = ['#3a3c3d', '#46443f', '#2d3131'].map(c => std(c, { roughness: 0.9, kind: 'stone' }))
  const stone = (x, z, r, y = -0.2) => {
    const s = new T.DodecahedronGeometry(r, 1)
    const q = s.attributes.position
    const o = x * 9 + z * 5
    for (let i = 0; i < q.count; i++) {
      const k = 1 + Math.sin(q.getX(i) / r * 3 + o) * Math.cos(q.getZ(i) / r * 2.6 + o) * 0.16
      q.setXYZ(i, q.getX(i) * k, q.getY(i) * k * 0.62, q.getZ(i) * k)
    }
    s.computeVertexNormals()
    world.add(mesh(s, stones[Math.floor(rand() * 3)], [x, y, z], [0, rand() * 6, 0]))
  }

  for (let i = 0; i < 19; i++) {
    const a = i / 19 * Math.PI * 2
    const d = Math.atan2(Math.sin(a - turn), Math.cos(a - turn))
    if (Math.abs(d) > 0.34) stone(pondAt[0] + Math.cos(a) * 0.73, pondAt[1] + Math.sin(a) * 0.59, between(0.07, 0.13))
  }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const r = 6.95 + i * 0.2
    const w = s * between(0.25, 0.3)
    stone(out[0] * r + side[0] * w, out[1] * r + side[1] * w, between(0.06, 0.11), -0.21 - Math.max(0, r / edge - 0.9) * 1.6)
  }

  // mist where the water lets go

  const mist = Array.from({ length: 7 }, (_, i) => {
    const m = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#9db4cc', transparent: true, opacity: 0.1, depthWrite: false })))
    world.add(m)
    return { m, o: i / 7 }
  })

  ticks.push(t => {
    uniforms.time.value = t
    for (const { m, o } of mist) {
      const k = (t * 0.13 + o) % 1
      const r = edge + 0.4 + k * 0.5
      m.position.set(out[0] * r + side[0] * Math.sin(o * 20) * 0.35, -2.6 - k * 2.7, out[1] * r + side[1] * Math.sin(o * 20) * 0.35)
      m.scale.setScalar(0.8 + k * 1.5)
      m.material.opacity = Math.sin(k * Math.PI) * 0.13
    }
  })

  return { setDay: v => uniforms.day.value = v, edge: [out[0] * edge, -0.4, out[1] * edge] }
}
