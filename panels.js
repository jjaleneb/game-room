// the extra pieces inside the cabin's panels: skills, commits, the stove and the tv

import * as T from 'three'
import { radioPanel, wireRadio, hush } from './radio.js'
import { recordPanel, wireRecords, lift } from './records.js'
import { wireShift } from './shift.js'
import { finds, findList } from './finds.js'

const day = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

// which games used a tool

const uses = (games, tool) => games.filter(g => g.tools.includes(tool) || tool === 'Git' && g.github)

const channels = [
  { name: 'Crimson Wood', clip: 'clips/crimson-wood.mp4', note: 'The title screen and a fight in the rain, recorded from the game.' },
  { name: 'Dead Air', clip: 'clips/dead-air.mp4', note: 'Settling in at the start of night one, recorded from the game.' },
  { name: 'HIVE.exe', clip: 'clips/hive.mp4', note: 'Both regions and both bosses, recorded from the finished game.' },
  { name: 'Seven Graves', clip: 'clips/seven-graves.mp4', note: 'The title screen, the farm and two of the towns, recorded from the game.' }
]

export const widgets = {
  about: {
    before: n => `<div class="go"><a href="${n.github}">GitHub</a><a href="${n.linkedin}">LinkedIn</a></div>`
  },

  mail: {
    before: (n, { esc }) => `<div class="go">${[
      n.email && `<a href="mailto:${esc(n.email)}">Email me</a>`,
      n.resume && `<a href="${esc(n.resume)}" target="_blank" rel="noopener">Resume</a>`,
      `<a href="${esc(n.linkedin)}">${n.email ? 'LinkedIn' : 'Message me on LinkedIn'}</a>`,
      `<a href="${esc(n.github)}">GitHub</a>`
    ].filter(Boolean).join('')}</div>${n.email ? `<p class="small">${esc(n.email)}</p>` : ''}`
  },

  skills: {
    after: (n, { games, esc }) => '<p class="used" role="status">Pick a tool and the games that use it light up.</p>' + [['Languages', n.languages], ['Engines', n.engines], ['Tools', n.tools]].map(([name, list]) => `
      <h3>${name}</h3>
      <div class="chips">${list.map(s => `<button data-skill="${esc(s)}" data-in="${uses(games, s).map(g => g.id).join(' ')}" data-names="${esc(uses(games, s).map(g => g.title).join(', '))}" aria-pressed="false">${esc(s)}</button>`).join('')}</div>`).join('')
  },

  bench: {
    after(n, { commits, esc }) {
      const last = commits.live ? new Date().toLocaleDateString('en-CA') : Object.keys(commits.days).sort().at(-1)
      const first = Object.keys(commits.days).sort()[0]
      const weeks = 12
      const end = new Date(last + 'T12:00:00Z')

      const pegs = Array.from({ length: weeks * 7 }, (_, i) => {
        const d = new Date(end - (weeks * 7 - 1 - i) * 864e5).toISOString().slice(0, 10)
        const c = commits.days[d] || 0
        return `<i class="p${c === 0 ? 0 : c < 4 ? 1 : c < 10 ? 2 : 3}" title="${day(d)}: ${c} commit${c === 1 ? '' : 's'}"></i>`
      }).join('')

      return `
        <h3>Commits by day</h3>
        <div class="pegs" role="img" aria-label="${commits.total} commits between ${day(first)} and ${day(last)}">${pegs}</div>
        <p class="small">${commits.total} commits since ${day(first)}. ${commits.live ? 'Live from GitHub.' : `Saved ${day(commits.saved)}.`}</p>
        <h3>Latest commits</h3>
        <ul class="commits">${commits.recent.map(c => `<li><a href="${esc(c.url)}"><small>${esc(c.name)}, ${day(c.at.slice(0, 10))}</small>${esc(c.text)}</a></li>`).join('')}</ul>`
    }
  },

  radio: { before: radioPanel },

  photos: {
    before: (n, { games, esc }) => games.filter(g => g.shots).map(g => `<h3>${esc(g.title)}</h3><ul class="shots">${g.shots.map(l => l.split(' | ')).map(([src, says]) => `<li><button data-shot="${esc(src)}" data-says="${esc(says)}"><img src="${esc(src)}" alt="${esc(says)}" loading="lazy"></button></li>`).join('')}</ul>`).join('')
  },

  stand: {
    before: (n, { games, stars, esc }) => `<p class="about-model" role="status"></p>` + games.map(g => [g, stars.filter(s => s.file && s.game === g.game)]).filter(p => p[1].length).map(([g, list]) => `<h3>${esc(g.title)}</h3><div class="chips">${list.map(s => `<button data-stand="${s.file}" aria-pressed="false">${esc(s.title)}</button>`).join('')}</div>`).join('')
  },

  records: { before: recordPanel },

  games: {
    before: (n, { esc, inline }) => `<ul class="cases">${n.games.map(l => l.split(' | ')).map(([name, says], i) => `<li><i class="case c${i}" aria-hidden="true"></i><div><strong>${esc(name)}</strong><p>${inline(says)}</p></div></li>`).join('')}</ul>`
  },

  cork: {
    before: (n, { commits, esc, inline }) => {
      const c = commits.recent[0]
      return `<div class="pins">${n.pins.map(l => l.split(' | ')).map(([top, says]) => `<div class="pin"><h3>${esc(top)}</h3><p>${inline(says)}</p></div>`).join('')}
        <div class="pin"><h3>Latest commit</h3><p><a href="${esc(c.url)}">${esc(c.text)}</a><small>${esc(c.name)}, ${day(c.at.slice(0, 10))}</small></p></div></div>
      <h3>Things to find in here <b>${finds.count} of ${finds.list.length}</b></h3>
      ${findList(esc)}
      ${finds.all ? '<p><button class="act" data-aurora>Northern lights</button></p>' : '<p class="small">Find them all and look at the sky.</p>'}`
    }
  },

  trunk: {
    before: (n, { stars, esc }) => [['Weapons and gear', s => s.kind === 'item'], ['Foes', s => ['Foe', 'Boss'].includes(s.what)], ['People', s => ['Ally', 'Merchant', 'Villager'].includes(s.what)], ['Places', s => s.what === 'Place']].map(([name, test]) => {
      const list = stars.filter(test)
      return `<h3>${name} <b>${list.length}</b></h3><ul class="pack">${list.map(s => `<li>${s.icon ? `<pre aria-hidden="true">${esc(s.icon.join('\n'))}</pre>` : ''}<div><strong>${esc(s.title)}</strong><p>${esc(s.does || s.text)}</p>${s.says ? `<em>${esc(s.says)}</em>` : ''}</div></li>`).join('')}</ul>`
    }).join('')
  },

  stove: {
    before: () => '<p><button class="act" data-stoke>Stoke the fire</button></p>'
  },

  tv: {
    before: () => `<div class="chips">${channels.map((c, i) => `<button data-channel="${i}" aria-pressed="false">${c.name}</button>`).join('')}</div><div class="show"></div><p class="small" data-about></p>`
  }
}

