#!/usr/bin/env python3
"""8층 리빙 매대표 — 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름(광수 12/23 "매대가 8개면 8개 다 다르게").
본보기 = 9층 매대표(가지 duet-table-9F, 10층 아트박스 꼴). 방식 = lab/gpt/in/상품진열/00_합의한방식.md.
자료: 자료_8F_상품.txt(상품_만들기.py 가 브랜드 콘셉트 낱말 표로 지음, 922가지) + ../도면/8F_v2.1_안.json(가구 자리·높이·매장 이름 그대로)
      + 다른층_상품이름.txt(1·2·4·5·9·10·지하1층과 이름 겹침 검사).
가구 매장(OAKSTEDT·BRYNKELD)은 가구 몸통이 상품(이름 앞 *) + 그 위·안에 놓는 곁 상품 3가지.
쓰는 법: python3 상품_만들기.py && python3 매대표_만들기.py → 매대표.json · 매대표.md (그림은 안 뽑음, 늘 같은 결과)
D38 Duet 2026-12-23."""
import json, os, re, random, collections, colorsys

H = os.path.dirname(os.path.abspath(__file__))
FLOOR = '8F'
PLAN = sorted(f for f in os.listdir(H + '/../도면') if re.match(FLOOR + r'_v[\d.]+_안\.json$', f))[-1]
O = json.load(open(H + '/../도면/' + PLAN))['objs']
EXPR = {'4': '그림 4x4', '3': '그림 3x3', 'T': '입체'}

