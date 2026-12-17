// the radio on its stump, the stand that turns my models, and real pictures on the string of photos

import * as T from 'three'
import { roughen } from './retro.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

export function buildExtra(kit, loadModel) {
  const { world, std, mesh, tube, log, brass, wood, darkWood, glow, live, ticks, put } = kit

  // the receiver from dead air, sitting on a stump

  log(0.3, 0.52, [-1.55, 0.26, 2.98], [0, 0.5, 0])
  const set = put('tuner', [0, 0, 0])
  const size = new T.Box3().setFromObject(set)
  const span = size.getSize(new T.Vector3())
  const fit = 0.56 / Math.max(span.x, span.y, span.z)
  set.scale.multiplyScalar(fit)
  set.rotation.y = 1.1
  set.position.set(-1.55, 0.52 - size.min.y * fit, 2.98)

  // a warm glow when someone walks up to it

  const lamp = live(new T.Sprite(new T.SpriteMaterial({ map: glow, color: '#ffb45e', transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending })))
  lamp.position.set(-1.5, 0.66, 3.1)
  lamp.scale.setScalar(0.9)
  world.add(lamp)

  // a round stand with a brass rim

  const at = new T.Vector3(2.02, 0, 2.86)
  world.add(tube(0.5, 0.56, 0.1, darkWood, [at.x, 0.05, at.z], [0, 0, 0], 48))
  world.add(tube(0.4, 0.4, 0.07, wood, [at.x, 0.135, at.z], [0, 0, 0], 48))
  world.add(mesh(new T.TorusGeometry(0.505, 0.012, 8, 72), brass, [at.x, 0.1, at.z], [Math.PI / 2, 0, 0]))

  const plate = live(new T.Group())
  plate.add(tube(0.44, 0.44, 0.03, std('#33502f', { roughness: 0.9, kind: 'weave' }), [0, 0, 0], [0, 0, 0], 48))
  plate.add(mesh(new T.TorusGeometry(0.44, 0.011, 8, 72), brass, [0, 0.008, 0], [Math.PI / 2, 0, 0]))
  plate.position.set(at.x, 0.185, at.z)
  world.add(plate)

  const spotLight = new T.PointLight('#ffe2b4', 0, 3.4, 1.6)
  spotLight.position.set(at.x + 0.9, 1.7, at.z + 1)
  world.add(spotLight)

  let shown = null
  let want = null
  let grow = 1
  let busy = false
  let close = false
  const ready = {}

  const bring = async name => {
    if (ready[name]) return ready[name]

    const g = await loadModel(name)
    // animated models keep their bones when copied this way

    const o = clone(g.scene)
    o.position.set(0, 0, 0)
    o.updateMatrixWorld(true)
    const b = new T.Box3().setFromObject(o)
    const s = b.getSize(new T.Vector3())

    // wide things fill the plate, tall things stop at eye level

    const k = Math.min(0.92 / Math.hypot(s.x, s.z), 0.95 / s.y)
    const c = b.getCenter(new T.Vector3())
    const holder = new T.Group()
    o.position.set(-c.x, -b.min.y, -c.z)
    holder.add(o)
    roughen(o)
    holder.scale.setScalar(k)
    holder.userData.k = k
    return ready[name] = holder
  }

  ticks.push((t, dt) => {
    plate.rotation.y += dt * (close ? 0.5 : 0.12)
    spotLight.intensity += ((close ? 3.4 : 0.7) - spotLight.intensity) * Math.min(1, dt * 4)
    lamp.material.opacity = 0.14 + Math.sin(t * 3.1) * 0.02

    if (want && shown && want !== shown) {
      grow -= dt * 5
      if (grow <= 0) {
        plate.remove(shown)
        shown = null
      }
    }

    if (want && !shown) {
      shown = want
      plate.add(shown)
      grow = 0.02
    }

    if (shown && shown === want) grow = dt ? Math.min(1, grow + dt * 4) : 1
    if (shown) {
      shown.position.y = 0.016
      shown.scale.setScalar(shown.userData.k * Math.max(0.02, 1 - (1 - grow) ** 3))
    }
  })

  return {
    near: v => close = v,

    async show(name) {
      busy = name
      const o = await bring(name)
      if (busy === name) want = o
    }
  }
}
