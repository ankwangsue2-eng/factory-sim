#!/usr/bin/env python3
"""표지 글씨 검사(D36, Duet 2026-12-23) — 8~13층 도면 *_안.json 의 표지·안내판·간판 글자와 재질글씨그림/필요목록.md 의 '넣을 글자'를 모아
① 층 번호가 맞는지 ② 'N층까지'·'N층 다리'처럼 다른 층을 말하는 글이 도면 사실(D35 이어짐 자료)과 맞는지 ③ 매달린 안내판의 매장 이름이 그 층에 있는지·화살표 방향이 맞는지
④ 필요목록 글자와 도면 글자가 같은지 ⑤ 같은 것을 층마다 다르게 부르는지 ⑥ 글자 꼴(가운뎃점·띄어쓰기·악센트) 을 본다.
쓰는 법: python3 tools/글씨검사_8to13.py [가지=origin/work-lower-v2-1222] > 결과.md   (git 에서 바로 읽음)"""
import json, re, subprocess, sys, collections, unicodedata
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union

BR = sys.argv[1] if len(sys.argv) > 1 else 'origin/work-lower-v2-1222'
FL = ['8F', '9F', '10F', '11F', '12F', '13F']
ALL = ['7F'] + FL + ['14F', '15F']
def git(*a): return subprocess.run(['git', '-c', 'core.quotepath=off'] + list(a), capture_output=True, text=True).stdout
def newest(fl):
    names = [l for l in git('ls-tree', '--name-only', f'{BR}:lab/gpt/in/{fl}/도면/').split('\n') if re.match(fl + r'_v[\d.]+[a-z]?_안\.json$', l)]
    key = lambda n: [int(x) if x.isdigit() else x for x in re.findall(r'\d+|[a-z]', n.split('_v')[1].split('_')[0])]
    return sorted(names, key=key)[-1]
def geom(p):
    def depth(x): return 0 if isinstance(x, (int, float)) else 1 + depth(x[0])
    d = depth(p); rings = [[p]] if d == 2 else [p] if d == 3 else p
    return unary_union([Polygon([tuple(q) for q in r[0]], [[tuple(q) for q in h] for h in r[1:]]).buffer(0) for r in rings])
D = {f: json.loads(git('show', f'{BR}:lab/gpt/in/{f}/도면/{newest(f)}')) for f in ALL}
fn = lambda f: int(f[:-1])

# ---------- 도면 사실: 계단·승강기·다리가 서는 층 ----------
def has(f, pat, kind=None):
    d = D[f]
    for n, v in d.get('코어', {}).items():
        if re.search(pat, n) and (kind is None or v.get('kind') == kind) and '꼭대기' not in n: return True
    return False
def top(pat, kind):
    fs = [f for f in ALL if has(f, pat, kind)]; return max(fs, key=fn) if fs else None
FACT = {'계단 W1': top(r'계단 W1', 'stair'), '계단 E1': top(r'계단 E1', 'stair'), '계단 W2': top(r'계단 W2', 'stair'), '계단 E2': top(r'계단 E2', 'stair'),
        '고객 EV W2': top(r'고객 EV W2', 'ev'), '고객 EV E2': top(r'고객 EV E2', 'ev'),
        '아치 다리': [f for f in ALL if any(v.get('kind') == 'bridge' and '아치' in k for k, v in D[f].get('칸', {}).items() if isinstance(v, dict))]}

# ---------- 글자 모으기 ----------
Q = re.compile(r'"([^"]+)"|“([^”]+)”')
T = []   # (층, 어디서, 종류, 글, 자리)
for f in FL:
    for i, o in enumerate(D[f]['objs']):
        for m in Q.finditer(o.get('label', '')):
            t = m.group(1) or m.group(2); c = geom(o['poly']).centroid if o.get('poly') else None
            T.append((f, f'도면 objs {i}', o['kind'], t, c))
NEED = {}
for f in ['9F', '10F', '11F', '12F', '13F']:
    md = git('show', f'{BR}:lab/gpt/in/{f}/재질글씨그림/필요목록.md')
    for l in md.split('\n'):
        m = re.match(r'\|\s*(S\d+)\s*\|(.*)\|\s*$', l)
        if not m: continue
        cells = [c.strip() for c in m.group(2).split('|')]
        fl = f if not (f == '9F' and cells[0] in ('8', '9')) else cells[0] + 'F'
        txt = cells[4] if f == '9F' else cells[3]
        NEED[(fl, m.group(1))] = txt; T.append((fl, f'{f}/필요목록 {m.group(1)}', 'need', txt, None))