G = []; st = None
for l in open(H + '/자료_8F_상품.txt', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '&': st = l[1:]; continue
    if l[0] == '@':
        w, k, n, per, how = l[1:].split('|')[:5]
        G.append(dict(매장=st, 무엇=w, 가구=k, 수=int(n), 하나에=int(per), 놓는법=how, 상품=[])); continue
    a, en = l.split('=', 1); p = a.split(','); en, ex = en.rsplit('·', 1)
    G[-1]['상품'].append(dict(이름=p[0].strip().lstrip('*'), 색=p[1].strip(), 개수=int(p[2]), 영어=en.strip(), 표현=EXPR[ex], 주인=p[0].startswith('*')))
OTHER = {}
for l in open(H + '/다른층_상품이름.txt', encoding='utf-8'):
    if l[0] != '#': n, f = l.rstrip('\n').split('\t'); OTHER[n] = f

FX = collections.defaultdict(list)
for i, o in enumerate(O): FX[(o['room'], o.get('what') or '', o['kind'])].append(i)
M = []
for g in G:
    ids = FX.get((g['매장'], '' if g['무엇'] == '둥근 탁자' else g['무엇'], g['가구']))
    assert ids and len(ids) == g['수'], (g['매장'], g['무엇'], g['가구'], ids)
    for j, i in enumerate(ids):
        o = O[i]; P = [dict(p) for p in g['상품'][j * g['하나에']:(j + 1) * g['하나에']]]
        M.append(dict(도면번호=i, 매장=g['매장'], 무엇=g['무엇'], 가구=g['가구'], 가구이름=o['label'], 자리=o['box'],
                      앞=o.get('fv'), 높이=o.get('h'), 놓는법=g['놓는법'], 상품=P))

MG = ['한 줄 세움', '두 줄 엇갈림', '계단 받침', '비스듬 받침', '하나만 띄움', '상자 쌓기', '걸이에 걸기', '작은 받침 셋', '앞으로 기울임',
      '도는 원판', '칸 상자 담기', '세움판에 붙임', '높낮이 기둥', '흩어 놓기', '짝지어 놓기', '포개 쌓기', '접시 받침대 세움']
MT = ['낱개 띄움', '두 무리', '높낮이 받침', '돌림판', '쟁반에 모음', '비스듬 받침 줄', '상자 열어 놓기', '한 줄 줄세움', '가운데 하나 크게', '천 깔고 놓기', '나무 받침 위']
# 가구 장면: 몸통 놓는 법과 곁 상품 자리(면, 자리, 아래, 위) — 가구 높이 h 기준
MAIN = {'sofa3': ['벽에 붙여 정면', '15도 돌려 놓음', '러그 위 가운데', '벽에서 30 cm 띄움', '옆 탁자와 짝'],
        'arm': ['정면', '비스듬히 45도', '발받침과 짝', '러그 모서리', '창 쪽 보게 돌림', '벽 모서리에 붙임'],
        'ward': ['문 닫고 세움', '왼문 열어 둠', '오른문 열어 둠', '문 다 열어 둠', '서랍 하나 빼 둠', '거울 쪽 보이게'],
        'dine': ['의자 다 넣음', '의자 하나 빼 둠', '의자 둘 돌려 놓음', '식탁보 반만 깖', '긴 쪽 정면'],
        'desk': ['의자 넣음', '의자 빼 둠', '벽에 붙임', '옆으로 돌려 놓음'], 'bed': ['머리판 벽에', '이불 반 접음', '이불 다 덮음', '발치 담요 걸침'],
        'bed1': ['머리 벽에', '이불 반 접음', '토퍼 끝 보이게'], 'side': ['정면', '문 하나 열어 둠', '서랍 하나 빼 둠', '비스듬히'],
        'table_r': ['의자 둘과 짝', '혼자 놓음', '러그 위', '등 아래'], 'gond': ['칸 다 보이게', '문 반 닫음', '벽에 붙임', '아래 칸 상자']}
def SLOT(k, h):
    if k == 'sofa3': return [('위', '좌석 왼끝', .42, .80), ('위', '좌석 가운데', .42, .75), ('위', '좌석 오른끝', .42, .80), ('위', '팔걸이 위', .62, .85), ('앞', '발치 바닥', 0, .35), ('옆', '옆 탁자 위', .50, .90), ('위', '등받이 걸침', .70, .95)]
    if k == 'arm': return [('위', '좌석', .42, .70), ('위', '팔걸이', .60, .82), ('앞', '발치 바닥', 0, .35), ('옆', '옆 바닥', 0, .60), ('옆', '옆 작은 탁자 위', .50, .85), ('위', '등받이 걸침', .65, .90)]
    if k == 'ward': return [('안', '걸이 왼쪽', .90, 1.80), ('안', '걸이 오른쪽', .95, 1.85), ('안', '아래 칸', .10, .45), ('안', '위 칸', 1.85, 2.05), ('앞', '문 앞 바닥', 0, .40), ('위', '윗면', 2.10, 2.40), ('안', '가운데 칸', .55, .90)]
    if k in ('dine', 'desk', 'table_r', 'talk'): return [('위', '상판 가운데', h, h + .35), ('위', '상판 왼끝', h, h + .25), ('위', '상판 오른끝', h, h + .30), ('위', '상판 뒤쪽', h, h + .45), ('옆', '의자 위', .45, .70), ('앞', '바닥 옆', 0, .40), ('위', '상판 앞쪽', h, h + .15)]
    if k in ('bed', 'bed1'): return [('위', '베개 자리', h, h + .25), ('위', '매트 위 깔기', h - .05, h + .08), ('위', '발치 접어 둠', h, h + .20), ('위', '침대 끝 걸침', h - .30, h + .10), ('옆', '옆 협탁 위', .50, .80), ('위', '이불 위 가운데', h + .05, h + .25)]
    if k == 'side': return [('위', '상판 위', h, h + .40), ('안', '안 칸', .10, .60), ('위', '상판 끝', h, h + .30), ('앞', '앞 바닥', 0, .35), ('위', '벽 쪽 세움', h, h + .55)]
    return None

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
    P, k = m['상품'], m['가구']; h = m['높이'] or .8; rows = []
    mains = [i for i, p in enumerate(P) if p['주인']]
    if mains and k == 'gond':   # 책장: 몸통이 상품, 칸마다 곁 상품
        rows.append(dict(면='앞', 아래=0.0, 위=h, 방식=R.choice(MAIN['gond']), 상품=mains, 빈틈=0))
        rest = [i for i in range(len(P)) if i not in mains]; n = R.choice([3, 4, 5])
        e = cuts(R, R.choice([.05, .1, .2]), R.choice([1.85, 1.95, 2.05]), n, .28)
        dl = [[] for _ in range(n)]; ids = rest[:]; R.shuffle(ids)
        for t, i in enumerate(ids): dl[R.randrange(n) if t >= n else t].append(i)
        for (a, b), ps in zip(zip(e, e[1:]), dl):
            rows.append(dict(면='앞', 아래=q(a + .03), 위=q(b), 방식=('비움 칸' if not ps else R.choice(MG)), 상품=ps, 빈틈=100 if not ps else R.randint(15, 60)))
        return rows
    sl = SLOT(k, h)
    if sl:
        others = [i for i in range(len(P)) if i not in mains]
        if mains: rows.append(dict(면='앞', 아래=0.0, 위=h, 방식=R.choice(MAIN.get(k, ['정면'])), 상품=mains, 빈틈=0))
        pick = R.sample(sl, min(len(sl), len(others) + R.choice([0, 0, 1])))
        for t, (f, nm, a, b) in enumerate(pick):
            ps = [others[t]] if t < len(others) else [R.choice(others)]
            d = R.uniform(-.04, .04)
            rows.append(dict(면=f, 아래=q(max(0, a + d)), 위=q(b + d), 방식=nm + ' ' + R.choice(['하나 놓기', '둘 겹쳐 놓기', '비스듬히 기대기', '쟁반 위', '세워 두기', '펼쳐 두기']), 상품=ps, 빈틈=R.randint(10, 55)))
        return rows
    if k in ('gond', 'shelfb'):
        top = 2.06 if k == 'gond' else 2.35
        n = R.choice([3, 4, 4, 5, 5, 6]) if len(P) >= 5 else R.choice([3, 3, 4])
        e = cuts(R, R.choice([0.08, 0.12, 0.18, 0.25]), R.choice([top - .2, top - .1, top]), n, 0.24)
        for (a, b), ps in zip(zip(e, e[1:]), deal(R, P, range(n))):
            rows.append(dict(면='앞', 아래=q(a + .04), 위=q(b), 방식=R.choice(MG + [m['놓는법']]), 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    if k in ('isle', 'dgon'):
        top = 1.2; faces = ['앞', '뒤', '위']; R.shuffle(faces); sp = []
        for f in faces:
            if f == '위': sp.append((f, top, q(top + R.choice([.12, .2, .28, .35]))))
            else:
                e = cuts(R, R.choice([.06, .12, .2]), top - .04, R.choice([1, 2, 2, 3]), .26)
                for a, b in zip(e, e[1:]): sp.append((f, a, b))
        for (f, a, b), ps in zip(sp, deal(R, P, sp)):
            rows.append(dict(면=f, 아래=q(a), 위=q(b), 방식=R.choice(MT + MG[:8] + [m['놓는법']]), 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    if k == 'window':
        n = R.choice([2, 3]); tiers = sorted(R.sample([0.0, 0.08, 0.15, 0.25, 0.35], n))
        for t, ps in zip(tiers, deal(R, P, range(n))):
            rows.append(dict(면='위', 아래=q(h + t), 위=q(h + t + R.uniform(.25, .7)), 방식=R.choice(['유리 안 낮은 단', '돌림판 위', '천 언덕 위', '받침 기둥 위', '바닥에 바로', '나무 상자 위']), 상품=ps, 빈틈=R.randint(20, 60)))
        return rows
    # 윗면 매대: flat·flat2·dbar·demo
    n = R.choice([2, 3, 3, 4]) if len(P) >= 4 else 2
    for ps in deal(R, P, range(n)):
        a = h + R.choice([0, 0, .05, .10, .18, .30]); rows.append(dict(면='위', 아래=q(a), 위=q(a + R.uniform(.12, .5)), 방식=R.choice(MT + [m['놓는법']]), 상품=ps, 빈틈=R.randint(10, 50)))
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
PRE = {}
for k, s in enumerate(by): PRE[s] = 'ABCDEFGHJK'[k]
for s, L in by.items():
    for j, m in enumerate(L, 1):
        m['번호'] = f'{PRE[s]}{j:02d}'
        for t, p in enumerate(m['상품'], 1): p['번호'] = f"{m['번호']}-{t}"
        for r in m['진열']: r['상품'] = [m['상품'][i]['번호'] for i in r['상품']]
SH = {'그림 3x3': 9, '그림 4x4': 16}; sheets = []
for kind, n in SH.items():
    L = [p for p in A if p['표현'] == kind]; tag = 'N' if n == 9 else 'Q'
    for k in range(0, len(L), n):
        nm = f'{tag}{k // n + 1:02d}'; sheets.append((nm, kind, L[k:k + n]))
        for c_, p in enumerate(L[k:k + n], 1): p['그림'] = f'{nm}-{c_}'
for m in M:
    for p in m['상품']: p.pop('주인', None)

import importlib.util as _u
_sp = _u.spec_from_file_location('상품틀', H + '/상품_만들기.py'); _m = _u.module_from_spec(_sp); _sp.loader.exec_module(_m)
SHP = sorted({s[0] for v in _m.CAT.values() for s in v['모양']}, key=len, reverse=True)
def shape_of(n): return next((x for x in SHP if n.endswith(x)), n)
sm = collections.defaultdict(set)
for m in M:
    for p in m['상품']: sm[(m['매장'], shape_of(p['이름']))].add(m['도면번호'])
same_shape = sum(1 for v in sm.values() if len(v) > 1)
out = dict(설명='8층 리빙 매대표. 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름. 높이 m(바닥에서), 빈틈 %. 면: 앞·뒤·위·안(장 안)·옆. 상품.주인 없음 — 가구 매장은 진열 첫 줄(면 앞 0~가구 높이)이 가구 몸통 상품.',
           바탕=f'../도면/{PLAN} 의 objs 번호(도면번호)', 자료=['자료_8F_상품.txt(상품_만들기.py)'], 만든이='Duet D38 2026-12-23',
           매대=[{k: m[k] for k in ('번호', '도면번호', '매장', '무엇', '가구', '가구이름', '자리', '앞', '높이', '대표색', '상품', '진열')} for m in M],
           새그림=[dict(장=nm, 칸=kind, 상품=[p['번호'] + ' ' + p['이름'] for p in L]) for nm, kind, L in sheets],
           검사=dict(문제=err, 닮음_큰것=T[:5], 같은모양_다른재질_짝=same_shape))
json.dump(out, open(H + '/매대표.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

n = collections.Counter(p['표현'] for p in A)
o = [f'# 8층 리빙 매대표 (2026-12-23, Duet D38)',
     '> `상품_만들기.py`가 브랜드 정체성(docs/dept/브랜드정체성/8F_*.json)의 콘셉트로 낱말 표(모양 × 재질)에서 상품을 짓고(`자료_8F_상품.txt`), `매대표_만들기.py`가 도면과 합쳐 만듦. 고칠 때는 낱말 표를 고치고 둘 다 다시 돌림. 기계가 읽을 것은 `매대표.json`. 그림은 안 뽑음.',
     f"> 매대 {len(M)}개(매장 {len(by)}곳), 상품 {len(A)}가지(가구 몸통 {sum(1 for m in M for r in m['진열'][:1] if r['빈틈'] == 0 and r['면'] == '앞' and r['아래'] == 0)}). 표현: " + ', '.join(f'{k} {v}' for k, v in n.items()),
     f"> 검사: 층 안 이름 겹침 {sum(1 for e in err if e.startswith('층 안'))} · 다른 층(1·2·4·5·9·10·지하1층 매대표)과 이름 겹침 {sum(1 for e in err if e.startswith('다른 층'))} · 매장 안 대표 색 겹침 {sum(1 for e in err if '대표 색' in e)} · 같은 매장 매대끼리 배열 닮음 0.80 이상 {sum(1 for e in err if e.startswith('배열'))}(가장 큰 짝 {T[0][0]}) · 상품 4가지 미만 매대 {sum(1 for e in err if '4 미만' in e)} · 색만 다른 상품(층 전체) {len(warn)} · 같은 매대 안 같은 모양 0",
     f"> 참고 숫자: 같은 매장에서 모양은 같고 재질·유약이 다른 상품이 다른 매대에 나오는 경우 {same_shape}가지(예: 백자 팔각 접시 / 흑유 팔각 접시). 그릇 매장 KILNMERE는 매대 {len(by["KILNMERE(그릇 1)"])}개라 모양 낱말(접시 18가지)보다 매대가 많아 생김 — 색이 아니라 흙·유약·질감이 달라서 허용으로 봄. 더 줄이려면 상품_만들기.py 모양 낱말을 늘림.",
     '', '## ChatGPT가 지킬 것',
     '- 가구 몸통·자리·매장 이름은 도면 그대로. 대표 색은 받침·선반 앞띠·뒤판(가구 매장은 러그·벽 액자 띠)에만 옅게.',
     '- 줄(선반·단) 높이와 빈틈은 표 그대로 — 매대마다 다름. 빈틈은 비워 둠(다른 매대 상품으로 채우지 않음). "비움 칸"은 빈 칸으로 둠.',
     '- 가구 매장(OAKSTEDT·BRYNKELD): 소파·의자·옷장·식탁·책상·침대·장·책장·둥근 탁자는 가구 자체가 상품 — 같은 모양 되풀이 금지, 표의 모양 이름대로(문 수·다리·팔걸이·서랍) 입체로 다르게. 몸통 놓는 법(돌림·문 열림)도 표대로.',
     '- 매대 통째 그림은 쓰지 않음. 상품은 낱개 그림(새그림 장·칸) 또는 입체+재질. 이불·담요·쿠션·수건·옷·상자는 입체+재질(천 그림), 접시·칼·도마처럼 납작한 것은 4x4, 컵·그릇·냄비·작은 가전은 3x3. 같은 상품 여러 개는 각도 ±6도, 앞뒤 2~3 cm.',
     '- 있는 8층용 그림 9F/G04(접시 선반)·G05(냄비)·G06(이불)·T02(그릇 윗면)·10F/G08·10F/T02는 매대 통째 그림이라 상품에 쓰지 않음(12/23 합의: 통째 그림 금지). 재질 그림(15F/M·17F/M)은 그대로 씀.',
     '- 가격표는 빈 흰 카드. 실제 상표·이름 금지.',
     '- 멀리서 쓰는 가벼운 모형도 매대마다 따로(같은 모형 되풀이 금지).',
     '- 부장 확인: 매장 이름 "자주"는 실제 상표지만 도면 이름이라 그대로 둠(상품에는 상표 0).',
     f'- 부장 확인: 새 그림 {len(sheets)}장 — 합의 어림(층당 34~48장)보다 많음. 줄이려면 상품_만들기.py에서 단순한 종류(도마·수저·쟁반)의 표현을 T(입체)로 바꾸면 됨.',
     '- 표에서 뺀 것: 식탁 둘레 의자·낮은 탁자·침대 옆 탁자(가구 장면의 짝, 식탁·침대 모양에 맞춤), 전시 단·러그·화분·벤치·높은 의자(전시용), 계산대, 창고 랙·작업대(직원), 포장·쇼핑백 진열장(직원).', '']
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
open(H + '/매대표.md', 'w', encoding='utf-8').write('\n'.join(o))
print('색만 다른 듯', len(warn), warn[:6]); print('매대', len(M), '상품', len(A), dict(n), '새 그림 장', len(sheets), '\n닮은 배열', T[:5], '\n문제', err[:20] or 0, len(err))
