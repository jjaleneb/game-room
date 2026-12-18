// camera, clicks, labels and the side panel

import { liveCommits } from './live.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { buildRoom, spots } from './room.js'
import { buildNotes, reach, colorOf, ideaColor } from './notes.js'
import { oldConsole, pixel, roughen, tapePass } from './retro.js'
import { buildCore } from './core.js'
import { buildDash } from './dash.js'
import { buildOrbs } from './orbs.js'
import { makeSound } from './sound.js'
import { buildDuel } from './duel.js'
import { treesArt } from './art.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { widgets, wire, setChannel } from './panels.js'
import { hush } from './radio.js'
import { buildCans } from './cans.js'
import { canSpot } from './hangout.js'
import { finds, findList } from './finds.js'
import { shiftPanel } from './shift.js'
import { onSpin } from './records.js'

const $ = s => document.querySelector(s)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const narrow = () => innerWidth <= 760
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

const [graph, saved, stars] = await Promise.all(['graph.json', 'commits.json', 'stars.json'].map(async f => (await fetch(f)).json()))
const commits = await liveCommits(saved)
const byId = Object.fromEntries(graph.nodes.map(n => [n.id, n]))
const games = Object.keys(spots).map(id => byId[id]).filter(n => n?.type === 'game')
const places = Object.keys(spots).map(id => byId[id]).filter(n => n?.type === 'place')
const notesOf = g => graph.nodes.filter(n => n.game === g.game && n !== g)
const linked = id => graph.links.flatMap(l => l.source === id ? [{ n: byId[l.target], why: l.why }] : l.target === id ? [{ n: byId[l.source], why: l.why }] : [])

// corners of the cabin connect to notes in their own way

const cornerWhy = { code: 'Its code is in the journal', stove: 'Its cut ideas feed the fire', about: 'I mention it in my bio', mail: 'My example in the mailbox', cork: 'Pinned to the corkboard', games: 'One of the games behind it' }

const state = { mode: 'room', open: null, skill: null, full: false, kind: null, day: null, cell: null, dash: innerWidth > 1000 && innerHeight > 860, tour: !still, trail: [], path: null, duel: false }
let stage = null

// a resume link up top, once the mailbox has one

const resume = byId.mailbox?.resume

if (resume) {
  const a = Object.assign(document.createElement('a'), { href: resume, textContent: 'Resume', target: '_blank', rel: 'noopener' })
  $('.me').prepend(a, ' ')
}

// turn a note's markdown into html

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '<button class="link" data-note="$1">$2</button>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
}