P = []   # 문제: (층, 갈래, 어디서, 글, 무엇이 틀렸나)
def add(*a): P.append(a)
# ① 층 번호 — 층 안내판(제 층을 말하는 글)
for f, src, k, t, c in T:
    for m in re.finditer(r'(\d+)\s*(F|층)', t):
        n = int(m.group(1)); rest = t[m.end():m.end() + 6]
        ref = re.match(r'\s*(까지|다리|이 꼭대기|위|으로|로|이 마지막|·)', rest) or re.search(r'(엘리베이터로|EV로)\s*$', t[:m.start()])
        if m.start() <= 1 and not ref and n != fn(f):
            add(f, '층 번호', src, t, f'맨 앞 층 번호 {n}{m.group(2)} — 이 층은 {f}')
# ② 다른 층을 말하는 글 ↔ 도면 사실
for f, src, k, t, c in T:
    for m in re.finditer(r'(계단 [WE][12]|[WE][12] 계단|[WE][12] 승강기|고객 EV [WE][12])[^\d]{0,12}?(\d+)층(까지|이 꼭대기)', t):
        who = m.group(1); n = int(m.group(2))
        key = ('계단 ' + re.search(r'[WE][12]', who).group()) if '계단' in who else ('고객 EV ' + re.search(r'[WE][12]', who).group())
        real = FACT.get(key)
        if real is None: add(f, '다른 층 사실', src, t, f'{key} 를 도면에서 못 찾음')
        elif fn(real) != n: add(f, '다른 층 사실', src, t, f'"{n}층" — 도면에서 {key} 가 서는 마지막 층은 {real}')
    for m in re.finditer(r'(\d+)층\s*다리', t):
        n = int(m.group(1))
        if f'{n}F' not in FACT['아치 다리']: add(f, '다른 층 사실', src, t, f'{n}층에 다리 없음(아치 다리 층: {FACT["아치 다리"]})')
    if '이 층 다리' in t and f not in FACT['아치 다리']: add(f, '다른 층 사실', src, t, f'이 층({f})에 다리 없음')
# ③ 매달린 안내판: 매장 이름이 그 층에 있나, 화살표 쪽이 맞나
for f, src, k, t, c in T:
    if k != 'hang' or '↓' not in t or '↑' not in t: continue
    body = re.sub(r'^\d+층\s*·\s*', '', t); down, up = [x.strip() for x in body.split('/')]
    names = {x: '↓' for x in re.split(r'\s*·\s*', down.replace('↓', '').strip()) if x} | {x: '↑' for x in re.split(r'\s*·\s*', up.replace('↑', '').strip()) if x}
    rooms = {re.sub(r'\(.*\)$', '', n): geom(v['poly']).centroid for n, v in D[f]['칸'].items() if isinstance(v, dict) and v.get('poly')}
    for n, arr in names.items():
        if n not in rooms: add(f, '매장 이름', src, t, f'"{n}" 이 {f} 칸 이름에 없음'); continue
        dy = rooms[n].y - c.y
        if (arr == '↑') != (dy > 0): add(f, '화살표', src, t, f'"{n}" 은 안내판 {"북(↑)" if dy > 0 else "남(↓)"}쪽 {abs(dy):.1f} m 인데 {arr}')
# ④ 필요목록 글자 ↔ 도면 글자(층 안내판)
norm = lambda s: re.sub(r'[\s/·—\-]+', ' ', s).replace('층', 'F').strip()
for f in FL:
    need = NEED.get((f, 'S01')) if f != '8F' else NEED.get(('8F', 'S02'))
    plan = [t for ff, src, k, t, c in T if ff == f and k == 'sign' and re.match(r'\d+(F|층)', t)]
    for p in sorted(set(plan)):
        if need and norm(p) != norm(need):
            A, B = set(norm(p).split()), set(norm(need).split())
            add(f, '필요목록 ↔ 도면', f'{f} 층 안내판', p, f'필요목록 "{need}" — 도면에만: {" ".join(sorted(A - B)) or "-"} · 필요목록에만: {" ".join(sorted(B - A)) or "-"}')
for (f, sid), need in NEED.items():      # 계단·승강기 표지: 필요목록 S 칸 ↔ 도면 표지(같은 계단 이름이 든 것끼리)
    m = re.search(r'계단 [WE][12]', need)
    if not m or sid == 'S01': continue
    for ff, src, k, t, c in T:
        if ff == f and k == 'sign' and m.group() in t and norm(t) != norm(need):
            add(f, '필요목록 ↔ 도면', f'{f} {src}', t, f'필요목록 {sid} "{need}" 와 말이 다름(뜻은 확인)')
