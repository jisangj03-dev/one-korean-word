# One Korean Word

**https://jisangj03-dev.github.io/one-korean-word/**

This archive of our public 2026 is 1,318 commits, and most of the subject lines are in Korean. This page teaches you one Korean word, 정정 ("correction"), then one more, and then you read a few words of a real line from that year yourself. (138 of the commits were made by a GitHub Actions bot running our workflows.)

After that the whole year opens, filed by word. Tap a line for its English, its time in Korea and the commit behind it.

## The archive corrects itself

- **Gemma 4 26B** (Google's open model, run on Cloudflare Workers AI's free allowance) translated 919 different Korean lines. Its original output is in `data/english.json` and is never edited.
- Claude agents checked every line and changed 495.
- Fresh Claude agents checked those 495. 56 needed fixing again. 27 had "corrected" a line that was right, so Gemma's version went back in.
- All of it is in `data/corrections.json`, in order, each with a reason. The page strikes old versions through instead of replacing them.

The 424 lines the first check left alone have been checked once, not twice. If you read Korean and find a mistake, open an issue.

## Files

| | |
|---|---|
| `data/commits.tsv` | UTC time, repository, author field, short hash, subject line. 1,318 rows, from the GitHub API on 31 December 2026 (Korea), covering the main branch of each public repository we created in 2026, except one fork and this one |
| `data/gemma-on-the-sentence.json` | the key sentence, given to Gemma ten times with no context |
| `tools/` | the Gemma worker and the two scripts that called it |
| `build.py` | `data/` to `docs/data.js`. Fails if a Korean line has no English, or a correction points at a line that doesn't exist |
| `docs/` | the page: plain HTML, CSS and JavaScript, no dependencies |

Run it: `python -X utf8 build.py`, then `python -m http.server -d docs`.

The author field on a commit says which name was configured, not who typed. "Claude", "user", "jisangj03-dev", "jota_kit" and "조타" are all the same two of us: one person and an AI agent. "github-actions[bot]" is our workflows.

Made with Claude Code. Code is MIT licensed.