// tv channels: clips are fetched once, then shared by the panel and the set

const clips = {}
let turn = 0

const getClip = url => clips[url] ||= fetch(url).then(r => {
  if (!r.ok) throw new Error(`could not load ${url}`)
  return r.blob()
}).then(b => {
  const v = document.createElement('video')
  Object.assign(v, { src: URL.createObjectURL(b), muted: true, loop: true, playsInline: true })

  const texture = new T.VideoTexture(v)
  texture.colorSpace = T.SRGBColorSpace
  return { v, texture }
})

let showing = null

export async function setChannel(i, hooks, box) {
  // leaving the panel lets the set keep playing

  if (i === null) return

  const mine = ++turn
  const c = channels[i]

  if (box) {
    box.querySelectorAll('[data-channel]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.channel === i))
    box.querySelector('.show').replaceChildren()
    box.querySelector('[data-about]').textContent = c.note
  }

  if (showing) showing.pause()
  showing = null

  hooks.tune(null)

  try {
    const { v, texture } = await getClip(c.clip)
    if (mine !== turn) return

    showing = v

    if (box?.isConnected) {
      const big = document.createElement('video')
      Object.assign(big, { src: v.src, muted: true, loop: true, playsInline: true, controls: true, autoplay: !hooks.still })
      box.querySelector('.show').append(big)
    }

    if (hooks.still) v.currentTime = 2
    else await v.play()

    if (mine === turn) hooks.tune(texture, 1.42)
  } catch {
    if (mine !== turn) return
    if (box) box.querySelector('[data-about]').textContent = 'This clip didn\'t load. Pick the channel again to retry.'
    delete clips[c.clip]
  }
}

// hook up the buttons in a panel

export function wire(box, n, hooks) {
  if (n?.place === 'tv') setChannel(0, hooks, box)
  if (n?.place === 'stand') box.querySelector('[data-stand="horse"]').click()
  box.querySelectorAll('.radio').forEach(r => {
    wireRadio(r)
    r.addEventListener('click', e => e.target.closest('[data-power], [data-seek]') && lift())
  })
  box.querySelectorAll('.player').forEach(p => wireRecords(p.parentElement, hush))
  box.querySelectorAll('[data-shift]').forEach(wireShift)

  // a game's own clip plays at the top of its panel

  const spot = box.querySelector('[data-clip]')
  if (spot) {
    getClip(spot.dataset.clip).then(({ v }) => {
      if (!spot.isConnected) return

      const big = document.createElement('video')
      Object.assign(big, { src: v.src, muted: true, loop: true, playsInline: true, controls: true, autoplay: !hooks.still })
      spot.append(big)
    }).catch(() => {
      delete clips[spot.dataset.clip]
      spot.remove()
    })
  }

  if (box.dataset.wired) return

  box.dataset.wired = true

  box.addEventListener('click', e => {
    const skill = e.target.closest('[data-skill]')
    const channel = e.target.closest('[data-channel]')

    if (skill) {
      const on = skill.getAttribute('aria-pressed') !== 'true'
      box.querySelectorAll('[data-skill]').forEach(b => b.setAttribute('aria-pressed', on && b === skill))
      box.querySelector('.used').textContent = on ? `${skill.dataset.skill}: ${skill.dataset.names}.` : 'Pick a tool and the games that use it light up.'
      if (box.id === 'content') hooks.skill(on ? skill.dataset.in.split(' ') : null)
    }

    if (channel) setChannel(+channel.dataset.channel, hooks, box)
    if (e.target.closest('[data-stoke]')) hooks.stoke()
    if (e.target.closest('[data-aurora]')) hooks.aurora()
  })
}
