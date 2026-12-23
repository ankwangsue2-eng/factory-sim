#!/usr/bin/env python3
"""6층 아동·완구 매대표 — 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름(광수 12/23 "매대가 8개면 8개 다 다르게").
본보기 = 9·8층 매대표(가지 duet-table-9F·8F). 방식 = lab/gpt/in/상품진열/00_합의한방식.md.
자료: ../도면/6F_v2.1_안.json 의 진열대 상품(178개 진열대, 386가지, 있는 그림 6F/D01~D07·N01~N07 칸 91개)을 먼저 쓰고,
      두 진열대에 겹쳐 놓인 상품은 처음 진열대에만 둠 → 모자란 자리는 상품_보탬.py 낱말 표로 새 상품을 지어 채움(매대마다 4~5가지).
      다른층_상품이름.txt(1·2·4·5·8·9·10·지하1층)와 이름 겹침 검사. 가구 자리·높이·매장 이름은 도면 그대로.
쓰는 법: python3 자료_만들기.py → 자료_듀트표.json (상품 고르기까지). 그다음 python3 매대표_만들기.py 가 5층과 같은 꼴의 매대표를 만듦
D39 Duet 2026-12-23."""
import json, os, re, random, collections, colorsys, importlib.util as _u

H = os.path.dirname(os.path.abspath(__file__))
FLOOR = '6F'
PLAN = sorted(f for f in os.listdir(H + '/../도면') if re.match(FLOOR + r'_v[\d.]+_안\.json$', f))[-1]
D_ = json.load(open(H + '/../도면/' + PLAN)); O = D_['objs']; SHOP = D_['매장이름']
_sp = _u.spec_from_file_location('보탬', H + '/자료_상품보탬.py'); BT = _u.module_from_spec(_sp); _sp.loader.exec_module(BT)
OTHER = {}
for l in open(H + '/자료_다른층이름.txt', encoding='utf-8'):
    if l[0] != '#': n, f = l.rstrip('\n').split('\t'); OTHER[n] = f

def kinds(o):      # 진열대 성격 → 상품 갈래(도면 상품67_v21.py 와 같은 규칙)
    r, l, k = o['room'], o['label'], o['kind']
    if r == '6F-01': return 'W' if k == 'shelf' else 'I'
    if r == '6F-18': return 'D' if '인형벽' in l else 'K' if '벌크' in l else 'W' if k == 'shelf' else 'I'
    if '행거' in l: return 'H'
    if r == '6F-03': return 'S' if '신발' in l else 'B'
    return 'F'
GW = dict(H='걸이 옷', F='개어 놓는 옷', S='신발', B='가방·모자·양말', W='벽 상자', D='봉제 인형', K='블록 칸', I='낮은 섬 진열')
def target(o): return 5 if (o['kind'] == 'shelf' or '양면' in o['label']) else 4

POOL = {}
for (r, g), (base, mods, ex) in BT.V.items():
    B = [x.split(':') for x in base.split('|')]; Md = [x.split(':') for x in mods.split('|')]
    L = [dict(이름=(f'{m[0]} {b[0]}' if m[0] != '칸' else f'{b[0]} 칸'), 모양=f'{b[1]}, {m[1]}', 표현={'T': '입체', '3': '그림 3x3'}[ex]) for m in Md for b in B]
    random.Random(f'보탬 {r} {g}').shuffle(L); POOL[(r, g)] = L
seen = set(); M = []; newc = collections.Counter()
taken = set()
for i, o in enumerate(O):
    if '상품' not in o: continue
    g = kinds(o); P = []
    for p in o['상품']:
        if p['이름'] in seen: continue
        seen.add(p['이름']); nm = BT.RENAME.get(p['이름'], p['이름'])
        P.append(dict(이름=nm, 도면이름=p['이름'] if nm != p['이름'] else None, 모양=p['모양'], 색=p['색'] + '/' + p['무늬색'], 개수=p['개수'], 놓기=p['놓기'],
                      표현=('있는 그림 ' + p['만드는법'][3:]) if p['만드는법'].startswith('그림') else '입체', 새것=False))
    shp = {p['모양'].split(',')[0] for p in P}; pal = (getattr(BT, 'PAL', {}) or {}).get(o['room'])
    while len(P) < target(o):
        c = next(x for x in POOL[(o['room'], g)] if x['이름'] not in taken and x['이름'] not in OTHER and x['이름'] not in seen and x['모양'].split(',')[0] not in shp)
        taken.add(c['이름']); shp.add(c['모양'].split(',')[0]); newc[(o['room'], g)] += 1
        P.append(dict(이름=c['이름'], 도면이름=None, 모양=c['모양'], 색='매장 색 두 가지(재질표)', 개수=1 if g in 'IK' else 3, 놓기='', 표현=c['표현'], 새것=True))
    for p in P:
        if p['도면이름'] is None: p.pop('도면이름')
    M.append(dict(도면번호=i, 진열번호=o['진열번호'], 매장=f"{SHOP[o['room']]}({o['room']})", 무엇=GW[g], 가구=o['kind'], 가구이름=o['label'], 자리=[o['x'], o['y'], o['a']],
                  앞=o.get('front'), 높이=o.get('h'), 놓는법='', 상품=P))

