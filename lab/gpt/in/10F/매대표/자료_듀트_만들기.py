#!/usr/bin/env python3
"""10층 남은 상품 매장 4곳(페이지뜰·보리꼬순·꼬리구름 펫라운지·율솔마루) 매대표 — 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름.
본보기·방식 = D40(5층 꼴, 새 그림 많아야 3장). 자료 = 자료_10F_상품.txt(부장 목록 10F_상품.txt·10F_책등.txt에서 4매장) + 자료_곁물건.txt(전자피아노·악기 상자 단·기타 걸이·앞 유리 곁 물건).
도면 = ../도면/10F_v3_안.json(가구 자리·높이·매장 이름 그대로). 아트박스는 따로 끝남(가지 work-1f-table-1223 lab/gpt/in/10F/아트박스/).
쓰는 법: python3 매대표_만들기.py → 매대표.json · 매대표.md. D41 Duet 2026-12-23."""
import json, os, re, random, collections, sys

H = os.path.dirname(os.path.abspath(__file__))
FLOOR = '10F'
PLAN = sorted(f for f in os.listdir(H + '/../도면') if re.match(FLOOR + r'_v[\d.]+_안\.json$', f))[-1]
O = json.load(open(H + '/../도면/' + PLAN))['objs']

# ---------- 자료 읽기 ----------
G = []; st = None
for l in open(H + '/자료_10F_상품.txt', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '&': st = l[1:]; continue
    if l[0] == '@':
        w, k, n, per, how = l[1:].split('|')[:5]
        G.append(dict(매장=st, 무엇=w, 가구=k, 수=int(n), 하나에=int(per), 놓는법=how, 상품=[])); continue
    a, en = l.split('=', 1); p = a.split(',')
    if '|' in p[0]: p[0] = p[0].split('|', 1)[1]
    G[-1]['상품'].append(dict(이름=p[0].strip(), 색=p[1].strip(), 개수=int(p[2]), 영어=en.strip()))
G = [g for g in G if g['무엇'] != '주문 책(직원)']      # 부장 줄의 "페이지뜰 21 진열대"에 안 들어감(직원 책장)
POOL = collections.OrderedDict(); cur = None
for l in open(H + '/자료_곁물건.txt', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '@': cur = l[1:]; POOL[cur] = []; continue
    n, s_, e = l.split(' | '); POOL[cur].append(dict(이름=n, 모양=s_, 표현=e))
OTHER = {}
for l in open(H + '/다른층_상품이름.txt', encoding='utf-8'):
    if l[0] != '#': n, f = l.rstrip('\n').split('\t'); OTHER[n] = f

FV = {'E': [1, 0], 'W': [-1, 0], 'N': [0, 1], 'S': [0, -1]}
FX = collections.defaultdict(list)
for i, o in enumerate(O): FX[(o['room'], o.get('what'), o['kind'])].append(i)
# 도면에 무엇이 없는 상품 매대: 전자피아노 2·악기 상자 단 1(율솔마루) → 곁 물건으로 채움
G.append(dict(매장='율솔마루(취미·악기)', 무엇=None, 가구='piano', 수=2, 하나에=0, 놓는법='시연', 상품=[]))
G.append(dict(매장='율솔마루(취미·악기)', 무엇=None, 가구='case', 수=1, 하나에=0, 놓는법='상자 놓기', 상품=[]))
def pool_of(g):
    if g['가구'] == 'piano': return '피아노'
    if g['가구'] == 'case': return '악기상자'
    if g['가구'] == 'gui': return '악기곁'
    if g['가구'] == 'window': return '앞유리책' if '책' in g['무엇'] else '앞유리펫'
    return None
PL = {k: v[:] for k, v in POOL.items()}
M = []
for g in G:
    ids = FX.get((g['매장'], g['무엇'], g['가구']))
    assert ids and len(ids) == g['수'], (g['매장'], g['무엇'], g['가구'], ids)
    for j, i in enumerate(ids):
        o = O[i]; P = [dict(p) for p in g['상품'][j * g['하나에']:(j + 1) * g['하나에']]]
        for p in P: p['표현'] = '입체'; p['주인'] = False
        pl = pool_of(g)
        if g['가구'] == 'piano':
            c = PL['피아노'].pop(0); P.append(dict(이름=c['이름'], 색='', 개수=1, 영어='', 모양=c['모양'], 표현='입체', 주인=True, 곁무리=pl))
        need = max(0, 4 - len(P)) + (1 if g['가구'] == 'case' else 0)
        if g['가구'] == 'window': need = 3
        for _ in range(need):
            c = PL[pl].pop(len(PL[pl]) - 1 if g['가구'] != 'piano' else len(PL[pl]) - 1)
            P.append(dict(이름=c['이름'], 색='', 개수=1, 영어='', 모양=c['모양'], 표현='입체', 주인=False, 곁무리=pl))
        M.append(dict(도면번호=i, 매장=g['매장'], 무엇=g['무엇'] or {'piano': '전자피아노 시연', 'case': '악기 상자'}[g['가구']], 가구=g['가구'], 가구이름=o['label'], 자리=o['box'],
                      앞=FV.get(o.get('face'), [0, 1]), 높이=o.get('h'), 놓는법=g['놓는법'], 상품=P, 곁=pl))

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

MB = ['책등 꽉 채움', '책등에 표지 한 권 세움', '눕혀 쌓은 칸 섞음', '끝에 책 받침', '높이 순 정렬', '두 무리로 나눔']
MI = ['목 걸이 하나', '두 대 나란히 걸이', '받침에 세움', '비스듬 벽 걸이', '상자 위에 눕힘']
def arrange(m, R):
    P, k = m['상품'], m['가구']; rows = []; h = m['높이'] or 1.0
    if k == 'bookw':       # 책장 다섯~여섯 단 — 한 단 = 책등 한 묶음(남는 단은 일부러 비우거나 세운 표지 하나)
        nt = R.choice([5, 5, 6]); e = cuts(R, R.choice([.05, .1, .15, .22]), h - R.choice([.05, .1, .2, .3]), nt, .24)
        order = list(range(len(P))); R.shuffle(order); tiers = list(zip(e, e[1:])); R.shuffle(tiers)
        for (a_, b_), i in zip(tiers, order):
            rows.append(dict(면='앞', 아래=q(a_ + .02), 위=q(b_), 방식=R.choice(MB), 상품=[i], 빈틈=R.randint(5, 50)))
        rows.sort(key=lambda r: r['아래'])
        return rows
    if k == 'gui':         # 악기 벽: 긴 악기 걸이 + 아래 낮은 단
        inst = [i for i, p in enumerate(P) if p['영어']]; oth = [i for i, p in enumerate(P) if not p['영어']]
        n = len(inst); xs = sorted(R.sample([1.05, 1.15, 1.25, 1.35, 1.45, 1.55], min(n, 6)))
        for i, a_ in zip(inst, xs):
            rows.append(dict(면='앞', 아래=q(a_ - R.uniform(.55, .9)), 위=q(min(h, a_ + R.uniform(.3, .55))), 방식=R.choice(MI), 상품=[i], 빈틈=R.randint(10, 40)))
        if oth: rows.append(dict(면='앞', 아래=q(R.uniform(.05, .15)), 위=q(R.uniform(.3, .45)), 방식=R.choice(['아래 단 낱개', '아래 단 바구니', '바닥 받침']), 상품=oth, 빈틈=R.randint(20, 60)))
        return rows
    if k == 'piano':
        main = [i for i, p in enumerate(P) if p['주인']][0]
        rows.append(dict(면='앞', 아래=0.0, 위=h, 방식=R.choice(['건반 뚜껑 열어 둠', '악보 받침 세움', '의자 넣어 둠', '의자 빼 둠']), 상품=[main], 빈틈=0))
        sl = R.sample([('위', '악보 받침', h + .05, h + .35), ('위', '건반 왼끝', h - .02, h + .1), ('옆', '의자 위', .45, .6), ('옆', '옆 고리', .7, 1.0), ('앞', '발치', 0, .12)], len(P) - 1)
        for (f, nm, a_, b_), i in zip(sl, [i for i in range(len(P)) if i != main]):
            rows.append(dict(면=f, 아래=q(a_), 위=q(b_), 방식=nm + ' ' + R.choice(['하나 놓기', '비스듬히 기대기', '걸어 둠']), 상품=[i], 빈틈=R.randint(10, 50)))
        return rows
    if k in ('shelf', 'slim', 'case'):
        top = h - R.choice([0, .05, .12]); n = R.choice([3, 4, 4, 5, 5]) if len(P) >= 5 else R.choice([2, 3])
        e = cuts(R, R.choice([0.06, 0.12, 0.2]), top, n, 0.2 if k != 'case' else .15)
        for (a_, b_), ps in zip(zip(e, e[1:]), deal(R, P, range(n))):
            w = R.choice(MG + [m['놓는법']] + (['표지 보이게 한 권씩', '표지 둘 겹침'] if k == 'slim' else []))
            rows.append(dict(면='앞' if k != 'case' else R.choice(['앞', '위']), 아래=q(a_ + .03), 위=q(b_), 방식=w, 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    if k == 'window':
        n = R.choice([2, 3]); tiers = sorted(R.sample([0.0, 0.08, 0.15, 0.25, 0.35], n))
        for t, ps in zip(tiers, deal(R, P, range(n))):
            rows.append(dict(면='위', 아래=q(h + t), 위=q(h + t + R.uniform(.25, .6)), 방식=R.choice(['유리 안 낮은 단', '돌림판 위', '천 언덕 위', '받침 기둥 위', '바닥에 바로']), 상품=ps, 빈틈=R.randint(20, 60)))
        return rows
    if k == 'isle' and h >= 1.0:
        faces = ['앞', '뒤', '위']; R.shuffle(faces); sp = []
        for f in faces:
            if f == '위': sp.append((f, h, q(h + R.choice([.12, .2, .28]))))
            else:
                e = cuts(R, R.choice([.06, .12, .2]), h - .04, R.choice([1, 2, 2]), .26)
                for a_, b_ in zip(e, e[1:]): sp.append((f, a_, b_))
        for (f, a_, b_), ps in zip(sp, deal(R, P, sp)):
            rows.append(dict(면=f, 아래=q(a_), 위=q(b_), 방식=R.choice(MT + MG[:6] + [m['놓는법']]), 상품=ps, 빈틈=R.randint(5, 45)))
        return rows
    n = R.choice([2, 3, 3, 4]) if len(P) >= 4 else 2      # 평대·낮은 섬 윗면
    for ps in deal(R, P, range(n)):
        a_ = h + R.choice([0, 0, .05, .10, .18, .25]); rows.append(dict(면='위', 아래=q(a_), 위=q(a_ + R.uniform(.1, .4)), 방식=R.choice(MT + [m['놓는법']]), 상품=ps, 빈틈=R.randint(10, 50)))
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
for k, s in enumerate(by): PRE[s] = {'페이지뜰(서점)': 'P', '보리꼬순(반려동물 용품)': 'B', '꼬리구름 펫라운지(용품·미용)': 'K', '율솔마루(취미·악기)': 'Y'}[s]
for s, L in by.items():
    for j, m in enumerate(L, 1):
        m['번호'] = f'{PRE[s]}{j:02d}'
        for t, p in enumerate(m['상품'], 1): p['번호'] = f"{m['번호']}-{t}"
        for r in m['진열']: r['상품'] = [m['상품'][i]['번호'] for i in r['상품']]
import importlib.util as _u
_sp = _u.spec_from_file_location('꼴틀', H + '/매대표_꼴틀.py'); KT = _u.module_from_spec(_sp); _sp.loader.exec_module(KT)
GK = {'악기곁': '악기소품', '피아노': '악기소품', '악기상자': '악기상자', '앞유리책': '연출', '앞유리펫': '연출'}
for m in M:
    for p in m['상품']:
        p['주인몸통'] = m['가구'] == 'piano' and p.get('주인', False); p['원주인'] = p.pop('주인', False); p['도면품목'] = bool(p['영어'])
        p['색'] = [p['색']] if p['색'] else []; p['모양'] = p.get('모양', '') or ''; p['표현'] = '입체'
        if '곁무리' in p and not p['주인몸통']: p['꼴미리'] = GK[p['곁무리']]
def K_(w, d, h, g, how, tri, stack=False): return dict(크기=[w, d, h], 무리=g, 만드는법=how, 세모어림=tri, 쌓음=stack)
CFG = dict(층='10F', 그림머리='X',
  꼴={'책등묶음': K_(.86, .22, .26, '책', '책장 한 단 길이의 책등 줄 — 책 덩이 몇 개 + 책등 색띠 재질, 표지 한 권은 세움', 260), '책더미': K_(.2, .14, .12, '책', '눕혀 쌓은 책 더미', 60, True),
      '표지책': K_(.17, .025, .24, '책', '표지가 보이게 세운 한 권(표지는 무늬만, 글자 없음)', 30), '문고': K_(.11, .1, .17, '책', '작은 책 줄', 40), '엽서': K_(.15, .1, .2, '소', '꽂이·통에 든 작은 종이 물건', 120),
      '포대': K_(.35, .12, .5, '상', '큰 사료·모래 포대, 위 접힘', 80, True), '봉지': K_(.14, .05, .2, '상', '세운 지퍼 봉지', 40), '통': K_(.1, .1, .14, '병', '간식·영양제 통·병', 60), '병': K_(.07, .05, .2, '병', '샴푸·세제 병, 펌프 머리', 70),
      '장난감': K_(.12, .1, .1, '소', '공·인형·밧줄 장난감', 120), '줄': K_(.08, .03, .35, '걸', '걸이에 건 산책 줄·목줄·하네스', 80), '옷': K_(.22, .03, .3, '걸', '작은 옷걸이에 건 반려동물 옷', 80),
      '이동장': K_(.48, .32, .3, '상', '손잡이 있는 이동장·가방', 300), '방석': K_(.5, .4, .15, '천', '방석·집, 부푼 둘레', 200, True), '패드': K_(.4, .3, .12, '상', '납작 포장 묶음', 30, True),
      '그릇': K_(.16, .16, .06, '그', '반려동물 그릇, 넓은 바닥', 80, True), '빗': K_(.06, .02, .2, '걸', '고리에 건 빗·솔', 60), '수건': K_(.3, .2, .05, '천', '접은 수건', 60, True),
      '드라이어': K_(.25, .1, .25, '가', '거치대의 드라이어', 160), '미용도구': K_(.08, .04, .18, '소', '통에 꽂은 가위·발톱깎이', 60),
      '기타': K_(.4, .1, 1.0, '악', '세로로 건 기타 — 몸통·목·머리(줄 6가닥 선)', 900), '작은현악기': K_(.22, .08, .6, '악', '세로로 건 우쿨렐레·바이올린', 600),
      '관악기': K_(.1, .1, .65, '악', '받침에 세운 관악기', 500), '악보': K_(.23, .02, .3, '책', '표지 보이게 세운 악보', 30), '악기소품': K_(.1, .06, .12, '소', '줄 봉투·피크 통·조율기·받침', 80),
      '악기상자': K_(1.05, .4, .15, '상', '악기 단단한 상자·천 가방', 200), '연출': K_(.3, .3, .05, '소', '받침·연출 물건', 80), '모형': K_(.6, .45, .5, '상', '큰 모형(강아지 집·책 모형)', 400),
      '소품': K_(.12, .1, .12, '소', '손바닥 물건', 80), '가구몸통': K_(0, 0, 0, '몸', '전자피아노 몸통 — 건반·악보 받침·다리', 1500)},
  가구꼴={'bookw': '책등묶음', 'slim': '표지책'}, 이름먼저=True,
  규칙=[(r'이달의 책', '표지책'), (r'문고|사전', '문고'), (r'악보|합창|박자기|받침대', '악보'),
        (r'층쌓기|더미|계단쌓기|세트 상자|고전|양장|화보|도감|그림책|책$|책 |요리책|어린이책|과학책|역사책', '책더미'),
        (r'엽서|책갈피|카드|스티커|(^| )초( |$)|에코백|퍼즐|독서등', '엽서'),
        (r'통기타|클래식 기타|열두 줄 기타|작은 몸통 기타|전기기타|베이스 기타', '기타'), (r'우쿨렐레|바이올린|비올라|활 세', '작은현악기'),
        (r'플루트|클라리넷|색소폰|트럼펫|리코더|하모니카|오카리나', '관악기'), (r'기타 줄|줄 묶음|피크|카포|조율|스트랩|앰프|케이블|어깨끈|고리 셋', '악기소품'),
        (r'집 모형|개집|모형', '모형'), (r'포대|모래', '포대'), (r'이동장|이동 가방|배낭|가방|카시트|유모차|켄넬', '이동장'),
        (r'방석|쿠션|담요|침대|해먹|천막|지붕|( |^)집$', '방석'), (r'패드|기저귀|배변|물티슈', '패드'),
        (r'하네스|목줄|리드줄|산책 줄|목걸이|인식표|가슴줄', '줄'), (r'옷|우비|비옷|조끼|스웨터|패딩|신발|망토|원피스|재킷|멜빵|한복', '옷'),
        (r'그릇|급수|물통|식기|급식기|분수', '그릇'), (r'샴푸|린스|세제|탈취|분무기|목욕제|스프레이', '병'), (r'빗|브러시|솔|칫솔|갈퀴', '빗'),
        (r'수건|타월', '수건'), (r'드라이어(?!.*봉지)|노즐|말리는', '드라이어'), (r'가위|발톱|클리퍼|깎는|깎개|미용', '미용도구'),
        (r'영양제|캔|통$|통 |단지|병$', '통'), (r'간식|봉지|사료|껌|츄|육포|트릿|파우치|동결건조|알갱이', '봉지'),
        (r'장난감|공|인형|밧줄|낚싯대|긁|스크래처|터널|레이저|삑삑|원반|캣타워', '장난감')],
  기본꼴='소품', 하나만=('가구몸통', '기타', '작은현악기', '관악기', '모형', '악기상자', '이동장'),
  그림우선=[(r'통기타|클래식 기타|열두 줄|작은 몸통 기타|전기기타|베이스 기타', 4), (r'우쿨렐레|바이올린|비올라', 4), (r'표지책', 3)], 그림꼴포함=True,
  그림장=[('기타(세로로 긴 정면, 줄·구멍 보이게, 상표·머리 모양 흉내 없음)', 9, r'기타'), ('우쿨렐레·바이올린(세로 정면)', 9, r'우쿨렐레|바이올린|비올라'), ('책 표지(정면, 무늬만, 글자 없음)', 16, r'표지책')],
  받침=['바닥에 바로', '나무 단', '낮은 네모 단', '투명 단', '바구니', '고리'],
  돌림={'책': [0, 4, -4], '악': [0], '몸': [0], '걸': [0, 90]},
  보이는법={'책': '책등이 손님 쪽, 세운 표지 한 권은 뒤로 10도, 눕힌 더미는 위에서 45도', '소': '앞으로 12도 비탈, 작은 것은 받침·통 안', '상': '앞면이 손님 쪽, 쌓은 것은 1~2 cm 어긋',
            '병': '꼭 세움, 앞면이 손님 쪽', '걸': '걸이에 걸고 끝이 아래로, 앞 하나는 정면', '천': '접힌 등·부푼 둘레가 앞, 윗면이 보임', '그': '입구가 위, 포갠 것은 어긋나게',
            '가': '거치대에 앞면이 손님 쪽', '악': '세로로 걸거나 받침에 세움, 앞판이 손님 쪽, 목은 위', '몸': '도면 자리·방향 그대로, 표의 놓는 법대로'},
  설명='10층 남은 상품 매장 4곳(서점·반려동물 용품·펫라운지·악기) 매대표 — 아트박스는 따로. 가로 = 손님이 볼 때 왼쪽부터 m, 안쪽 = 손님 쪽 앞에서 안으로 m, 바닥·위 = 층 바닥에서 잰 상품의 높이 m, 돌림 = 위에서 볼 때 도는 각(시계 반대가 +), 개수 = 보이는 낱개. 도면품목 = 부장 목록(10F_상품.txt·10F_책등.txt)에 있던 상품',
  제목='10층 매대표 — 남은 상품 매장 4곳 (2026-12-23, D41, 5층 꼴)',
  머리='`매대표_만들기.py`(자료_10F_상품.txt·자료_곁물건.txt + 도면 10F_v3) + `매대표_꼴틀.py`(5층 꼴로 펼침·그림 고르기, 8·9층과 같은 틀)로 만듦. 고칠 때는 자료를 고치고 다시 돌림. 기계가 읽을 것은 `매대표.json`.',
  다르게=['벽 책장 12개는 부장 10F_책등.txt의 책등 묶음(한 단 = 한 묶음)을 상품으로 씀 — 한 책장 5단 = 상품 5가지. 직원 주문 책장 2개는 부장 줄의 "21 진열대"에 없어 뺌. 펫라운지 "예약 물건(직원)" 2개는 18에 들어 있어 넣음.',
          '목록의 "간식2·장난감2"는 도면 무엇 "간식·장난감"(isle·flat) 자리에 놓음.',
          '도면에 무엇이 없는 전자피아노 시연대 2·악기 상자 단 1(율솔마루)은 상품 매대로 보고 곁 물건(자료_곁물건.txt)으로 채움 — 피아노 몸통이 상품. 상품이 3가지뿐인 기타 벽 3개·앞 유리 3개에도 곁 물건을 더해 4가지 이상.',
          '게임(main lab/gpt/a26/src/unit10.js)의 이 4매장은 진열 앞면 되풀이 그림(10F/G01~G11·T01~T03)만 있고 상품 이름이 없어, 그 그림은 매대 통째 그림이라 상품에 안 씀(12/23 합의).',
          '반려동물 매장 우리·미용 탁자·욕조·의자·계산대·직원 랙은 상품 매대가 아니라 뺌.'],
  지킬것=['위에서 비스듬히 45~55도로 봄. 위와 앞이 함께 보이게 아래 "놓는 각도"대로. 병·통·관악기는 눕히지 않음.',
          '빈틈과 `일부러 비운 칸`은 그대로 비우고 다른 상품으로 채우지 않음.',
          '책장 한 단 = 책등 한 묶음: 책 덩이 몇 개를 높이·두께가 다르게 놓고 책등 색띠는 재질로(글자 없음). 묶음마다 색·권수·세운 표지가 달라 단끼리 같아 보이면 안 됨.',
          '악기는 이름대로 몸통 꼴(통기타·클래식·열두 줄·작은 몸통, 우쿨렐레 파인애플 몸통 등)을 다르게. 실제 회사 머리 모양·상표 흉내 없음.',
          '같은 상품 여러 개는 각도 ±5도, 앞뒤 1~2 cm를 바꿈. 포대·패드는 쌓을 때 1~2 cm 어긋.',
          '글자·상표 없음(사료 포대·간식 봉지 앞면도 그림 무늬만), 가격표는 빈 흰 카드.',
          '폰: 보이는 것만 낱개로. 책등 묶음은 한 단을 덩이 몇 개로 묶어 그림. 멀리서 쓰는 가벼운 모형도 매대마다 따로.',
          '새 그림은 표의 [X..] 상품에만 붙이고 나머지는 입체. 그림이 아직 없으면 단색 입체로 먼저 만들고 들어오면 끼움.'],
  검사글=lambda e: f"층 안 이름 겹침 {sum(1 for x in e if x.startswith('층 안'))} · 다른 층(아트박스 포함)과 이름 겹침 {sum(1 for x in e if x.startswith('다른 층'))} · 매장 안 대표 색 겹침 {sum(1 for x in e if '대표 색' in x)} · 상품 4가지 미만 매대 {sum(1 for x in e if '4 미만' in x)} · 색만 다른 상품 {sum(1 for x in e if x.startswith('색만'))}")
def _re(m, R):
    for p in m['상품']: p['주인'] = p['원주인']
    rows = arrange(m, R)
    for p in m['상품']: p.pop('주인')
    ids = [p['번호'] for p in m['상품']]
    for r in rows: r['상품'] = [ids[i] for i in r['상품']]
    return rows
CFG['다시배열'] = _re
sheets, err2, bad = KT.finish(H, M, by, err, CFG)
print('매대', len(M), '상품', len(A), '새 그림', len(sheets), [len(s['내용']) for s in sheets], '문제', err2[:12] or 0, len(err2))
