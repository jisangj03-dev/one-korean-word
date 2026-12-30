"""data/*.{tsv,json} -> docs/data.js. Run: python -X utf8 build.py"""
import json, pathlib, re, datetime as d
R = pathlib.Path(__file__).parent
en = json.loads((R/'data/english.json').read_text('utf8'))
fx = R/'data/corrections.json'
fix = json.loads(fx.read_text('utf8')) if fx.exists() else {}
assert not set(fix) - set(en), 'a correction points at a line that does not exist'
rows = [l.split('\t') for l in (R/'data/commits.tsv').read_text('utf8').strip().split('\n')]
repos = sorted({r[1] for r in rows}); who = sorted({r[2] for r in rows}); out = []
for t, repo, name, sha, msg in rows:
    msg = msg.strip(); k = d.datetime.fromisoformat(t.replace('Z', '+00:00')) + d.timedelta(hours=9)
    ko = bool(re.search('[가-힣]', msg))
    out.append([k.strftime('%Y-%m-%dT%H:%M'), repos.index(repo), who.index(name), sha, msg, en[msg] if ko else ''] + ([fix[msg]] if msg in fix else []))
assert len(out) == 1318 and not [o for o in out if re.search('[가-힣]', o[4]) and not o[5]]
s = json.dumps({'repos': repos, 'who': who, 'rows': out}, ensure_ascii=False, separators=(',', ':'))
(R/'docs/data.js').write_text('window.YEAR=' + s, 'utf8', newline='\n')
print(len(out), 'lines', len({o[0][:10] for o in out}), 'days', len(s)//1024, 'KB', len(fix), 'corrections')
