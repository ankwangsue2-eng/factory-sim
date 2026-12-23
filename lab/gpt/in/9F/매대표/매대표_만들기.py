#!/usr/bin/env python3
"""9층 가전·테크 매대표 — 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름(광수 12/23 "매대가 8개면 8개 다 다르게").
본보기 = 1층·10층 아트박스 매대표(가지 work-1f-table-1223). 방식 = lab/gpt/in/상품진열/00_합의한방식.md.
자료: 자료_9F_상품.txt(매장·무엇별 상품 574가지, 그림 지시 영어 포함) + 자료_곁물건.txt(상품이 1~3가지뿐인 매대에 더하는 곁 물건)
      + ../도면/9F_v2.1_안.json(가구 자리·높이·매장 이름 그대로) + 다른층_상품이름.txt(다른 층과 이름 겹침 검사).
쓰는 법: python3 매대표_만들기.py   → 매대표.json · 매대표.md · 새그림_묶음.md (그림은 안 뽑음, 늘 같은 결과)
D37 Duet 2026-12-23. 8층·6층도 같은 틀(층 이름만 바꿔 씀)."""
import json, os, re, random, collections, sys

H = os.path.dirname(os.path.abspath(__file__))
FLOOR = '9F'
PLAN = sorted(f for f in os.listdir(H + '/../도면') if re.match(FLOOR + r'_v[\d.]+_안\.json$', f))[-1]
O = json.load(open(H + '/../도면/' + PLAN))['objs']

