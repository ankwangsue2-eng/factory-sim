#!/usr/bin/env python3
"""층끼리 이어짐 검사(D35, Duet 2026-12-23) — 도면 *_안.json 의 '코어'(계단·부속실·EV·샤프트·에스컬레이터)와 '다리'를
위아래 층끼리 좌표로 비교한다. 이름은 층마다 달라서(예: '비상용 EV A' / '비상용 EV(서)' / 'A 비상EV') 같은 종류끼리 겹침 넓이로 짝을 짓는다.

쓰는 법: python3 tools/층이어짐_도면json.py [가지=origin/work-lower-v2-1222] [층들=B1,1F,...,15F] > 결과.md
  - 층마다 lab/gpt/in/<층>/도면/ 의 가장 새 <층>_v*_안.json 을 git 에서 바로 읽음(작업 폴더는 안 건드림).
  - 판정: 짝의 가운데가 2 cm 넘게 옮겨졌거나 가로·세로가 2 cm 넘게 다르면 '어긋남'. 위층에 겹치는 같은 종류가 없으면 '위에서 끝남',
    아래층에 없던 것이 생기면 '여기서 시작'. 아래·위 층 둘 다 있는데 가운데 층만 없으면 '끊김'(가장 의심).
"""
import json, re, subprocess, sys, collections
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union

BR = sys.argv[1] if len(sys.argv) > 1 else 'origin/work-lower-v2-1222'
FL = (sys.argv[2] if len(sys.argv) > 2 else 'B1,1F,2F,3F,4F,5F,6F,7F,8F,9F,10F,11F,12F,13F,14F,15F').split(',')
KINDS = {'stair': '계단', 'vest': '부속실·승강장', 'ev': '승강기', 'shaft': '샤프트', 'esc': '에스컬레이터', 'bridge': '다리'}
TOL = 0.02

def git(*a): return subprocess.run(['git', '-c', 'core.quotepath=off'] + list(a), capture_output=True, text=True).stdout
def newest(fl):
    names = [l for l in git('ls-tree', '--name-only', f'{BR}:lab/gpt/in/{fl}/도면/').split('\n') if re.match(fl + r'_v[\d.]+[a-z]?_안\.json$', l)]
    key = lambda n: [int(x) if x.isdigit() else x for x in re.findall(r'\d+|[a-z]', n.split('_v')[1].split('_')[0])]
    return sorted(names, key=key)[-1] if names else None

def geom(p):
    """점 목록 / 고리 목록 / 다각형 목록 어느 꼴이든 → shapely"""
    def depth(x): return 0 if isinstance(x, (int, float)) else 1 + depth(x[0])
    d = depth(p)
    if d == 2: rings = [[p]]
    elif d == 3: rings = [p]
    else: rings = p
    polys = []
    for r in rings:
        pts = [tuple(q) for q in r[0]]; holes = [[tuple(q) for q in h] for h in r[1:]]
        g = Polygon(pts, holes).buffer(0)
        if not g.is_empty: polys.append(g)
    return unary_union(polys)

def load(fl):
    n = newest(fl)
    if not n: return None, {}
    d = json.loads(git('show', f'{BR}:lab/gpt/in/{fl}/도면/{n}'))
    C = {}
    for name, v in (d.get('코어') or {}).items():
        if v.get('kind') in KINDS and v.get('poly'):
            g = geom(v['poly'])
            if not g.is_empty: C[name] = dict(kind=v['kind'], g=g, id=v.get('id'))
    for name, v in (d.get('칸') or {}).items():      # 다리는 '칸'(kind bridge)에 있음 — 11층처럼 '다리' 열쇠가 없는 층도 있음
        if isinstance(v, dict) and v.get('kind') == 'bridge' and v.get('poly'):
            C['다리: ' + name] = dict(kind='bridge', g=geom(v['poly']), id=name)
    if d.get('다리') and not any(k.startswith('다리: ') for k in C):
        C['다리'] = dict(kind='bridge', g=geom(d['다리']), id='다리')
    return n, C

def box(g): x0, y0, x1, y1 = g.bounds; return x1 - x0, y1 - y0
def cm(v): return round(v * 100)

F = {}
for fl in FL:
    n, C = load(fl)
    if n: F[fl] = (n, C)
order = [f for f in FL if f in F]

