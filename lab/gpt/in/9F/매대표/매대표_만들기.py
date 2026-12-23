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
                          표현={'T': '입체', '3': '그림 3x3', '4': '그림 4x4'}[c['표현']], 주인=False, 곁무리=pl or '책상', 곁표현=c['표현']))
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
import importlib.util as _u
_sp = _u.spec_from_file_location('꼴틀', H + '/매대표_꼴틀.py'); KT = _u.module_from_spec(_sp); _sp.loader.exec_module(KT)
GK = {'냉장': '식품', '오븐식세기': '요리', '세탁': '빨래', '앞유리': '연출', '책상': '책상소품'}
for m in M:
    first = next((p for p in m['상품'] if p.get('주인')), None)
    for p in m['상품']:
        p['주인몸통'] = m['가구'] in ('fridge', 'wash') and p is first; p['원주인'] = p.pop('주인', False); p['도면품목'] = bool(p['영어']); p['색'] = [p['색']] if p['색'] else []
        p['모양'] = p.get('모양', '') or ''
        if p['표현'].startswith('있는 그림'): p['표현'] = '있는 그림 ' + p['표현'].split(' + ')[0][6:]
        else: p['표현'] = '입체'
        if '곁무리' in p:
            p['꼴미리'] = GK[p['곁무리']]
            if p['곁표현'] in '34' and p['곁무리'] in ('냉장', '오븐식세기', '세탁'): p['그림후보'] = 4 if p['곁무리'] != '세탁' else 2