# ---------- 자료 읽기 ----------
G = []; st = None
for l in open(H + '/자료_9F_상품.txt', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '&': st = l[1:]; continue
    if l[0] == '@':
        w, k, n, per, how = l[1:].split('|')[:5]
        G.append(dict(매장=st, 무엇=w, 가구=k, 수=int(n), 하나에=int(per), 놓는법=how, 상품=[])); continue
    a, en = l.split('=', 1); p = a.split(',')
    G[-1]['상품'].append(dict(이름=p[0].strip(), 색=p[1].strip(), 개수=int(p[2]), 영어=en.strip()))
POOL = collections.OrderedDict(); cur = None
for l in open(H + '/자료_곁물건.txt', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '@': cur = l[1:]; POOL[cur] = []; continue
    n, s, e = l.split('|'); POOL[cur].append(dict(이름=n, 모양=s, 표현=e))
OTHER = {}
for l in open(H + '/다른층_상품이름.txt', encoding='utf-8'):
    if l[0] != '#': n, f = l.rstrip('\n').split('\t'); OTHER[n] = f

# ---------- 도면 가구와 짝 짓기 ----------
FX = collections.defaultdict(list)
for i, o in enumerate(O): FX[(o['room'], o.get('what'), o['kind'])].append(i)
WHAT = {'상담 견본': '상담'}
def pool_of(g):
    w = g['무엇']
    if g['가구'] == 'wash': return '세탁'
    if g['가구'] == 'window': return '앞유리'
    if g['가구'] == 'fridge': return '오븐식세기' if re.search('오븐|식기|식세', w) else '냉장'
    if g['가구'] in ('desk',) or w in ('모니터', '프린터'): return '책상'
    return None
FRONT = {'냉장': 'A01 냉장고 앞', '오븐식세기': 'A03 오븐·식기세척기 앞', '세탁': 'A02 세탁·건조 탑 앞'}

R0 = random.Random('9F 곁물건'); PL = {k: v[:] for k, v in POOL.items()}
for v in PL.values(): R0.shuffle(v)
M = []
for g in G:
    ids = FX.get((g['매장'], WHAT.get(g['무엇'], g['무엇']), g['가구']))
    assert ids and len(ids) == g['수'], (g['매장'], g['무엇'], g['가구'], ids)
    for j, i in enumerate(ids):
        o = O[i]; P = [dict(p) for p in g['상품'][j * g['하나에']:(j + 1) * g['하나에']]]
        pl = pool_of(g)
        for p in P:
            p['표현'] = ('있는 그림 ' + FRONT[pl] + ' + 입체 몸통') if pl in FRONT else ('입체' if g['가구'] == 'window' else
                       '그림 4x4' if re.search('케이스|필름|패드|카드|스티커|커버|봉투|봉지|견본|필터|그립|띠', p['이름']) else '그림 3x3')
            p['주인'] = True
        need = 4 - len(P) if len(P) < 4 else 0
        if pl and pl in ('냉장', '오븐식세기', '세탁', '앞유리'): need = 3
        for _ in range(need):
            c = PL[pl or '책상'].pop()
            P.append(dict(이름=c['이름'], 색='', 개수=1, 영어='', 모양=c['모양'],
                          표현={'T': '입체', '3': '그림 3x3', '4': '그림 4x4'}[c['표현']], 주인=False))
        M.append(dict(도면번호=i, 매장=g['매장'], 무엇=g['무엇'], 가구=g['가구'], 가구이름=o['label'], 자리=o['box'],
                      앞=o.get('fv'), 높이=o.get('h'), 놓는법=g['놓는법'], 상품=P, 곁=pl))

# 이름 겹침 풀기: 층 안 같은 이름 → 색을 붙여 구별 / 다른 층과 같은 이름 → '9층' 붙이지 않고 색·모양 낱말을 붙임
cnt = collections.Counter(p['이름'] for m in M for p in m['상품'])
for m in M:
    for p in m['상품']:
        if cnt[p['이름']] > 1 or p['이름'] in OTHER:
            p['도면이름'] = p['이름']; p['이름'] = f"{p['이름']}({p['색'] or p.get('모양', '').split(',')[0]})"

# ---------- 배열(진열 줄) ----------
MG = ['한 줄 세움', '두 줄 엇갈림', '계단 받침', '비스듬 받침', '하나만 띄움', '상자 쌓기', '걸이에 걸기', '작은 받침 셋', '앞으로 기울임',
      '도는 원판', '칸 상자 담기', '유리 덮개 아래', '높낮이 기둥', '흩어 놓기', '짝지어 놓기', '세움판에 붙임']
MT = ['낱개 띄움', '두 무리', '높낮이 받침', '돌림판', '줄 달아 체험', '쟁반에 모음', '비스듬 받침 줄', '상자 열어 놓기', '한 줄 줄세움', '가운데 하나 크게']
MF = ['문 닫고 세움', '왼문 열고 세움', '오른문 열고 세움', '문 다 열어 둠', '서랍 빼 둠', '문 반쯤 열고 세움']
MW = ['문 닫고 탑', '앞문 열고 탑', '아래만 열고 탑', '위 문 열고 탑']
SLOT_F = [('안', '위 칸', 1.45, 1.70), ('안', '가운데 칸', 1.05, 1.35), ('안', '문 안 칸', 0.80, 1.10), ('안', '아래 서랍', 0.20, 0.55),
          ('위', '윗면', 1.85, 2.10), ('앞', '발치 바닥', 0.00, 0.30), ('안', '문 안 위', 1.40, 1.65)]
SLOT_W = [('위', '윗면', 1.90, 2.15), ('앞', '문 앞 바닥', 0.00, 0.40), ('옆', '옆 바닥', 0.00, 0.55), ('안', '문 안', 0.30, 0.60), ('위', '윗면 쟁반', 1.90, 2.05)]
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
    P, k = m['상품'], m['가구']; rows = []
    if k in ('fridge', 'wash'):
        main = [i for i, p in enumerate(P) if p['주인']][0]; top = 1.85 if k == 'fridge' else 1.90
        rows.append(dict(면='앞', 아래=0.0, 위=top, 방식=R.choice(MF if k == 'fridge' else MW), 상품=[main], 빈틈=0))
        sl = R.sample(SLOT_F if k == 'fridge' else SLOT_W, 3)
        for (f, nm, a, b), i in zip(sl, [i for i in range(len(P)) if i != main]):
            d = R.uniform(-.05, .05); rows.append(dict(면=f, 아래=q(max(0, a + d)), 위=q(b + d), 방식=nm + ' ' + R.choice(['하나 놓기', '둘 겹쳐 놓기', '비스듬히 기대기', '쟁반 위', '세워 두기']), 상품=[i], 빈틈=R.randint(10, 55)))
        return rows
    if k == 'gond':
        n = R.choice([3, 4, 4, 5, 5, 6]) if len(P) >= 5 else R.choice([3, 3, 4])
        e = cuts(R, R.choice([0.08, 0.12, 0.18, 0.25]), R.choice([1.86, 1.95, 2.02, 2.06]), n, 0.24)
        for (a, b), ps in zip(zip(e, e[1:]), deal(R, P, range(n))):
            rows.append(dict(면='앞', 아래=q(a + .04), 위=q(b), 방식=R.choice(MG + [m['놓는법']]), 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    if k == 'isle':
        faces = ['앞', '뒤', '위']; R.shuffle(faces); sp = []
        for f in faces:
            if f == '위': sp.append((f, 1.20, q(R.choice([1.32, 1.40, 1.48, 1.55]))))
            else:
                for a, b in zip(*(lambda e: (e, e[1:]))(cuts(R, R.choice([.06, .12, .2]), 1.16, R.choice([1, 2, 2, 3]), .26))): sp.append((f, a, b))
        for (f, a, b), ps in zip(sp, deal(R, P, sp)):
            rows.append(dict(면=f, 아래=q(a), 위=q(b), 방식=R.choice(MT + MG[:6]), 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    if k == 'window':
        n = R.choice([2, 3]); top = m['높이'] or .45
        tiers = sorted(R.sample([0.0, 0.08, 0.15, 0.25, 0.35], n))
        for t, ps in zip(tiers, deal(R, P, range(n))):
            rows.append(dict(면='위', 아래=q(top + t), 위=q(top + t + R.uniform(.25, .7)), 방식=R.choice(['유리 안 낮은 단', '돌림판 위', '천 언덕 위', '받침 기둥 위', '바닥에 바로', '거울 판 위']), 상품=ps, 빈틈=R.randint(20, 60)))
        return rows
    # 윗면 매대: dbar·demo·flat·flat2·kwall·desk·talk·talk3
    top = m['높이'] or .9; n = R.choice([2, 3, 3, 4]) if len(P) >= 4 else 2
    for ps in deal(R, P, range(n)):
        a = top + R.choice([0, 0, .05, .10, .18, .30]); rows.append(dict(면='위', 아래=q(a), 위=q(a + R.uniform(.12, .5)), 방식=R.choice(MT), 상품=ps, 빈틈=R.randint(10, 50)))
    return rows

def sig(m): return [(r['면'], r['아래'], r['위'], r['방식']) for r in m['진열']]
def sim(a, b):
    a, b = sig(a), sig(b); s = 0
    for f, x, y, w in a:
        s += max([.5 * max(0, min(y, Y) - max(x, X)) / max(1e-6, max(y, Y) - min(x, X)) + .5 * (w == W) for F, X, Y, W in b if F == f] + [0])
    return s / max(len(a), len(b))

COL = ['#3F6A8A', '#B8322E', '#D9742B', '#E3B83A', '#4E7A3C', '#2F7F86', '#5E3A66', '#8A5A34', '#D98C9A', '#8DA07A', '#A9C7D4', '#C9A24B',
       '#6B7FA8', '#9C4F3A', '#3B5D4F', '#B57A9E', '#7A8C3A', '#C46A5A', '#4A4E8C', '#2E6B5E', '#A6603A', '#6F8FAF', '#8C6FB0', '#B9893F',
       '#507A8C', '#9E3B5A', '#5C8A6B', '#C08A6E', '#3E4F66', '#7B9E9A', '#A57C52', '#6A4C7D', '#88A04E', '#D0A46A', '#4F7F7A', '#B0566E']
by = collections.defaultdict(list)
for m in M: by[m['매장']].append(m)
for s, L in by.items():
    R = random.Random('색' + s); c = COL[:]; R.shuffle(c)
    for m, col in zip(L, c * 3): m['대표색'] = col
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

out = dict(설명='9층 가전·테크 매대표. 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름. 높이 m(바닥에서), 빈틈 %. 면: 앞·뒤·위·안(가전 문 안)·옆.',
           바탕=f'../도면/{PLAN} 의 objs 번호(도면번호)', 자료=['자료_9F_상품.txt', '자료_곁물건.txt'], 만든이='Duet D37 2026-12-23',
           매대=[{k: m[k] for k in ('번호', '도면번호', '매장', '무엇', '가구', '가구이름', '자리', '앞', '높이', '대표색', '상품', '진열')} for m in M],
           새그림=[dict(장=nm, 칸=kind, 상품=[p['번호'] + ' ' + p['이름'] for p in L]) for nm, kind, L in sheets],
           검사=dict(문제=err, 닮음_큰것=T[:5]))
json.dump(out, open(H + '/매대표.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

n = collections.Counter(p['표현'].split(' +')[0] for p in A)
o = [f'# 9층 가전·테크 매대표 (2026-12-23, Duet D37)',
     '> `매대표_만들기.py`가 `자료_9F_상품.txt`·`자료_곁물건.txt`와 도면으로 만듦(고칠 때는 자료를 고치고 다시 돌림). 기계가 읽을 것은 `매대표.json`. 그림은 안 뽑음.',
     f"> 매대 {len(M)}개(매장 {len(by)}곳), 상품 {len(A)}가지(도면·자료 상품 {sum(1 for m in M for p in m['상품'] if p['영어'])} + 곁 물건 {sum(1 for p in A if not p['영어'])}). 표현: " + ', '.join(f'{k} {v}' for k, v in n.items()),
     f"> 검사: 층 안 이름 겹침 {sum(1 for e in err if e.startswith('층 안'))} · 다른 층(1·2·4·5·10·지하1층 매대표)과 이름 겹침 {sum(1 for e in err if e.startswith('다른 층'))} · 매장 안 대표 색 겹침 {sum(1 for e in err if '대표 색' in e)} · 같은 매장 매대끼리 배열 닮음 0.80 이상 {sum(1 for e in err if e.startswith('배열'))}(가장 큰 짝 {T[0][0]}) · 상품 4가지 미만 매대 {sum(1 for e in err if '4 미만' in e)} · 색만 다른 상품(층 전체) {len(warn)}",
     '', '## ChatGPT가 지킬 것',
     '- 가구 몸통·자리·매장 이름은 도면 그대로. 대표 색은 받침·선반 앞띠·뒤판에만 옅게.',
     '- 줄(선반·단) 높이와 빈틈은 표 그대로 — 매대마다 다름. 빈틈은 비워 둠(다른 매대 상품으로 채우지 않음).',
     '- 큰 가전 칸: 몸통은 입체, 앞면은 있는 그림(A01 냉장고·A02 세탁 탑·A03 오븐·식세기)을 씀. 문 여닫이 상태와 곁 물건 자리는 표대로 매대마다 다르게.',
     '- 매대 통째 그림은 쓰지 않음. 상품은 낱개 그림(새그림 장·칸) 또는 입체. 같은 상품 여러 개는 각도 ±6도, 앞뒤 2~3 cm.',
     '- 화면은 글자·상표 없는 빈 화면이나 9F_화면 그림. 가격표는 빈 흰 카드. 실제 상표·이름 금지.',
     '- 멀리서 쓰는 가벼운 모형도 매대마다 따로(같은 모형 되풀이 금지).',
     '- 부장 확인: 매장 이름 "삼성스토어"·"LG베스트샵"은 실제 상표지만 도면 이름이라 그대로 둠(상품에는 상표 0).',
     f'- 부장 확인: 새 그림 {len(sheets)}장은 합의 어림(층당 34~48장)보다 많음 — 줄이려면 단순한 상품(상자·판·선)을 입체로 돌리면 됨(자료의 표현 규칙 한 줄).',
     '- 벽 TV 칸(9곳)·TV 낮은 장·소파·낮은 탁자·러그는 상품 매대가 아니라서 이 표에서 뺌(화면 그림은 상품진열/목록/9F_화면.txt). 창고 랙·작업대(직원)도 뺌.', '']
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
