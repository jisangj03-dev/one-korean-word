const { repos, who, rows } = window.YEAR
const $ = (s, r = document) => r.querySelector(s)
const stage = $('#stage'), archive = $('#archive'), wall = $('#wall')
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const korean = s => /[가-힣]/.test(s)
const ink = s => esc(s).replaceAll('정정', '<b class="w1">정정</b>').replaceAll('했다', '<b class="w2">했다</b>')
const link = r => `https://github.com/jisangj03-dev/${repos[r[1]]}/commit/${r[3]}`
const day = s => new Date(s.slice(0, 10) + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const bySha = Object.fromEntries(rows.map(r => [r[3], r]))
const show = html => { stage.innerHTML = html; stage.focus({ preventScroll: true }); scrollTo(0, 0) }

wall.innerHTML = `<span lang="ko">${rows.slice(0, 420).map(r => ink(r[4])).join(' · ')}</span>`

// What each correction corrected. Read from the full commit messages, not guessed from the subject line.
const HUNT = {
  b8fea153: ['24 broken references', '9. The 24 was a hand count of edits, not of broken references.'],
  '530b72d3': ['The source data starts in 2022.', 'It goes back to 2005. The wrong sentence was sitting in four more places.'],
  a7c67116: ['The sign changes 6 times.', 'It changes 5 times. Someone had counted the 6 stretches between the changes, by eye.'],
}
const DECOYS = ['0a84a231', 'c88fd42a', '36c4605f', '111410ee', '173c8871']

const steps = {
  start() {
    show(`<div class="card"><h1>This is our 2026. You can’t read it yet.</h1>
      <p>1,318 lines of public work, July to December, by one person in Korea, the AI they work with, and a bot that runs their workflows. Most of it is in Korean.</p>
      <p>Learn one word. In about a minute you will read a piece of it without a translator.</p>
      <button class="go" data-to="word">Teach me the word</button></div>`)
    document.body.classList.remove('lesson')
  },
  word() {
    document.body.classList.add('lesson')
    show(`<p class="big" lang="ko">정정</p>
      <p class="say" aria-label="jeong jeong"><span>jeong</span><span>jeong</span></p>
      <p>Say it out loud. It is the same block twice, so you have half of it already.</p>
      <p><strong>It means “correction.”</strong> The thing you write when what you wrote before was wrong.</p>
      <button class="go" data-to="hunt">Find it in our year</button>`)
  },
  hunt() {
    const lines = [...new Set([DECOYS[0], 'b8fea153', DECOYS[1], '530b72d3', DECOYS[2], DECOYS[4], 'a7c67116', DECOYS[3]])]
    show(`<h1>Three of these lines are corrections. Tap them.</h1>
      <ol class="hunt">${lines.map(s => `<li><button lang="ko" data-hunt="${s}">${esc(bySha[s][4])}</button></li>`).join('')}</ol>
      <p id="tally" role="status">0 of 3 found. Look for <b class="w1" lang="ko">정정</b>.</p>`)
  },
  did() {
    show(`<p class="big w2" style="color:var(--blue)" lang="ko">했다</p>
      <p class="say" aria-label="haetda"><span>haet</span><span>da</span></p>
      <p><strong>It means “did.”</strong> Glue it to the end of a word and that word becomes something you did.</p>
      <p>One more scrap: <b lang="ko">을</b> hangs off the end of a word and says <em>this is what it was done to</em>.</p>
      <p>That is all the Korean you need.</p>
      <button class="go" data-to="read">Show me the line</button>`)
  },
  read() {
    show(`<p class="meta">19 September 2026, 16:03 in Korea</p>
      <p class="sentence" lang="ko"><span class="w1">정정</span>을 <span class="w1">정정</span><span class="w2">했다</span></p>
      <form id="say"><label for="ans" style="flex-basis:100%">What does it say?</label>
      <input id="ans" type="text" autocomplete="off" autocapitalize="off" lang="en"><button class="go">That’s it</button></form>
      <p id="hint" role="status"></p>
      <button class="quiet" data-to="after">Just tell me</button>`)
    $('#ans').focus({ preventScroll: true })
  },
  after(right) {
    show(`<p class="sentence" lang="ko"><span class="w1">정정</span>을 <span class="w1">정정</span><span class="w2">했다</span></p>
      <h1>“Corrected the correction.”</h1>
      <p>${right === true ? 'You read that yourself. ' : ''}Those words are in a real commit, right after its label. Here is all of it:</p>
      <p class="whole" lang="ko">${ink(bySha['7af79e67'][4])}</p>
      <p class="meta">${esc(best(bySha['7af79e67']))}</p>
      <p>One of our corrections had said we broke a rule. It was wrong. The rule was written that same day, after the work was done, so there had been nothing to break. Part of this commit takes the confession back, and says why:</p>
      <blockquote>“Punish yourself with a rule that didn’t exist yet, and you create, for whoever reads this later, an incident that never happened.”</blockquote>
      <p class="meta">Translated from <a href="${link(bySha['7af79e67'])}">commit 7af79e67</a>, co-signed by Claude. If we keep one line of 2026, it is this one.</p>
      <button class="go" data-to="open">See the other 1,317 lines</button>`)
  },
  open() {
    archive.hidden = false; document.body.classList.add('open', 'lesson')
    if (!archive.innerHTML) buildArchive()
    archive.scrollIntoView()
    $('h2', archive).focus({ preventScroll: true })
  },
}

let found = new Set()
stage.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  if (b.dataset.to) return steps[b.dataset.to]()
  const s = b.dataset.hunt; if (!s) return
  const li = b.parentElement; if ($('.en', li)) return
  const hit = HUNT[s], r = bySha[s]
  b.innerHTML = ink(r[4]); b.setAttribute('aria-expanded', 'true')
  li.className = hit ? 'hit' : ''
  li.insertAdjacentHTML('beforeend', `<div class="en">${hit
    ? `${day(r[0])}<dl class="slip"><dt>It said</dt><dd class="was">${hit[0]}</dd><dt>It was</dt><dd>${hit[1]}</dd></dl>`
    : `No <span lang="ko">정정</span> here. This one says: ${esc(best(r))}`}</div>`)
  if (hit) found.add(s)
  $('#tally').innerHTML = found.size < 3 ? `${found.size} of 3 found.` : `All three. That word is yours now. <br><button class="go" data-to="did" style="margin-top:1rem">One more word</button>`
})
stage.addEventListener('submit', e => {
  e.preventDefault()
  const a = $('#ans').value.toLowerCase()
  const twice = (a.match(/correct|fix/g) || []).length > 1
  if (twice && /corrected|fixed|\bdid\b|\bmade\b/.test(a)) return steps.after(true)
  $('#hint').textContent = twice ? 'Nearly. Blue is “did,” so the second one is something somebody did.' : /correct|fix/.test(a) ? 'Half of it. The red word is in there twice.' : 'Red is “correction.” Blue is “did.” Put them in order.'
})

