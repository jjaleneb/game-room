// the parry game, with the same numbers crimson wood uses

import * as T from 'three'

// raise the shield less than this long before the blow and it's a parry

const fresh = 0.2

// the slash lands 23 frames in, at 60 a second

const blow = 23 / 60
const peak = 15 / 60

const damage = 30
const blockCost = damage * 1.4
const freeze = { parry: 0.14, block: 0.05, break: 0.1, hurt: 0.1 }
const shakes = { parry: 0.25, block: 0.1, break: 0.22, hurt: 0.22 }

export function buildDuel({ scene, camera, room, sound, still, onChange, onEnd }) {
  // a plain round-bottomed shield that only shows while you play

  const shield = new T.Group()
  const shape = new T.Shape()
  shape.moveTo(-0.15, 0.17)
  shape.quadraticCurveTo(0, 0.215, 0.15, 0.17)
  shape.quadraticCurveTo(0.165, -0.06, 0, -0.22)
  shape.quadraticCurveTo(-0.165, -0.06, -0.15, 0.17)
  const board = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 18 }), new T.MeshStandardMaterial({ color: '#8a5730', roughness: 0.7 }))
  shield.add(board)
  const edge = new T.CatmullRomCurve3(shape.getPoints(16).slice(0, -1).map(p => new T.Vector3(p.x, p.y, 0.006)), true)
  shield.add(new T.Mesh(new T.TubeGeometry(edge, 110, 0.009, 8, true), new T.MeshStandardMaterial({ color: '#8b867a', metalness: 0.85, roughness: 0.35 })))

  // the back of it faces you: planks, a strap and rivets

  const strap = new T.MeshStandardMaterial({ color: '#21130b', roughness: 0.8 })
  for (const y of [0.07, -0.05]) {
    const s = new T.Mesh(new T.BoxGeometry(0.25 + y * 0.4, 0.026, 0.01), strap)
    s.position.set(0, y, 0.022)
    shield.add(s)
  }
  for (const x of [-0.06, 0, 0.06]) {
    const line = new T.Mesh(new T.BoxGeometry(0.0025, 0.3, 0.002), strap)
    line.position.set(x, 0.01, 0.0165)
    shield.add(line)
  }

  shield.scale.setScalar(0.66)
  shield.visible = false
  scene.add(shield)

  // sparks

  const count = 40
  const spots = new Float32Array(count * 3)
  const flying = Array.from({ length: count }, () => ({ p: new T.Vector3(0, -50, 0), v: new T.Vector3(), life: 0 }))
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(spots, 3))
  const sparks = new T.Points(geo, new T.PointsMaterial({ color: '#ffd58a', size: 0.035, map: room.glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
  sparks.frustumCulled = false
  sparks.visible = false
  scene.add(sparks)

  let g = null
  const side = new T.Vector3()
  const ahead = new T.Vector3()

  const burst = (n, power) => {
    camera.getWorldDirection(ahead)
    const from = camera.position.clone().addScaledVector(ahead, 0.75)
    for (const s of flying.slice(0, n)) {
      s.p.copy(from)
      s.v.set(Math.random() * 2 - 1, Math.random() * 1.6 - 0.2, Math.random() * 2 - 1).multiplyScalar(power)
      s.life = 0.25 + Math.random() * 0.35
    }
  }

  const tell = (kind, text) => onChange({ ...g, kind, text })

  // he gets quicker, and after a few parries he starts holding at the top

  function next() {
    const n = g.parries
    g.rate = Math.min(1.15, 0.62 + n * 0.035) * (0.94 + Math.random() * 0.12)
    g.pause = n > 3 && Math.random() < 0.45 ? 0.18 + Math.random() * 0.42 : 0
    g.wait = Math.max(0.35, 1.15 - n * 0.04) + Math.random() * 0.9
    g.phase = 'wait'
  }

  function land() {
    g.landed = true

    if (g.up && g.held < fresh) {
      g.parries++
      g.best = Math.max(g.best, g.parries)
      impact('parry')
      room.fighter.stagger(1)
      burst(40, 1.9)
      tell('parry', 'Parry')
      return
    }

    if (g.up) {
      // an early block holds, but it costs stamina until your guard breaks

      const late = g.held
      const why = g.spam ? "Tapping doesn't count. Raise it once." : `${late.toFixed(2)}s early`

      if (g.stamina >= blockCost * 0.6) {
        g.stamina = Math.max(0, g.stamina - blockCost)
        g.rest = 0.8
        impact('block')
        burst(14, 1.1)
        return tell('block', `Blocked, ${why}`)
      }

      g.stamina = 0
      g.rest = 1.2
      g.hearts--
      impact('break')
      burst(22, 1.3)
      return tell('hurt', 'Guard broken')
    }

    g.hearts--
    impact('hurt')
    tell('hurt', 'Too late')
  }

  function impact(kind) {
    g.freeze = freeze[kind]
    g.shake = shakes[kind]
    sound.clash(kind === 'break' ? 'block' : kind)
    if (kind === 'break') sound.clash('hurt')
  }

  return {
    get stamina() { return g ? g.stamina : 100 },

    start(best) {
      g = { parries: 0, best, hearts: 3, stamina: 100, rest: 0, up: false, held: 0, down: 9, spam: false, raise: 0, freeze: 0, shake: 0, phase: 'wait', wait: 1.9, rate: 0.62, pause: 0, landed: false }
      room.fighter.reset()
      shield.visible = sparks.visible = true
      tell('start', 'Wait for it')
    },

    stop() {
      g = null
      shield.visible = sparks.visible = false
      room.fighter.reset()
    },

    raise(on) {
      if (!g || g.phase === 'over' || g.up === on) return

      g.up = on
      if (on) {
        // letting go and pressing again right away isn't a fresh block

        g.spam = g.down < 0.45
        g.held = g.spam ? fresh : 0
      } else g.down = 0
    },

    // returns how much time the swing itself gets, so a hit can freeze it

    update(dt) {
      if (!g) return dt

      if (g.freeze > 0) {
        g.freeze -= dt
        return 0
      }

      if (g.up) g.held += dt
      else g.down += dt

      g.rest -= dt
      if (g.rest <= 0) g.stamina = Math.min(100, g.stamina + dt * (g.up ? 12 : 32))

      if (g.phase === 'wait') {
        g.wait -= dt

        if (g.wait <= 0) {
          g.phase = 'swing'
          g.landed = false
          g.paused = 0
          room.fighter.strike(g.rate)
        }
      } else if (g.phase === 'swing') {
        const at = room.fighter.at

        if (!g.landed && g.pause && at >= peak && g.paused < g.pause) {
          g.paused += dt
          room.fighter.hold(0)
        } else {
          if (!g.landed && at >= peak && !g.whooshed) {
            g.whooshed = true
            sound.whoosh()
          }
          room.fighter.hold(g.rate)
        }

        if (!g.landed && at >= blow) land()

        if (g.landed && (at > 0.95 || !room.fighter.busy)) {
          g.whooshed = false

          if (g.hearts > 0) next()
          else {
            g.phase = 'over'
            g.up = false
            onEnd({ ...g })
          }
        }
      }

      room.fighter.tick(dt)
      return dt
    },

    // the shield and sparks sit in front of the camera, so this runs after it has moved

    draw(dt) {
      if (!g) return

      g.raise += ((g.up ? 1 : 0) - g.raise) * (1 - Math.exp(-dt * 26))
      g.shake *= Math.exp(-dt * 9)

      if (!still && g.shake > 0.004) {
        side.set(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(g.shake * 0.22).applyQuaternion(camera.quaternion)
        camera.position.add(side)
      }

      camera.updateMatrixWorld()
      const tall = camera.aspect < 0.8
      const k = g.raise
      shield.position.set(tall ? -0.06 : -0.13, -0.44 + k * 0.3, -0.82 + g.shake * 0.35).applyMatrix4(camera.matrixWorld)
      shield.quaternion.copy(camera.quaternion)
      shield.rotateY(0.28 - k * 0.1)
      shield.rotateX(-0.5 + k * 0.45)
      shield.rotateZ(0.25 - k * 0.2)

      flying.forEach((s, i) => {
        if (s.life > 0) {
          s.life -= dt
          s.v.y -= dt * 6
          s.p.addScaledVector(s.v, dt)
        } else s.p.y = -50
        s.p.toArray(spots, i * 3)
      })
      geo.attributes.position.needsUpdate = true
    }
  }
}
