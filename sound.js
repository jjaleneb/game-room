// everything you hear is made here, with no sound files

const near = (a, b, far) => {
  const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  return Math.pow(Math.max(0, 1 - d / far), 2)
}

const fireAt = [-0.85, 0.6, -2.9]
const radioAt = [-2.4, 1, -3.1]

export function makeSound(fallAt) {
  let ctx = null
  let out, rain, inside, fire, radio, fall, birds, radioIn
  let on = false
  let beat = 0
  let nextAt = 0
  let chirpAt = 0

  // a few seconds of something, looped

  const loop = (seconds, fill) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    fill(b.getChannelData(0), ctx.sampleRate)
    const s = ctx.createBufferSource()
    s.buffer = b
    s.loop = true
    s.start()
    return s
  }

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

  const hiss = d => {
    let last = 0
    for (let i = 0; i < d.length; i++) {
      last = last * 0.6 + (Math.random() * 2 - 1) * 0.4
      d[i] = last
    }

    // hide the seam

    const n = 4000
    for (let i = 0; i < n; i++) d[i] = d[i] * (i / n) + d[d.length - n + i] * (1 - i / n)
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    const soft = ctx.createDynamicsCompressor()
    out = level(0)
    chain(out, soft, ctx.destination)

    // rain, muffled by the roof when you're inside

    rain = level()
    inside = pass('lowpass', 6000)
    const noise = loop(5, hiss)
    chain(noise, pass('highpass', 500), inside, rain, out)

    // the fire: a low roar with snaps on top

    fire = level()
    const snaps = loop(9, (d, rate) => {
      for (let k = 0; k < 75; k++) {
        const at = Math.floor(Math.random() * (d.length - rate * 0.06))
        const loud = Math.pow(Math.random(), 3) * 0.9 + 0.06
        const len = rate * (0.004 + Math.random() * 0.02)
        for (let i = 0; i < len; i++) d[at + i] += (Math.random() * 2 - 1) * loud * Math.exp(-i / len * 5)
      }
    })
    chain(snaps, pass('bandpass', 1900, 0.6), level(1.6), fire)
    chain(noise, pass('lowpass', 150), level(1.5), fire)
    fire.connect(out)

    fall = level()
    chain(noise, pass('lowpass', 1300), pass('highpass', 160), fall, out)

    // the radio: squeezed into an am station's range, with crackle

    radio = level()
    radioIn = level(0.5)
    const worn = ctx.createWaveShaper()
    worn.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.2))
    chain(radioIn, worn, pass('highpass', 320), pass('lowpass', 2400), pass('peaking', 1100, 1), radio, out)
    const dust = loop(7, (d, rate) => {
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.011
      for (let k = 0; k < 60; k++) {
        const at = Math.floor(Math.random() * (d.length - 200))
        for (let i = 0; i < 40; i++) d[at + i] += (Math.random() * 2 - 1) * 0.28 * Math.exp(-i / 9)
      }
    })
    chain(dust, pass('lowpass', 3200), radio)

    birds = level()
    birds.connect(out)
  }

  const note = (midi, at, len, loud, type, into) => {
    const o = ctx.createOscillator()
    const g = level()
    o.type = type
    o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12)
    o.detune.setValueAtTime(Math.sin(at * 1.7) * 9, at)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(loud, at + 0.015)
    g.gain.exponentialRampToValueAtTime(0.001, at + len)
    chain(o, g, into)
    o.start(at)
    o.stop(at + len + 0.05)
  }

  // a slow late-night waltz: bass, two chords, and a tune that changes its mind

  const chords = [[45, 60, 64, 67], [50, 60, 65, 69], [43, 59, 62, 65], [48, 59, 64, 67], [41, 57, 60, 64], [47, 57, 62, 65], [40, 56, 62, 64], [45, 57, 60, 64]]
  const tune = [76, 0, 74, 72, 0, 0, 74, 0, 71, 72, 0, 67, 72, 0, 69, 67, 0, 0, 68, 71, 74, 72, 0, 0]
  const step = 0.46

  function play() {
    while (nextAt < ctx.currentTime + 0.7) {
      const bar = chords[Math.floor(beat / 3) % chords.length]
      const b = beat % 3

      if (b === 0) note(bar[0], nextAt, 1.3, 0.5, 'triangle', radioIn)
      else for (const m of bar.slice(1)) note(m, nextAt, 0.42, 0.13, 'triangle', radioIn)

      const m = tune[beat % tune.length]
      if (m && Math.random() > 0.12) note(m, nextAt + Math.random() * 0.02, 0.95, 0.27, 'sine', radioIn)

      nextAt += step
      beat++
    }
  }

  function chirp() {
    const at = ctx.currentTime + 0.05
    const base = 2300 + Math.random() * 1500

    for (let i = 0; i < 2 + Math.random() * 4; i++) {
      const o = ctx.createOscillator()
      const g = level()
      const s = at + i * 0.13
      o.frequency.setValueAtTime(base * (1 + Math.random() * 0.2), s)
      o.frequency.exponentialRampToValueAtTime(base * 0.72, s + 0.08)
      g.gain.setValueAtTime(0, s)
      g.gain.linearRampToValueAtTime(0.05, s + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0005, s + 0.1)
      chain(o, g, birds)
      o.start(s)
      o.stop(s + 0.12)
    }
  }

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
        nextAt = ctx.currentTime + 0.1
      }

      out.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.12)
      if (!on) setTimeout(() => on || ctx.suspend(), 700)
      return on
    },

    // steel on wood, steel on steel, or neither

    clash(kind) {
      if (!on) return

      const now = ctx.currentTime
      const hit = ctx.createBufferSource()
      const b = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate)
      const d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 14)
      hit.buffer = b
      chain(hit, pass('lowpass', kind === 'parry' ? 7000 : kind === 'block' ? 900 : 420), level(kind === 'parry' ? 0.35 : 0.8), out)
      hit.start(now)

      if (kind === 'hurt') return

      for (const [hz, loud] of kind === 'parry' ? [[2130, 0.12], [3370, 0.09], [4810, 0.06], [5960, 0.04]] : [[610, 0.07], [930, 0.05]]) {
        const o = ctx.createOscillator()
        const g = level()
        o.type = 'triangle'
        o.frequency.value = hz * (0.97 + Math.random() * 0.06)
        g.gain.setValueAtTime(loud, now)
        g.gain.exponentialRampToValueAtTime(0.0005, now + (kind === 'parry' ? 0.75 : 0.16))
        chain(o, g, out)
        o.start(now)
        o.stop(now + 0.8)
      }
    },

    // a plucked string: a short burst of noise that keeps echoing into a note

    strum() {
      if (!on) return

      const rate = ctx.sampleRate
      const b = ctx.createBuffer(1, rate * 2.6, rate)
      const d = b.getChannelData(0)

      // an a minor chord, low string first

      ;[45, 52, 57, 60, 64].forEach((midi, k) => {
        const size = Math.round(rate / (440 * Math.pow(2, (midi - 69) / 12)))
        const ring = Float32Array.from({ length: size }, () => Math.random() * 2 - 1)
        for (let i = Math.floor(k * 0.032 * rate), j = 0; i < d.length; i++, j++) {
          const v = ring[j % size]
          ring[j % size] = (v + ring[(j + 1) % size]) * 0.498
          d[i] += v * 0.16
        }
      })
      const s = ctx.createBufferSource()
      s.buffer = b
      chain(s, pass('lowpass', 3000), out)
      s.start()
    },

    // a clock strikes once for each hour, up to twelve

    chime(times) {
      if (!on) return
      for (let i = 0; i < times; i++) for (const [m, v] of [[67, 0.16], [79, 0.06], [86.3, 0.04]]) note(m, ctx.currentTime + i * 0.62, 1.5, v, 'sine', out)
    },

    whistle() {
      if (!on) return

      const now = ctx.currentTime
      const o = ctx.createOscillator()
      const g = level()
      o.frequency.setValueAtTime(900, now)
      o.frequency.exponentialRampToValueAtTime(2300, now + 0.7)
      o.frequency.setValueAtTime(2300, now + 1.3)
      o.frequency.exponentialRampToValueAtTime(1100, now + 1.9)
      g.gain.setValueAtTime(0, now)
      g.gain.linearRampToValueAtTime(0.06, now + 0.6)
      g.gain.setValueAtTime(0.06, now + 1.3)
      g.gain.linearRampToValueAtTime(0, now + 1.9)
      chain(o, g, out)
      o.start(now)
      o.stop(now + 2)
    },

    thunder() {
      if (!on) return

      const b = ctx.createBuffer(1, ctx.sampleRate * 3.4, ctx.sampleRate)
      const d = b.getChannelData(0)
      let low = 0
      for (let i = 0; i < d.length; i++) {
        const t = i / ctx.sampleRate
        low += (Math.random() * 2 - 1 - low) * 0.03
        d[i] = low * 5 * Math.min(1, t * 14) * Math.exp(-t * 1.3) * (0.7 + 0.3 * Math.sin(t * 11))
      }
      const s = ctx.createBufferSource()
      s.buffer = b
      chain(s, pass('lowpass', 420), level(0.95), out)
      s.start(ctx.currentTime + 0.35)
    },

    growl() {
      if (!on) return
      for (let i = 0; i < 9; i++) note(33 + i % 3, ctx.currentTime + i * 0.055, 0.16, 0.15, 'sawtooth', out)
    },

    boop(i) {
      if (!on) return
      note(72 + [0, 3, 5, 7, 10][i % 5], ctx.currentTime, 0.4, 0.2, 'sine', out)
      note(84 + [0, 3, 5, 7, 10][i % 5], ctx.currentTime + 0.07, 0.3, 0.1, 'sine', out)
    },

    click() {
      if (on) note(88, ctx.currentTime, 0.04, 0.12, 'square', out)
    },

    ping() {
      if (!on) return
      for (const [m, v] of [[91, 0.12], [97.4, 0.08], [103, 0.05]]) note(m + Math.random(), ctx.currentTime, 0.35, v, 'triangle', out)
    },

    // the same recipe seven graves uses: a crack of noise, a low thump and a tail

    shot() {
      if (!on) return

      const b = ctx.createBuffer(1, ctx.sampleRate * 0.9, ctx.sampleRate)
      const d = b.getChannelData(0)
      let low = 0
      for (let i = 0; i < d.length; i++) {
        const t = i / ctx.sampleRate
        low += (Math.random() * 2 - 1 - low) * 0.5
        d[i] = low * Math.exp(-t * 30) * 0.8 + low * Math.exp(-t * 5) * 0.14 + Math.sin(377 * t) * Math.exp(-t * 14) * 0.5
      }
      const s = ctx.createBufferSource()
      s.buffer = b
      chain(s, level(0.5), out)
      s.start()
    },

    whoosh() {
      if (!on) return

      const s = ctx.createBufferSource()
      const b = ctx.createBuffer(1, ctx.sampleRate * 0.28, ctx.sampleRate)
      const d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / d.length * Math.PI)
      s.buffer = b
      chain(s, pass('bandpass', 900, 1.2), level(0.22), out)
      s.start()
    },

    // ear is the spot the view is centered on, far is how zoomed out the view is

    update(ear, far, day) {
      if (!on) return

      const now = ctx.currentTime
      const to = (g, v) => g.gain.setTargetAtTime(v, now, 0.25)
      const roof = Math.abs(ear[0]) < 4.9 && Math.abs(ear[2]) < 3.7
      const close = 1 / (1 + Math.max(0, far - 6) * 0.09)

      to(rain, (roof ? 0.2 : 0.3) * (1 - day))
      inside.frequency.setTargetAtTime(roof && far < 12 ? 1900 : 6500, now, 0.3)
      to(fire, (0.05 + near(ear, fireAt, 7) * 1) * close)
      to(radio, (0.012 + near(ear, radioAt, 5.5) * 0.62) * close)
      to(fall, (0.015 + near(ear, fallAt, 6) * 0.5) * close)
      to(birds, day * (roof ? 0.5 : 1))
      play()

      if (day > 0.5 && now > chirpAt) {
        chirp()
        chirpAt = now + 1.2 + Math.random() * 4
      }
    }
  }
}