MG = ['한 줄 세움', '두 줄 엇갈림', '계단 받침', '비스듬 받침', '하나만 띄움', '상자 쌓기', '걸이에 걸기', '작은 받침 셋', '앞으로 기울임',
      '도는 원판', '칸 상자 담기', '세움판에 붙임', '높낮이 기둥', '흩어 놓기', '짝지어 놓기', '포개 쌓기']
MT = ['낱개 띄움', '두 무리', '높낮이 받침', '돌림판', '쟁반에 모음', '비스듬 받침 줄', '상자 열어 놓기', '한 줄 줄세움', '가운데 하나 크게', '천 깔고 놓기', '나무 받침 위', '바구니에 담음']
MH = ['정면 걸기', '옆으로 걸기', '폭포 걸이(앞으로 내려옴)', '두 단 걸이', '몸통 판에 입힘', '걸이 끝에 하나 정면', '짧은 것 긴 것 번갈아']
MS = ['한 짝 앞으로 비스듬', '짝 나란히', '한 짝 뒤집어 바닥 보임', '상자 위에 한 짝', '받침 막대에 걸침']
q = lambda v: round(v, 2)

def cuts(R, lo, hi, n, mn):
    for _ in range(200):
        v = [R.uniform(.55, 1.6) for _ in range(n)]; t = sum(v); e = [lo]; acc = 0
        for x in v: acc += x; e.append(lo + (hi - lo) * acc / t)
        if all(e[k + 1] - e[k] >= mn for k in range(n)): return [q(x) for x in e]
    return [q(lo + (hi - lo) * k / n) for k in range(n + 1)]

def deal(R, P, rows):
    """상품을 줄에 나눔 — 모든 상품이 한 번 이상, 줄마다 1~3가지."""
    ids = list(range(len(P))); R.shuffle(ids); out = [[] for _ in rows]
    for k, i in enumerate(ids): out[k % len(rows)].append(i)
    for r in out:
        if len(r) < 2 and R.random() < .35 and len(ids) > 1: r.append(R.choice([i for i in ids if i not in r]))
    return out

