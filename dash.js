// the strip along the bottom of the map: commits by day, notes by topic, what's lit, and the trail

const day = (d, o = { month: 'short', day: 'numeric' }) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', o)

export function buildDash(box, { graph, stars, games, kinds, kindName, colorOf, esc, linked, starFrom, short }) {
  const commits = stars.filter(s => s.kind === 'commit')
  
  // in this order the closest greens never touch

  const stack = ['dead-air', 'pourdle', 'crimson-wood']
  const makers = games.filter(g => commits.some(c => c.game === g.game)).sort((a, b) => stack.indexOf(a.game) - stack.indexOf(b.game))
  const topics = kinds.filter(([k]) => !['game', 'idea'].includes(k))

  // one column a day, or one a month once there's more than six weeks to show

  const dates = commits.map(c => c.at).sort()
  const first = new Date(dates[0] + 'T12:00:00Z')
  const last = new Date(dates.at(-1) + 'T12:00:00Z')
  const monthly = (last - first) / 864e5 > 45
  const cols = []

  for (const d = new Date(first); ; monthly ? d.setUTCMonth(d.getUTCMonth() + 1, 1) : d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, monthly ? 7 : 10)
    cols.push(key)
    if (key >= dates.at(-1).slice(0, key.length)) break
  }

  const most = Math.max(...cols.map(k => commits.filter(c => c.at.startsWith(k)).length))
  const nameOf = k => monthly ? day(k + '-01', { month: 'long', year: 'numeric' }) : day(k, { month: 'long', day: 'numeric' })

  const bars = cols.map(k => {
    const mine = commits.filter(c => c.at.startsWith(k))
    if (!mine.length) return '<li></li>'

    const parts = makers.map(g => [g, mine.filter(c => c.game === g.game).length]).filter(p => p[1])
    const says = `${nameOf(k)}: ${parts.map(([g, n]) => `${n} for ${g.title}`).join(', ')}`
    return `<li><button data-day="${k}" aria-pressed="false" aria-label="${esc(says)}" data-says="${esc(says)}">${parts.reverse().map(([g, n]) => `<i style="height:${n / most * 100}%;background:${colorOf(g)}"></i>`).join('')}</button></li>`
  }).join('')

  const count = (g, k) => graph.nodes.filter(n => n.game === g.game && n.type === k).length
  const grid = `<table><thead><tr><td></td>${topics.map(([, name]) => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${games.map(g => `
    <tr><th scope="row">${esc(short(g))}</th>${topics.map(([k, name]) => {
      const n = count(g, k)
      return `<td>${n ? `<button data-cell="${g.game} ${k}" aria-pressed="false" style="--n:${Math.min(1, 0.2 + n / 12)}" aria-label="${n} ${name.toLowerCase()} ${n === 1 ? 'note' : 'notes'} for ${esc(g.title)}">${n}</button>` : ''}</td>`
    }).join('')}</tr>`).join('')}</tbody></table>`

  const tabs = [['days', 'Commits'], ['topics', 'Topics'], ['lit', 'In the light'], ['trail', 'Trail']]

  box.innerHTML = `
    <div class="tabs" role="group" aria-label="Choose a panel">${tabs.map(([k, name], i) => `<button data-tab="${k}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
    <section data-of="days" class="now">
      <h2>Commits by day</h2>
      <ol class="days">${bars}</ol>
      <p class="ends"><span>${monthly ? nameOf(cols[0]) : day(cols[0])}</span><span>${monthly ? nameOf(cols.at(-1)) : day(cols.at(-1))}</span></p>
      <p class="key">${makers.map(g => `<span><i style="background:${colorOf(g)}"></i>${esc(g.title)}</span>`).join('')}</p>
      <p class="says" role="status"></p>
    </section>
    <section data-of="topics"><h2>Notes by topic</h2>${grid}</section>
    <section data-of="lit"><h2>In the light</h2><div class="lit"></div></section>
    <section data-of="trail"><h2>Your trail</h2><div class="trail"></div></section>`

  if (monthly) box.querySelector('h2').textContent = 'Commits by month'

  // the line under the bars says what a bar holds

  const says = box.querySelector('.says')
  const tell = b => {
    says.textContent = b ? b.dataset.says : ''
    box.querySelector('.key').hidden = !!b
  }
  const pressed = () => box.querySelector('[data-day][aria-pressed="true"]')
  box.addEventListener('pointerover', e => tell(e.target.closest('[data-day]') || pressed()))
  box.addEventListener('focusin', e => tell(e.target.closest('[data-day]') || pressed()))
  box.addEventListener('pointerleave', () => tell(pressed()))

  box.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]')
    if (!b) return

    box.querySelectorAll('[data-tab]').forEach(o => o.setAttribute('aria-pressed', o === b))
    box.querySelectorAll('[data-of]').forEach(s => s.classList.toggle('now', s.dataset.of === b.dataset.tab))
    box.dispatchEvent(new Event('turn'))
  })

  const row = (id, n, sub) => `<li><button ${id} style="--dot:${colorOf(n)}"><i></i><span>${esc(n.title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button></li>`

  return {
    mark(state) {
      box.querySelectorAll('[data-day]').forEach(b => b.setAttribute('aria-pressed', b.dataset.day === state.day))
      box.querySelectorAll('[data-cell]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cell === state.cell))
      tell(pressed())
    },

    // whatever the beam is on, and where it leads

    lit(n) {
      const el = box.querySelector('.lit')

      if (!n) {
        el.innerHTML = '<p>Point at a note to light it up.</p>'
        return
      }

      const hub = games.find(g => g.game === n.game)
      const star = !!n.kind
      const from = star ? n.kind === 'commit' ? `Commit, ${day(n.at)}` : starFrom(n) : n.type === 'game' ? 'Game' : [hub?.title, kindName(n.type)].filter(Boolean).join(', ')
      const near = star ? [{ n: hub }] : linked(n.id).map(o => o).filter(o => o.n.type !== 'place').sort((a, b) => (a.n.type === 'game') - (b.n.type === 'game'))
      el.innerHTML = `<p class="name"><button ${star ? `data-star="${stars.indexOf(n)}"` : `data-note="${n.id}"`}>${esc(n.title)}</button><small>${esc(from)}</small>${n.file ? `<small>${esc(n.file)}</small>` : ''}</p>
        <p class="to">${near.length > 3 ? `Links to ${near.length}, including` : 'Links to'}</p><ul>${near.slice(0, 3).map(o => row(`data-note="${o.n.id}"`, o.n)).join('')}</ul>`
    },

    trail(list) {
      box.querySelector('.trail').innerHTML = list.length
        ? `<ul>${list.slice(0, 5).map(n => row(n.kind ? `data-star="${stars.indexOf(n)}"` : `data-note="${n.id}"`, n)).join('')}</ul>`
        : '<p>Notes you open will show up here, so you can step back to them.</p>'
    }
  }
}
