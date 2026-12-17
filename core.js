// the beam of light over the dome, the rings on whatever is lit, and the dust around every game

import * as T from 'three'
import { reach, colorOf } from './notes.js'

// the straight beam stops here, at the top of the dome of notes, and turns toward one of them

const fork = new T.Vector3(0, 13.8, 0)
const foot = fork.y
const tall = 46

// light that fades at its edges and along its length

const shaft = (strength, fade = 'pow(1.0 - vY, 1.3)') => new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  blending: T.AdditiveBlending,
  uniforms: { color: { value: new T.Color('#d8f2b0') }, level: { value: 0 }, time: { value: 0 }, strength: { value: strength } },
  vertexShader: `
    varying vec3 vN, vP;
    varying float vY;
    void main() {
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vP = normalize(-p.xyz);
      vY = uv.y;
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    uniform vec3 color;
    uniform float level, time, strength;
    varying vec3 vN, vP;
    varying float vY;
    void main() {
      float edge = pow(abs(dot(normalize(vN), vP)), 2.4);
      float run = 0.85 + 0.15 * sin(vY * 60.0 - time * 3.0);
      gl_FragColor = vec4(color, edge * run * level * strength * ${fade});
    }`
})

export function buildCore(scene, notes, glow, small) {
  const group = new T.Group()
  scene.add(group)

  // a bright core inside two softer layers, from the top of the dome straight up into the sky

  const beams = [[0.07, 0.1, 1], [0.24, 0.5, 0.5], [0.5, 2.1, 0.2]].map(([low, high, strength]) => {
    const m = new T.Mesh(new T.CylinderGeometry(high, low, tall, 40, 1, true), shaft(strength))
    m.position.y = foot + tall / 2
    m.frustumCulled = false
    group.add(m)
    return m
  })

  // a second beam carries on from there and points at whatever is lit

  const arm = new T.Group()
  const arms = [[0.06, 0.13, 1], [0.2, 0.75, 0.5], [0.4, 1.5, 0.2]].map(([low, high, strength]) => {
    const m = new T.Mesh(new T.CylinderGeometry(high, low, 1, 32, 1, true), shaft(strength, '(0.55 + 0.45 * vY)'))
    m.position.y = 0.5
    m.frustumCulled = false
    arm.add(m)
    return m
  })

  arm.position.copy(fork)
  group.add(arm)

  // a small flare where they meet

  const flare = new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#d8f2b0', transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
  flare.position.copy(fork)
  group.add(flare)

  // sparks drifting up around it

  const drops = small ? 90 : 170
  const ends = new Float32Array(drops * 6)
  const seeds = new Float32Array(drops * 4)
  let seed = 77
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const bell = () => (rand() + rand() + rand() - 1.5) / 1.5

  for (let i = 0; i < drops; i++) {
    const a = rand() * Math.PI * 2
    const r = 0.15 + rand() ** 2 * 2.6
    const s = rand()

    for (let k = 0; k < 2; k++) {
      ends.set([Math.cos(a) * r, k, Math.sin(a) * r], i * 6 + k * 3)
      seeds.set([s, 1.6 + (s * 7 % 1) * 2], i * 4 + k * 2)
    }
  }

  const rainGeo = new T.BufferGeometry()
  rainGeo.setAttribute('position', new T.BufferAttribute(ends, 3))
  rainGeo.setAttribute('seed', new T.BufferAttribute(seeds, 2))
  const rain = new T.LineSegments(rainGeo, new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 }, level: { value: 0 } },
    vertexShader: `
      attribute vec2 seed;
      uniform float time;
      varying float vA;
      void main() {
        float d = fract(seed.x + time * seed.y / ${tall.toFixed(1)});
        vec3 p = vec3(position.x, ${foot.toFixed(1)} + d * ${tall.toFixed(1)} + position.y * 0.5, position.z);
        vA = smoothstep(0.0, 0.08, d) * smoothstep(0.75, 0.3, d) * position.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float level;
      varying float vA;
      void main() { gl_FragColor = vec4(0.72, 0.95, 0.66, vA * level * 0.5); }`
  }))
  rain.frustumCulled = false
  group.add(rain)

  // dust gathers around every note, so each game becomes one soft cloud in its own shape

  const order = Object.keys(reach)
  const pos = []
  const col = []
  const info = []
  const add = (p, c, g, size) => {
    pos.push(p.x, p.y, p.z)
    col.push(c.r, c.g, c.b)
    info.push(rand(), g, size)
  }

  for (const it of Object.values(notes.items)) {
    const game = order.indexOf(it.n.game)
    const base = new T.Color(colorOf(it.n))
    const many = (it.n.type === 'game' ? 1500 : it.n.type === 'idea' ? 130 : 190) * (small ? 0.5 : 1)
    const wide = it.n.type === 'game' ? reach[it.n.game] * 1.15 : 1.7

    for (let i = 0; i < many; i++) {
      const p = new T.Vector3(bell(), bell() * 0.85, bell()).multiplyScalar(wide).add(it.pos)
      add(p, base.clone().lerp(new T.Color('#f4ffe0'), rand() ** 3 * 0.7).multiplyScalar(0.55 + rand() * 0.6), game < 0 ? 6 : game, 0.5 + rand() ** 3 * 1.3)
    }
  }

  const dustGeo = new T.BufferGeometry()
  dustGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  dustGeo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  dustGeo.setAttribute('info', new T.Float32BufferAttribute(info, 3))
  const heat = new Array(7).fill(1)
  const dust = new T.Points(dustGeo, new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 }, level: { value: 0 }, scale: { value: 900 }, heat: { value: heat }, hit: { value: new T.Vector3() }, hot: { value: 0 }, wave: { value: 99 } },
    vertexShader: `
      attribute vec3 color, info;
      uniform float time, scale, heat[7], hot, wave;
      uniform vec3 hit;
      varying vec3 vC;
      void main() {
        float s = info.x * 6.283;
        vec3 p = position + vec3(sin(time * 0.35 + s), cos(time * 0.3 + s * 2.0), sin(time * 0.27 + s * 3.0)) * 0.16;

        // brighter around the lit note, and along the ripple it sends out

        float far = distance(p, hit);
        float near = hot * exp(-far * far * 0.32);
        float ripple = exp(-pow((far - wave) * 1.6, 2.0)) * exp(-wave * 0.3);
        float own = heat[int(info.y + 0.5)];
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        vC = color * (own * (0.75 + 0.25 * sin(time * 1.4 + s * 5.0)) + near * 2.6 + ripple * 1.5);
        gl_PointSize = clamp(scale * info.z * (0.1 + near * 0.06) / -v.z, 1.2, 14.0);
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      uniform float level;
      varying vec3 vC;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(vC, level * 0.6 * smoothstep(1.0, 0.15, d));
      }`
  }))
  dust.frustumCulled = false
  group.add(dust)

  // rings that spread out from whatever is lit

  const marks = [0, 1, 2].map(() => {
    const m = new T.Mesh(new T.RingGeometry(0.975, 1, 72), new T.MeshBasicMaterial({ color: '#e6f7c4', transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.AdditiveBlending }))
    group.add(m)
    return m
  })

  const aim = new T.Vector3(0, 0, 0)
  const up = new T.Vector3(0, 1, 0)
  const way = new T.Vector3()

  // turn around the cabin to the next note instead of cutting through it

  const swing = (to, k) => {
    const a = Math.atan2(aim.z, aim.x)
    let turn = Math.atan2(to.z, to.x) - a
    if (turn > Math.PI) turn -= Math.PI * 2
    if (turn < -Math.PI) turn += Math.PI * 2

    const far = T.MathUtils.lerp(Math.hypot(aim.x, aim.z), Math.hypot(to.x, to.z), k)
    aim.set(Math.cos(a + turn * k) * far, T.MathUtils.lerp(aim.y, to.y, k), Math.sin(a + turn * k) * far)
  }

  let shown = 0
  let power = 0
  let wave = 99
  let last = null

  return {
    // target is { pos, color, game } or null

    tick(t, dt, on, target, quiet, camera, height) {
      shown += ((on ? 1 : 0) - shown) * (1 - Math.exp(-dt * 3))
      group.visible = shown > 0.01
      if (!group.visible) return

      const ease = r => 1 - Math.exp(-dt * r)
      if (target) swing(target.pos, power < 0.02 ? 1 : ease(4.5))
      power += ((target ? 1 : 0) - power) * ease(5)
      wave += dt * 5

      if (target && target !== last && aim.distanceTo(target.pos) < 0.35) {
        last = target
        wave = 0
      }
      if (!target) last = null

      for (const m of beams) {
        m.material.uniforms.level.value = shown
        m.material.uniforms.time.value = t
      }

      way.copy(aim).sub(fork)
      arm.scale.set(1, way.length(), 1)
      arm.quaternion.setFromUnitVectors(up, way.normalize())
      arm.visible = power > 0.01

      for (const m of arms) {
        m.material.uniforms.level.value = power * shown
        m.material.uniforms.time.value = t
        if (target) m.material.uniforms.color.value.lerp(target.color, ease(4))
      }

      flare.scale.setScalar(2.2 + power * 1.6)
      flare.material.opacity = shown * (0.3 + power * 0.45)

      marks.forEach((m, i) => {
        const k = t ? (t * 0.45 + i / 3) % 1 : (i + 1) / 4
        m.position.copy(aim)
        m.quaternion.copy(camera.quaternion)
        m.scale.setScalar(0.5 + k * 2)
        m.material.opacity = power * shown * (1 - k) * 0.8
      })

      order.forEach((g, i) => heat[i] += ((target?.game === g ? 1.15 : quiet ? 0.3 : 0.72) - heat[i]) * ease(4))
      heat[6] += ((quiet ? 0.3 : 0.7) - heat[6]) * ease(4)

      const u = dust.material.uniforms
      u.time.value = t
      u.level.value = shown
      u.scale.value = height
      u.hit.value.copy(aim)
      u.hot.value = power
      u.wave.value = wave

      rain.material.uniforms.time.value = t
      rain.material.uniforms.level.value = shown
    }
  }
}
