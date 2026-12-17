// the little hunt: things to find in the cabin, remembered between visits

const list = [
  ['guitar', 'Play something', 'It leans by the trunk'],
  ['clock', 'Hear the hour', 'High on the back wall'],
  ['kettle', 'Check the kettle', 'Something is keeping warm'],
  ['bear', 'Pet the bear', 'He lives above the fire'],
  ['chandelier', 'Blow out the candles', 'Look up'],
  ['window', 'Bring on the storm', 'Watch the rain over the radio desk'],
  ['mushroom', 'Boop a mushroom', 'Out in the grass'],
  ['record', 'Play a record', 'Under the brass horn'],
  ['station', 'Find KVLT 1340', 'Turn the dial on the radio'],
  ['cans', 'Hit 10 cans in one round', 'Past the edge of the porch'],
  ['parry', 'Parry the knight', 'He only waits so long'],
  ['shift', 'Survive a shift', 'Start on the Dead Air page']
].map(([id, name, hint]) => ({ id, name, hint }))

const got = new Set()

try {
  for (const id of JSON.parse(localStorage.getItem('cabin-finds') || '[]')) if (list.some(f => f.id === id)) got.add(id)
} catch {}

let hear = () => {}

export const finds = {
  list,
  has: id => got.has(id),
  get count() { return got.size },
  get all() { return got.size === list.length },
  onFind: f => hear = f,

  mark(id) {
    if (got.has(id) || !list.some(f => f.id === id)) return
    got.add(id)

    try {
      localStorage.setItem('cabin-finds', JSON.stringify([...got]))
    } catch {}

    hear(list.find(f => f.id === id))
  }
}

export const findList = esc => `<ol class="finds">${list.map(f => `<li class="${got.has(f.id) ? 'got' : ''}"><i aria-hidden="true"></i><span>${got.has(f.id) ? `${esc(f.name)}<small class="sr">found</small>` : `<em>${esc(f.hint)}</em>`}</span></li>`).join('')}</ol>`
