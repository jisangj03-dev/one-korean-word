// Asks Gemma for the one sentence, with no context, 10 times at its default temperature. Keeps the raw answers.
import fs from 'node:fs'
const SENTENCES = ['정정을 정정했다', '정정']
const out = {}
for (const s of SENTENCES) out[s] = await Promise.all(Array.from({ length: 10 }, async () => {
  const r = await (await fetch('http://127.0.0.1:8799', { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'Translate to English, reply with only the translation: ' + s }], max_tokens: 60, chat_template_kwargs: { enable_thinking: false } }) })).json()
  return r.choices[0].message.content
}))
fs.writeFileSync(new URL('../data/gemma-on-the-sentence.json', import.meta.url), JSON.stringify({ model: '@cf/google/gemma-4-26b-a4b-it', asked: new Date().toISOString(), prompt: 'Translate to English, reply with only the translation: …', answers: out }, null, 1))
console.log(out)
