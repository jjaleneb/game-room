// the record player's crate. every record here is also in dead air

import { finds } from './finds.js'

export const records = [
  ['Wailana Waltz', 'Louise & Ferera', 1916, 'wailana-waltz'],
  ['Sallie Johnson', 'Eck Robertson', 1922, 'sallie-johnson'],
  ['The Buffalo Rag', 'Vess L. Ossman', 1909, 'buffalo-rag'],
  ['Missouri Waltz', 'Victor Military Band', 1916, 'missouri-waltz'],
  ['Bright Moon Waltz', 'Ferera & Franchini', 1920, 'bright-moon-waltz'],
  ['Kilima Waltz', 'Kaili & Lua', 1914, 'kilima-waltz'],
  ['Moe Uhane Waltz', 'Louise & Ferera', 1915, 'moe-uhane-waltz'],
  ['Done Gone', 'Eck Robertson', 1922, 'done-gone'],
  ['Porch Blues', 'Kevin MacLeod', 0, 'porch-blues'],
  ['Slow Burn', 'Kevin MacLeod', 0, 'slow-burn'],
  ['Whiskey on the Mississippi', 'Kevin MacLeod', 0, 'whiskey-on-the-mississippi'],
  ['Too Cool', 'Kevin MacLeod', 0, 'too-cool'],
  ['OctoBlues', 'Kevin MacLeod', 0, 'octoblues'],
  ['Galactic Rap', 'Kevin MacLeod', 0, 'galactic-rap']
].map(([title, by, year, file]) => ({ title, by, year, src: `audio/${file}.mp3` }))

let tape = null
let at = -1
let turn = () => {}
const boxes = new Set()

export const onSpin = f => turn = f

function draw() {
  for (const box of boxes) {
    if (!box.isConnected || !box.querySelector('.playing')) {
      boxes.delete(box)
      continue
    }

    box.querySelectorAll('[data-record]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.record === at))
    box.querySelector('.playing b').textContent = at < 0 ? 'Nothing playing' : records[at].title
    box.querySelector('.playing span').textContent = at < 0 ? 'Pick a record.' : records[at].by + (records[at].year ? `, ${records[at].year}` : '')
    box.querySelector('[data-lift]').disabled = at < 0
    box.classList.toggle('on', at >= 0)
  }
}

export function lift() {
  tape?.pause()
  at = -1
  turn(false)
  draw()
}

function drop(i) {
  if (i === at) return lift()

  if (!tape) {
    tape = new Audio()
    tape.volume = 0.7
    tape.addEventListener('ended', () => drop((at + 1) % records.length))
  }

  const mine = at = i
  tape.src = records[i].src
  turn(true)
  draw()

  tape.play().then(() => finds.mark('record')).catch(err => {
    if (mine !== at || err.name === 'AbortError') return
    lift()
    for (const box of boxes) box.querySelector('.playing span').textContent = 'That record didn\'t load. Pick it again to retry.'
  })
}

export const recordPanel = (n, { esc }) => `
  <div class="player">
    <div class="playing" role="status"><i aria-hidden="true"></i><p><b>Nothing playing</b><span>Pick a record.</span></p></div>
    <div class="go"><button class="act" data-record-any>Surprise me</button><button class="act quiet" data-lift disabled>Lift the needle</button></div>
  </div>
  <ul class="crate">${records.map((r, i) => `<li><button data-record="${i}" aria-pressed="false"><i style="--spin:${i * 47}deg" aria-hidden="true"></i><span>${esc(r.title)}<small>${esc(r.by)}${r.year ? `, ${r.year}` : ''}</small></span></button></li>`).join('')}</ul>`

export function wireRecords(box, beforePlay) {
  const holder = box
  boxes.add(holder)

  holder.querySelectorAll('[data-record]').forEach(b => b.addEventListener('click', () => {
    beforePlay()
    drop(+b.dataset.record)
  }))

  holder.querySelector('[data-record-any]').addEventListener('click', () => {
    beforePlay()
    let i = at
    while (i === at) i = Math.floor(Math.random() * records.length)
    drop(i)
  })

  holder.querySelector('[data-lift]').addEventListener('click', lift)
  draw()
}