function markdown(src) {
  return src.split(/(```[\s\S]*?```)/).map(part => {
    if (part.startsWith('```')) return `<pre><code>${esc(part.replace(/^```.*\n/, '').replace(/\n?```$/, ''))}</code></pre>`

    return part.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
      const lines = b.split('\n')
      const head = b.match(/^#{1,4} (.*)/)
      if (head) return `<h3>${inline(head[1])}</h3>`
      if (lines.every(l => /^[-*] /.test(l))) return `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`
      if (lines.every(l => /^\d+\. /.test(l))) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`
      return `<p>${inline(lines.join(' '))}</p>`
    }).join('')
  }).join('')
}

const rows = list => `<ul class="rows">${list.map(n => `<li><button data-note="${n.id}" style="--dot:${colorOf(n)}"><i></i>${esc(n.title)}</button></li>`).join('')}</ul>`

// a game can have dozens of notes, so they're sorted by what they're about

const kinds = [['game', 'Games'], ['system', 'Systems'], ['visuals', 'Visuals'], ['design', 'Design'], ['audio', 'Sound'], ['process', 'Process'], ['idea', 'Shared ideas']]
const kindName = k => ({ system: 'System', visuals: 'Visuals', design: 'Design', audio: 'Sound', process: 'Process', idea: 'Shared idea' })[k]
const grouped = list => kinds.map(([k, name]) => {
  const mine = list.filter(n => n.type === k)
  return mine.length ? `<h4>${name} <b>${mine.length}</b></h4>${rows(mine)}` : ''
}).join('')

// where a note's code lives

const source = n => n.source ? `<a class="source" href="${esc(n.source)}"><span><b>See the code</b>${esc(n.file)}</span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5h11v11M19 5L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></a>` : ''

const links = list => `<ul class="rows why">${list.map(({ n, why }) => `<li><button data-note="${n.id}" style="--dot:${colorOf(n)}"><i></i><span>${esc(n.title)}${why || cornerWhy[n.place] ? `<small>${esc(why || cornerWhy[n.place])}</small>` : ''}</span></button></li>`).join('')}</ul>`

// see a note beside its object, with its neighbors, or in the whole map

const zooms = () => `<div class="zooms" role="group" aria-label="Where to see this">${[['room', 'In the room'], ['near', 'Neighbors'], ['full', 'Full map']].map(([z, name]) => `<button data-zoom="${z}" aria-pressed="false">${name}</button>`).join('')}</div>`

function markZoom() {
  const z = state.mode !== 'notes' ? 'room' : state.full ? 'full' : 'near'
  document.querySelectorAll('[data-zoom]').forEach(b => b.setAttribute('aria-pressed', b.dataset.zoom === z))
}

// two pictures of the same moment, with a handle to drag between them

const compare = n => n.compare ? `
  <figure class="compare" style="--at:50%">
    <img src="${esc(n.compare[0])}" alt="${esc(n.title)}: ${esc(n.sides[0].toLowerCase())}" draggable="false">
    <img src="${esc(n.compare[1])}" alt="${esc(n.title)}: ${esc(n.sides[1].toLowerCase())}" draggable="false">
    <i aria-hidden="true"></i>
    <input type="range" min="0" max="100" value="50" aria-label="Drag between ${esc(n.sides[0].toLowerCase())} and ${esc(n.sides[1].toLowerCase())}">
    <figcaption><span>${esc(n.sides[0])}</span><span>${esc(n.sides[1])}</span></figcaption>
  </figure>` : ''

document.addEventListener('input', e => {
  const box = e.target.closest('.compare')
  if (box) box.style.setProperty('--at', e.target.value + '%')
})

// a short recording of the game, filled in once it has loaded

const clip = n => n.clip ? `<div class="show" data-clip="${esc(n.clip)}"></div>` : ''

// five stops through dead air, and why each one is here

const path = [
  ['dead-air', 'The game: five playable nights alone in a radio booth. This is the start of night one.'],
  ['night-director', 'Systems: a whole night runs from one data file.'],
  ['four-lines-and-a-hold-button', 'Gameplay: every phone call is always in one clear state.'],
  ['am-radio-sound', 'Sound: how clean recordings come out like a 1340 AM station.'],
  ['vhs-shader', 'Graphics: an old tape look, written as a shader. Drag the picture to compare.']
].filter(([id]) => byId[id])

const pathBar = () => {
  const i = state.path
  return `<p>${i + 1} of ${path.length}</p>${i ? `<button data-step="${i - 1}">Back</button>` : ''}<button class="next" data-step="${i + 1}">${i + 1 < path.length ? 'Next' : 'Get in touch'}</button>`
}

function step(i) {
  if (i >= path.length) {
    state.path = null
    return show('mailbox')
  }

  state.path = i
  if (stage && state.mode !== 'notes') setMode('notes', true)
  state.full = false
  show(path[i][0])
}

const about = g => `
  <p class="lead">${esc(g.tagline)}</p>
  <div class="facts"><p>${esc(g.status)}</p><p>${esc(g.tools.join(', '))}</p></div>
  ${g.id === 'crimson-wood' ? '<p class="duel-go"><button class="act" data-duel>Try to parry the knight</button></p>' : ''}
  ${g.id === 'seven-graves' ? '<p class="duel-go"><button class="act" data-cans>Shoot some tin cans</button></p>' : ''}
  ${g.play || g.github ? `<div class="go">${g.play ? `<a href="${esc(g.play)}">${g.game === 'bloom-and-vine' ? 'Visit' : 'Play'}</a>` : ''}${g.github ? `<a href="${esc(g.github)}">Code</a>` : ''}</div>` : ''}`

// a corner of the cabin: its line, its own extras, then the writing

const ctx = { games, commits, stars, colorOf, esc, inline }
// where each kind of small star comes from

const titleOf = game => games.find(g => g.game === game)?.title
const starFrom = s => ({ commit: () => 'Commit', drink: () => 'Drink in Pourdle', item: () => 'Item in Crimson Wood', record: () => 'Record in Dead Air', model: () => `Model in ${titleOf(s.game)}`, world: () => `${s.what} in Crimson Wood` })[s.kind]()
const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
const starText = s => ({ commit: () => new Date(s.at + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), drink: () => `${s.type}, ${s.abv}% ABV`, item: () => s.does, record: () => `${s.artist}, ${clock(s.length)}`, model: () => `${s.tris.toLocaleString('en-US')} triangles`, world: () => s.text })[s.kind]()

// pictures, numbers, controls and what's left to do, for the games that have them

const split = line => line.split(' | ')
const shots = list => `<ul class="shots">${list.map(split).map(([src, says]) => `<li><button data-shot="${esc(src)}" data-says="${esc(says)}"><img src="${esc(src)}" alt="${esc(says)}" loading="lazy"></button></li>`).join('')}</ul>`
const pictures = n => n.shots ? shots(n.shots) : ''
const more = n => `
  ${n.numbers ? `<ul class="numbers">${n.numbers.map(split).map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ul>` : ''}
  ${n.controls ? `<h3>Controls</h3><dl class="keys">${n.controls.map(split).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
  ${n.next ? `<h3>What's left</h3><ul class="left">${n.next.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`

const corner = n => `<p class="lead">${esc(n.tagline)}</p>${widgets[n.place]?.before?.(n, ctx) || ''}<div class="md">${markdown(n.body)}</div>${widgets[n.place]?.after?.(n, ctx) || ''}`

// the plain list has everything, with no 3d needed

const wide = id => byId[id] ? `<section class="wide" style="--c:${colorOf(byId[id])}"><div><h2>${esc(byId[id].title)}</h2>${corner(byId[id])}</div></section>` : ''

$('#list').innerHTML = wide('about-me') + wide('mailbox') + games.map(g => `
  <section style="--c:${colorOf(g)}">
    <div><h2>${esc(g.title)}</h2>${about(g)}${pictures(g)}${more(g)}</div>
    <div>${grouped(notesOf(g))}</div>
  </section>`).join('') + ['game-shelf', 'record-player', 'corkboard', 'photos', 'skills', 'code-highlights', 'workbench', 'radio', 'trunk', 'inspirations', 'wood-stove'].map(wide).join('') + `
  <section style="--c:${ideaColor}">
    <div><h2>Shared ideas</h2><p class="lead">Tools and themes that show up in more than one game.</p></div>
    <div>${rows(graph.nodes.filter(n => n.type === 'idea'))}</div>
  </section>`

// a row of shortcuts for small screens, where the labels can't all fit

$('#go').innerHTML = [...games, ...places].map(n => `<button data-note="${n.id}" class="${n.type}" style="--c:${colorOf(n)}">${esc(n.title)}</button>`).join('')

// labels in the scene

const tags = {}

for (const n of graph.nodes) {
  const b = document.createElement('button')
  b.textContent = n.title
  b.dataset.note = n.id
  b.className = n.type === 'game' || n.type === 'place' ? n.type : 'note'
  b.style.setProperty('--c', colorOf(n))
  $('#tags').append(b)
  tags[n.id] = b
}

// what the panels are allowed to change in the scene

const hooks = {
  skill(list) {
    state.skill = list
    stage?.focus()
  },
  stoke: () => stage?.stoke(),
  stand: name => stage?.stand(name),
  tune: (...args) => stage?.tune(...args),
  aurora: () => stage?.aurora(),
  still
}

wire($('#list'), null, hooks)

// open and close things

function show(id) {
  const n = byId[id]
  if (!n) return

  if (!n.place) tread(n)

  if (state.duel) stage.leaveDuel(true)

  const isGame = n.type === 'game'
  const isPlace = n.type === 'place'
  const hub = games.find(g => g.game === n.game)
  if (state.open === 'radio' && id !== 'radio') hush()
  state.open = id
  state.skill = null
  $('#panel').hidden = false
  $('#panel').style.setProperty('--c', colorOf(n))
  document.body.classList.add('open')

  const crumb = $('#crumb')
  crumb.textContent = isPlace ? 'Cabin' : isGame ? 'Game' : hub ? hub.title : 'Shared idea'
  crumb.disabled = isGame || !hub
  crumb.dataset.note = hub && !isGame ? hub.id : ''
  setChannel(null)

  const others = linked(id).filter(o => o.n !== hub && !(isGame && o.n.game === n.game))
  $('#content').innerHTML = isPlace
    ? `<h2>${esc(n.title)}</h2>${corner(n)}`
    : `${state.mode === 'list' || state.path !== null ? '' : zooms()}<h2>${esc(n.title)}</h2>${isGame ? clip(n) + about(n) + pictures(n) + compare(n) : ''}${id === 'dead-air' && state.path === null ? `<h3>Try a shift</h3>${shiftPanel()}` : ''}${isGame ? '' : `<p class="kind">${esc(kindName(n.type))}</p>`}${isGame ? '' : pictures(n) + compare(n)}${id === 'parry-timing' && stage ? '<p><button class="act" data-duel>Try to parry the knight</button></p>' : ''}<div class="md">${markdown(n.body)}</div>${isGame ? more(n) : ''}${source(n)}${isGame ? `<h3>${notesOf(n).length} notes</h3>${grouped(notesOf(n))}` : ''}${others.length ? `<h3>${isGame ? 'Connected to' : 'Linked notes'}</h3>${links(others)}` : ''}`
  $('#content').scrollTop = 0

  // the short path keeps its buttons under every note until the panel closes

  const on = state.path !== null && !isPlace
  if (!on) state.path = null
  $('#path').hidden = !on
  if (on) {
    $('#path').innerHTML = pathBar()
    if (path[state.path][0] === id) $('#content').insertAdjacentHTML('afterbegin', `<p class="why-here">${esc(path[state.path][1])}</p>`)
  }

  // corners live in the cabin, so they leave the map

  if (isPlace && state.mode === 'notes') setMode('room', true)

  markZoom()
  wire($('#content'), n, hooks)

  stage?.focus()
  remember()
}

// the last few things opened, newest first

function tread(n) {
  state.trail = [n, ...state.trail.filter(o => o !== n)].slice(0, 8)
  dash.trail(state.trail)
}

// a small star: one commit, one drink, or one thing from crimson wood's bag

function showStar(s) {
  const hub = games.find(g => g.game === s.game)
  if (state.open !== hub.id) show(hub.id)
  tread(s)

  const crumb = $('#crumb')
  crumb.textContent = hub.title
  crumb.disabled = false
  crumb.dataset.note = hub.id

  const day = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const cards = {
    commit: () => `<p class="kind">Commit</p><h2 class="long">${esc(s.title)}</h2><p>${day(s.at)}</p><div class="go"><a href="${esc(s.url)}">See the change</a></div>`,
    drink: () => `<p class="kind">Drink in Pourdle</p><h2>${esc(s.title)}</h2><dl><dt>Type</dt><dd>${esc(s.type)}</dd><dt>Brand</dt><dd>${esc(s.brand)}</dd><dt>Flavor</dt><dd>${esc(s.flavor)}</dd><dt>ABV</dt><dd>${esc(s.abv)}%</dd></dl><p>Its hint: ${esc(s.use.charAt(0).toLowerCase() + s.use.slice(1))}.</p>`,
    record: () => `<p class="kind">Record in Dead Air</p><h2>${esc(s.title)}</h2><dl><dt>Artist</dt><dd>${esc(s.artist)}</dd><dt>Length</dt><dd>${clock(s.length)}</dd><dt>Mood</dt><dd>${esc(s.mood)}</dd><dt>License</dt><dd>${s.year ? `Public domain, recorded ${s.year === 1922 ? 'in 1922' : 'for Victor in ' + s.year}` : 'CC BY 4.0, from <a href="https://incompetech.com">incompetech.com</a>'}</dd></dl><div class="go"><button class="act" data-note="radio">Go to the radio</button></div>`,
    model: () => `<p class="kind">${esc(starFrom(s))}</p><h2>${esc(s.title)}</h2><p>${s.tris.toLocaleString('en-US')} triangles.</p>${s.file && stage ? `<div class="go"><button class="act" data-stand="${s.file}">See it on the stand</button></div>` : ''}`,
    world: () => `<p class="kind">${esc(starFrom(s))}</p><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p>${s.says ? `<blockquote>${esc(s.says)}</blockquote>` : ''}`,
    item: () => `<p class="kind">${esc(s.slot)} in Crimson Wood</p><h2>${esc(s.title)}</h2><pre class="glyph" aria-hidden="true">${esc(s.icon.join('\n'))}</pre><p>${esc(s.does)}</p><p><em>${esc(s.says)}</em></p>`
  }
  const same = stars.filter(o => o.kind === s.kind && o.game === s.game)
  const at = same.indexOf(s)
  const names = { commit: 'commit', drink: 'drink', item: 'item', record: 'record', model: 'model', world: 'one' }
  $('#content').innerHTML = `${cards[s.kind]()}<div class="step"><button data-star="${stars.indexOf(same[(at + same.length - 1) % same.length])}">Previous ${names[s.kind]}</button><span>${at + 1} of ${same.length}</span><button data-star="${stars.indexOf(same[(at + 1) % same.length])}">Next ${names[s.kind]}</button></div>`
  $('#content').scrollTop = 0
  $('#crumb').scrollIntoView({ block: 'nearest' })
  stage?.star(s)
}

function hide() {
  if (!state.open) return

  if (state.open === 'radio') hush()
  state.open = null
  state.skill = null
  state.full = false
  state.path = null
  setChannel(null)
  $('#panel').hidden = true
  document.body.classList.remove('open')
  stage?.focus()
  remember()
}

function setMode(mode, keep) {
  if (state.duel) stage.leaveDuel(true)

  if (mode !== state.mode) hush()
  state.mode = mode
  document.body.dataset.mode = mode
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode))
  $('#list').hidden = mode !== 'list'
  $('.find').hidden = mode !== 'notes'
  $('#kinds').hidden = mode !== 'notes'
  state.kind = state.day = state.cell = null
  showDash()
  search('')
  markZoom()

  if (keep) return
  if (state.open) hide()
  else {
    stage?.focus()
    remember()
  }
}

// keep the address in step, so any game or note can be linked to

let own = ''

function remember() {
  own = '#' + (state.open || state.mode)
  if (location.hash !== own) history.replaceState(null, '', own)
}

function route() {
  const id = location.hash.slice(1)
  if (location.hash === own) return
  if (byId[id]) show(id)
  else if (['room', 'notes', 'list'].includes(id)) setMode(id)
}

addEventListener('hashchange', route)

document.addEventListener('click', e => {
  const b = e.target.closest('[data-note]')
  if (b && b.dataset.note) {
    const into = e.target.closest('#panel')
    show(b.dataset.note)
    $('#results').hidden = true
    if (into || e.detail === 0) $('#content').focus({ preventScroll: true })
  }

  const st = e.target.closest('[data-star]')
  if (st) showStar(stars[+st.dataset.star])

  const go = e.target.closest('[data-step]')
  if (go) {
    step(+go.dataset.step)
    $('#content').focus({ preventScroll: true })
  }

  if (e.target.closest('[data-duel]')) stage?.startDuel()
  if (e.target.closest('[data-cans]')) stage?.startCans()

  const z = e.target.closest('[data-zoom]')
  if (z) {
    state.full = z.dataset.zoom === 'full'
    const mode = z.dataset.zoom === 'room' ? 'room' : 'notes'
    if (mode !== state.mode) setMode(mode, true)
    markZoom()
    stage?.focus()
  }

  const k = e.target.closest('[data-kind]')
  if (k) {
    state.kind = state.kind === k.dataset.kind ? null : k.dataset.kind
    state.day = state.cell = null
    sift()
  }

  // the bottom strip: a day of commits, or one topic in one game

  const d = e.target.closest('[data-day], [data-cell]')
  if (d) {
    const key = d.dataset.day ? 'day' : 'cell'
    const was = state[key]
    if (state.open) hide()
    state.kind = state.day = state.cell = null
    if (was !== d.dataset[key]) state[key] = d.dataset[key]
    sift()
  }

  if (e.target.closest('[data-dash]')) {
    state.dash = !state.dash
    showDash()
    stage?.focus()
    sift()
  }

  // pictures open bigger, and models go to the stand

  const pic = e.target.closest('[data-shot]')
  if (pic) enlarge(pic)

  const m3 = e.target.closest('[data-stand]')
  if (m3) {
    if (state.open !== 'model-stand') show('model-stand')
    $('#content').querySelector(`.chips [data-stand="${m3.dataset.stand}"]`)?.setAttribute('aria-pressed', true)
    pickModel(m3.dataset.stand)
  }

  const c = e.target.closest('[data-run]')
  if (c) run(c.dataset.run)

  const m = e.target.closest('[data-mode]')
  if (m && m.tagName === 'BUTTON') setMode(m.dataset.mode)
})

$('#close').addEventListener('click', hide)

// shortcuts for a keyboard: / searches, 1 2 3 switch views, arrows step through the best work

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || state.duel || $('dialog[open]') || e.target.closest?.('input, textarea, select')) return

  const view = { 1: 'room', 2: 'notes', 3: 'list' }[e.key]
  if (view) $(`[data-mode="${view}"]:not(body)`)?.click()

  if (e.key === '/') {
    e.preventDefault()
    if (state.mode !== 'notes') $('[data-mode="notes"]:not(body)').click()
    if (state.open) hide()
    $('#search').focus()
  }

  if (state.path !== null && e.key === 'ArrowRight') step(state.path + 1)
  if (state.path && e.key === 'ArrowLeft') step(state.path - 1)
})

addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (state.duel) return stage.leaveDuel()
  if (!$('#results').hidden) search('')
  else hide()
})

// a small note when something on the corkboard's list turns up

let toastAt = 0

finds.onFind(f => {
  const box = $('#toast')
  box.innerHTML = `<b>${esc(f.name)}</b>Found ${finds.count} of ${finds.list.length}${finds.all ? '. Look up at the sky' : ''}`
  box.classList.remove('on')
  void box.offsetWidth
  box.classList.add('on')
  clearTimeout(toastAt)
  toastAt = setTimeout(() => box.classList.remove('on'), 4200)
  if (finds.all) stage?.aurora(true)

  // keep an open corkboard up to date

  if (state.open === 'corkboard') $('#content .finds').outerHTML = findList(esc)
})

// one picture at a time, with the rest of its set either side

let album = []

function enlarge(b) {
  album = [...b.closest('ul').querySelectorAll('[data-shot]')]
  turnTo(album.indexOf(b))
  if (!$('#big').open) $('#big').showModal()
}

function turnTo(i) {
  const n = (i + album.length) % album.length
  const b = album[n]
  $('#big').dataset.at = n
  $('#big img').src = b.dataset.shot
  $('#big img').alt = b.dataset.says
  $('#big p').textContent = b.dataset.says
  $('#big span').textContent = `${n + 1} of ${album.length}`
}

$('#big').addEventListener('click', e => {
  const way = e.target.closest('[data-way]')?.dataset.way
  if (way) turnTo(+$('#big').dataset.at + +way)
  else if (e.target === $('#big') || e.target.closest('[data-shut]')) $('#big').close()
})

$('#big').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') turnTo(+$('#big').dataset.at - 1)
  if (e.key === 'ArrowRight') turnTo(+$('#big').dataset.at + 1)
})

// put one model on the stand

function pickModel(file) {
  const s = stars.find(o => o.file === file)
  const box = $('#content')
  box.querySelectorAll('.chips [data-stand]').forEach(b => b.setAttribute('aria-pressed', b.dataset.stand === file))
  const line = box.querySelector('.about-model')
  if (line) line.textContent = `${s.title}, from ${titleOf(s.game)}. ${s.tris.toLocaleString('en-US')} triangles in the game.`
  stage?.stand(file)?.catch(() => {
    if (line) line.textContent = 'That model didn\'t load. Pick it again to retry.'
  })
}

// what kind of note each one is, with how many there are

const starKinds = [['commit', 'Commits'], ['drink', 'Drinks'], ['item', 'Items'], ['world', 'World'], ['record', 'Records'], ['model', 'Models']]

$('#kinds').innerHTML = `<button data-dash aria-controls="dash" aria-expanded="false"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Details</button>` + [...kinds.slice(1), ...starKinds].map(([k, name]) => `<button data-kind="${k}" aria-pressed="false">${name} <b>${graph.nodes.filter(n => n.type === k).length || stars.filter(s => s.kind === k).length}</b></button>`).join('')
$('#search').placeholder = 'Search, or type help'

const dash = buildDash($('#dash'), { graph, stars, games, kinds, kindName, colorOf, esc, linked, starFrom, short: g => g.title })
dash.trail([])
dash.lit(null)
$('#dash').addEventListener('turn', () => stage?.focus())

function showDash() {
  $('#dash').hidden = state.mode !== 'notes' || !state.dash
  $('[data-dash]').setAttribute('aria-expanded', state.dash)
  document.body.classList.toggle('dash', state.dash)
}

// light up whatever matches both the search box and the chosen kind

let hits = null

function sift() {
  document.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === state.kind))
  dash.mark(state)

  const [game, topic] = state.cell?.split(' ') || []
  const list = graph.nodes.filter(n => (!hits || hits.has(n.id)) && (!state.kind || n.type === state.kind) && (!topic || n.game === game && n.type === topic) && !state.day)
  const starry = starKinds.some(([k]) => k === state.kind)
  const some = state.day ? s => s.kind === 'commit' && s.at.startsWith(state.day) : starry ? s => s.kind === state.kind : topic ? () => false : null
  stage?.starKind(some)
  stage?.find(hits || state.kind || state.day || topic ? new Set(list.map(n => n.id)) : null)
}

// the search box also takes short commands

