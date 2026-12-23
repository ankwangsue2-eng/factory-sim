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
import importlib.util as _u
_sp = _u.spec_from_file_location('상품틀', H + '/상품_만들기.py'); _m = _u.module_from_spec(_sp); _sp.loader.exec_module(_m)
SHP = sorted({s[0] for v in _m.CAT.values() for s in v['모양']}, key=len, reverse=True)
def shape_of(n): return next((x for x in SHP if n.endswith(x)), n)
_sp = _u.spec_from_file_location('꼴틀', H + '/매대표_꼴틀.py'); KT = _u.module_from_spec(_sp); _sp.loader.exec_module(KT)
for m in M:
    for p in m['상품']:
        p['주인몸통'] = p.pop('주인', False); p['색'] = [p['색']]; p['모양'] = ''; p['도면품목'] = False; p['표현'] = '입체'
def K_(w, d, h, g, how, tri, stack=False): return dict(크기=[w, d, h], 무리=g, 만드는법=how, 세모어림=tri, 쌓음=stack)
CFG = dict(층='8F', 그림머리='V',
  꼴={'접시': K_(.24, .24, .03, '접', '납작 원판 — 모양 글대로 굽·테·깊이', 120, True), '큰접시': K_(.4, .4, .05, '접', '큰 원판·받침 접시', 160, True),
      '볼': K_(.16, .16, .08, '그', '굽 있는 그릇', 140, True), '종지': K_(.09, .09, .03, '그', '작은 납작 그릇', 60, True),
      '컵': K_(.08, .08, .09, '그', '원통 컵, 손잡이 있으면 고리', 120), '찻잔': K_(.13, .13, .07, '그', '받침과 잔', 160), '주전자': K_(.2, .14, .16, '그', '몸통·주둥이·손잡이', 300),
      '유리잔': K_(.08, .08, .14, '유', '한 겹 투명 잔', 120), '냄비': K_(.32, .24, .16, '냄', '몸통·뚜껑·손잡이 둘', 320), '팬': K_(.28, .48, .06, '냄', '둥근 판·긴 손잡이', 220),
      '칼': K_(.05, .32, .02, '칼', '날과 손잡이', 60), '도구': K_(.07, .3, .03, '칼', '긴 자루와 머리', 60), '수저': K_(.04, .2, .01, '칼', '가는 막대 둘', 30),
      '도마': K_(.4, .25, .03, '판', '나무 판, 결 재질', 40, True), '견본': K_(.3, .2, .02, '판', '얇은 판·고리 묶음', 40, True),
      '갈이': K_(.06, .06, .2, '병', '높은 원통, 머리 둥글게', 100), '화병': K_(.13, .13, .25, '병', '목 있는 병', 160), '향': K_(.08, .08, .2, '병', '병과 막대 / 초 단지', 80),
      '가전': K_(.26, .3, .32, '가', '모서리 크게 둥근 네모, 앞면 점 다이얼', 300), '큰가전': K_(.48, .38, .3, '가', '네모 몸통, 앞 유리 문', 300),
      '이불': K_(.5, .4, .15, '천', '접은 이불, 칸 퀼팅 주름', 200, True), '담요': K_(.4, .3, .07, '천', '접은 천', 80, True), '수건': K_(.3, .2, .05, '천', '접은 수건', 60, True),
      '갠옷': K_(.27, .32, .04, '천', '개킨 옷, 접힌 등이 앞', 60, True), '베개': K_(.6, .4, .16, '베', '부푼 네모', 160, True), '쿠션': K_(.45, .45, .15, '베', '부푼 네모·둥근', 160),
      '건옷': K_(.44, .1, .9, '걸', '걸이에 건 옷', 200), '앞치마': K_(.3, .05, .6, '걸', '걸이에 건 앞치마·장갑', 100),
      '상자': K_(.3, .22, .1, '상', '뚜껑 상자', 30, True), '책': K_(.25, .18, .15, '상', '책 묶음·상자, 책등 단색', 40, True), '가방': K_(.5, .3, .3, '상', '천 가방·보관 가방', 120),
      '바구니': K_(.35, .25, .2, '상', '엮은 바구니', 300), '정리대': K_(.4, .25, .3, '상', '작은 선반·꽂이', 200), '작은가구': K_(.45, .4, .5, '상', '작은 나무 가구', 400),
      '등': K_(.3, .3, .55, '등', '받침·기둥·갓', 300), '소품': K_(.12, .1, .15, '소', '손바닥 물건', 120), '가구몸통': K_(0, 0, 0, '몸', '도면 가구 그대로(모양 이름대로 문·서랍·다리)', 1500)},
  규칙=[(r'(전자레인지|오븐|미니 오븐|스팀 오븐).*HERVINOX|HERVINOX.*(전자레인지|오븐)', '큰가전'), (r'HERVINOX', '가전'),
        (r'발받침|협탁|옷걸이 기둥|신발 의자|옆 탁자|작은 수레', '작은가구'), (r'견본|축소 모형', '견본'),
        (r'책|잡지|레코드|앨범|악보|사전|신문|퍼즐|보드게임|지도', '책'), (r'(바닥|탁상|벽|펜던트|책상|낮은|촛불 모양|기둥|갓|유리) 등|등$|팔 벽등', '등'),
        (r'앞치마|장갑|토시', '앞치마'), (r'셔츠|원피스|외투|코트|정장|블레이저|패딩|가디건|바지|트렌치|아이 옷', '건옷'), (r'니트|청바지|잠옷|양말|속옷|모자 둘|비니', '갠옷'),
        (r'베개|목 받침|눈 가리개|머리끈|수면 모자', '베개'), (r'쿠션|방석', '쿠션'), (r'이불|침대 덮개|홑이불|토퍼', '이불'),
        (r'담요|깔개|러너|매트|냅킨|행주|시트|커버|패드|가운|실내화', '담요'), (r'수건|손수건', '수건'),
        (r'가방|보관|압축', '가방'), (r'바구니', '바구니'), (r'선반|꽂이|정리대|받침대|컵받침|수세미 받침', '정리대'), (r'상자|선물|묶음 상자|함|세트', '상자'),
        (r'(지름 큰|대형|큰 받침|두 단|큰 나무 결).*접시|접시 탑|케이크', '큰접시'), (r'종지|수저받침|냅킨 고리', '종지'), (r'접시|쟁반', '접시'),
        (r'유리|위스키|와인|샴페인|맥주|금붕어', '유리잔'), (r'찻잔|녹차 잔', '찻잔'), (r'주전자|다관|숙우|드리퍼|서버|저그|원두 단지', '주전자'),
        (r'볼|대접|공기|사발|찬기|면기|그릇', '볼'), (r'컵|머그|잔', '컵'),
        (r'냄비|뚝배기|솥|수프 단지|곰솥|대야|시루|오븐 그릇|찜', '냄비'), (r'팬|웍|그릴|석쇠|크레페', '팬'),
        (r'칼|숫돌|손도끼', '칼'), (r'수저|포크|스푼|숟가락|젓가락|나이프|케이크 서버|수저통', '수저'),
        (r'뒤집개|국자|거품기|집게|주걱|건지개|체망|으깨개|강판|붓|계량|밀대|깔때기|병따개|다지개|가위|채칼|수세미', '도구'),
        (r'도마|치즈 판', '도마'), (r'갈이|절구|양념 통|양념 단지', '갈이'), (r'화병|항아리|물병|꽃|화분|선인장|몬스테라', '화병'),
        (r'디퓨저|향초|향|스프레이|양초|촛대|초 ', '향')],
  모양가르기=dict(꼴=('접시', '큰접시', '볼'), 굽=['굽 없음', '낮은 굽', '높은 굽', '세 발 굽'], 테=['테 없음', '좁은 테', '넓은 테', '말린 테', '두 겹 테'], 깊이=['납작', '얕음', '깊음']),
  모양낱말=shape_of,
  그림우선=[(r'(?<!책)책(?!상|장|받침)|잡지 더미|레코드판|앨범|악보|사전|신문|퍼즐 상자|보드게임|지도', 4), (r'액자', 4), (r'마른 꽃|꽃 다발|꽃 한 송이|누른 꽃|화분|선인장|몬스테라', 3), (r'과일 볼|바구니 과일|털실|양모 공', 3),
           (r'다마스커스|두드린 탄소강', 3), (r'견본|축소 모형', 3), (r'잡지 꽂이|새 조각|손 조각|지구본|모래시계', 2)],
  그림장=[('책·상자 겉(책등·표지는 무늬만, 글자 없음)', 9, r'(?<!책)책(?!상|장|받침)|잡지 더미|레코드판|앨범|악보|사전|신문|퍼즐 상자|보드게임|지도'), ('액자·꽃·화분(정면)', 9, r'액자|마른 꽃|꽃 다발|꽃 한 송이|누른 꽃|화분|선인장|몬스테라'),
         ('과일·털실·작은 조각(정면)', 9, r'과일 볼|바구니 과일|털실|양모 공|조각|지구본|모래시계'), ('칼 날 무늬(옆에서 납작하게)', 9, r'칼'), ('견본 판·고리(정면)', 9, r'견본|축소 모형')],
  받침=['바닥에 바로', '나무 단', '낮은 네모 단', '천 깐 단', '얇은 돌 판', '투명 단', '접시 받침대'],
  돌림={'접': [0, 6, -6], '그': [0, 12, -12, 20, -20], '몸': [0], '걸': [0, 90]}, 하나만=('가구몸통', '큰가전', '등', '작은가구', '가방', '정리대', '바구니'),
  보이는법={'접': '세워 받침에 기대면 앞으로 70~75도(테·굽·무늬가 보임), 눕혀 쌓으면 위에서 45도로 테가 층층이 보임', '그': '입구가 위, 손잡이는 오른쪽 앞 45도, 포갠 것은 1~2 cm 어긋나게',
            '유': '바로 세우거나 엎어 놓고 한 겹 유리, 빛 비침만', '냄': '뚜껑을 비껴 안쪽이 조금 보이게, 손잡이는 오른쪽 30도', '칼': '날·머리가 위로 비탈 30도 또는 자석 판에 세로, 날 끝은 안쪽',
            '판': '세워 기대 뒤로 15도, 결이 보임', '병': '꼭 세움(눕히지 않음), 앞면이 손님 쪽', '가': '앞면 점 다이얼이 손님 쪽, 뒤로 5도, 줄은 뒤로 감춤',
            '천': '접힌 등이 앞, 윗면이 보임, 쌓으면 위로 갈수록 1 cm씩 작게', '베': '세워 기대 부푼 면이 앞, 뒤로 15도', '걸': '어깨 윗선과 앞자락이 보임, 앞쪽 한 벌은 정면',
            '상': '앞면이 손님 쪽, 15도 돌림, 뚜껑 하나는 열어 안이 보임', '등': '세움, 갓이 위, 불빛은 빛나는 재질로만', '소': '앞으로 12도 비탈', '몸': '도면 자리·방향 그대로, 표의 놓는 법(돌림·문 열림)대로'},
  설명='8층 리빙 매대표 — 그릇·주방·주방 가전·침구·생활 소품·가구 8곳. 가로 = 손님이 볼 때 왼쪽부터 m, 안쪽 = 손님 쪽 앞에서 안으로 m, 바닥·위 = 층 바닥에서 잰 상품의 높이 m, 돌림 = 위에서 볼 때 도는 각(시계 반대가 +), 개수 = 보이는 낱개, 면 = 앞·뒤·위·안(장 안)·옆',
  제목='8층 매대표 — 리빙 8곳 (2026-12-23, D40: 5층 꼴로 다시 적고 새 그림 줄임)',
  머리='`상품_만들기.py`(브랜드 콘셉트 낱말 표 → `자료_8F_상품.txt`) + `매대표_만들기.py`(도면 v2.1) + `매대표_꼴틀.py`(5층 꼴로 펼침·그림 고르기)로 만듦. 고칠 때는 낱말 표를 고치고 다시 돌림. 기계가 읽을 것은 `매대표.json`. 상품 이름·매대 구성은 D38과 같음.',
  다르게=['8층은 부장 상품 목록이 없어 모든 상품을 브랜드 정체성 콘셉트(모양 × 재질 낱말 표)로 지음 → 표의 굵은 글씨(목록 상품) 0.',
          '그릇 매장 KILNMERE는 매대 64개라 같은 모양 낱말(예: 팔각 접시)이 여러 매대에 나옴 → 접시·볼마다 굽·테·깊이를 갈라 적어 같은 매장 안 모양 글이 같은 것 0.',
          '가구 매장(OAKSTEDT·BRYNKELD)은 가구 몸통 자체가 상품(꼴 가구몸통, 진열 첫 줄). 식탁 둘레 의자·낮은 탁자·침대 옆 탁자는 가구 장면의 짝이라 따로 적지 않음.',
          '있는 8층용 그림 9F/G04(접시 선반)·G05(냄비)·G06(이불)·T02(그릇 윗면)·10F/G08·T02는 매대 통째 그림이라 상품에 안 씀(12/23 합의). 재질 그림(15F/M·17F/M)은 그대로.',
          '매장 이름 "자주"는 실제 상표지만 도면 이름이라 그대로(상품에는 상표 0).'],
  지킬것=['위에서 비스듬히 45~55도로 봄. 위와 앞이 함께 보이게 아래 "놓는 각도"대로. 병·화병·갈이·디퓨저는 절대 눕히지 않음.',
          '빈틈과 `일부러 비운 칸`은 그대로 비우고 다른 상품으로 채우지 않음.',
          '상품은 꼴 몇 가지로 만들되 모양 이름·모양 글대로 테·굽·깊이·손잡이·뚜껑을 바꿈. 색만 바꾼 복사는 안 됨. 재질(유약·무쇠·오크·다운)은 재질 그림으로.',
          '같은 상품 여러 개는 각도 ±5도, 앞뒤 1~2 cm를 바꿈. 쌓은 접시·이불은 층마다 1~2 cm 어긋나게.',
          '매장 이름·업종·가구 몸통과 자리는 도면 그대로. 대표 색은 받침 천·선반 뒤판·앞띠(가구 매장은 러그 띠)에만 옅게.',
          '가구 몸통 상품은 모양 이름대로(세 문·미닫이·거울 문, 팔걸이 휜 것 등) 매대마다 다른 입체 — 같은 옷장·소파 되풀이 금지.',
          '글자·상표 없음, 가격표는 빈 흰 카드. 조명은 빛나는 재질로만. 유리는 한 겹.',
          '폰: 보이는 것만 낱개로, 가려진 재고는 안 만듦. 같은 꼴은 묶어 그리고 수저·작은 소품은 멀리서 덩어리 하나로. 멀리서 쓰는 가벼운 모형도 매대마다 따로.',
          '새 그림은 표의 [V..] 상품에만 붙이고 나머지는 입체. 그림이 아직 없으면 단색 입체로 먼저 만들고 들어오면 끼움.'],
  검사글=lambda e: f"층 안 이름 겹침 {sum(1 for x in e if x.startswith('층 안'))} · 다른 층과 이름 겹침 {sum(1 for x in e if x.startswith('다른 층'))} · 매장 안 대표 색 겹침 {sum(1 for x in e if '대표 색' in x)} · 상품 4가지 미만 매대 {sum(1 for x in e if '4 미만' in x)} · 색만 다른 상품 {sum(1 for x in e if x.startswith('색만'))}")
def _re(m, R):
    for p in m['상품']: p['주인'] = p['주인몸통']
    rows = arrange(m, R)
    for p in m['상품']: p.pop('주인')
    ids = [p['번호'] for p in m['상품']]
    for r in rows: r['상품'] = [ids[i] for i in r['상품']]
    return rows
CFG['다시배열'] = _re
sheets, err2, bad = KT.finish(H, M, by, err, CFG)
print('매대', len(M), '상품', len(A), '새 그림', len(sheets), [len(s['내용']) for s in sheets], '문제', err2[:8] or 0, len(err2))