# 매장 이름: 표지 글자 ↔ 칸 이름(괄호 앞) — 줄여 부른 것
for f, src, k, t, c in T:
    if k in ('shopsign', 'hangsign'):
        rooms = [re.sub(r'\(.*\)$', '', n) for n in D[f]['칸']]
        if t not in rooms:
            full = [r for r in rooms if r.startswith(t)]
            add(f, '매장 이름', src, t, f'칸 이름과 다름 — 칸: {full or "없음"}')
# ⑤ 같은 것을 층마다 다르게 — 층 번호 꼴, 승강기 부르는 말
W = collections.defaultdict(lambda: collections.Counter())
for f, src, k, t, c in T:
    if k in ('sign', 'need') and re.match(r'\d+(F|층)', t): W['층 안내판 층 번호 꼴'][(f, 'F' if re.match(r'\d+F', t) else '층')] += 1
    if k == 'hang' and re.match(r'\d+(F|층)', t): W['매단 안내판 층 번호 꼴'][(f, 'F' if re.match(r'\d+F', t) else '층')] += 1
    for w in ['고객 EV', '엘리베이터', '승강기', 'EV']:
        if w in t and not (w == 'EV' and '고객 EV' in t): W['손님 승강기 부르는 말'][(f, w)] += 1
# ⑥ 글자 꼴
STORE = collections.defaultdict(set)
for f in FL:
    for n in D[f]['칸']: STORE[unicodedata.normalize('NFD', re.sub(r'\(.*\)$', '', n)).encode('ascii', 'ignore').decode().upper()].add(re.sub(r'\(.*\)$', '', n))
for f, src, k, t, c in T:
    if re.search(r'[・•∙⋅]', t): add(f, '글자 꼴', src, t, '가운뎃점이 · 가 아님')
    if re.search(r'\S·|·\S', t) and re.search(r'\s·\s', t): add(f, '글자 꼴', src, t, '한 글 안에서 "·" 앞뒤 띄어쓰기가 섞임')
    if '  ' in t: add(f, '글자 꼴', src, t, '빈칸 두 개')
    for w in re.findall(r'[A-ZÀ-Ý]{4,}', t):
        k2 = unicodedata.normalize('NFD', w).encode('ascii', 'ignore').decode().upper(); var = STORE.get(k2, set())
        if var and w not in var: add(f, '글자 꼴', src, t, f'"{w}" — 도면 칸 이름은 {sorted(var)}')

REAL = ['삼성', 'LG', '아트박스', '자주', '레고', '뉴발란스']   # 실제 회사·상표 이름(도면 매장 이름) — 고칠지는 부장 판단
for f, src, k, t, c in T:
    for w in REAL:
        if w in t and k in ('shopsign', 'hangsign', 'hang'): add(f, '실제 상표', src, t, f'"{w}" 는 실제 상표 이름')
out = [f'# 표지 글씨 검사 결과 — 가지 `{BR}`', '', '쓴 도면: ' + ' · '.join(f'{f} `{newest(f)}`' for f in FL) + ' · 필요목록: 9F(8·9층 같이)·10F·11F·12F·13F', '',
       f'모은 글 {len(T)}줄(도면 {sum(1 for x in T if x[2] != "need")} + 필요목록 {sum(1 for x in T if x[2] == "need")}) · 걸린 것 {len(P)}', '',
       '도면 사실(다른 층을 말하는 글을 맞춰 보는 기준): ' + ', '.join(f'{k} 마지막 층 {v}' for k, v in FACT.items() if k != '아치 다리') + f', 아치 다리 층 {FACT["아치 다리"]}', '']
by = collections.defaultdict(list)
for p in P: by[p[1]].append(p)
for g in ['층 번호', '다른 층 사실', '매장 이름', '화살표', '필요목록 ↔ 도면', '글자 꼴', '실제 상표']:
    out += [f'## {g} — {len(by[g])}', '']
    if by[g]: out += ['| 층 | 어디서 | 글 | 무엇 |', '|---|---|---|---|'] + [f'| {a} | {c} | {d} | {e} |' for a, b, c, d, e in by[g]]
    out += ['']
out += ['## 같은 것을 층마다 다르게 부르는지(세기)', '']
for k, cnt in W.items():
    out += [f'- {k}: ' + ', '.join(f'{f} {w} {n}' for (f, w), n in sorted(cnt.items(), key=lambda x: (fn(x[0][0]), x[0][1])))]
out += ['', '## 모은 글 다 보기', '', '| 층 | 어디서 | 종류 | 글 |', '|---|---|---|---|'] + [f'| {f} | {s} | {k} | {t} |' for f, s, k, t, c in T]
print('\n'.join(out))