const WORDS = [['정정', 'correction'], ['사고', 'incident'], ['기준', 'criterion'], ['판정', 'verdict'], ['검수', 'review'], ['선커밋', 'committed before the data'], ['자동', 'automatic'], ['운영자', 'operator: the human'], ['인계', 'handover'], ['발행', 'publish'], ['다시', 'again'], ['되돌', 'undo']]
let word = '정정', q = '', limit = 40
// A corrected line keeps every version: r[5] is Gemma's, r[6] is [[english, reason], ...] in the order they were made.
const best = r => r[6] ? r[6].at(-1)[0] : r[5]
const inWord = r => word[0] === '#' ? (r[6] || []).length >= +word[1] : r[4].includes(word)
const STEP = ['Gemma', 'First check', 'Second check']
const trail = r => r[6] ? `<span class="trail">${[[r[5]], ...r[6]].map(([t, why], i, a) => `<small>${STEP[i]}</small>${i < a.length - 1 ? `<s>${esc(t)}</s>` : `<span>${esc(t)}</span>`}`).join('')}</span>` : esc(r[5])
const SLIPS = [
  ['척수', 'the spinal cord jumps', 'the ship count jumps', 'Same spelling, two words. Fixed on the first check.'],
  ['달', 'a breathing moon', 'dots that pulse month by month', 'It means moon and month. The first check left the moon in. The second took it out.'],
  ['경미 넷', 'Gyeongmi Net', 'four minor items', 'Gemma took it for a name.'],
]
function exhibit() {
  const uniq = f => new Set(rows.filter(f).map(r => r[4])).size // some commits share a subject line
  const ko = uniq(r => r[5]), one = uniq(r => r[6]), back = uniq(r => r[6] && r[6].length > 1 && best(r) === r[5]), two = uniq(r => r[6] && r[6].length > 1)
  return `<p>Gemma 4, Google’s open model, translated ${ko} different Korean lines. Then Claude checked them and changed ${one}. Some of the reasons:</p>
    <ul class="slips">${SLIPS.map(([k, a, b, why]) => `<li><b lang="ko">${k}</b><p><s>${a}</s><br>${b}</p><p class="meta">${why}</p></li>`).join('')}</ul>
    <p>Then two fresh Claudes checked the corrections. ${two - back} needed fixing again. ${back} had corrected a line that was never wrong, so Gemma’s version went back in.</p>
    <p>We corrected the correction, again. Every version is still here, struck through in order. That was Claude checking Claude, and no person has gone through all of it, so some of it is still wrong. If you read Korean, <a href="https://github.com/jisangj03-dev/one-korean-word/issues/new">correct us</a>.</p>`
}
function buildArchive() {
  archive.innerHTML = `<h2 tabindex="-1">Then we had to correct the archive</h2>
    ${exhibit()}
    <h2>Every line, filed by word</h2>
    <p>Each word opens every line that contains it. Tap a line for its English and the commit behind it.</p>
    <ul class="words">${WORDS.map(([k, v]) => `<li><button data-word="${k}"><span lang="ko">${k}</span><small>${v}, ${rows.filter(r => r[4].includes(k)).length}</small></button></li>`).join('')}
    <li><button data-word="#1"><span>Corrected</span><small>the translation was wrong</small></button></li>
    <li><button data-word="#2"><span>Corrected twice</span><small>the correction was wrong</small></button></li>
    <li><button data-word=""><span>All</span><small>every line, ${rows.length.toLocaleString('en')}</small></button></li></ul>
    <form role="search"><label for="q" style="flex-basis:100%">Search in English or Korean</label><input id="q" type="search"></form>
    <p class="meta" id="count" role="status" style="margin-top:1rem"></p><div id="days"></div>`
  $('#q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); limit = 40; draw() })
  $('form', archive).addEventListener('submit', e => e.preventDefault())
  draw()
}
function draw() {
  archive.querySelectorAll('[data-word]').forEach(b => b.setAttribute('aria-pressed', b.dataset.word === word))
  const hit = rows.filter(r => inWord(r) && (!q || (r[4] + ' ' + best(r) + ' ' + repos[r[1]]).toLowerCase().includes(q)))
  const days = Map.groupBy ? Map.groupBy(hit, r => r[0].slice(0, 10)) : hit.reduce((m, r) => m.set(r[0].slice(0, 10), [...(m.get(r[0].slice(0, 10)) || []), r]), new Map())
  $('#count').textContent = `${hit.length.toLocaleString('en')} line${hit.length === 1 ? '' : 's'} on ${days.size} day${days.size === 1 ? '' : 's'}`
  let prev = '', html = '', n = 0
  for (const [d, rs] of days) {
    if (n++ >= limit) break
    if (!word && !q && prev && prev < '2026-11-11' && d > '2026-12-14') html += `<p class="silence">11 November to 14 December. Nothing on the main branches.</p>`
    html += `<div class="day"><h3>${day(d)}<small>${rs.length} line${rs.length > 1 ? 's' : ''}</small></h3><ul>${rs.map(r => {
      const t = esc(r[4]), m = word && word[0] !== '#' ? t.replaceAll(word, `<b class="w1">${word}</b>`) : ink(r[4])
      return `<li><button class="l" ${korean(r[4]) ? 'lang="ko"' : ''} data-sha="${r[3]}" aria-expanded="false">${m}</button></li>` }).join('')}</ul></div>`
    prev = d
  }
  if (days.size > limit) html += `<button class="go more" data-more>Show later days</button>`
  $('#days').innerHTML = html
}
archive.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  if ('word' in b.dataset) { word = b.dataset.word; limit = 40; return draw() }
  if ('more' in b.dataset) { limit += 40; return draw() }
  if (!b.dataset.sha) return
  const li = b.parentElement, open = $('.en', li)
  b.setAttribute('aria-expanded', !open)
  if (open) return open.remove()
  const r = bySha[b.dataset.sha]
  li.insertAdjacentHTML('beforeend', `<p class="en">${r[5] ? trail(r) + '<br>' : ''}<span class="meta">${repos[r[1]]}, ${r[0].slice(11)}, author field “${esc(who[r[2]])}” <a href="${link(r)}">commit</a></span></p>`)
})
steps.start()
const jump = () => location.hash === '#archive' && steps.open()
jump(); addEventListener('hashchange', jump)
