// the radio on the stump: turn the dial through static to find a station

import { finds } from './finds.js'

const low = 530
const high = 1700

// how close you have to be, in khz. dead air's receiver uses the same number

const catchAt = 12

export const stations = [
  { at: 640, name: 'Sallie Johnson', by: 'Eck Robertson, 1922', file: 'audio/sallie-johnson.mp3' },
  { at: 810, name: 'Riverside Diner', by: 'A sponsor spot from Dead Air. The music is "Dreamy Melody", 1923', file: 'audio/diner-spot.mp3' },
  { at: 980, name: 'The Buffalo Rag', by: 'Vess L. Ossman, 1909', file: 'audio/buffalo-rag.mp3' },
  { at: 1150, name: 'Missouri Waltz', by: 'Victor Military Band, 1916', file: 'audio/missouri-waltz.mp3' },
  { at: 1340, name: 'KVLT 1340 AM', by: 'Dead Air\'s own station, playing "Wailana Waltz" by Louise & Ferera, 1916', file: 'audio/wailana-waltz.mp3' },
  { at: 1570, name: 'Bright Moon Waltz', by: 'Ferera & Franchini, 1920', file: 'audio/bright-moon-waltz.mp3' }
]

let ctx = null
let hiss, air, song
let playing = null
let on = false
let dial = 1240
const tapes = {}

const load = s => tapes[s.at] ||= fetch(s.file).then(r => {
  if (!r.ok) throw new Error(`could not load ${s.file}`)
  return r.arrayBuffer()
}).then(b => ctx.decodeAudioData(b)).catch(err => {
  delete tapes[s.at]
  throw err
})

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()

  // everything goes through one narrow band, like the game's music bus

  const cut = ctx.createBiquadFilter()
  const top = ctx.createBiquadFilter()
  cut.type = 'highpass'
  cut.frequency.value = 110
  top.type = 'lowpass'
  top.frequency.value = 5200
  air = ctx.createGain()
  air.gain.value = 0
  cut.connect(top).connect(air).connect(ctx.destination)

  // static, recorded off a real radio. the file carries a little extra on both ends to hide the seam

  hiss = ctx.createGain()
  hiss.connect(cut)
  fetch('audio/fx/static.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => {
    const noise = ctx.createBufferSource()
    noise.buffer = b
    noise.loop = true
    noise.loopStart = 0.3
    noise.loopEnd = 3.6978
    noise.connect(hiss)
    noise.start(0, 0.3)
  }).catch(() => {})
  song = ctx.createGain()
  song.gain.value = 0
  song.connect(cut)
}

const nearest = () => stations.reduce((a, s) => Math.abs(s.at - dial) < Math.abs(a.at - dial) ? s : a)
const strength = s => Math.max(0, 1 - Math.abs(s.at - dial) / catchAt)

async function tune(box) {
  const s = nearest()
  const k = strength(s)
  const far = s.at - dial
  const line = box.querySelector('.station')
  box.querySelector('.freq').textContent = dial
  line.innerHTML = !on ? '<b>Off</b><span>Turn it on, then move the dial.</span>' : k > 0.45 ? `<b></b><span></span>` : `<b>Static</b><span>${Math.abs(far) < 70 ? `Something's close. Try a little ${far > 0 ? 'higher' : 'lower'}.` : 'Keep going.'}</span>`

  if (on && k > 0.45) {
    line.querySelector('b').textContent = s.name
    if (s.at === 1340) finds.mark('station')
    line.querySelector('span').textContent = s.by
  }

  if (!ctx) return

  const t = ctx.currentTime
  air.gain.setTargetAtTime(on ? 0.75 : 0, t, 0.05)
  hiss.gain.setTargetAtTime(1.1 * (1 - k) + 0.05, t, 0.04)
  song.gain.setTargetAtTime(k * k, t, 0.05)

  if (!on || !k || playing?.s === s) return

  playing?.node?.stop()
  const mine = playing = { s }

  try {
    const tape = await load(s)
    if (playing !== mine) return

    mine.node = ctx.createBufferSource()
    mine.node.buffer = tape
    mine.node.loop = true
    mine.node.connect(song)

    // it was already on the air before you got there

    mine.node.start(0, Math.random() * tape.duration * 0.5)
  } catch {
    if (playing === mine) playing = null
    line.innerHTML = '<b>No signal</b><span>That station didn\'t load. Move the dial away and back.</span>'
  }
}

// the list and the panel can both hold one, so each gets its own label

let made = 0

export const radioPanel = () => `
  <div class="radio">
    <p class="freq" aria-hidden="true">${dial}</p>
    <label for="dial-${++made}" class="sr">Dial, in kilohertz</label>
    <input id="dial-${made}" type="range" min="${low}" max="${high}" step="2" value="${dial}">
    <p class="band" aria-hidden="true"><span>530</span><span>900</span><span>1300</span><span>1700</span></p>
    <p class="station" role="status"><b>Off</b><span>Turn it on, then move the dial.</span></p>
    <div class="go"><button class="act" data-power aria-pressed="false">Turn it on</button><button class="act quiet" data-seek>Next station</button></div>
  </div>`

export function wireRadio(box) {
  const dialAt = box.querySelector('input')
  const power = box.querySelector('[data-power]')
  const show = () => {
    power.textContent = on ? 'Turn it off' : 'Turn it on'
    power.setAttribute('aria-pressed', on)
    tune(box)
  }

  const start = () => {
    if (!ctx) build()
    ctx.resume()
    on = true
  }

  dialAt.addEventListener('input', () => {
    dial = +dialAt.value
    tune(box)
  })

  power.addEventListener('click', () => {
    if (on) on = false
    else start()
    show()
  })

  box.querySelector('[data-seek]').addEventListener('click', () => {
    start()
    dial = (stations.find(s => s.at > dial + catchAt) || stations[0]).at
    dialAt.value = dial
    show()
  })

  show()
}

// leaving the radio turns it off

export function hush() {
  if (!on) return
  on = false
  air.gain.setTargetAtTime(0, ctx.currentTime, 0.2)
  playing?.node?.stop(ctx.currentTime + 1)
  playing = null
}
