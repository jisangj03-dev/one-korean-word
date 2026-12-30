// Korean commit subjects -> English with Gemma 4 26B on the Workers AI free tier.
// Resumable: finished lines are kept in data/english.json and never asked for again.
import fs from 'node:fs'
const [TSV, OUT] = ['../data/commits.tsv', '../data/english.json'].map(p => new URL(p, import.meta.url))
const done = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {}
const todo = [...new Set(fs.readFileSync(TSV, 'utf8').trim().split('\n').map(l => l.split('\t')[4]))].filter(s => /[가-힣]/.test(s) && !done[s])
const SYSTEM = `You translate Korean git commit subjects into plain English for readers who know no Korean.
Translate literally and completely. Keep numbers, code names, #numbers and prefixes such as "docs:" unchanged. Add nothing, soften nothing, explain nothing.
Fixed words: 정정=correction, 사고=incident, 기준=criterion, 판정=verdict, 검수=review, 발행=publish, 선커밋=commit made before the data, 운영자=operator, 측심=Cheuksim (site name), 인계=handover, 되돌림=revert.
Reply with a JSON array of strings only, same order and same count as the input array.`
const CAP = 5000 // neurons; the free tier is 10,000 a day
let neurons = 0
async function batch(lines) {
  const r = await (await fetch('http://127.0.0.1:8799', { method: 'POST', body: JSON.stringify({
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: JSON.stringify(lines) }],
    max_tokens: 4000, temperature: 0, chat_template_kwargs: { enable_thinking: false } }) })).json()
  const u = r.usage || {}
  neurons += (u.prompt_tokens || 0) * 0.009091 + (u.completion_tokens || 0) * 0.027273
  const text = r.choices?.[0]?.message?.content ?? r.response ?? ''
  const out = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1))
  if (out.length !== lines.length || out.some(s => typeof s !== 'string' || /[가-힣]{12,}/.test(s))) throw Error(`bad batch ${out.length}/${lines.length}`)
  lines.forEach((l, i) => { done[l] = out[i] })
  fs.writeFileSync(OUT, JSON.stringify(done, null, 0).replaceAll('","', '",\n"'))
}
const run = async lines => { // a batch that fails is halved until the bad line is alone
  if (neurons > CAP) throw Error('neuron cap')
  try { await batch(lines) } catch (e) {
    if (e.message === 'neuron cap') throw e
    if (lines.length === 1) return console.log('SKIP', e.message, lines[0].slice(0, 80))
    const h = lines.length >> 1; await run(lines.slice(0, h)); await run(lines.slice(h))
  }
}
const N = 12, chunks = []; for (let i = 0; i < todo.length; i += N) chunks.push(todo.slice(i, i + N))
console.log(todo.length, 'lines to go')
await Promise.all(Array.from({ length: 6 }, async () => { while (chunks.length) await run(chunks.shift()) }))
console.log('kept', Object.keys(done).length, 'neurons (computed from tokens)', Math.round(neurons))