rows = []; ends = []; chains = collections.defaultdict(dict)   # 사슬: (종류, 첫 층 이름) → 층별 이름
link = {}
for lo, up in zip(order, order[1:]):
    A, B = F[lo][1], F[up][1]; usedB = set()
    for na, ea in A.items():
        cand = [(ea['g'].intersection(eb['g']).area / max(1e-9, ea['g'].union(eb['g']).area), nb) for nb, eb in B.items() if eb['kind'] == ea['kind'] and nb not in usedB]
        cand = [c for c in cand if c[0] > 0.05]
        if not cand:
            ends.append((lo, up, KINDS.get(ea['kind'], '다리'), na, '위층에 없음(위에서 끝남)', [round(v, 2) for v in ea['g'].centroid.coords[0]])); continue
        iou, nb = max(cand); usedB.add(nb); eb = B[nb]; link[(lo, na)] = (up, nb)
        ca, cb = ea['g'].centroid, eb['g'].centroid; (wa, ha), (wb, hb) = box(ea['g']), box(eb['g'])
        sh = ca.distance(cb); dw, dh = wb - wa, hb - ha
        bad = sh > TOL or abs(dw) > TOL or abs(dh) > TOL
        rows.append(dict(아래=lo, 위=up, 종류=KINDS.get(ea['kind'], '다리'), 아래이름=na, 위이름=nb, 옮김=cm(sh), dx=cm(cb.x - ca.x), dy=cm(cb.y - ca.y),
                         가로차=cm(dw), 세로차=cm(dh), 겹침=round(iou, 3), 판정='어긋남' if bad else '맞음', 자리=[round(ca.x, 2), round(ca.y, 2)]))
    for nb, eb in B.items():
        if nb not in usedB:
            ends.append((lo, up, KINDS.get(eb['kind'], '다리'), nb, '아래층에 없음(여기서 시작)', [round(v, 2) for v in eb['g'].centroid.coords[0]]))

# 끊김: N-1 에 있고 N 에 없고 N+1 에 같은 자리 같은 종류가 있음
gaps = []
for i in range(1, len(order) - 1):
    lo, mid, up = order[i - 1], order[i], order[i + 1]
    for na, ea in F[lo][1].items():
        if (lo, na) in link: continue
        for nb, eb in F[up][1].items():
            if eb['kind'] == ea['kind'] and ea['g'].intersection(eb['g']).area / max(1e-9, ea['g'].union(eb['g']).area) > .5:
                gaps.append((mid, KINDS.get(ea['kind'], '다리'), na, nb, [round(v, 2) for v in ea['g'].centroid.coords[0]]))

def table(R, cols):
    o = ['| ' + ' | '.join(cols) + ' |', '|' + '---|' * len(cols)]
    o += ['| ' + ' | '.join(str(r[c]) for c in cols) + ' |' for r in R]; return o

bad = [r for r in rows if r['판정'] == '어긋남']
out = [f'# 층끼리 이어짐 검사 결과 — 가지 `{BR}`', '',
       '쓴 도면: ' + ' · '.join(f'{f} `{F[f][0]}`' for f in order), '',
       f'짝 지은 것 {len(rows)} · 어긋남(2 cm 넘음) {len(bad)} · 끊김(가운데 층만 없음) {len(gaps)} · 끝나거나 시작 {len(ends)}', '']
if bad:
    out += ['## 어긋남 — 아래층 → 위층(cm, 위층 − 아래층). 자리 = 아래층 가운데(m)', '']
    out += table(bad, ['아래', '위', '종류', '아래이름', '위이름', '옮김', 'dx', 'dy', '가로차', '세로차', '겹침', '자리'])
    out += ['']
if gaps:
    out += ['## 끊김 — 아래·위 층에는 있는데 이 층에만 없음', '', '| 없는 층 | 종류 | 아래층 이름 | 위층 이름 | 자리(m) |', '|---|---|---|---|---|']
    out += [f'| {g[0]} | {g[1]} | {g[2]} | {g[3]} | {g[4]} |' for g in gaps] + ['']
out += ['## 끝나거나 시작하는 것 — 설계대로인지 확인용', '', '| 아래 | 위 | 종류 | 이름 | 어떻게 | 자리(m) |', '|---|---|---|---|---|---|']
out += [f'| {e[0]} | {e[1]} | {e[2]} | {e[3]} | {e[4]} | {e[5]} |' for e in ends] + ['']
out += ['## 짝 다 보기(맞음 포함)', ''] + table(rows, ['아래', '위', '종류', '아래이름', '위이름', '옮김', '가로차', '세로차', '겹침', '판정'])
print('\n'.join(out))
