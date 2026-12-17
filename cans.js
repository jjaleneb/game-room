// thirty seconds of shooting tin cans off a rail. six shots, then a reload

import * as T from 'three'

const long = 30
const cylinder = 6

export function buildCans({ camera, hangout, sound, onChange, onEnd }) {
  const ray = new T.Raycaster()
  const { tins } = hangout
  const aim = new T.Vector2()
  const spot = new T.Vector3()
  let g = null

  const tell = (kind, text) => onChange({ ...g, kind, text })

  // stand a can back up somewhere, for less time as the round goes on

  const stand = () => {
    const down = tins.filter(c => !c.up && c.rest <= 0)
    if (!down.length) return
    const c = down[Math.floor(Math.random() * down.length)]
    c.up = true
    c.grow = 0
    c.can.position.copy(c.home)
    c.left = 2.6 - g.t / long * 1.2
  }

  const knock = (c, power) => {
    c.up = false
    c.rest = 0.5
    c.v.set((Math.random() - 0.5) * 2, 2.2 + Math.random() * power, -1.6 - Math.random() * power)
    c.spin.set(-6 - Math.random() * 8, 0, (Math.random() - 0.5) * 12)
  }

  function hit(c) {
    g.hits++
    g.row++
    g.best = Math.max(g.best, g.hits)
    knock(c, 2)
    sound.ping()
    tell('hit', g.row > 2 ? `${g.row} in a row` : 'Hit')
  }

  function spend() {
    if (!g || g.over || g.load > 0) return false

    g.shots--
    sound.shot()

    if (g.shots <= 0) {
      g.load = 1.1
      setTimeout(() => g && sound.reload(), 500)
    }
    return true
  }

  const refill = () => {
    if (!g || g.over || g.load > 0 || g.shots === cylinder) return
    g.load = 0.9
    sound.reload()
    tell('load', 'Reloading')
  }

  return {
    get time() { return g ? Math.max(0, 1 - g.t / long) : 1 },

    start(best) {
      g = { hits: 0, row: 0, best, shots: cylinder, load: 0, t: -1.4, over: false }
      for (const c of tins) {
        c.up = false
        c.rest = 0
        c.grow = 0
      }
      tell('start', 'Get ready')
    },

    stop() {
      g = null
      for (const c of tins) {
        c.up = true
        c.can.position.copy(c.home)
      }
    },

    refill,

    // a click anywhere fires. close counts, since the cans are small

    shoot(x, y) {
      if (!spend()) return

      aim.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)
      let near = null
      let far = 0.052

      for (const c of tins) {
        if (!c.up || c.grow < 0.4) continue
        c.can.getWorldPosition(spot)
        spot.y += 0.075
        spot.project(camera)
        const d = Math.hypot((spot.x - aim.x) * camera.aspect, spot.y - aim.y)
        if (d < far) {
          far = d
          near = c
        }
      }

      if (near) return hit(near)
      g.row = 0
      tell('miss', g.shots ? 'Miss' : 'Reloading')
    },

    // the number keys shoot a spot on the rail

    key(i) {
      if (!tins[i] || !spend()) return
      if (tins[i].up && tins[i].grow > 0.4) return hit(tins[i])
      g.row = 0
      tell('miss', g.shots ? 'Miss' : 'Reloading')
    },

    update(dt) {
      if (!g || g.over) return

      const was = g.t
      g.t += dt
      if (was < 0 && g.t >= 0) tell('start', 'Go')
      if (g.t < 0) return

      if (g.load > 0) {
        g.load -= dt
        if (g.load <= 0) {
          g.shots = cylinder
          tell('load', 'Loaded')
        }
      }

      for (const c of tins) {
        if (c.up) {
          c.left -= dt
          if (c.left <= 0) {
            c.up = false
            c.rest = 0.7
            c.v.set(0, 0.4, -0.7)
            c.spin.set(-3, 0, 0)
          }
        } else c.rest -= dt
      }

      if (tins.filter(c => c.up).length < (g.t > 12 ? 3 : 2)) stand()

      if (g.t >= long) {
        g.over = true
        onEnd({ ...g })
      }
    }
  }
}