const commands = [
  ['open', 'open parry', 'Open a note'],
  ['show', 'show sound', 'Light up a game or a kind of note'],
  ['links', 'links bloom', 'See what a note connects to'],
  ['best', 'best', 'Go through Dead Air in five stops'],
  ['random', 'random', 'Open any note'],
  ['tour', 'tour', 'Start or stop the moving light'],
  ['clear', 'clear', 'Show everything again']
]

const allKinds = [...kinds, ...starKinds]
const named = q => q.length > 1 && (allKinds.find(([k, name]) => name.toLowerCase().startsWith(q) || k.startsWith(q)) || games.find(g => g.title.toLowerCase().includes(q)))
const notesOnly = graph.nodes.filter(n => n.type !== 'place' && n.type !== 'game')

function run(line) {
  const [verb, ...rest] = line.split(' ')
  const hit = verb === 'show' && named(rest.join(' '))

  if (verb === 'type') {
    $('#search').focus()
    return search(rest.join(' '))
  }

  if (verb === 'best') {
    search('')
    return step(0)
  }

  if (state.open && verb !== 'tour') hide()
  search('')
  state.kind = state.day = state.cell = null
  if (hit && Array.isArray(hit)) state.kind = hit[0]
  if (verb === 'tour') state.tour = !state.tour
  sift()
  if (hit?.id) show(hit.id)
  if (verb === 'random') show(notesOnly[Math.floor(Math.random() * notesOnly.length)].id)
}

// a typed command becomes a short list of things to press

function asked(q) {
  const [verb, ...rest] = q.toLowerCase().trim().split(/\s+/)
  const arg = rest.join(' ')
  const line = (what, title, sub) => `<li><button data-run="${esc(what)}">${esc(title)}<small>${esc(sub)}</small></button></li>`

  if (verb === 'help' || verb === '?') return commands.map(([k, eg, does]) => line(/ /.test(eg) ? `type ${k} ` : k, eg, does)).join('')
  if (verb === 'best' && !arg) return line('best', 'See my best work', `Dead Air in ${path.length} stops`)
  if (verb === 'random' && !arg) return line('random', 'Open any note', `One of ${notesOnly.length}`)
  if (verb === 'clear' && !arg) return line('clear', 'Show everything again', 'Clears the filters')
  if (verb === 'tour' && !arg) return line('tour', state.tour ? 'Stop the moving light' : 'Start the moving light', 'It visits one note at a time')
  if (verb !== 'show') return null

  const hit = named(arg)
  if (hit) return line(q.toLowerCase().trim(), `Show ${hit.id ? hit.title : hit[1].toLowerCase()}`, hit.id ? 'Game' : 'Light them up on the map')
  return arg ? null : allKinds.map(([k, name]) => line(`show ${k}`, `show ${name.toLowerCase()}`, 'Light them up on the map')).join('')
}

// search

function search(q) {
  const box = $('#search')
  if (box.value !== q) box.value = q

  const told = asked(q)

  if (told) {
    $('#results').hidden = false
    $('#results').innerHTML = told
    hits = null
    return sift()
  }

  // open and links are searches too, with the first word taken off

  const verb = q.match(/^\s*(open|links)\s+(?=\S)/i)?.[1].toLowerCase()
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).slice(verb ? 1 : 0)
  const score = n => words.every(w => (n.title + ' ' + n.body + ' ' + (n.tools || '')).toLowerCase().includes(w)) ? (n.title.toLowerCase().includes(words[0]) ? 2 : 1) : 0
  const starred = words.length ? stars.filter(s => words.every(w => (s.title + ' ' + (s.artist || '') + ' ' + (s.what || '')).toLowerCase().includes(w))).sort((a, b) => a.title.length - b.title.length) : []
  let found = words.length ? graph.nodes.filter(score).sort((a, b) => score(b) - score(a)) : []
  if (verb === 'links' && found.length) found = linked(found[0].id).map(l => l.n).sort((a, b) => (a.type === 'place') - (b.type === 'place'))

  $('#results').hidden = !words.length
  $('#results').innerHTML = found.length || starred.length
    ? (found.length && score(found[0]) === 2 ? [0, 1] : [1, 0]).map(k => k ? starred.slice(0, 6).map(s => `<li><button data-star="${stars.indexOf(s)}">${esc(s.title)}<small>${esc(starFrom(s))}</small></button></li>`).join('') : found.slice(0, 9).map(n => `<li><button data-note="${n.id}">${esc(n.title)}<small>${esc(n.type === 'place' ? 'In the cabin' : games.find(g => g.game === n.game)?.title || 'Shared idea')}</small></button></li>`).join('')).join('')
    : '<li class="none">No notes match. Try a tool, like Blender, or type help.</li>'

  hits = words.length ? new Set(found.map(n => n.id)) : null
  sift()
}

$('#search').addEventListener('input', e => search(e.target.value))
$('#search').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || $('#results').hidden) return
  $('#results button')?.click()
})

// the 3d part

