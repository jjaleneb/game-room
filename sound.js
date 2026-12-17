// every sound is a real recording. where each one came from is in audio/CREDITS.md

const near = (a, b, far) => {
  const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  return Math.pow(Math.max(0, 1 - d / far), 2)
}

const fireAt = [-0.85, 0.6, -2.9]
const radioAt = [-2.4, 1, -3.1]

// how long each loop runs before it repeats. the files carry a little extra on both ends to hide the seam

const loops = { rain: 4.4, fire: 4.4, water: 6.4141, birds: 4.4, crackle: 8.4 }
const lead = 0.3

const singles = ['shot-1', 'shot-2', 'can-1', 'can-2', 'can-3', 'reload', 'guitar', 'bell', 'kettle', 'thunder', 'bear', 'plop-1', 'plop-2', 'switch', 'breath', 'swing', 'parry', 'block', 'hurt']

export function makeSound(fallAt) {
  let ctx = null
  let out, rain, inside, fire, radio, fall, birds
  let on = false
  const tapes = {}

  const pass = (type, hz, q = 0.7) => {
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    f.Q.value = q
    return f
  }

  const level = (v = 0) => {
    const g = ctx.createGain()
    g.gain.value = v
    return g
  }

  const chain = (...parts) => {
    parts.reduce((a, b) => (a.connect(b), b))
    return parts.at(-1)
  }

  const load = src => tapes[src] ||= fetch(src).then(r => {
    if (!r.ok) throw new Error(`could not load ${src}`)
    return r.arrayBuffer()
  }).then(b => ctx.decodeAudioData(b)).then(b => tapes[src] = b).catch(err => {
    delete tapes[src]
    console.warn(err.message)
  })

  // something that plays the whole time, and gets louder as you get closer

  const keep = async (src, into, length) => {
    const b = await load(src)
    if (!b) return

    const s = ctx.createBufferSource()
    s.buffer = b
    s.loop = true
    if (length) {
      s.loopStart = lead
      s.loopEnd = lead + length
    }
    s.connect(into)
    s.start(0, length ? lead : 0)
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    const soft = ctx.createDynamicsCompressor()
    out = level(0)
    chain(out, soft, ctx.destination)

    // rain, muffled by the roof when you're inside

    rain = level()
    inside = pass('lowpass', 6000)
    chain(inside, rain, out)
    fire = level()
    fall = level()
    birds = level()
    for (const g of [fire, fall, birds]) g.connect(out)

    // the set on the radio desk: an old record, squeezed into an am station's range

    radio = level()
    const station = pass('highpass', 320)
    chain(station, pass('lowpass', 2400), pass('peaking', 1100, 1), radio, out)

    const name = k => `audio/fx/${k}.mp3`
    keep(name('rain'), inside, loops.rain)
    keep(name('fire'), fire, loops.fire)
    keep(name('water'), fall, loops.water)
    keep(name('birds'), birds, loops.birds)
    keep(name('crackle'), station, loops.crackle)
    keep('audio/moe-uhane-waltz.mp3', station)
    singles.forEach(k => load(name(k)))
  }

  // play one recording once. a small change in speed keeps repeats from sounding identical

  const play = (name, loud = 1, speed = 1, later = 0) => {
    const b = on && tapes[`audio/fx/${name}.mp3`]
    if (!(b instanceof AudioBuffer)) return

    const s = ctx.createBufferSource()
    s.buffer = b
    s.playbackRate.value = speed
    chain(s, level(loud), out)
    s.start(ctx.currentTime + later)
  }

  const around = v => 1 + (Math.random() * 2 - 1) * v
  const any = n => 1 + Math.floor(Math.random() * n)

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend()
    else if (on) ctx.resume()
  })

  return {
    get on() { return on },

    toggle() {
      on = !on

      if (on) {
        if (!ctx) build()
        ctx.resume()
      }

      out.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.12)
      if (!on) setTimeout(() => on || ctx.suspend(), 700)
      return on
    },

    // the knight

    clash: kind => play(kind, kind === 'parry' ? 0.8 : 0.9, around(0.05)),
    whoosh: () => play('swing', 0.6, around(0.08)),

    // the tin cans

    shot: () => play(`shot-${any(2)}`, 0.55, around(0.03)),
    ping: () => play(`can-${any(3)}`, 0.8, around(0.07), 0.05),
    reload: () => play('reload', 0.7),

    // things around the cabin

    strum: () => play('guitar', 0.8),
    thunder: () => play('thunder', 1, 1, 0.35),
    kettle: () => play('kettle', 0.8),
    growl: () => play('bear', 0.9),
    click: () => play('switch', 0.6),
    blow: () => play('breath', 0.8),
    boop: i => play(`plop-${i % 2 + 1}`, 0.8, 0.8 + i % 5 * 0.12),

    // a clock strikes once for each hour, up to twelve

    chime(times) {
      for (let i = 0; i < times; i++) play('bell', 0.5, 1, i * 1.25)
    },

    // ear is the spot the view is centered on, far is how zoomed out the view is

    update(ear, far, day) {
      if (!on) return

      const now = ctx.currentTime
      const to = (g, v) => g.gain.setTargetAtTime(v, now, 0.25)
      const roof = Math.abs(ear[0]) < 4.9 && Math.abs(ear[2]) < 3.7
      const close = 1 / (1 + Math.max(0, far - 6) * 0.09)

      to(rain, (roof ? 0.5 : 0.7) * (1 - day))
      inside.frequency.setTargetAtTime(roof && far < 12 ? 1900 : 6500, now, 0.3)
      to(fire, (0.08 + near(ear, fireAt, 7) * 1) * close)
      to(radio, (0.015 + near(ear, radioAt, 5.5) * 0.7) * close)
      to(fall, (0.02 + near(ear, fallAt, 6) * 0.6) * close)
      to(birds, day * (roof ? 0.4 : 0.8))
    }
  }
}