def arrange(m, R):
    P, k, lab = m['상품'], m['가구'], m['가구이름']; h = m['높이'] or 1.0; rows = []
    if '행거' in lab:   # 걸이: 한두 단 걸이 + 위 선반 + 바닥
        n = R.choice([1, 2, 2]) if h > 2 else 1
        bars = [(round(R.uniform(.55, .75), 2), round(R.uniform(1.05, 1.25), 2)), (round(R.uniform(1.25, 1.4), 2), round(R.uniform(1.8, 1.95), 2))][:n] if n == 2 else [(round(R.uniform(.35, .7), 2), round(min(h, R.uniform(1.2, 1.9)), 2))]
        slots = [('앞', a, b, R.choice(MH)) for a, b in bars]
        if h > 2: slots.append(('앞', round(R.uniform(1.95, 2.05), 2), q(h - R.choice([0, .05, .1])), R.choice(['위 선반 개어 놓기', '위 선반 상자에 담음', '위 선반 세워 놓기'])))
        slots.append(('앞', 0.0, round(R.uniform(.2, .32), 2), R.choice(['바닥 신발·상자', '바닥 바구니', '바닥 낮은 받침'])))
        for (f, a, b, w), ps in zip(slots, deal(R, P, slots)):
            rows.append(dict(면=f, 아래=q(a), 위=q(b), 방식=w, 상품=ps, 빈틈=R.randint(10, 55)))
        return rows
    if '신발벽' in lab or '신발평대' in lab:
        if k == 'shelf':
            n = R.choice([5, 6, 6, 7]); e = cuts(R, R.choice([.1, .18, .25]), q(h - R.choice([.05, .15, .25])), n, .2)
            for (a, b), ps in zip(zip(e, e[1:]), deal(R, P, range(n))):
                rows.append(dict(면='앞', 아래=q(a), 위=q(b), 방식=R.choice(MS), 상품=ps, 빈틈=R.randint(15, 60)))
            return rows
        n = R.choice([2, 3]); tiers = sorted(R.sample([0, .06, .12, .2], n))
        for t, ps in zip(tiers, deal(R, P, range(n))):
            rows.append(dict(면='위', 아래=q(h + t), 위=q(h + t + R.uniform(.12, .22)), 방식=R.choice(MS + ['상자 뚜껑 위']), 상품=ps, 빈틈=R.randint(20, 60)))
        return rows
    if k == 'shelf':
        n = R.choice([3, 4, 4, 5, 5]) ; top = h - R.choice([0, .05, .12])
        e = cuts(R, R.choice([0.06, 0.12, 0.2]), top, n, 0.24)
        for (a, b), ps in zip(zip(e, e[1:]), deal(R, P, range(n))):
            w = R.choice(MG + (['칸에 낱개 담기', '통에 쏟아 담기'] if '벌크' in lab else []) + (['나란히 앉히기', '포개 앉히기'] if '인형' in lab else []))
            rows.append(dict(면='앞', 아래=q(a + .03), 위=q(b), 방식=w, 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    if h >= 1.05:     # 낮은 섬(1.1)·양면곤도라·끝매대: 앞·뒤·위
        faces = ['앞', '뒤', '위'] if '끝매대' not in lab else ['앞', '위']; R.shuffle(faces); sp = []
        for f in faces:
            if f == '위': sp.append((f, h, q(h + R.choice([.12, .2, .28]))))
            else:
                e = cuts(R, R.choice([.06, .12, .2]), h - .04, R.choice([1, 2, 2, 3]), .26)
                for a, b in zip(e, e[1:]): sp.append((f, a, b))
        for (f, a, b), ps in zip(sp, deal(R, P, sp)):
            rows.append(dict(면=f, 아래=q(a), 위=q(b), 방식=R.choice(MT + MG[:8]), 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    n = R.choice([2, 3, 3, 4]) if len(P) >= 4 else 2      # 평대·이단평대: 윗면 단
    for ps in deal(R, P, range(n)):
        a = h + R.choice([0, 0, .05, .10, .18, .25]); rows.append(dict(면='위', 아래=q(a), 위=q(a + R.uniform(.1, .4)), 방식=R.choice(MT), 상품=ps, 빈틈=R.randint(10, 50)))
    return rows

def sig(m): return [(r['면'], r['아래'], r['위'], r['방식']) for r in m['진열']]
def sim(a, b):
    a, b = sig(a), sig(b); s = 0
    for f, x, y, w in a:
        s += max([.5 * max(0, min(y, Y) - max(x, X)) / max(1e-6, max(y, Y) - min(x, X)) + .5 * (w == W) for F, X, Y, W in b if F == f] + [0])
    return s / max(len(a), len(b))

def palette(n, seed):
    """매장 매대 수만큼 서로 다른 대표 색(색상 고리 고르게 + 밝기 두 가지)."""
    out = []
    for i in range(n):
        hh = (i * 0.618034) % 1; l = (.42, .58, .50)[i % 3]; s_ = (.45, .35, .55)[(i // 3) % 3]
        r, g, b = colorsys.hls_to_rgb(hh, l, s_); out.append('#%02X%02X%02X' % (round(r * 255), round(g * 255), round(b * 255)))
    random.Random(seed).shuffle(out); return out
by = collections.defaultdict(list)
for m in M: by[m['매장']].append(m)
for s, L in by.items():
    for m, col in zip(L, palette(len(L), '색' + s)): m['대표색'] = col
    seed = {j: 0 for j in range(len(L))}
    for j, m in enumerate(L): m['진열'] = arrange(m, random.Random(f'{s}|{m["도면번호"]}|0'))
    for t in range(1, 400):
        bad = {j for j, a in enumerate(L) for b in L[j + 1:] if sim(a, b) >= .8}
        if not bad: break
        for j in bad: seed[j] += 1; L[j]['진열'] = arrange(L[j], random.Random(f'{s}|{L[j]["도면번호"]}|{seed[j]}'))

# ---------- 검사 ----------
err = []; A = [p for m in M for p in m['상품']]
c = collections.Counter(p['이름'] for p in A); err += [f'층 안 겹친 이름 {n}' for n, v in c.items() if v > 1]
err += [f"다른 층({OTHER[p['이름']]})과 같은 이름 {p['이름']}" for p in A if p['이름'] in OTHER]
for s, L in by.items():
    cc = collections.Counter(m['대표색'] for m in L); err += [f'{s} 대표 색 겹침 {x}' for x, v in cc.items() if v > 1]
for m in M:
    if len(m['상품']) < 4: err.append(f"{m['도면번호']} 상품 {len(m['상품'])}가지(4 미만)")
    use = {i for r in m['진열'] for i in r['상품']}
    if use != set(range(len(m['상품']))): err.append(f"{m['도면번호']} 진열에 안 나온 상품")
    for r in m['진열']:
        if r['아래'] >= r['위']: err.append(f"{m['도면번호']} 높이 {r}")
CW = '검정|흰|흰색|은색|금색|빨강|파랑|남색|초록|노랑|분홍|보라|라벤더|회색|연회색|짙은 회색|먹색|크림|베이지|주황|하늘|민트|세이지|유리|무광|광택|투명'
def core(n): return re.sub(r'\(.*?\)', '', re.sub(CW, '', n)).replace(' ', '')
cm = collections.defaultdict(list)
for m in M:
    for p in m['상품']: cm[core(p.get('도면이름', p['이름']))].append((m['도면번호'], p['이름']))
warn = [(v[0][0], v[0][1], v[1][1]) for k, v in cm.items() if k and len(v) > 1]
err += [f'색만 다른 상품 {w}' for w in warn]
T = sorted(((round(sim(a, b), 2), a['번호'] if '번호' in a else a['도면번호'], b['도면번호']) for L in by.values() for i, a in enumerate(L) for b in L[i + 1:]), reverse=True)
err += [f'배열이 닮음 {t}' for t in T if t[0] >= .8]

# ---------- 번호·그림 묶음 ----------
for s, L in by.items():
    for m in L:
        m['번호'] = m['진열번호']
        for t_, p in enumerate(m['상품'], 1): p['번호'] = f"{m['번호']}-{t_}"
        for r in m['진열']: r['상품'] = [m['상품'][i]['번호'] for i in r['상품']]
SH = {'그림 3x3': 9, '그림 4x4': 16}; sheets = []
for kind, n in SH.items():
    L = [p for p in A if p['표현'] == kind]; tag = 'N' if n == 9 else 'Q'
    for k in range(0, len(L), n):
        nm = f'{tag}{k // n + 1:02d}'; sheets.append((nm, kind, L[k:k + n]))
        for c_, p in enumerate(L[k:k + n], 1): p['그림'] = f'{nm}-{c_}'
for m in M:
    for p in m['상품']: p.pop('새것', None)

NEW = sum(newc.values())
out = dict(설명='6층 아동·완구 매대표. 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름. 높이 m(바닥에서), 빈틈 %. 면: 앞·뒤·위. 번호 = 도면 진열번호(넘김 글 userData.goods 와 같음).',
           바탕=f'../도면/{PLAN} 의 objs 번호(도면번호)·진열번호', 자료=['도면 상품(386가지)', '상품_보탬.py(새 상품)'], 만든이='Duet D39 2026-12-23',
           매대=[{k: m[k] for k in ('번호', '도면번호', '매장', '무엇', '가구', '가구이름', '자리', '앞', '높이', '대표색', '상품', '진열')} for m in M],
           새그림=[dict(장=nm, 칸=kind, 상품=[p['번호'] + ' ' + p['이름'] for p in L]) for nm, kind, L in sheets],
           검사=dict(문제=err, 닮음_큰것=T[:5]))
json.dump(out, open(H + '/자료_듀트표.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

n = collections.Counter(p['표현'].split(' 6F')[0] for p in A)
o = [f'# 6층 아동·완구 매대표 (2026-12-23, Duet D39)',
     '> 도면 v2.1 진열대 상품을 먼저 쓰고(있는 그림 6F/D01~D07·N01~N07 그대로), 두 진열대에 겹쳐 있던 상품은 처음 진열대에만 둔 뒤, 모자란 자리를 `상품_보탬.py` 낱말 표(바꾸는 말 × 바탕 상품, 모양이 다름)로 채움. `매대표_만들기.py`가 만듦. 기계가 읽을 것은 `매대표.json`. 그림은 안 뽑음.',
     f"> 매대 {len(M)}개(매장 {len(by)}곳), 상품 {len(A)}가지(도면 {len(A) - NEW} + 새로 {NEW}). 표현: " + ', '.join(f'{k} {v}' for k, v in n.items()),
     f"> 검사: 층 안 이름 겹침 {sum(1 for e in err if e.startswith('층 안'))} · 다른 층(1·2·4·5·8·9·10·지하1층 매대표)과 이름 겹침 {sum(1 for e in err if e.startswith('다른 층'))} · 매장 안 대표 색 겹침 {sum(1 for e in err if '대표 색' in e)} · 같은 매장 매대끼리 배열 닮음 0.80 이상 {sum(1 for e in err if e.startswith('배열'))}(가장 큰 짝 {T[0][0]}) · 상품 4가지 미만 매대 {sum(1 for e in err if '4 미만' in e)} · 색만 다른 상품(층 전체) {len(warn)} · 두 매대에 같은 상품 0(도면에서는 92가지가 두 자리)",
     '', '## ChatGPT가 지킬 것',
     '- 가구 몸통·자리·매장 이름은 도면 그대로. 대표 색은 받침·선반 앞띠·걸이 끝 마개에만 옅게(재질표 색 위에).',
     '- 줄(선반·단·걸이) 높이와 빈틈은 표 그대로 — 매대마다 다름. 빈틈은 비워 둠. ',
     '- 매대 통째 그림은 쓰지 않음. 있는 그림 칸(6F/D·N)은 그 상품에만. 새 상품은 입체+재질(옷·신발·가방·상자는 입체, 4x4 금지), 새 봉제 인형만 3x3.',
     '- 새 상품 색은 "매장 색 두 가지(재질표)" — 그 매장 진열 색 안에서 고르되 같은 매대 안 두 상품이 같은 색 짝이 되지 않게.',
     '- 걸이 옷: 같은 옷 여러 벌은 3벌까지, 옷걸이 간격 6~10 cm, 한 벌은 정면. 신발: 한 짝은 비스듬히, 짝은 뒤.',
     '- 가격표는 빈 흰 카드. 실제 상표·이름 금지(상품에 0).',
     '- 멀리서 쓰는 가벼운 모형도 매대마다 따로(같은 모형 되풀이 금지).',
     '- 부장 확인: 도면 매장 이름 "뉴발란스키즈"(6F-03 안)·"레고"(6F-18 안)는 실제 상표 — 도면 이름이라 그대로 두었고 이 표의 상품에는 상표 0. 바꿀지는 부장 판단.',
     f'- 부장 확인: 다른 층 매대표와 이름이 같던 도면 상품 {len(BT.RENAME)}가지는 앞에 "아이·유모차"를 붙여 바꿈(그림 칸은 그대로): ' + ', '.join(f'{a} → {b}' for a, b in BT.RENAME.items()),
     '- 표에서 뺀 것: 놀이탁자 6·사람조립대·부품 나누는 대(체험 가구, 상품 아님), 계산대 뒤 직원 수납, 라운지·수유실·가족 휴게실 가구.', '']
if warn: o += ['## 고칠 것: 층 안에서 이름이 색 낱말만 다른 상품 — "색만 바꾼 것은 새 상품이 아님"', ''] + [f'- 도면 {w[0]}번: {w[1]} / {w[2]}' for w in warn] + ['']
o += ['## 새 그림 묶음(뽑기는 부장) — 1024, 단색 바탕, 사방 10% 여백, 정면, 그림자·글자·상표·칸 줄 없음', '', '| 장 | 칸 | 상품(번호 이름) |', '|---|---|---|']
o += [f"| {nm} | {kind} | " + ', '.join(p['번호'] + ' ' + p['이름'] for p in L) + ' |' for nm, kind, L in sheets] + ['']
for s, L in by.items():
    o += [f'## {s} — 매대 {len(L)}개', '']
    for m in L:
        nm = {p['번호']: p['이름'] for p in m['상품']}
        o += [f"### {m['번호']} {m['무엇']} · {m['가구이름']} · 도면 {m['도면번호']}번 · 대표 색 {m['대표색']}", '',
              '| 상품 | 모양·색 | 개수 | 표현 |', '|---|---|---|---|']
        o += [f"| {p['번호']} {p['이름']} | {p.get('모양') or p['색']} | {p['개수']} | {p['표현']}{' ' + p['그림'] if '그림' in p else ''} |" for p in m['상품']]
        o += ['', '| 면·높이(m) | 진열 방식 | 놓는 것 | 빈틈 |', '|---|---|---|---|']
        o += [f"| {r['면']} {r['아래']:.2f}~{r['위']:.2f} | {r['방식']} | " + ', '.join(nm[i] for i in r['상품']) + f" | {r['빈틈']}% |" for r in m['진열']] + ['']
# 읽는 표(매대표.json·매대표.md)는 매대표_만들기.py 가 5층과 같은 꼴로 만듦
print('색만 다른 듯', len(warn), warn[:6]); print('매대', len(M), '상품', len(A), dict(n), '새 그림 장', len(sheets), '\n닮은 배열', T[:5], '\n문제', err[:20] or 0, len(err))