def K_(w, d, h, g, how, tri, stack=False): return dict(크기=[w, d, h], 무리=g, 만드는법=how, 세모어림=tri, 쌓음=stack)
CFG = dict(층='9F', 그림머리='W',
  꼴={'폰': K_(.075, .01, .155, '판', '얇은 판, 화면 검정·둥근 모서리', 60), '태블릿': K_(.25, .01, .18, '판', '얇은 판, 화면 검정', 60), '케이스': K_(.08, .012, .16, '판', '폰 덮개, 뒤 구멍', 40),
      '노트북': K_(.32, .22, .22, '판', '열어 놓은 노트북, 화면 검정', 160), '모니터': K_(.55, .18, .42, '판', '화면과 받침', 120), '키보드': K_(.44, .14, .03, '판', '얇은 판, 자판 줄 재질', 60),
      '그림판': K_(.36, .24, .02, '판', '얇은 판과 펜', 50), '시계': K_(.045, .02, .05, '소', '작은 시계를 받침에 끼움', 60), '이어폰': K_(.06, .05, .03, '소', '열린 통과 귀 한 쌍', 60),
      '마우스': K_(.06, .11, .04, '소', '둥근 덩이', 40), '기기소': K_(.1, .1, .1, '기', '작은 둥근 네모 기기, 불빛 점 하나', 80), '스피커': K_(.12, .12, .2, '기', '원통·네모, 앞 천 재질', 100),
      '카메라': K_(.13, .08, .1, '기', '몸통과 렌즈 하나', 160), '렌즈': K_(.08, .08, .12, '병', '세운 원통, 앞 유리', 80), '헤드셋': K_(.18, .09, .2, '기', '머리띠와 귀 둘, 받침에 얹음', 120),
      '프린터': K_(.42, .36, .22, '기', '네모 몸통, 종이 나오는 틈', 120), '가전': K_(.26, .3, .32, '가', '둥근 네모 몸통, 앞 조작부', 300), '칫솔': K_(.05, .05, .22, '병', '세운 막대와 받침', 60),
      '드라이어': K_(.25, .1, .22, '가', '손잡이와 바람 통', 160), '막대청소기': K_(.25, .2, 1.15, '기', '긴 막대, 위 손잡이, 아래 솔 머리', 300), '로봇청소기': K_(.35, .35, .1, '가', '낮은 원판·네모', 160),
      '큰기기': K_(.3, .3, .7, '기', '세운 기둥 기기', 220), '선': K_(.1, .05, .12, '걸', '감은 선을 걸이에', 40), '가방': K_(.4, .1, .3, '상', '노트북 가방', 120),
      '상자': K_(.2, .15, .1, '상', '부품·필터 상자', 30, True), '견본': K_(.3, .2, .02, '판', '문 색·천 견본 판', 40, True), '도구': K_(.07, .3, .03, '칼', '긴 자루와 머리', 60),
      '식품': K_(.15, .12, .1, '식', '먹을 것 — 그림 칸이 있으면 그림, 없으면 단순 입체', 120), '요리': K_(.3, .22, .08, '식', '그릇·쟁반에 담은 요리', 160),
      '빨래': K_(.3, .2, .06, '천', '접은 천·병·바구니', 80, True), '연출': K_(.3, .3, .05, '소', '받침·연출 물건', 80), '책상소품': K_(.2, .15, .1, '소', '책상 위 물건', 80),
      '소품': K_(.12, .1, .12, '소', '손바닥 물건', 80), '가구몸통': K_(0, 0, 0, '몸', '큰 가전 몸통 — 앞면은 있는 그림 A01·A02·A03, 문 여닫이는 표대로', 1500)},
  규칙=[(r'헤드셋|헤드폰', '헤드셋'), (r'이어폰|이어버드', '이어폰'), (r'케이스|덮개|필름|그립|스트랩', '케이스'), (r'태블릿', '태블릿'), (r'폰|휴대폰', '폰'), (r'시계|밴드', '시계'),
        (r'노트북', '노트북'), (r'모니터|화면 받침', '모니터'), (r'키보드|자판', '키보드'), (r'그림 판|펜 태블릿', '그림판'), (r'마우스', '마우스'), (r'선풍기|서큘레이터', '큰기기'),
        (r'프린터|복합기', '프린터'), (r'카메라|캠코더|액션캠', '카메라'), (r'렌즈', '렌즈'), (r'스피커|사운드바', '스피커'), (r'충전|케이블|어댑터|멀티탭|(^| )선( |$)', '선'),
        (r'가방|파우치|배낭', '가방'), (r'필터|부품|저장|SSD|메모리|상자', '상자'), (r'견본', '견본'), (r'국자|뒤집개|집게|주걱|조리 도구|냄비|팬', '도구'),
        (r'막대 청소기|막대청소기|무선 청소기|손 청소기|청소기 밀어', '막대청소기'), (r'로봇청소기|로봇 청소기|걸레', '로봇청소기'),
        (r'공기청정기|선풍기|가습기|제습기|온풍기|서큘레이터', '큰기기'), (r'칫솔|면도|구강', '칫솔'), (r'드라이어|고데|다리미|스타일러', '드라이어'),
        (r'커피|분쇄|토스터|주전자|믹서|밥솥|에어프라이어|전자레인지|인덕션|그릴|블렌더|착즙|정수|오븐', '가전'),
        (r'허브|감지|센서|조명|전구|열쇠|도어|스위치|플러그|온도|공유기|웹캠|리모컨|게임|컨트롤러', '기기소')],
  기본꼴='소품', 그림우선=[(r'.', 0)],
  그림장=[('냉장고 안 먹을 것 1(정면, 살짝 위에서)', 9, r'식품'), ('냉장고 안 먹을 것 2', 9, r'식품'), ('냉장고 안 먹을 것 3', 9, r'식품'), ('냉장고 안 먹을 것 4', 9, r'식품'),
         ('오븐 요리(위에서 45도)', 9, r'요리'), ('세탁 곁 물건(정면)', 9, r'빨래')],
  받침=['바닥에 바로', '흰 아크릴 단', '낮은 네모 단', '비스듬 받침', '둥근 돌림판', '투명 단'],
  돌림={'판': [0, 6, -6, 10], '몸': [0]}, 하나만=('가구몸통', '프린터', '막대청소기', '큰기기', '모니터', '노트북'),
  보이는법={'판': '세워 받침에 뒤로 10~15도(화면은 검정·빈 화면), 눕힌 것은 위에서 45도', '소': '앞으로 12도 비탈, 작은 것은 받침 위', '기': '앞면이 손님 쪽, 뒤로 5도, 선은 뒤로 감춤',
            '병': '꼭 세움(눕히지 않음)', '가': '앞면 조작부가 손님 쪽, 15도 돌림', '걸': '걸이에 감아 걸고 끝이 아래로', '상': '앞면이 손님 쪽, 쌓은 것은 1 cm씩 어긋',
            '칼': '머리가 위로 걸이에 세로', '식': '냉장고·오븐 칸 안에서 앞이 보이게, 문 연 칸에만', '천': '접힌 등이 앞, 윗면이 보임', '몸': '도면 자리·방향 그대로, 문 여닫이·서랍은 표대로'},
  설명='9층 가전·테크 매대표 — 스마트홈·모바일·대형 가전·소형 가전·컴퓨터·체험관 8곳. 가로 = 손님이 볼 때 왼쪽부터 m, 안쪽 = 손님 쪽 앞에서 안으로 m, 바닥·위 = 층 바닥에서 잰 상품의 높이 m, 돌림 = 위에서 볼 때 도는 각(시계 반대가 +), 개수 = 보이는 낱개, 면 = 앞·뒤·위·안(가전 문 안)·옆. 도면품목 = 부장 상품 목록(9F_상품.txt)에 있던 상품',
  제목='9층 매대표 — 가전·테크 8곳 (2026-12-23, D40: 5층 꼴로 다시 적고 새 그림 줄임)',
  머리='`매대표_만들기.py`(자료_9F_상품.txt·자료_곁물건.txt + 도면 v2.1) + `매대표_꼴틀.py`(5층 꼴로 펼침·그림 고르기)로 만듦. 고칠 때는 자료를 고치고 다시 돌림. 기계가 읽을 것은 `매대표.json`. 상품 이름·매대 구성은 D37과 같음.',
  다르게=['큰 가전 칸(냉장고·오븐·식기세척기·세탁 탑·의류 관리기)은 가전 몸통 자체가 상품(꼴 가구몸통). 앞면은 있는 그림 A01·A02·A03, 문 여닫이와 곁 물건 자리는 매대마다 다름.',
          '상품이 1~3가지뿐인 매대(큰 가전·앞 유리·모니터·프린터·책상)에는 곁 물건(자료_곁물건.txt)을 더해 매대마다 4가지 이상.',
          '부장 목록에서 다른 매대와 색만 다르던 44가지는 모양이 다른 모델로 바꿈(자료 2번째 줄에 적음).',
          '벽 TV 칸 9곳·TV 낮은 장·소파·러그·창고 랙·작업대는 상품 매대가 아니라 뺌(화면 그림은 상품진열/목록/9F_화면.txt).',
          '매장 이름 "삼성스토어"·"LG베스트샵"은 실제 상표지만 도면 이름이라 그대로(상품에는 상표 0).'],
  지킬것=['위에서 비스듬히 45~55도로 봄. 위와 앞이 함께 보이게 아래 "놓는 각도"대로. 렌즈·칫솔·세운 기기는 눕히지 않음.',
          '빈틈과 `일부러 비운 칸`은 그대로 비우고 다른 상품으로 채우지 않음.',
          '상품은 꼴 몇 가지로 만들되 이름·모양대로 모서리·버튼·렌즈 수·손잡이를 바꿈. 색만 바꾼 복사는 안 됨.',
          '화면은 모두 검정 빈 화면(글자·아이콘·상표 없음). 9F_화면 그림은 벽 TV에만.',
          '같은 상품 여러 개는 각도 ±5도, 앞뒤 1~2 cm를 바꿈.',
          '큰 가전 몸통은 이름대로(문 수·서랍·손잡이·창) 매대마다 다른 입체, 앞면 그림은 A01·A02·A03을 몸통 크기에 맞춰 늘리지 말고 칸 나눔대로.',
          '글자·상표 없음, 가격표는 빈 흰 카드. 불빛은 빛나는 재질로만.',
          '폰: 보이는 것만 낱개로. 같은 꼴은 묶어 그리고 이어폰·시계 같은 작은 것은 멀리서 덩어리 하나로. 멀리서 쓰는 가벼운 모형도 매대마다 따로.',
          '새 그림은 표의 [W..] 상품에만 붙이고 나머지는 입체. 그림이 아직 없으면 단색 입체로 먼저 만들고 들어오면 끼움.'],
  검사글=lambda e: f"층 안 이름 겹침 {sum(1 for x in e if x.startswith('층 안'))} · 다른 층과 이름 겹침 {sum(1 for x in e if x.startswith('다른 층'))} · 매장 안 대표 색 겹침 {sum(1 for x in e if '대표 색' in x)} · 상품 4가지 미만 매대 {sum(1 for x in e if '4 미만' in x)} · 색만 다른 상품 {sum(1 for x in e if x.startswith('색만'))}")
def _re(m, R):
    for p in m['상품']: p['주인'] = p['원주인']
    rows = arrange(m, R)
    for p in m['상품']: p.pop('주인')
    ids = [p['번호'] for p in m['상품']]
    for r in rows: r['상품'] = [ids[i] for i in r['상품']]
    return rows
CFG['다시배열'] = _re
sheets, err2, bad = KT.finish(H, M, by, err, CFG)
print('매대', len(M), '상품', len(A), '새 그림', len(sheets), [len(s['내용']) for s in sheets], '문제', err2[:8] or 0, len(err2))
