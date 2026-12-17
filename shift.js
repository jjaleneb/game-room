// a one minute shift at the radio desk. the points are the ones dead air's ratings book uses

import { finds } from './finds.js'

const long = 60
const limit = 6
const names = ['a trucker on Route 9', 'someone who can\'t sleep', 'a nurse on break', 'the night baker', 'a kid up too late', 'a man by a payphone']
const songs = ['Wailana Waltz', 'Sallie Johnson', 'The Buffalo Rag', 'Missouri Waltz', 'Bright Moon Waltz', 'Kilima Waltz', 'Done Gone']

let best = 0

try {
  best = +localStorage.getItem('best-share') || 0
} catch {}

export const shiftPanel = () => `
  <div class="shift" data-shift>
    <div class="desk">
      <p class="hour"><b>12:00 AM</b><span>Share <b>3.00</b></span></p>
      <div class="air"><p class="now">KVLT 1340 AM</p><div class="bar3" role="presentation"><i></i></div></div>
      <div class="quiet3"><p>Dead air <b>0.0</b> of ${limit} seconds</p><div class="bar3" role="presentation"><i></i></div></div>
    </div>
    <div class="jobs">
      <button data-job="song" disabled><b>Next record</b><span>Cue it as the last one ends</span></button>
      <button data-job="call" disabled><b>Phone</b><span>No one's calling</span></button>
      <button data-job="cart" disabled><b>Ad cart</b><span>Running fine</span></button>
    </div>
    <p class="tell" role="status">One minute, midnight to 5. Keep something on the air.</p>
    <button class="act" data-clock-in>Clock in</button>
  </div>`

export function wireShift(box) {
  const $ = s => box.querySelector(s)
  const jobs = Object.fromEntries(['song', 'call', 'cart'].map(k => [k, $(`[data-job="${k}"]`)]))
  let g = null

  const say = (text, kind = '') => {
    $('.tell').textContent = text
    $('.tell').className = `tell ${kind}`
  }

  const job = (k, on, text, urgent) => {
    jobs[k].disabled = !on
    jobs[k].classList.toggle('hurry', !!urgent)
    const s = jobs[k].querySelector('span')
    if (s.textContent !== text) s.textContent = text
  }

  const share = n => {
    g.share = Math.max(0, g.share + n)
    $('.hour span b').textContent = g.share.toFixed(2)
  }

  const song = () => {
    g.long = g.left = 7 + Math.random() * 4 - g.t / long * 2
    g.n = (g.n + 1 + Math.floor(Math.random() * 3)) % songs.length
    $('.now').textContent = songs[g.n]
  }

  function end(fired) {
    const score = g.share
    g = null
    for (const k of Object.keys(jobs)) job(k, false, '')
    $('.air').classList.remove('off')
    $('.now').textContent = 'Off the air'

    if (fired) say(`${limit} seconds of dead air in a row. The station manager is on the phone, and it isn't a request.`, 'bad')
    else {
      const top = score > best
      best = Math.max(best, score)

      try {
        localStorage.setItem('best-share', best)
      } catch {}

      say(`5 AM. You finished with a ${score.toFixed(2)} share. ${top ? 'Your best yet.' : `Your best is ${best.toFixed(2)}.`}`, 'good')
      finds.mark('shift')
    }

    $('[data-clock-in]').hidden = false
    $('[data-clock-in]').textContent = 'Work another'
    $('[data-clock-in]').focus({ preventScroll: true })
  }

  function tick(now) {
    if (!g) return
    if (!box.isConnected) return g = null

    const dt = Math.min(0.1, (now - g.was) / 1000)
    g.was = now
    g.t += dt
    g.left -= dt

    // midnight to 5 in a minute

    const mins = Math.min(300, Math.floor(g.t / long * 60) * 5)
    $('.hour b').textContent = `${Math.floor(mins / 60) || 12}:${String(mins % 60).padStart(2, '0')} AM`

    // the phone, and the cart that jams in the middle of an ad

    if (!g.call && g.t > g.callAt) g.call = { who: names[Math.floor(Math.random() * names.length)], left: 6 }
    if (g.call) {
      g.call.left -= dt
      if (g.call.left <= 0) {
        share(-0.15)
        say('They hung up. Down 0.15.', 'bad')
        g.call = null
        g.callAt = g.t + 3 + Math.random() * 4
      }
    }
    if (!g.jam && g.t > g.jamAt) {
      g.jam = true
      say('The cart jammed. That\'s silence until you fix it.', 'bad')
    }

    // anything silent counts

    const silent = g.left <= 0 || g.jam
    g.quiet = silent ? g.quiet + dt : 0
    if (silent) {
      g.lost += dt
      if (g.lost > 1) {
        g.lost -= 1
        share(-0.1)
      }
    }

    $('.air i').style.transform = `scaleX(${Math.max(0, g.left / g.long)})`
    $('.air').classList.toggle('off', silent)
    $('.quiet3 b').textContent = g.quiet.toFixed(1)
    $('.quiet3 i').style.transform = `scaleX(${Math.min(1, g.quiet / limit)})`
    job('song', g.left < 2.6 && !g.jam, g.left <= 0 ? 'Silence! Start one' : g.left < 2.6 ? 'Almost over, get ready' : 'Cue it as the last one ends', g.left <= 0)
    job('call', !!g.call, g.call ? `It's ${g.call.who}` : 'No one\'s calling', g.call?.left < 2.5)
    job('cart', g.jam, g.jam ? 'Jammed. Pull it out' : 'Running fine', g.jam)

    if (g.quiet >= limit) return end(true)
    if (g.t >= long) return end(false)

    // a clock that stops with the tab would be cheating, so the next frame picks up gently

    requestAnimationFrame(tick)
  }

  box.addEventListener('click', e => {
    if (e.target.closest('[data-clock-in]')) {
      g = { t: 0, was: performance.now(), share: 3, quiet: 0, lost: 0, n: 0, jam: false, jamAt: 11 + Math.random() * 8, call: null, callAt: 4 + Math.random() * 3 }
      share(0)
      song()
      say('You\'re on.')
      $('[data-clock-in]').hidden = true
      requestAnimationFrame(tick)
      return
    }

    const k = e.target.closest('[data-job]')?.dataset.job
    if (!k || !g) return

    if (k === 'song') {
      const clean = g.left < 0.9 && g.left > -0.25
      const early = g.left >= 0.9
      if (clean) share(0.03)
      say(clean ? 'Clean segue. Up 0.03.' : early ? 'A little early, but it\'s playing.' : 'Back on the air.', clean ? 'good' : '')
      song()
    }

    if (k === 'call') {
      share(0.15)
      say('You put them on the air. Up 0.15.', 'good')
      g.call = null
      g.callAt = g.t + 4 + Math.random() * 5 * (1 - g.t / long)
    }

    if (k === 'cart') {
      g.jam = false
      g.jamAt = g.t + 9 + Math.random() * 9
      say('Fixed.')
    }
  })
}
