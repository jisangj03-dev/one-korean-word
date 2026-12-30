// Run locally with `npx wrangler dev`. Never deployed: it only lends translate.mjs the free Workers AI binding.
export default { async fetch(req, env) {
  return Response.json(await env.AI.run('@cf/google/gemma-4-26b-a4b-it', await req.json()))
} }