async function start() {
  const canvas = $('#view')
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  let ratio = Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(ratio)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.62
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.BasicShadowMap
  oldConsole()

  const scene = new T.Scene()

  // faint reflections for brass, glass and armor

  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.1
  pmrem.dispose()
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 220)
  const orbit = new OrbitControls(camera, canvas)
  Object.assign(orbit, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minDistance: 1.3, maxDistance: 130, minPolarAngle: 0.5, maxPolarAngle: 1.62, rotateSpeed: 0.6, zoomSpeed: 0.7 })

  // on a trackpad, swiping sideways turns the cabin instead of going back a page

  canvas.addEventListener('wheel', e => {
    if (!orbit.enabled || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    e.preventDefault()
    e.stopImmediatePropagation()
    const a = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target))
    a.theta += e.deltaX * 0.003
    camera.position.setFromSpherical(a).add(orbit.target)
  }, { capture: true, passive: false })

  // sky and distant forest, painted straight onto the screen

  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { night: { value: 0 }, time: { value: 0 }, aspect: { value: 1 }, turn: { value: 0 }, day: { value: 0 }, far: { value: treesArt(34, 400) }, near: { value: treesArt(19, 470) } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }`,
    fragmentShader: `
      uniform float night, time, aspect, turn, day;
      uniform sampler2D far, near;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }

      vec3 row(vec3 col, sampler2D art, vec2 p, vec3 tree) {
        float there = p.y < 0.0 ? 1.0 : p.y > 1.0 ? 0.0 : texture2D(art, p).a;
        return mix(col, mix(col, tree, smoothstep(-0.5, 0.75, p.y) * 0.9), there);
      }

      void main() {
        float y = vUv.y;

        // blue fog low down, black night above

        vec3 col = mix(vec3(0.045, 0.06, 0.1), vec3(0.03, 0.042, 0.075), smoothstep(0.1, 0.55, y));
        col = mix(col, vec3(0.006, 0.01, 0.022), smoothstep(0.4, 1.0, y));

        // pale gold mist with gray green sky over it, by day

        vec3 morning = mix(vec3(0.27, 0.25, 0.185), vec3(0.04, 0.062, 0.068), smoothstep(0.22, 0.9, y));
        col = mix(col, morning, day);

        float mist = noise(vec2(vUv.x * aspect * 2.5 + turn * 1.5 + time * 0.01, y * 6.0));
        col += vec3(0.06, 0.075, 0.11) * mist * smoothstep(0.65, 0.1, y) * 0.5;

        // two rows of trees fading into the haze

        float across = vUv.x * aspect;
        col = row(col, far, vec2(across * 0.55 + turn * 0.32, (y - 0.24) / 0.3), mix(vec3(0.016, 0.024, 0.045), vec3(0.09, 0.115, 0.09), day));
        col = row(col, near, vec2(across * 0.42 + turn * 0.45 + 0.4, (y - 0.06) / 0.4), mix(vec3(0.005, 0.008, 0.016), vec3(0.028, 0.045, 0.032), day));
        col = mix(col, mix(vec3(0.05, 0.066, 0.105), vec3(0.33, 0.31, 0.24), day), smoothstep(0.34, -0.05, y) * (0.55 + 0.45 * mist));

        // a pale moon behind thin cloud

        vec2 q = vec2((vUv.x - (aspect > 1.0 ? 0.045 : 0.06)) * aspect, y - (aspect > 1.0 ? 0.58 : 0.69));
        float disc = smoothstep(0.034, 0.031, length(q));
        float seas = 0.78 + 0.22 * noise(q * 70.0 + 4.0);
        col += mix(vec3(0.16, 0.2, 0.3) * exp(-length(q) * 9.0) * 0.7, vec3(0.34, 0.25, 0.12) * exp(-length(q) * 4.0), day);
        col = mix(col, mix(vec3(0.75, 0.78, 0.8) * seas, vec3(1.3, 1.1, 0.75), day), disc * (0.75 + 0.25 * mist));

        // stars

        vec2 g = vec2(vUv.x * aspect + turn * 0.4, y) * 46.0;
        vec2 cell = floor(g);
        vec2 spot = vec2(hash(cell), hash(cell + 9.0)) * 0.7 + 0.15;
        float s = step(0.8, hash(cell + 3.0)) * smoothstep(0.07, 0.0, length(fract(g) - spot));
        float dark = mix(smoothstep(0.5, 0.95, y), 1.0, night);

        vec3 deep = mix(vec3(0.014, 0.02, 0.036), vec3(0.004, 0.008, 0.018), y);
        col = mix(col, deep, night * 0.86);
        col += (1.0 - day * (1.0 - night)) * s * dark * (0.55 + 0.45 * sin(time * 1.5 + hash(cell) * 40.0)) * vec3(1.0, 0.92, 0.8);
        gl_FragColor = vec4(col, 1.0);
      }`
  }))
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)

  // wait for the lettering, since the signs are drawn with it

  await Promise.race([document.fonts.load('400 72px "VCR OSD Mono"').catch(() => {}), new Promise(r => setTimeout(r, 2500))])

  const room = await buildRoom(scene, { commits }, k => $('#loading i').style.width = k * 100 + '%')
  const notes = buildNotes(scene, graph, room.glow, stars)
  const core = buildCore(scene, notes, room.glow, narrow())
  const orbs = buildOrbs(scene, graph, room.glow)
  const sound = makeSound(room.fallAt)

  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType })
  const composer = new EffectComposer(renderer, target)
  const bloom = new UnrealBloomPass(new T.Vector2(256, 256), 0.36, 0.6, 0.95)
  composer.addPass(new RenderPass(scene, camera))

  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const tape = tapePass()
  composer.addPass(tape)
  roughen(scene)

  // fly the camera, and slide the picture over when the panel is open

  const shift = { x: 0, y: 0 }
  const lens = 34
  let trip = null

  // where the camera rests between shakes

  const duelAt = new T.Vector3()

  function free() {
    const r = $('#panel').getBoundingClientRect()
    if (state.duel) return { w: innerWidth, h: innerHeight, x: 0, y: 0 }
    if (state.open && narrow()) return { w: innerWidth, h: innerHeight - r.height, x: 0, y: r.height / 2 }

    // the bottom strip takes its share of the map too

    const map = state.mode === 'notes'
    const low = !map ? 0 : state.dash ? innerHeight - $('#dash').getBoundingClientRect().top : narrow() ? 262 : state.open ? 0 : innerHeight - $('#kinds').getBoundingClientRect().top
    const high = !map || state.open ? 0 : innerWidth <= 1000 ? 112 : 0
    const side = state.open ? r.width + 16 : 0
    return { w: innerWidth - side, h: innerHeight - low - high, x: side / 2, y: (low - high) / 2, bottom: innerHeight - low }
  }

  function goal() {
    const f = free()
    const half = Math.tan(T.MathUtils.degToRad(lens / 2))

    // back up until something this wide and tall fits the open space

    const fit = (w, h) => Math.max(h / 2 / (half * f.h / innerHeight), w / 2 / (half * f.w / innerHeight))
    const n = state.open && byId[state.open]
    let look, dir, dist

    if (state.duel === 'cans') {
      look = new T.Vector3(canSpot.at[0], 0.72, canSpot.at[2])
      dir = new T.Vector3(Math.sin(canSpot.turn), 0.13, Math.cos(canSpot.turn))
      dist = fit(3.1, 1.9)
    } else if (state.duel) {
      // eye to eye with the knight

      look = new T.Vector3(3.16, 1.36, -2.7)
      dir = new T.Vector3(0.3, 0.07, 1)
      dist = fit(1.45, 1.75)
    } else if (state.mode === 'notes') {
      if (n && !state.full) {
        const wide = n.type === 'game' ? reach[n.game] * 2 + 3 : 9.5
        look = notes.items[n.id].pos.clone()

        // from a little to the side, so the beam is seen crossing over to it

        dir = new T.Vector3(look.x, 0, look.z).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), 0.95).add(new T.Vector3(0, 0.3, 0))
        dist = fit(wide, wide * 0.86)
      } else {
        look = new T.Vector3(0, narrow() ? 6 : 6.4, 0)
        dir = new T.Vector3(0.62, 0.28, 1)
        dist = fit(narrow() ? 31 : 44, narrow() ? 26 : 29)
      }
    } else if (n && orbs.items[n.id]) {
      // up close, from the same side its game is seen from

      const hub = games.find(g => g.game === n.game)
      look = orbs.items[n.id].home.clone()
      dir = new T.Vector3(...(look.x < -3.9 && look.z > -2.2 ? [1.9, 0.35, 0.7] : hub ? spots[hub.id].from : [0.85, 0.4, 1.4]))
      dist = Math.max(1.9, fit(1.5, 1.25))
    } else if (n && !spots[n.id] && n.game && !state.skill) {
      // no light of its own in the room, so look at its game

      const s = spots[games.find(g => g.game === n.game).id]
      look = new T.Vector3(...s.look)
      dir = new T.Vector3(...s.from)
      dist = Math.max(s.dist, fit(s.dist * 0.72, s.dist * 0.55))
    } else if (n && spots[n.id] && !state.skill) {
      const s = spots[n.id]
      look = new T.Vector3(...s.look)
      dir = new T.Vector3(...s.from)
      dist = Math.max(s.dist, fit(s.dist * 0.72, s.dist * 0.55))
    } else {
      look = new T.Vector3(narrow() ? -0.3 : 0.2, 1, 0.5)
      dir = new T.Vector3(0.78, 0.52, 1)
      dist = fit(narrow() ? 14.2 : 17, narrow() ? 11 : 11.6)
    }

    dir.normalize()

    // from far back, stay low enough to see in under the roof

    if (n && state.mode === 'room' && look.z < 3 && dist * dir.y + look.y > 3.1) {
      dir.y = (3.1 - look.y) / dist
      const flat = Math.sqrt(1 - dir.y ** 2) / Math.hypot(dir.x, dir.z)
      dir.x *= flat
      dir.z *= flat
    }

    return { look, pos: look.clone().addScaledVector(dir, dist), x: f.x, y: f.y, fov: lens }
  }

  function focus(jump) {
    const g = goal()
    notes.pick(state.mode === 'notes' ? state.open : null)
    lit = null
    if (!found) notes.paintStars(null, state.open && state.mode === 'notes' && !state.full ? byId[state.open].game : null)
    room.stand.near(state.mode === 'room' && state.open === 'model-stand')
    orbs.pick(state.mode === 'notes' || state.duel ? null : state.open)

    trip = {
      t: jump || still ? 1 : 0,
      long: 1.25,
      from: { look: orbit.target.clone(), pos: camera.position.clone(), x: shift.x, y: shift.y, fov: camera.fov },
      to: g
    }
  }

  function travel(dt) {
    if (!trip) return

    trip.t = Math.min(1, trip.t + dt / trip.long)
    const k = trip.t < 0.5 ? 4 * trip.t ** 3 : 1 - (-2 * trip.t + 2) ** 3 / 2

    // swing around the target instead of cutting through the walls

    const a = new T.Spherical().setFromVector3(trip.from.pos.clone().sub(trip.from.look))
    const b = new T.Spherical().setFromVector3(trip.to.pos.clone().sub(trip.to.look))
    let turn = b.theta - a.theta
    if (turn > Math.PI) turn -= Math.PI * 2
    if (turn < -Math.PI) turn += Math.PI * 2

    const s = new T.Spherical(T.MathUtils.lerp(a.radius, b.radius, k), T.MathUtils.lerp(a.phi, b.phi, k), a.theta + turn * k)
    orbit.target.lerpVectors(trip.from.look, trip.to.look, k)
    camera.position.setFromSpherical(s).add(orbit.target)
    shift.x = T.MathUtils.lerp(trip.from.x, trip.to.x, k)
    shift.y = T.MathUtils.lerp(trip.from.y, trip.to.y, k)
    camera.fov = T.MathUtils.lerp(trip.from.fov, trip.to.fov, k)
    camera.setViewOffset(innerWidth, innerHeight, shift.x, shift.y, innerWidth, innerHeight)
    if (trip.t === 1) {
      duelAt.copy(camera.position)
      trip = null
    }
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    camera.setViewOffset(innerWidth, innerHeight, shift.x, shift.y, innerWidth, innerHeight)
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight, false)

    // the 3d picture is small, and only the tape pass runs at full size

    composer.setPixelRatio(1 / pixel())
    composer.setSize(innerWidth, innerHeight)
    tape.uniforms.low.value.set(composer.readBuffer.width, composer.readBuffer.height)
    tape.uniforms.full.value.set(renderer.domElement.width, renderer.domElement.height)
    sky.material.uniforms.aspect.value = camera.aspect
    focus(true)
  }

  // what is under the pointer

  const mouse = new T.Vector2(0.2, 0.1)
  const ray = new T.Raycaster()
  let hot = null
  let down = null

  function under(e) {
    mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2)

    const map = state.mode === 'notes'
    let best = null
    let far = map ? 26 : 17
    const v = new T.Vector3()

    if (!map && state.open && !byId[state.open].game) far = 20

    if (map || state.open || e.pointerType === 'mouse') {
      const only = map && (state.day || starKinds.some(([k]) => k === state.kind))

      for (const [id, it] of only ? [] : Object.entries(map ? notes.items : orbs.items)) {

        v.copy(it.pos).project(camera)
        if (v.z > 1) continue

        const d = Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY)
        if (d < far) {
          far = d
          best = id
        }
      }

      if (best) return best

      // then the small stars, which need a closer aim

      if (map) {
        far = (e.pointerType === 'mouse' ? 11 : 15) + (only ? 6 : 0)
        notes.spots.forEach((p, i) => {
          if (only && (state.day ? !(stars[i].kind === 'commit' && stars[i].at.startsWith(state.day)) : stars[i].kind !== state.kind)) return

          v.copy(p).project(camera)
          if (v.z > 1) return

          const d = Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY)
          if (d < far) {
            far = d
            best = i
          }
        })
        return best
      }
    }

    ray.setFromCamera(mouse, camera)

    // things that react come first, unless something else is right in front of them

    const poke = ray.intersectObjects(room.hangout.toys)[0]
    const hit = ray.intersectObjects(room.targets)[0]
    if (poke && !(hit && hit.object.userData.id !== state.open && hit.distance < poke.distance - 1.2)) return `toy:${room.hangout.toys.indexOf(poke.object)}`
    return ray.intersectObjects(room.targets)[0]?.object.userData.id || null
  }

  canvas.addEventListener('pointerdown', e => {
    if (state.duel === 'cans') return cans.shoot(e.clientX, e.clientY)
    if (state.duel) return duel.raise(true)

    down = [e.clientX, e.clientY]
    trip = null
  })

  canvas.addEventListener('pointermove', e => {
    if (e.buttons || state.duel) return
    hot = under(e)
    canvas.classList.toggle('hot', hot !== null)
  })

  canvas.addEventListener('pointerleave', () => hot = null)

  canvas.addEventListener('pointerup', e => {
    if (state.duel) return

    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) return

    const id = under(e)
    if (e.pointerType !== 'mouse') hot = null
    if (typeof id === 'number') return showStar(stars[id])
    if (id === null) return hide()
    if (id.startsWith('toy:')) return poke(room.hangout.toys[+id.slice(4)].userData)

    // click the knight again and he takes you up on it

    if (id === 'crimson-wood' && id === state.open && state.mode === 'room') return startDuel()
    if (id === 'crimson-wood') room.swing()
    if (id !== state.open) show(id)
  })

  // poke something and see what it does

  function poke({ toy, which }) {
    if (toy === 'cans') return startCans()

    room.hangout.poke(toy, which)
    finds.mark(toy)
    if (toy === 'guitar') sound.strum()
    if (toy === 'clock') sound.chime(new Date().getHours() % 12 || 12)
    if (toy === 'kettle') sound.kettle()
    if (toy === 'window') sound.thunder()
    if (toy === 'bear') sound.growl()
    if (toy === 'mushroom') sound.boop(which)
    if (toy === 'lamp') sound.click()
    if (toy === 'chandelier') sound.blow()
  }

  // keep labels on their objects, and hide any that would overlap

  const spot = new T.Vector3()
  let found = null
  let lit = null
  let barAt = null
  addEventListener('resize', () => barAt = null)

  // nothing sits on top of the name

  let title = { x: 0, y: 0, width: 0, height: 0 }
  const measure = () => {
    const r = document.createRange()
    r.selectNodeContents($('h1'))
    title = r.getBoundingClientRect()
  }
  addEventListener('resize', measure)
  document.fonts.ready.then(measure)

  for (const b of Object.values(tags)) b.size = [b.offsetWidth, b.offsetHeight]

  function label() {
    const taken = [[title.x, title.y, title.width, title.height]]
    const f = free()
    const around = state.open ? notes.near(state.open) : null
    const inNotes = state.mode === 'notes'

    const rank = n => n.id === hot ? 0 : n.id === state.open ? 1 : n.type === 'game' ? 2 : n.type === 'place' || n.type === 'idea' ? 3 : 4 + (inNotes && notes.items[n.id] ? notes.items[n.id].pos.distanceTo(camera.position) / 1000 : 0)
    const pool = [...graph.nodes].map(n => [rank(n), n]).sort((a, b) => a[0] - b[0]).map(p => p[1])
    let loose = 0
    const bar = $('#kinds')
    if (inNotes && !state.open) {
      const r = barAt ||= bar.getBoundingClientRect()
      taken.push([r.x, r.y, r.width, r.height])
    } else barAt = null

    // one label is shared by all the small stars

    const s = !state.open ? null : typeof hot === 'number' ? stars[hot] : lit
    const tip = $('#tip')
    if (s && inNotes && !state.duel) {
      spot.copy(notes.spots[stars.indexOf(s)]).project(camera)
      if (tip.textContent !== s.title) tip.textContent = s.title
      const w = tip.offsetWidth
      const x = T.MathUtils.clamp((spot.x + 1) / 2 * innerWidth - w / 2, 8, Math.max(8, f.w - w - 8))
      const y = (1 - spot.y) / 2 * innerHeight + 14
      tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      taken.push([x, y, w, tip.offsetHeight])
    }
    const toy = !inNotes && !state.duel && typeof hot === 'string' && hot.startsWith('toy:') && room.hangout.toys[+hot.slice(4)]
    if (toy) {
      toy.getWorldPosition(spot).project(camera)
      if (tip.textContent !== toy.userData.says) tip.textContent = toy.userData.says
      const w = tip.offsetWidth
      const x = T.MathUtils.clamp((spot.x + 1) / 2 * innerWidth - w / 2, 8, Math.max(8, f.w - w - 8))
      const y = T.MathUtils.clamp((1 - spot.y) / 2 * innerHeight + 16, 8, innerHeight - 40)
      tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      taken.push([x, y, w, tip.offsetHeight])
    }
    tip.classList.toggle('on', !!(s && inNotes && !state.duel || toy))

    // the card beside whatever the light is on

    const card = $('#card')
    const up = inNotes && !state.open && beamOn
    card.classList.toggle('on', !!up && !(narrow() && state.dash))

    if (up && !narrow()) {
      spot.copy(beamOn.pos).project(camera)
      const w = card.offsetWidth
      const h = card.offsetHeight
      let x = (spot.x + 1) / 2 * innerWidth + 46
      if (x + w > f.w - 12) x -= w + 92
      const y = T.MathUtils.clamp((1 - spot.y) / 2 * innerHeight - h / 2, 100, Math.max(100, f.h - h - (state.dash ? 12 : 92)))
      card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
      taken.push([x, y, w, h])
    }

    for (const n of pool) {
      const b = tags[n.id]
      let on = state.mode !== 'list' && !state.duel
      const inCabin = !!spots[n.id]

      if (!inNotes && orbs.items[n.id]) {
        const o = orbs.items[n.id]
        const hub = state.open && byId[state.open]
        on &&= n.id === hot || n.id !== state.open && !state.skill && (!!around?.has(n.id) && (!hub.place || n.game) && (!hub.place ? n.game === hub.game || hub.type === 'idea' || !hub.game : true))
      } else if (!inNotes) on &&= inCabin && (state.skill ? state.skill.includes(n.id) : (!state.open || n.id === hot) && n.id !== state.open)
      else if (n.type === 'place') on = false
      else if (n.id !== hot) on &&= found ? found.has(n.id) : state.open ? n.id === state.open || around.has(n.id) : n.type === 'game' || (!narrow() && (n.type === 'idea' || loose < 22))

      if (up && beamOn.n === n) on = false

      if (on) {
        if (inNotes) spot.copy(notes.items[n.id].pos).add({ x: 0, y: n.type === 'game' ? -1.15 : -0.65, z: 0 })
        else if (orbs.items[n.id]) spot.copy(orbs.items[n.id].pos).add({ x: 0, y: 0.12, z: 0 })
        else spot.set(...spots[n.id].tag)

        spot.project(camera)
        const [w, h] = b.size
        const x = Math.round((spot.x + 1) / 2 * innerWidth - w / 2)
        let y = Math.round((1 - spot.y) / 2 * innerHeight - h / 2)
        const bumps = at => taken.some(r => x < r[0] + r[2] + 4 && x + w + 4 > r[0] && at < r[1] + r[3] + 4 && at + h + 4 > r[1])

        // on the first view, a label that would overlap slides up or down a little instead of hiding

        if (!inNotes && inCabin && !state.open && bumps(y)) y += [-14, 14, -28, 28, -42, 42, -56, 56, -70, 70].find(d => !bumps(y + d)) || 0
        const hits = bumps(y)
        on = spot.z < 1 && !hits && x > 2 && x + w < f.w - 2 && y > 0 && y + h < (f.bottom ?? f.h)

        if (on && inNotes && !state.open && rank(n) >= 4) loose++
        if (on) taken.push([x, y, w, h])
        b.style.transform = `translate(${x}px, ${y}px)`
      }

      b.classList.toggle('on', on)
      b.classList.toggle('hot', n.id === hot || !!state.skill?.includes(n.id))
      b.tabIndex = on ? 0 : -1
    }
  }

  // the parry game: hold to raise the shield, let go to lower it

  let record = 0

  try {
    record = +localStorage.getItem('best-parries') || 0
  } catch {}

  const box = $('#duel')
  let calm = 0

  const duel = buildDuel({
    scene, camera, room, sound, still,

    onChange(g) {
      box.querySelector('[data-parries]').textContent = g.parries
      box.querySelector('[data-best]').textContent = Math.max(record, g.best)
      box.querySelectorAll('.hearts i').forEach((h, i) => h.classList.toggle('lost', i >= g.hearts))
      box.querySelector('.hearts').setAttribute('aria-label', `${g.hearts} of 3 hits left`)

      const call = box.querySelector('.call')
      call.textContent = g.text
      call.className = 'call ' + g.kind

      // restart the little pop

      void call.offsetWidth
      call.classList.add('pop')
      calm = 1.3
      if (!still && (g.kind === 'parry' || g.kind === 'hurt')) {
        box.dataset.flash = g.kind
        setTimeout(() => delete box.dataset.flash, 70)
      }
    },

    onEnd(g) {
      if (g.parries) finds.mark('parry')
      const beat = g.parries > record
      record = Math.max(record, g.parries)

      try {
        localStorage.setItem('best-parries', record)
      } catch {}

      box.classList.add('over')
      box.querySelector('.end h2').textContent = g.parries === 1 ? '1 parry' : `${g.parries} parries`
      box.querySelector('.end p').textContent = beat && g.parries ? 'Your best yet.' : g.parries ? `Your best is ${record}.` : 'Wait until the blade is almost on you, then raise the shield.'
      box.querySelector('[data-again]').focus({ preventScroll: true })
    }
  })

  function startDuel() {
    if (state.mode !== 'room') setMode('room', true)
    state.open = 'crimson-wood'
    state.duel = true
    state.skill = null
    hot = null
    $('#panel').hidden = true
    box.hidden = false
    box.classList.remove('over')
    document.body.classList.add('duel')
    orbit.enabled = false
    duel.start(record)
    focus()
    if (document.activeElement !== document.body) document.activeElement.blur()
  }

  // quiet means something else is about to open, so the panel doesn't come back

  function leaveDuel(quiet) {
    if (state.duel === 'cans') return leaveCans(quiet)

    state.duel = false
    box.hidden = true
    document.body.classList.remove('duel')
    orbit.enabled = true
    duel.stop()
    if (quiet) return

    $('#panel').hidden = false
    focus()
  }

  const block = e => e.code === 'Space' || e.key.toLowerCase() === 'f'

  addEventListener('keydown', e => {
    if (state.duel !== true || !block(e) || box.classList.contains('over')) return
    e.preventDefault()
    if (!e.repeat) duel.raise(true)
  })
  addEventListener('keyup', e => state.duel === true && block(e) && duel.raise(false))
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => state.duel && duel.raise(false))
  addEventListener('blur', () => state.duel && duel.raise(false))

  $('#block').addEventListener('pointerdown', e => {
    e.preventDefault()
    duel.raise(true)
  })
  $('#block').addEventListener('contextmenu', e => e.preventDefault())

  box.addEventListener('click', e => {
    if (e.target.closest('[data-leave]')) leaveDuel()
    if (e.target.closest('[data-again]')) {
      box.classList.remove('over')
      duel.start(record)
      document.activeElement.blur()
    }
  })

  // the tin cans

  const tinBox = $('#cans')
  let top = 0
  let quick = 0

  try {
    top = +localStorage.getItem('best-cans') || 0
  } catch {}

  const cans = buildCans({
    camera, hangout: room.hangout, sound,

    onChange(g) {
      tinBox.querySelector('[data-hits]').textContent = g.hits
      tinBox.querySelector('[data-best]').textContent = Math.max(top, g.hits)
      tinBox.querySelectorAll('.shells i').forEach((s, i) => s.classList.toggle('spent', i >= g.shots))
      tinBox.querySelector('.shells').setAttribute('aria-label', `${g.shots} of 6 shots left`)
      const call = tinBox.querySelector('.call')
      call.textContent = g.text
      call.className = `call ${{ hit: 'parry', miss: 'hurt' }[g.kind] || ''}`
      void call.offsetWidth
      call.classList.add('pop')
      quick = 0.9
    },

    onEnd(g) {
      const beat = g.hits > top
      top = Math.max(top, g.hits)
      if (g.hits >= 10) finds.mark('cans')

      try {
        localStorage.setItem('best-cans', top)
      } catch {}

      tinBox.classList.add('over')
      tinBox.querySelector('.end h2').textContent = `${g.hits} ${g.hits === 1 ? 'can' : 'cans'}`
      tinBox.querySelector('.end p').textContent = beat ? 'Your best yet.' : g.hits ? `Your best is ${top}.` : 'They only stay up for a couple of seconds.'
      tinBox.querySelector('[data-again]').focus({ preventScroll: true })
    }
  })

  function startCans() {
    if (state.mode !== 'room') setMode('room', true)
    state.duel = 'cans'
    state.skill = null
    hot = null
    $('#panel').hidden = true
    tinBox.hidden = false
    tinBox.classList.remove('over')
    document.body.classList.add('duel', 'aim')
    orbit.enabled = false
    cans.start(top)
    focus()
    if (document.activeElement !== document.body) document.activeElement.blur()
  }

  function leaveCans(quiet) {
    state.duel = false
    tinBox.hidden = true
    document.body.classList.remove('duel', 'aim')
    orbit.enabled = true
    cans.stop()
    if (quiet) return

    $('#panel').hidden = !state.open
    focus()
  }

  addEventListener('keydown', e => {
    if (state.duel !== 'cans' || tinBox.classList.contains('over') || e.repeat) return
    if (e.key >= '1' && e.key <= '6') cans.key(+e.key - 1)
    if (e.key.toLowerCase() === 'r') cans.refill()
  })

  tinBox.addEventListener('click', e => {
    if (e.target.closest('[data-leave]')) leaveCans()
    if (e.target.closest('[data-again]')) {
      tinBox.classList.remove('over')
      cans.start(top)
      document.activeElement.blur()
    }
  })

  // day and night

  let day = 0
  let dayWant = 0

  function setDay(on) {
    dayWant = on ? 1 : 0
    $('#day').setAttribute('aria-pressed', on)
    document.body.classList.toggle('day', on)
    $('#day').setAttribute('aria-label', on ? 'Switch to night' : 'Switch to day')
    $('#day').title = on ? 'Switch to night' : 'Switch to day'
  }

  $('#day').addEventListener('click', () => setDay(!dayWant))

  const flip = () => {
    let on = false

    try {
      on = sound.toggle()
    } catch (err) {
      console.error(err)
    }

    $('#sound').setAttribute('aria-pressed', on)
    $('#sound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on')
    $('#sound').title = on ? 'Turn sound off' : 'Turn sound on'
    document.querySelectorAll('[data-sound]').forEach(b => b.textContent = on ? 'Turn sound off' : 'Turn sound on')
  }

  // the games hide the menu, so they have a sound button of their own

  for (const b of document.querySelectorAll('#sound, [data-sound]')) b.addEventListener('click', () => {
    flip()
    if (b.id !== 'sound') b.blur()
  })

  // take a picture of whatever is on screen, on an instant-photo card

  $('#photo').addEventListener('click', async () => {
    composer.render()

    const tall = innerHeight > innerWidth
    const w = tall ? 1080 : 1600
    const h = tall ? 1350 : 1000
    const rim = w * 0.04
    const foot = w * (tall ? 0.15 : 0.095)
    const card = document.createElement('canvas')
    card.width = w
    card.height = h + rim + foot
    const x = card.getContext('2d')
    x.fillStyle = '#e9e2cc'
    x.fillRect(0, 0, card.width, card.height)

    // crop to fill the frame

    const fw = w - rim * 2
    const k = Math.max(fw / canvas.width, h / canvas.height)
    x.drawImage(canvas, (canvas.width - fw / k) / 2, (canvas.height - h / k) / 2, fw / k, h / k, rim, rim, fw, h)
    x.fillStyle = '#26361f'
    x.font = `400 ${foot * 0.34}px "VCR OSD Mono", sans-serif`
    x.textBaseline = 'middle'
    x.fillText("Jalene's cabin", rim * 1.2, rim + h + foot * 0.5)
    x.textAlign = 'right'
    x.font = `400 ${foot * 0.24}px "VCR OSD Mono", sans-serif`
    x.fillText(new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), w - rim * 1.2, rim + h + foot * 0.5)

    const url = card.toDataURL('image/jpeg', 0.92)
    $('#shot img').src = url
    $('#shot a').href = url
    $('#shot small').textContent = ''
    $('#shot').showModal()
  })

  $('#shot').addEventListener('click', e => {
    if (e.target === $('#shot') || e.target.closest('button')) $('#shot').close()
  })

  // the light goes to what's open, then what's under the pointer, then visits notes on its own

  let beamOn = null
  let picks = []
  let since = 0
  let stop = 0
  const round = []

  // one note from each game in turn

  const pile = [...games, { game: undefined }].map(g => notesOnly.filter(n => n.game === g.game).sort(() => Math.random() - 0.5))
  for (let i = 0; i < Math.max(...pile.map(p => p.length)); i++) for (const p of pile) if (p.length) round.push(p[i % p.length])

  function light(n) {
    if (beamOn?.n === n) return

    since = 0
    beamOn = n && { n, pos: n.kind ? notes.spots[stars.indexOf(n)] : notes.items[n.id].pos, color: new T.Color(colorOf(n)).lerp(new T.Color('#f4ffe0'), 0.35), game: n.game }
    dash.lit(n)
    if (!n) return

    const hub = games.find(g => g.game === n.game)
    const kind = n.kind ? n.kind === 'world' ? n.what.toLowerCase() : n.kind : n.type === 'game' ? '' : kindName(n.type).toLowerCase()
    const text = n.kind ? starText(n) : n.tagline || plain(n.body)
    $('#card').style.setProperty('--c', colorOf(n))
    $('#card').innerHTML = `<b>${esc(n.title)}</b><small>${esc([n === hub ? 'Game' : hub?.title, kind].filter(Boolean).join(', ') || 'Shared idea')}</small><span>${esc(text)}</span>`
    if (n.kind) {
      $('#card').dataset.star = stars.indexOf(n)
      delete $('#card').dataset.note
    } else {
      $('#card').dataset.note = n.id
      delete $('#card').dataset.star
    }
  }

  // the first sentence, without any markup

  const plain = s => {
    const one = s.replace(/```[\s\S]*?```/g, '').replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*#]/g, '').trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' ')
    const end = one.match(/^.{20,}?[.!?](?=\s|$)/)
    return end ? end[0] : one
  }

  const busy = () => $('#dash').matches(':hover') || $('#dash').contains(document.activeElement)

  function guide(dt) {
    if (state.mode !== 'notes') return light(null)

    since += dt
    if (state.open) return light(lit || (byId[state.open].place ? null : byId[state.open]))
    if (typeof hot === 'number') return light(stars[hot])
    if (hot && notes.items[hot]) return light(byId[hot])

    // with a filter on, it goes through whatever matched

    if (found) {
      if (!picks.length) return light(null)
      if (!picks.includes(beamOn?.n) || state.tour && since > 4 && !busy()) light(picks[stop++ % picks.length])
      return
    }

    // stay put while someone is reading the strip

    if (busy()) return since = 0
    if (!state.tour) return since > 1.5 && light(null)
    if (!beamOn || since > 5.5) light(round[stop++ % round.length])
  }

  // main loop

  const clock = new T.Clock()
  const point = new T.Vector3()
  let mirrorAt = 0
  let night = 0
  let slow = 0
  let frames = 0

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05)
    if (document.hidden || state.mode === 'list') return

    const t = still ? 0 : clock.elapsedTime

    travel(dt)
    if (!state.duel) orbit.update()
    else if (!trip) {
      camera.position.copy(duelAt)
      camera.lookAt(orbit.target)
    }

    night += ((state.mode === 'notes' ? 1 : 0) - night) * (1 - Math.exp(-dt * 3))
    sky.material.uniforms.night.value = night
    sky.material.uniforms.time.value = t

    const u = sky.material.uniforms
    u.turn.value = orbit.getAzimuthalAngle()

    const dayWas = day
    day = Math.abs(dayWant - day) < 0.004 || still ? dayWant : day + (dayWant - day) * (1 - Math.exp(-dt * 2.2))
    if (day !== dayWas || frames === 0) room.setDay(day)
    u.day.value = day

    const dim = 1 - night * 0.62
    for (const s of room.lights) s.l.intensity = s.now * dim
    room.setDim(dim)

    // shadows only need redrawing while something moves

    if (frames > 3) room.sun.shadow.autoUpdate = room.patches.shadow.autoUpdate = room.swinging()

    const fight = duel.update(dt)
    room.tick(t, still ? 0 : dt, state.duel ? fight : still ? 0 : dt)
    if (state.duel === 'cans') {
      cans.update(dt)
      tinBox.style.setProperty('--stamina', cans.time)
      tinBox.style.setProperty('--shown', quick = Math.max(0, quick - dt))
    } else if (state.duel) {
      duel.draw(dt)
      box.style.setProperty('--stamina', duel.stamina / 100)
      box.style.setProperty('--shown', calm = Math.max(0, calm - dt))
    }
    notes.tick(t, dt, state.mode === 'notes')
    guide(dt)
    core.tick(t, still ? 1 : dt, state.mode === 'notes', beamOn, !!(state.open || found), camera, composer.readBuffer.height)

    // in-room notes brighten when they're linked to what's open

    const hub = state.open && byId[state.open]
    const kin = hub ? notes.near(state.open) : null
    orbs.tick(t, dt, state.mode !== 'notes' && !state.duel, (id, it) => {
      return id === state.open ? 1.7 : id === hot ? 1.3 : hub ? (kin.has(id) ? 1.1 : 0.1) : 0.35
    }, camera.position)

    sound.update(orbit.target.toArray(), camera.position.distanceTo(orbit.target), day)

    ray.setFromCamera(mouse, camera)
    point.copy(ray.ray.origin).addScaledVector(ray.ray.direction, camera.position.distanceTo(orbit.target) * 0.4)
    room.watch(point, dt)

    if (clock.elapsedTime - mirrorAt > 0.07) {
      mirrorAt = clock.elapsedTime
      room.reflect(renderer)
    }

    tape.uniforms.time.value = t
    composer.render()
    label()

    // ease off on slower devices

    frames++
    if (frames > 30 && !resting() && (ratio > 1 || bloom.enabled)) {
      slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 1)

      if (slow > 40) {
        slow = 0
        if (ratio > 1) ratio = Math.max(1, ratio - 0.5)
        else bloom.enabled = false
        renderer.setPixelRatio(ratio)
        renderer.setSize(innerWidth, innerHeight, false)
        tape.uniforms.full.value.set(renderer.domElement.width, renderer.domElement.height)
      }
    }
  }

  // once nobody's touching it, half as many frames look the same and save battery

  let touched = 0
  let drawn = 0
  const wake = () => touched = performance.now()
  for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown']) addEventListener(e, wake, { passive: true, capture: true })
  const resting = () => !trip && !state.duel && performance.now() - touched > 2500

  function beat(now) {
    if (resting() && now - drawn < 30) return
    drawn = now
    frame()
  }

  addEventListener('resize', resize)
  $('#tools').hidden = false
  stage = {
    focus, startDuel, startCans,
    aurora(on = !room.hangout.aurora) {
      if (on && dayWant) setDay(false)
      room.hangout.aurora = on
    },
    star: s => lit = s,
    starKind(some) {
      picks = some ? stars.filter(some) : []
      notes.paintStars(some)
    },
    leaveDuel,
    stoke: room.places.stoke,
    stand: name => room.stand.show(name),
    tune: room.places.tune,
    find(matches) {
      found = matches
      picks = [...picks, ...[...matches || []].map(id => byId[id]).filter(n => n.type !== 'place')]
      notes.pick(matches ? null : state.mode === 'notes' ? state.open : null, matches)
    }
  }

  onSpin(v => room.hangout.turning = v)

  resize()
  route()
  focus(true)

  renderer.setAnimationLoop(beat)
  $('#loading').remove()
  canvas.classList.add('on')

  // the tv starts on its own once everything else is ready

  setTimeout(() => setChannel(0, hooks), 2500)
  setTimeout(() => room.stand.show('horse').catch(() => {}), 1200)
}

document.body.dataset.mode = 'room'

try {
  await start()
} catch (err) {
  // no 3d on this device, so show the list instead

  console.error(err)
  $('#loading')?.remove()
  document.querySelectorAll('nav button:not([data-mode=list])').forEach(b => b.hidden = true)
  setMode('list')
  route()
}
