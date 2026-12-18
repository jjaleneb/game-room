// pulls the newest commits straight from github, so the workbench is never out of date.
// if github can't be reached, the saved list in commits.json is used instead

const owner = 'jjaleneb'
const repos = { 'dead-air': 'Dead Air', 'crimson-wood': 'Crimson Wood', 'Pourdle': 'Pourdle', 'game-room': 'This site' }

// commits that would give away a story stay hidden. only fingerprints of the words are kept here, so the words themselves aren't on the site

const hidden = new Set(["668e2b73ac556a2f","b4b811fa40505329","c04bc270f965db4d","72554af938a39216","063a4c32864519ab","b7e01797fe615533","d2e7debbdbf47d86","1a9e5490c1828bfb","dd5ce46161e6807f","288965a1f2c883c7","889393fb69a5b305","6c2e1629590b4c38","e211474c4001b006","ece352871d60fba0","b1306d0a33c2a970","4c23e694117f570d","a3634e0a10adb332","ba7955598f2007bc","08346adf1ff67f4f","36a78d20c401acd3","2db681579fbe43e8","611100300c8f887a","6558222a2d035826","e7a4477ec945697c","a8d2c5c46b567b89"])

const print = async s => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16)
}

// every run of up to four words, and the start of every word, gets checked

async function spoils(text) {
  const words = text.toLowerCase().split(/[^a-z0-9-]+/).filter(Boolean).flatMap(w => w.includes('-') ? [w, ...w.split('-')] : [w])
  const tries = new Set()

  for (let i = 0; i < words.length; i++) {
    for (let k = 3; k <= words[i].length; k++) tries.add(words[i].slice(0, k))
    for (let n = 2; n <= 4 && i + n <= words.length; n++) tries.add(words.slice(i, i + n).join(' '))
  }

  for (const t of tries) if (hidden.has(await print(t))) return true
  return false
}

async function fetchRepo(repo) {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=100`, { headers: { accept: 'application/vnd.github+json' } })
  if (!res.ok) throw new Error(`github answered ${res.status} for ${repo}`)

  const list = await res.json()
  return { full: list.length < 100, list: list.map(c => ({ repo, sha: c.sha, at: c.commit.author.date, text: c.commit.message.split('\n')[0] })) }
}

async function pull(saved) {
  const parts = await Promise.all(Object.keys(repos).map(fetchRepo))
  const all = parts.flatMap(p => p.list).sort((a, b) => b.at.localeCompare(a.at))

  // days use your own time zone, so a late commit lands on the right day

  const local = at => new Date(at).toLocaleDateString('en-CA')
  const days = {}
  for (const c of all) days[local(c.at)] = (days[local(c.at)] || 0) + 1

  // a repo with more than 100 commits only sent its newest, so older days come from the saved list

  const cut = parts.filter(p => !p.full).map(p => local(p.list.at(-1).at)).sort()[0]
  if (cut) for (const [d, n] of Object.entries(saved.days)) if (d < cut) days[d] = (days[d] || 0) + n

  const recent = []
  for (const c of all) {
    if (recent.length === 14) break
    if (!await spoils(c.text)) recent.push({ ...c, name: repos[c.repo], url: `https://github.com/${owner}/${c.repo}/commit/${c.sha}` })
  }

  return { ...saved, live: true, total: Object.values(days).reduce((a, b) => a + b, 0), days, recent }
}

// github allows 60 lookups an hour per visitor, so a visit reuses what it got for ten minutes

export async function liveCommits(saved) {
  try {
    const kept = JSON.parse(sessionStorage.getItem('commits') || 'null')
    if (kept && Date.now() - kept.when < 6e5) return kept.data
  } catch {}

  try {
    const data = await Promise.race([pull(saved), new Promise((_, no) => setTimeout(() => no(new Error('github took too long')), 4000))])

    try {
      sessionStorage.setItem('commits', JSON.stringify({ when: Date.now(), data }))
    } catch {}

    return data
  } catch (err) {
    console.warn(err.message)
    return saved
  }
}
