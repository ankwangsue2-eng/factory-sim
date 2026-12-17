# 11·12층 하늘 미술관(안 A 확정) — 전시실 4곳 작품 자리 도면 (할일.md 13번, Duet3)
# 실행: python3 lab/gpt/duet3/2F14F/미술관.py
# 근거: docs/doan/미술관_전시안_1217.md · 평면 = 11F_12F_새안/새안.py 안 A · 작품 크기·자유 이용 = 미술관 공식 쪽(작품표 url 칸)
# 좌표 = 평면 m(x 동, y 북). 게임 X = 260 + x, Z = 18 - y. 방향 = 그림이 바라보는 쪽(동 0°, 북 90°).
import os, sys, json, math
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '11F_12F_새안')); sys.path.insert(0, H)
_argv = sys.argv; sys.argv = ['x']
import 새안 as S
sys.argv = _argv
R = S.R
from shapely.geometry import box, Point, LineString, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
plt.rcParams['axes.unicode_minus'] = False

FH = 4.2          # 층 사이 높이 [계산: 2개 층 통 천장 8.4 m ÷ 2]
CLR = 3.4         # 회랑 밑·작은 전시실 천장 높이 [추정: 층 사이 4.2 − 바닥판·보 0.8]
TOP2 = FH + CLR   # 12층 천장 = 11층 바닥에서 7.6 m [계산]
ROPE_D, ROPE_H = 0.6, 0.4
FACTS = {}
def fact(key, title, h, w, st, free, label, url, museum, mid, date, note=''):
    FACTS[key] = dict(제목=title, 세로cm=h, 가로cm=w, 크기=st, 자유이용=free, 표시=label, 주소=url, 소장=museum, 소장번호=mid, 연도=date, 비고=note)

# ───── 작품 정보 (미술관 공식 쪽에서 읽은 값. 못 읽은 크기는 같은 화첩 확인값으로 그리고 '추정')
CLE = 'https://openaccess-api.clevelandart.org/api/artworks/'; AIC = 'https://api.artic.edu/api/v1/artworks/'
MET = 'https://collectionapi.metmuseum.org/public/collection/v1/objects/'; NMK = 'https://www.museum.go.kr/site/main/relic/search/view?relicId='
fact('m_aga', '수련(아가판서스)', 201.3, 425.6, '확인', True, 'CC0', CLE + '1960.81', '클리블랜드 미술관', '1960.81', '1915~26년경')
fact('m_1906', '수련', 89.9, 94.1, '확인', True, 'Public Domain(CC0)', AIC + '16568', '시카고 미술관', '1933.1157 (API 16568)', '1906')
fact('m_1900', '수련 연못', 89.8, 101.0, '확인', True, 'Public Domain(CC0)', AIC + '87088', '시카고 미술관', 'API 87088', '1900')
fact('m_bridge', '일본식 다리', 81.3, 101.6, '확인', True, 'Public Domain (Open Access)', 'https://www.nga.gov/content/ngaweb/Collection/art-object-page.74796.html', '워싱턴 국립미술관', '1992.9.1', '1899')
fact('m_wheat', '건초 더미(여름의 끝)', 60.0, 100.5, '확인', True, 'CC0', 'https://www.artic.edu/artworks/64818/stacks-of-wheat-end-of-summer', '시카고 미술관', '1985.1103', '1890~91')
OUT = [  # 전시안에 있었지만 뺀 것
    dict(작품='모네 수련 연못 1917~19(시카고 1982.825)', 까닭='크기는 확인(130.2 × 201.9), 자유 이용 표시를 못 찾음 → 뺌', 주소='https://www.artic.edu/digital-publications/48/monet-paintings-and-drawings-at-the-art-institute-of-chicago'),
    dict(작품='모네 수련 1916~19(메트 437137)', 까닭='메트 쪽 isPublicDomain = false(자유 이용 아님) → 뺌', 주소=MET + '437137'),
    dict(작품='모네 수련 1919(메트 438008)', 까닭='메트 쪽 isPublicDomain = false(자유 이용 아님) → 뺌', 주소=MET + '438008'),
    dict(작품='정선 비로봉', 까닭='국립중앙박물관 공식 쪽에서 못 찾음 → 같은 화첩 「백천교」로 바꿈', 주소=''),
]
JS = 'https://www.museum.go.kr/site/main/relic/search/view?relicId='
fact('j_inwang', '인왕제색도', 79.2, 138.2, '확인(그림 크기로 봄 — 페이지에 228.0 × 156.6도 같이 있는데 꾸민 틀 크기로 봄)', True, '공공누리 제1유형(출처 표시)', JS + '36549667', '국립중앙박물관(이건희 기증)', '건희1', '1751')
for k, t, rid, st in (('j_danbal', '단발령에서 바라본 금강산', 1001, '못 찾음'), ('j_naesan', '금강내산총도', 999, '확인'), ('j_jangan', '장안사', 993, '못 찾음'),
                      ('j_bodeok', '보덕굴', 1000, '못 찾음'), ('j_chongseok', '총석정', 997, '못 찾음'), ('j_buljeong', '불정대', 990, '못 찾음'), ('j_baekcheon', '백천교', 996, '못 찾음')):
    fact(k, f'신묘년풍악도첩 중 「{t}」', 35.9, 37.0, st if st == '확인' else '못 찾음 → 같은 화첩 「금강내산총도」 35.9 × 37 확인값으로 그림(추정)', True, '공공누리 제1유형(출처 표시)', JS + str(rid), '국립중앙박물관', f'덕수903 (relicId {rid})', '1711')
KH = ['서당', '씨름', '무동', '논갈이', '활쏘기', '행상', '기와이기', '대장간', '노상과안', '점괘', '나룻배', '주막', '고누놀이', '빨래터', '우물가', '담배썰기', '자리짜기', '벼타작', '그림감상', '길쌈', '편자박기', '고기잡이', '산행', '점심', '장터길']
KSZ = {'서당': (26.9, 22.2, 552), '무동': (26.8, 22.7, 553), '행상': (27.7, 23.7, 39197)}
for t in KH:
    h, w, rid = KSZ.get(t, (27.0, 22.7, None))
    fact('k_' + t, f'단원풍속도첩 중 「{t}」' + ('(공식 제목: 춤추는 아이)' if t == '무동' else ''), h, w,
         '확인' if t in KSZ else '못 찾음 → 확인된 3장(서당·무동·행상) 크기 사이 값 27 × 22.7로 그림(추정)', True, '공공누리 제1유형(출처 표시, 화첩 페이지)',
         ('https://www.museum.go.kr/site/main/relic/treasure/view?relicId=' + str(rid)) if rid else JS + '3799', '국립중앙박물관', '본관6504', '18세기 후반')
for k, t, h, w, src, mid in (('g_cyp', '사이프러스가 있는 밀밭', 73.2, 93.4, 'met', '436535'), ('g_bed', '침실', 73.6, 92.3, 'aic', '28560'),
                             ('g_self', '자화상', 41.0, 32.5, 'aic', '80607'), ('g_straw', '밀짚모자를 쓴 자화상', 40.6, 31.8, 'met', '436532'),
                             ('g_iris', '붓꽃', 73.7, 92.1, 'met', '436528'), ('g_rose', '장미', 93.0, 74.0, 'met', '436534')):
    fact(k, t, h, w, '확인', True, 'Public Domain' + (' (Open Access)' if src == 'met' else '(CC0)'), (MET if src == 'met' else AIC) + mid,
         '메트로폴리탄 미술관' if src == 'met' else '시카고 미술관', mid, {'g_cyp': '1889', 'g_bed': '1889', 'g_self': '1887', 'g_straw': '1887', 'g_iris': '1890', 'g_rose': '1890'}[k])
ARTIST = dict(m='클로드 모네', j='겸재 정선', k='단원 김홍도', g='빈센트 반 고흐')

# ───── 방
PL = {fl: S.build('A', fl) for fl in (11, 12)}
ZZ = {fl: {z['id']: z for z in PL[fl]['zones']} for fl in PL}
def walls_of(g):
    p = orient(Polygon(g.exterior.coords).simplify(0.03)); c = list(p.exterior.coords); W = []
    for a, b in zip(c, c[1:]):
        L = math.dist(a, b)
        if L < 0.5: continue
        u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1], u[0])   # 왼쪽 = 방 안
        W.append(dict(a=a, b=b, L=L, u=u, n=n))
    return W
def side_name(n):
    ang = math.degrees(math.atan2(n[1], n[0])) % 360
    return {0: '서벽', 90: '남벽', 180: '동벽', 270: '북벽'}[int(round(ang / 90.0)) % 4 * 90]   # 안쪽이 동(+x)을 보면 서쪽 벽
def pick(W, side, near):
    c = [w for w in W if side_name(w['n']) == side]
    return min(c, key=lambda w: LineString([w['a'], w['b']]).distance(Point(near)))
def at(w, s, off=0.0): return (w['a'][0] + w['u'][0] * s + w['n'][0] * off, w['a'][1] + w['u'][1] * s + w['n'][1] * off)
def door_iv(w, doors):
    iv = []
    for d in doors:
        if not d: continue
        ln = LineString([w['a'], w['b']])
        if ln.distance(Point(d['x'], d['y'])) < 0.08 and abs(w['u'][0] * d['dx'] + w['u'][1] * d['dy']) > 0.9:
            s = ln.project(Point(d['x'], d['y'])); iv.append((s - d['w'] / 2 - 0.3, s + d['w'] / 2 + 0.3, '문'))
    return iv
def face_deg(n): return round(math.degrees(math.atan2(n[1], n[0])) % 360)

# ───── 벽에 걸기: 고정 자리 먼저, 나머지는 빈 칸마다 차례로 채우고 칸 가운데로 모음. 안 들어가면 뺌(그림 크기는 안 줄임)
def gap(a, b):
    if 'ext' in (a['t'], b['t']): return 1.0
    if max(a['w'], b['w']) >= 2.0: return 1.5
    return 1.0
def hang(w, items, doors, corner=0.5):
    blocked = door_iv(w, doors); log = dict(벽=None, 길이=round(w['L'], 2), 문=round(sum(b - a for a, b, _ in blocked), 2))
    lo, hi = corner, w['L'] - corner
    fixed = [it for it in items if 'at' in it]; rest = [it for it in items if 'at' not in it]
    placed = []
    for it in fixed:
        it['s'] = it['at'] if it['at'] >= 0 else w['L'] + it['at']; placed.append(it)
    def free():
        iv = [(lo, hi)]
        cut = [(a, b) for a, b, _ in blocked] + [(p['s'] - p['w'] / 2 - 0.0, p['s'] + p['w'] / 2) for p in placed]
        for a, b in cut:
            nv = []
            for x0, x1 in iv:
                if b <= x0 or a >= x1: nv.append((x0, x1)); continue
                if a > x0: nv.append((x0, a))
                if b < x1: nv.append((b, x1))
            iv = nv
        return iv
    dropped = []
    queue = list(rest)
    for x0, x1 in sorted(free(), key=lambda v: v[0]):
        if not queue: break
        # 칸 양 끝에 붙은 것과의 간격
        lft = [p for p in placed if abs((p['s'] + p['w'] / 2) - x0) < 1e-6]; rgt = [p for p in placed if abs((p['s'] - p['w'] / 2) - x1) < 1e-6]
        grp = []
        while queue:
            cand = grp + [queue[0]]
            need = sum(c['w'] for c in cand) + sum(gap(a, b) for a, b in zip(cand, cand[1:]))
            need += (gap(lft[0], cand[0]) if lft else 0) + (gap(cand[-1], rgt[0]) if rgt else 0)
            if need <= x1 - x0 + 1e-6: grp.append(queue.pop(0))
            else: break
        if not grp: continue
        tot = sum(c['w'] for c in grp) + sum(gap(a, b) for a, b in zip(grp, grp[1:]))
        l0 = x0 + (gap(lft[0], grp[0]) if lft else 0); r0 = x1 - (gap(grp[-1], rgt[0]) if rgt else 0)
        s = (l0 + r0) / 2 - tot / 2
        for i, c in enumerate(grp):
            if i: s += gap(grp[i - 1], c)
            c['s'] = s + c['w'] / 2; s += c['w']; placed.append(c)
    dropped = queue
    # 고정 자리 간격·문 겹침 검사
    pl = sorted(placed, key=lambda p: p['s']); bad = []
    for a, b in zip(pl, pl[1:]):
        g = (b['s'] - b['w'] / 2) - (a['s'] + a['w'] / 2)
        if g < gap(a, b) - 1e-3: bad.append(f"{a.get('no', a['t'])}–{b.get('no', b['t'])} 사이 {g:.2f} m(기준 {gap(a, b):.1f})")
    for p in pl:
        for a, b, _ in blocked:
            if p['s'] + p['w'] / 2 > a and p['s'] - p['w'] / 2 < b: bad.append(f"{p.get('no', p['t'])} 문 앞 겹침")
        if p['s'] - p['w'] / 2 < lo - 1e-6 or p['s'] + p['w'] / 2 > hi + 1e-6: bad.append(f"{p.get('no', p['t'])} 모서리 0.5 m 안")
    need = sum(p['w'] for p in pl) + sum(gap(a, b) for a, b in zip(pl, pl[1:]))
    log.update(쓸수있는길이=round(hi - lo - sum(min(b, hi) - max(a, lo) for a, b, _ in blocked if b > lo and a < hi), 2), 필요=round(need, 2),
               들어감=not dropped and not bad, 뺀것=[d.get('no', d['t']) for d in dropped], 문제=bad)
    return pl, log

# ───── 방마다 벽 계획
def art(key, kind='paint', bottom=None, center=1.5, **k):
    f = FACTS[key]; w = f['가로cm'] / 100; h = f['세로cm'] / 100
    frame = 0.08 if kind == 'paint' else 0.0
    return dict(t='art', key=key, kind=kind, w=round(w + 2 * frame, 3), aw=w, ah=h, bottom=bottom, center=center, **k)
def case(keys, center=1.45, leaf_gap=0.3, depth=0.6, **k):   # 벽 진열장(유리): 종이 그림 여러 장
    ws = [FACTS[x]['가로cm'] / 100 + 0.1 for x in keys]
    L = sum(ws) + leaf_gap * (len(keys) - 1) + 0.4
    return dict(t='case', keys=keys, w=round(L, 2), d=depth, center=center, leaf_gap=leaf_gap, ws=ws, **k)
def thing(t, w, h=None, **k): return dict(t=t, w=w, h=h, **k)

ROOMS = []
def room(fl, zid, theme, artist, wall_color, floor_color, lux, plans, center, extra=None):
    z = ZZ[fl][zid]; W = walls_of(z['g']); doors = [z.get('door'), z.get('door2')]
    ROOMS.append(dict(fl=fl, id=zid, z=z, W=W, doors=doors, theme=theme, artist=artist, wall=wall_color, floor=floor_color, lux=lux, plans=plans, center=center, extra=extra or {}))

# 11F-35 큰 전시실 서 — 모네
room(11, '11F-35', '모네, 물의 정원', 'm', '#DDE3E1', '#B79E7C', 200, [
    ('서벽', (8, 54), [art('m_1900', center=1.5, at=-1.3), art('m_aga', bottom=0.6, at=5.75)]),
    ('동벽', (17, 54), [thing('ext', 0.5, 0.8, at=7.78), art('m_1906', center=1.5, at=-1.9),
                        thing('thermo', 0.15, 0.15, at=-9.5)]),
    ('북벽', (12, 60.5), [thing('panel', 1.2, 2.0, at=6.6)]),   # 관람 길로 들어오는 북쪽 방화문 옆
    ('남벽', (12, 49), [art('m_bridge', center=1.5), art('m_wheat', center=1.5)]),   # 팀장 12/17: 공개 모네 2점 더 찾아 빈 벽 채움
], center=dict(bench=('round', 2.4)), extra=dict(cloth=5, hole=S.HOLE['W']))
# 11F-36 큰 전시실 동 — 정선
room(11, '11F-36', '우리 강산', 'j', '#3A3B3A', '#8C7B64', 50, [
    ('동벽', (72, 54), [case(['j_inwang'], center=1.45, depth=0.8, at=5.75)]),
    ('북벽', (67, 60.5), [case(['j_danbal', 'j_naesan', 'j_jangan'], at=-2.0)]),
    ('남벽', (67, 49), [case(['j_bodeok', 'j_chongseok', 'j_buljeong']), thing('ext', 0.5, 0.8, at=-0.9), thing('thermo', 0.15, 0.15, at=-2.4)]),
    ('서벽', (63, 54), [case(['j_baekcheon'], at=2.3), thing('panel', 1.2, 2.0, at=-2.4)]),
], center=dict(bench=('long', 2.0, 0.5)), extra=dict(proj=True, hole=S.HOLE['E']))
# 11F-31 작은 전시실 1 — 김홍도(벽 진열장 17장 + 가운데 진열대 2개 8장)
k = KH
room(11, '11F-31', '조선 사람들의 하루', 'k', '#EFE8D8', '#9B7B55', 50, [
    ('서벽', (4.05, 40), [case(['k_' + x for x in k[4:8]]), case(['k_' + x for x in k[0:2] + k[2:3]]), case(['k_' + x for x in k[8:11]])]),
    ('북벽', (6, 46), [case(['k_' + x for x in k[11:14]])]),
    ('동벽', (12, 40), [thing('panel', 1.2, 2.0, at=5.2), thing('ext', 0.5, 0.8, at=3.3)]),
    ('동벽', (8, 44), [case(['k_' + x for x in k[14:17]])]),
    ('남벽', (6, 35), [case(['k_' + x for x in k[17:18]]), thing('thermo', 0.15, 0.15)]),
    ('남벽', (10, 36.4), [case(['k_' + x for x in k[22:25]] + ['k_' + k[3]])]),   # 가운데 진열대 2개째가 보는 길 1.8 m로 안 들어가 이 벽으로
], center=dict(tables=[['k_' + x for x in k[18:22]]], bench2=('long', 1.2, 0.45)))
# 12F-31 작은 전시실 2 — 반 고흐
room(12, '12F-31', '반 고흐의 방', 'g', '#27364F', '#A58A62', 150, [
    ('서벽', (4.05, 40), [art('g_cyp'), art('g_bed', at=5.5), art('g_iris', at=-2.5)]),
    ('북벽', (6, 46), [art('g_self'), art('g_straw')]),
    ('남벽', (6, 35), [art('g_rose')]),
    ('동벽', (12, 40), [thing('panel', 1.2, 2.0, at=5.2), thing('ext', 0.5, 0.8, at=3.3)]),
    ('동벽', (8, 44), [thing('thermo', 0.15, 0.15)]),
], center=dict(bench=('long', 1.8, 0.5)))

# ───── 배치 계산
LETTER = dict(m='M', j='J', k='K', g='G')
def place_room(r):
    r['items'] = []; r['walllog'] = []; n = 0
    for side, near, items in r['plans']:
        w = pick(r['W'], side, near)
        for it in items:
            if it['t'] in ('art', 'case'): pass
        pl, log = hang(w, [dict(i) for i in items], r['doors'])
        log['벽'] = f"{side}({w['a'][0]:.2f},{w['a'][1]:.2f})→({w['b'][0]:.2f},{w['b'][1]:.2f})"
        for p in pl:
            p['wall'] = w; p['side'] = side
            r['items'].append(p)
        r['walllog'].append(log)
    # 번호: 벽을 따라(서→북→동→남 순 아님, 관람 순서 = 입구 정면부터 시계 방향) — 표와 도면 1:1
    cnt = 0
    for p in r['items']:
        if p['t'] == 'art':
            cnt += 1; p['no'] = f"{LETTER[r['artist']]}{cnt}"
        elif p['t'] == 'case':
            p['nos'] = []
            for kk in p['keys']:
                cnt += 1; p['nos'].append(f"{LETTER[r['artist']]}{cnt}")
    r['nart'] = cnt
for r in ROOMS: place_room(r)

# ───── 가운데 것(의자·진열대): 격자로 자리 찾기 — 벽 것 앞 1.8 m, 방 벽 1.2 m, 문 앞 1.5 m 비움, 서로 1.8 m
def front_poly(p):
    w = p['wall']; d = p.get('d', 0.08 if p['t'] == 'art' else 0.12)
    dd = d + (ROPE_D if (p['t'] == 'art') else 0.0)
    a = at(w, p['s'] - p['w'] / 2); b = at(w, p['s'] + p['w'] / 2); c = at(w, p['s'] + p['w'] / 2, dd); e = at(w, p['s'] - p['w'] / 2, dd)
    return Polygon([a, b, c, e])
def door_zone(d, g):
    out = []
    for sgn in (1, -1):
        c = Point(d['x'], d['y']).buffer(d['w'] / 2 + 0.75)
        out.append(c.intersection(g))
    return unary_union(out)
def find_center(r):
    g = r['z']['g']; wallstuff = unary_union([front_poly(p) for p in r['items'] if p['t'] in ('art', 'case')] or [Point(0, 0).buffer(0)])
    dz = unary_union([door_zone(d, g) for d in r['doors'] if d])
    want = []
    c = r['center']
    if 'bench' in c:
        b = c['bench']
        want.append(('의자', b))
    for t in c.get('tables', []): want.append(('진열대', ('table', 1.6, 0.8, t)))
    if 'bench2' in c: want.append(('의자', c['bench2']))
    got = []
    x0, y0, x1, y1 = g.bounds
    for nm, spec in want:
        best = None
        for ix in range(int((x1 - x0) / 0.1) + 1):
            for iy in range(int((y1 - y0) / 0.1) + 1):
                cx, cy = x0 + ix * 0.1, y0 + iy * 0.1
                for rot in ((0, 90) if spec[0] != 'round' else (0,)):
                    if spec[0] == 'round': fp = Point(cx, cy).buffer(spec[1] / 2, 32)
                    else:
                        L, D = spec[1], spec[2]
                        fp = box(cx - L / 2, cy - D / 2, cx + L / 2, cy + D / 2) if rot == 0 else box(cx - D / 2, cy - L / 2, cx + D / 2, cy + L / 2)
                    if not g.buffer(-1.2).contains(fp): continue
                    if fp.distance(wallstuff) < 1.8 - 1e-6: continue
                    if fp.intersects(dz): continue
                    if any(fp.distance(q['fp']) < 1.8 - 1e-6 for q in got): continue
                    if 'hole' in r['extra'] and nm == '의자':   # 큰 방 의자는 뚫린 곳 가운데(천 아래)
                        sc = -Point(cx, cy).distance(r['extra']['hole'].centroid)
                    else:
                        sc = -Point(cx, cy).distance(g.centroid) - (0.0 if nm == '의자' else 0.0)
                    if best is None or sc > best[0]: best = (sc, fp, rot, (cx, cy))
        if best: got.append(dict(n=nm, fp=best[1], rot=best[2], c=best[3], spec=spec))
        else: got.append(dict(n=nm, fp=None, spec=spec))
    r['centers'] = got
    # 진열대 안 작품 번호 이어 붙임
    cnt = r['nart']
    for q in got:
        if q['n'] == '진열대' and q['fp'] is not None:
            q['nos'] = []
            for kk in q['spec'][3]:
                cnt += 1; q['nos'].append(f"{LETTER[r['artist']]}{cnt}")
    r['nart'] = cnt
    # 휠체어 1.5 m 원이 들어가는 자리(벽 것·가운데 것 빼고)
    taken = unary_union([front_poly(p) for p in r['items']] + [q['fp'] for q in got if q['fp'] is not None])
    free = g.difference(taken).buffer(-0.75)
    r['wheel'] = (not free.is_empty, round(free.area, 1) if not free.is_empty else 0)
    # 지킴이 의자: 입구에서 먼 모서리 쪽 빈자리, 카메라 = 입구 맞은편 천장 모서리
    best = None
    for ix in range(int((x1 - x0) / 0.1) + 1):
        for iy in range(int((y1 - y0) / 0.1) + 1):
            p = Point(x0 + ix * 0.1, y0 + iy * 0.1); fp = p.buffer(0.3)
            if not g.buffer(-0.05).contains(fp) or fp.distance(taken) < 0.6 or fp.intersects(dz): continue
            d0 = min(p.distance(Point(d['x'], d['y'])) for d in r['doors'] if d)
            sc = -abs(d0 - 4.0) - 0.3 * g.exterior.distance(p)   # 문에서 4 m쯤, 벽에 붙어서 방 전체가 보이게
            if best is None or sc > best[0]: best = (sc, p)
    r['guard'] = best[1] if best else None
for r in ROOMS: find_center(r)

# ───── 작품표
def gx(x): return round(260 + x, 2)
def gz(y): return round(18 - y, 2)
def rows(r):
    out = []
    zbase = 0.0 if r['fl'] == 11 else FH
    for p in r['items']:
        w = p['wall']; fdeg = face_deg(w['n'])
        if p['t'] == 'art':
            f = FACTS[p['key']]; x, y = at(w, p['s'], 0.05)
            bot = p['bottom'] if p['bottom'] is not None else p['center'] - p['ah'] / 2
            lab = at(w, p['s'] - p['w'] / 2 - 0.25, 0.02)   # 보는 사람 오른쪽 = 벽 방향 반대
            out.append(dict(번호=p['no'], 방=r['id'], 작가=ARTIST[r['artist']], 제목=f['제목'], 연도=f['연도'], 세로cm=f['세로cm'], 가로cm=f['가로cm'], 크기=f['크기'],
                            소장=f['소장'], 소장번호=f['소장번호'], 자유이용=f['표시'], 주소=f['주소'], 거는법='벽(액자)', 벽=p['side'], 평면x=round(x, 2), 평면y=round(y, 2),
                            게임X=gx(x), 게임Z=gz(y), 아래끝m=round(bot, 2), 가운데m=round(bot + p['ah'] / 2, 2), 위끝m=round(bot + p['ah'], 2), 바닥기준=f"{r['fl']}층 바닥",
                            방향도=fdeg, 줄=f"앞 {ROPE_D} m, 높이 {ROPE_H} m", 조명=f"스포트 {2 if p['aw'] > 1.5 else 1}개 · {r['lux']} lx · 3000~3500K",
                            이름표=dict(x=round(lab[0], 2), y=round(lab[1], 2), 높이m=1.2, 크기='12 × 18 cm', 글='작가·제목·연도·크기·소장처 · 전시용 복제')))
        elif p['t'] == 'case':
            s0 = p['s'] - p['w'] / 2 + 0.2
            for kk, no, ww in zip(p['keys'], p['nos'], p['ws']):
                f = FACTS[kk]; sc = s0 + ww / 2; x, y = at(w, sc, p['d'] * 0.6); s0 += ww + p['leaf_gap']
                out.append(dict(번호=no, 방=r['id'], 작가=ARTIST[r['artist']], 제목=f['제목'], 연도=f['연도'], 세로cm=f['세로cm'], 가로cm=f['가로cm'], 크기=f['크기'],
                                소장=f['소장'], 소장번호=f['소장번호'], 자유이용=f['표시'], 주소=f['주소'], 거는법=f"벽 유리 진열장(길이 {p['w']} m, 깊이 {p['d']} m)", 벽=p['side'],
                                평면x=round(x, 2), 평면y=round(y, 2), 게임X=gx(x), 게임Z=gz(y), 아래끝m=round(p['center'] - f['세로cm'] / 200, 2), 가운데m=p['center'],
                                위끝m=round(p['center'] + f['세로cm'] / 200, 2), 바닥기준=f"{r['fl']}층 바닥", 방향도=fdeg, 줄='없음(유리 진열장)',
                                조명=f"진열장 안 조명 · {r['lux']} lx · 3000K", 이름표=dict(글='진열장 안 아래 띠, 작가·제목·연도·크기·소장처 · 전시용 복제')))
    for q in r['centers']:
        if q['n'] != '진열대' or q['fp'] is None: continue
        cx, cy = q['c']; keys = q['spec'][3]; L = q['spec'][1]
        for i, (kk, no) in enumerate(zip(keys, q['nos'])):
            f = FACTS[kk]; off = -L / 2 + L * (i + 0.5) / len(keys)
            x, y = (cx + off, cy) if q['rot'] == 0 else (cx, cy + off)
            out.append(dict(번호=no, 방=r['id'], 작가=ARTIST[r['artist']], 제목=f['제목'], 연도=f['연도'], 세로cm=f['세로cm'], 가로cm=f['가로cm'], 크기=f['크기'],
                            소장=f['소장'], 소장번호=f['소장번호'], 자유이용=f['표시'], 주소=f['주소'], 거는법='가운데 낮은 유리 진열대(1.6 × 0.8 m, 높이 0.9 m, 위판 15° 기울임)',
                            벽='가운데', 평면x=round(x, 2), 평면y=round(y, 2), 게임X=gx(x), 게임Z=gz(y), 아래끝m=0.9, 가운데m=0.95, 위끝m=1.0, 바닥기준=f"{r['fl']}층 바닥",
                            방향도='위(눕혀 진열)', 줄='없음(유리 진열대)', 조명=f"진열대 안 조명 · {r['lux']} lx", 이름표=dict(글='진열대 앞 띠, 작가·제목·연도·크기·소장처 · 전시용 복제')))
    return out

# ───── 검사
def checks(r):
    C = {}
    arts = [p for p in r['items'] if p['t'] in ('art', 'case')]
    C['벽 길이(문·소화기함 빼고)'] = (all(l['들어감'] for l in r['walllog']), '; '.join(f"{l['벽']} 쓸 수 있는 {l['쓸수있는길이']} m에 필요 {l['필요']} m" + (f" · 뺀 것 {l['뺀것']}" if l['뺀것'] else '') + (f" · {l['문제']}" if l['문제'] else '') for l in r['walllog'] if l['필요'] > 0))
    hi = max([(p['bottom'] if p['t'] == 'art' and p['bottom'] is not None else (p.get('center', 1.5) - (p.get('ah', 0.4) / 2))) + p.get('ah', 0.5) for p in arts] + [0])
    C['천장 밑에 들어감'] = (hi <= CLR - 0.3, f"가장 높은 위끝 {hi:.2f} m · 천장 {CLR} m[추정] − 조명 자리 0.3 m")
    ok = all(q['fp'] is not None for q in r['centers'])
    C['가운데 것 자리(보는 길 1.8 m)'] = (ok, ', '.join(f"{q['n']} {'O' if q['fp'] is not None else '자리 없음'}" for q in r['centers']))
    C['휠체어 1.5 m 도는 자리'] = (r['wheel'][0], f"1.5 m 원이 들어가는 바닥 {r['wheel'][1]} ㎡")
    exts = [p for p in r['items'] if p['t'] == 'ext']
    dmin = min([abs(e['s'] - a['s']) - (e['w'] + a['w']) / 2 for e in exts for a in arts if a['wall'] is e['wall']] + [99])
    C['소화기함–작품 1 m'] = (bool(exts) and dmin >= 1.0 - 1e-3, f"소화기함 {len(exts)}개 · 같은 벽 작품과 가장 가까운 {dmin:.2f} m" if dmin < 99 else f"소화기함 {len(exts)}개 · 같은 벽에 작품 없음")
    C['의자·지킴이·온습도계·카메라'] = (any(q['n'] == '의자' and q['fp'] is not None for q in r['centers']) and r['guard'] is not None and any(p['t']=='thermo' for p in r['items']), f"의자 {sum(q['n']=='의자' and q['fp'] is not None for q in r['centers'])} · 지킴이 1 · 온습도계 {sum(p['t']=='thermo' for p in r['items'])} · 카메라 1")
    C['그림 사이 1.0 m·큰 작품 옆 1.5 m'] = (not any(l['문제'] for l in r['walllog']), '모든 벽 간격 기준 지킴' if not any(l['문제'] for l in r['walllog']) else str([l['문제'] for l in r['walllog']]))
    return C

# ───── 그림
COLA = dict(m='#3f8f8a', j='#222222', k='#a0702a', g='#2b4a8f')
def draw_room_plan(ax, r, small=False):
    g = r['z']['g']
    R.pg(ax, g, fc=r['floor'] + '55', ec='k', lw=.8, zorder=10)
    for p in r['items']:
        w = p['wall']
        if p['t'] == 'art':
            a = at(w, p['s'] - p['w'] / 2, 0.06); b = at(w, p['s'] + p['w'] / 2, 0.06)
            ax.plot([a[0], b[0]], [a[1], b[1]], color=COLA[r['artist']], lw=4.5 if not small else 3, solid_capstyle='butt', zorder=12)
            ra = at(w, p['s'] - p['w'] / 2 - 0.2, ROPE_D); rb = at(w, p['s'] + p['w'] / 2 + 0.2, ROPE_D)
            ax.plot([ra[0], rb[0]], [ra[1], rb[1]], color='#b03030', lw=.8, ls=(0, (2, 1)), zorder=12)
            t = at(w, p['s'], 0.95)
            ax.text(t[0], t[1], p['no'], fontsize=8.5 if not small else 5, ha='center', va='center', fontweight='bold', color=COLA[r['artist']], zorder=14, bbox=dict(fc='white', ec='none', alpha=.8, pad=.2))
        elif p['t'] == 'case':
            fp = front_poly(p); R.pg(ax, fp, fc='#cfe8f5', ec='#1d5c80', lw=.8, zorder=12)
            s0 = p['s'] - p['w'] / 2 + 0.2
            for ww in p['ws']:
                a = at(w, s0, 0.08); b = at(w, s0 + ww - 0.1, 0.08); s0 += ww + p['leaf_gap']
                ax.plot([a[0], b[0]], [a[1], b[1]], color=COLA[r['artist']], lw=3, solid_capstyle='butt', zorder=13)
            t = at(w, p['s'], p['d'] + 0.4)
            lab = p['nos'][0] if len(p['nos']) == 1 else f"{p['nos'][0]}~{p['nos'][-1][1:]}"
            ax.text(t[0], t[1], lab, fontsize=8 if not small else 4.8, ha='center', va='center', fontweight='bold', color='#1d5c80', zorder=14, bbox=dict(fc='white', ec='none', alpha=.8, pad=.2))
        elif p['t'] in ('ext', 'panel', 'thermo'):
            fp_ = Polygon([at(w, p['s'] - p['w'] / 2), at(w, p['s'] + p['w'] / 2), at(w, p['s'] + p['w'] / 2, 0.2), at(w, p['s'] - p['w'] / 2, 0.2)])
            col = dict(ext='#e02020', panel='#6a6a6a', thermo='#2a9d3a')[p['t']]
            R.pg(ax, fp_, fc=col, ec='none', zorder=12)
            if not small:
                t = at(w, p['s'], 0.45)
                ax.text(t[0], t[1], dict(ext='소화기함', panel='글판', thermo='온습도')[p['t']], fontsize=6.5, ha='center', va='center', color=col, zorder=14)
    for q in r['centers']:
        if q['fp'] is None: continue
        R.pg(ax, q['fp'], fc='#e9d8b8' if q['n'] == '의자' else '#cfe8f5', ec='#5a4630' if q['n'] == '의자' else '#1d5c80', lw=.8, zorder=12)
        cx, cy = q['c']
        lab = '의자' if q['n'] == '의자' else f"{q['nos'][0]}~{q['nos'][-1][1:]}"
        if not small: ax.text(cx, cy, lab, fontsize=7.5, ha='center', va='center', zorder=14, fontweight='bold')
    if r['guard'] is not None:
        gp = r['guard']; ax.add_patch(Circle((gp.x, gp.y), 0.3, fc='#ffd27a', ec='#7a5200', lw=.7, zorder=13))
        ax.text(gp.x, gp.y, '지', fontsize=5, ha='center', va='center', zorder=14)
    # 카메라: 입구 맞은편 모서리
    x0, y0, x1, y1 = g.bounds; d = r['doors'][0]
    cam = (x0 + 0.3 if d['x'] > (x0 + x1) / 2 else x1 - 0.3, y1 - 0.3)
    ax.plot([cam[0]], [cam[1]], marker='s', ms=4, color='#333', zorder=14)
    r['cam'] = cam
    ex = r['extra']
    if ex.get('cloth'):
        h = ex['hole']; hx0, hy0, hx1, hy1 = h.bounds
        for i in range(ex['cloth']):
            yy = hy0 + (hy1 - hy0) * (i + 0.5) / ex['cloth']
            xs = [hx0 + 0.4 + k * 0.2 for k in range(int((hx1 - hx0 - 0.8) / 0.2) + 1)]
            ax.plot(xs, [yy + 0.18 * math.sin(k * 1.3 + i) for k in range(len(xs))], color='#5fb3ad' if i % 2 == 0 else '#a98fd0', lw=1.4, zorder=11.5)
        if not small: ax.text((hx0 + hx1) / 2, hy1 - 0.4, '천 5장(아래 끝 4.5 m)', fontsize=4.5, ha='center', color='#3f8f8a', zorder=14, bbox=dict(fc='white', ec='none', alpha=.8, pad=.2))
    if ex.get('proj'):
        ax.plot([71.95, 71.95], [51.8, 57.2], color='#d4a017', lw=2.2, zorder=11.6, ls=(0, (1, 1)))

ROUTE = {11: [(68, 38.6), (66, 42), (61, 48), (61, 55), (63, 55), (67, 55.5), (67.5, 60.5), (67.5, 62.3), (40, 63.7), (12.5, 62.3), (12.5, 60.5), (13.5, 56.5), (17, 55), (19, 52), (19, 44), (14, 39), (12, 38.2), (9, 38.6)],
         12: [(12, 38.2), (14, 39), (19, 44), (19, 52), (17, 55), (16.2, 55), (16.2, 59.6), (8.9, 59.6), (8.9, 49.9), (16.2, 49.9), (16.2, 54.0), (13.8, 60.5), (13.8, 62.3), (40, 63.7),
              (66.2, 62.3), (66.2, 60.5), (63.9, 59.6), (63.9, 49.9), (71.1, 49.9), (71.1, 59.6), (68.6, 59.6), (68.6, 62.3), (49.1, 64.5), (49.1, 66.5)]}
def floor_sheet(fl, path):
    P = PL[fl]; E = S.evac(P)
    fig = plt.figure(figsize=(10, 12.6))
    ax = fig.add_axes([0.0, 0.50, 1.0, 0.46])
    S.draw(ax, P, E, small=True)
    for r in ROOMS:
        if r['fl'] == fl: draw_room_plan(ax, r, small=True)
    if fl == 12:
        ax.plot([71.9, 71.9], [52.05, 57.45], color='#d4a017', lw=3.5, zorder=16)
        ax.text(70.3, 54.75, '인왕제색도\n확대 이미지', fontsize=5.5, ha='center', va='center', rotation=90, color='#7a5c00', zorder=16, bbox=dict(fc='white', ec='none', alpha=.85, pad=.2))
    xs, ys = zip(*ROUTE[fl])
    ax.plot(xs, ys, color='#7b2cbf', lw=1.8, ls=(0, (4, 2)), zorder=15, alpha=.9)
    for (a_, b_) in list(zip(ROUTE[fl], ROUTE[fl][1:]))[::3]:
        ax.annotate('', xy=b_, xytext=((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2), arrowprops=dict(arrowstyle='->', color='#7b2cbf', lw=1.3), zorder=15)
    ax.set_xlim(1, 79); ax.set_ylim(31, 79); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title({11: '11층 하늘 미술관(안 A 확정) — 작품 자리 한눈', 12: '12층 하늘 미술관(안 A 확정) — 고흐 방·회랑·수장고 한눈'}[fl], fontsize=14)
    rs = [r for r in ROOMS if r['fl'] == fl]
    boxes = {11: [[0.01, 0.08, 0.32, 0.38], [0.34, 0.08, 0.32, 0.38], [0.67, 0.08, 0.32, 0.38]], 12: [[0.01, 0.08, 0.40, 0.38]]}[fl]
    for r, bx in zip(rs, boxes):
        a2 = fig.add_axes(bx)
        g = r['z']['g']; x0, y0, x1, y1 = g.bounds
        R.pg(a2, P['cor'], fc='#ffe9a8', ec='none', zorder=1)
        for z in P['zones']: R.pg(a2, z['g'], fc='#eeeeee', ec='#999', lw=.5, zorder=2)
        draw_room_plan(a2, r)
        for d in r['doors']:
            if d: R.door_arc(a2, d, '#c00' if not d.get('fire') else '#d35400')
        if r['extra'].get('hole') is not None:
            R.pg(a2, r['extra']['hole'], fc='none', ec='#1f5fa8', lw=.9, ls=':', zorder=11)
        a2.set_xlim(x0 - 1.2, x1 + 1.2); a2.set_ylim(y0 - 0.8, y1 + 0.8); a2.set_aspect('equal'); a2.axis('off')
        a2.set_title(f"{r['id']} {r['theme']}\n{ARTIST[r['artist']]} · {r['nart']}점", fontsize=10)
    if fl == 12:
        a3 = fig.add_axes([0.44, 0.08, 0.55, 0.38]); a3.axis('off')
        t = ('12층 다른 방\n\n'
             '· 서·동 회랑(폭 1.8 m, 난간 1.2 m 이상): 아래 11층 모네·정선 방을 내려다봄\n'
             '· 동 회랑 동쪽 벽(11층 바닥에서 4.5~7.6 m): 정선 「인왕제색도」 확대 이미지\n'
             '   가로세로 비율 그대로, 높이 3.1 m × 폭 5.4 m [계산], "확대 이미지"라고 적음\n'
             '   → 12층 서쪽에서 정면, 11층 바닥에서는 윗부분만 보임 [계산]\n'
             '· 서 회랑 위: 모네 방 천 5장 매다는 자리(천 아래 끝 4.5 m)\n'
             '· 12F-32 작품 수장고: 걸이 레일 10줄 · 상자 선반 6 · 작업대 1 · 카드 문\n'
             '· 12F-33·34 빛 라운지: 새로 만든 빛 작품(작가 이름 안 붙임) · 긴 의자\n'
             '· 관람 길: 고흐 → 서 회랑 → 다리 → 동 회랑 → 빛 라운지 → 11층 아트숍·카페')
        a3.text(0.0, 0.95, t, fontsize=9, va='top')
    lg = ('굵은 색 선 = 벽에 건 그림(번호 = 작품표) · 하늘색 칸 = 유리 진열장 · 빨간 점선 = 그림 앞 줄(0.6 m 앞, 높이 0.4 m)\n'
          '"지" = 지킴이 의자 · 검은 네모 = 감시 카메라 · 빨강 = 소화기함 · 초록 = 온습도계 · 회색 = 소개 글판 · 파란 점선 = 12층까지 뚫린 곳\n'
          '노란 점선(정선 방 동쪽 벽) = 12층 벽의 「인왕제색도」 확대 이미지 자리 · 보라 점선 = 관람 길' + (' (매표 → 정선 → 북쪽 다리 → 모네 → 김홍도 → 12층)' if fl == 11 else ' (고흐 → 서 회랑 → 다리 → 동 회랑 → 빛 라운지 → 11층 아트숍·카페)') +
          '\n그림은 모두 미술관이 자유 이용으로 표시한 것만 · 이름표에 "전시용 복제" · 자유 이용 표시가 없는 모네 3점은 뺌(작품표_11F.json 뺀작품)')
    fig.text(0.02, 0.01, lg, fontsize=8, va='bottom')
    fig.savefig(path, dpi=160); plt.close(fig)

def person(ax, x, base=0.0):
    ax.add_patch(Circle((x, base + 1.58), 0.11, fc='#888', ec='none', zorder=5))
    ax.plot([x, x], [base + 0.85, base + 1.47], color='#888', lw=3, zorder=5)
    ax.plot([x - 0.12, x, x + 0.12], [base, base + 0.85, base], color='#888', lw=2.5, zorder=5)
    ax.text(x, base + 1.78, '사람 1.7 m', fontsize=5, ha='center', color='#666')

def elev_sheet(r, path):
    walls = [w for w in r['W'] if w['L'] >= 0.9]
    ROWS, cur, cl = [], [], 0.0
    for w in walls:
        if cur and cl + w['L'] > 13.5: ROWS.append(cur); cur, cl = [], 0.0
        cur.append(w); cl += w['L'] + 0.8
    if cur: ROWS.append(cur)
    ceil = CLR
    fig, axs = plt.subplots(len(ROWS), 1, figsize=(10, 2.5 * len(ROWS) + 0.6))
    axs = [axs] if len(ROWS) == 1 else list(axs)
    for ax, row in zip(axs, ROWS):
        x = 0.0
        for w in row:
            L = w['L']; side = side_name(w['n'])
            ax.add_patch(Rectangle((x, 0), L, ceil, fc=r['wall'], ec='#444', lw=.8, zorder=1))
            for a0_, b0_, _ in door_iv(w, r['doors']):
                a_, b_ = L - b0_, L - a0_
                ax.add_patch(Rectangle((x + a_ + 0.3, 0), b_ - a_ - 0.6, 2.4, fc='white', ec='#c00', lw=.8, zorder=2)); ax.text(x + (a_ + b_) / 2, 1.2, '문', ha='center', color='#c00', fontsize=8, zorder=3)
            ax.text(x + L / 2, -0.32 - (0.22 if L < 3 and (row.index(w) % 2) else 0), (f"{side} {L:.2f} m (평면 {w['b'][0]:.1f},{w['b'][1]:.1f} → {w['a'][0]:.1f},{w['a'][1]:.1f})" if L >= 3 else f"{side} {L:.1f} m"), ha='center', fontsize=6.5)
            for p0 in r['items']:
                if p0['wall'] is not w: continue
                p = dict(p0, s=L - p0['s'])
                if p['t'] == 'art':
                    bot = p['bottom'] if p['bottom'] is not None else p['center'] - p['ah'] / 2
                    ax.add_patch(Rectangle((x + p['s'] - p['w'] / 2, bot - 0.08), p['w'], p['ah'] + 0.16, fc='#d9c9a0', ec='#6b5a2a', lw=.6, zorder=3))
                    ax.add_patch(Rectangle((x + p['s'] - p['aw'] / 2, bot), p['aw'], p['ah'], fc=COLA[r['artist']], ec='none', alpha=.8, zorder=4))
                    ax.text(x + p['s'], bot + p['ah'] / 2, f"{p['no']}\n{FACTS[p['key']]['제목'][:9]}", ha='center', va='center', fontsize=6.5, color='white', zorder=5, fontweight='bold')
                    ax.add_patch(Rectangle((x + p['s'] + p['w'] / 2 + 0.19, 1.11), 0.12, 0.18, fc='white', ec='#333', lw=.4, zorder=5))
                    ax.plot([x + p['s'] - p['w'] / 2 - 0.2, x + p['s'] + p['w'] / 2 + 0.2], [ROPE_H, ROPE_H], color='#b03030', lw=1.2, zorder=6)
                    for k in range(2 if p['aw'] > 1.5 else 1):
                        sx = x + p['s'] + (0 if p['aw'] <= 1.5 else (-p['aw'] / 4 if k == 0 else p['aw'] / 4))
                        ax.plot([sx], [ceil - 0.1], marker='v', ms=5, color='#e0a800', zorder=6)
                elif p['t'] == 'case':
                    ax.add_patch(Rectangle((x + p['s'] - p['w'] / 2, 0), p['w'], 0.95, fc='#8c7b64', ec='#444', lw=.5, zorder=3))
                    ax.add_patch(Rectangle((x + p['s'] - p['w'] / 2, 0.95), p['w'], 1.25, fc='#e6f3fa', ec='#1d5c80', lw=.6, alpha=.9, zorder=3))
                    s0 = p['s'] - p['w'] / 2 + 0.2
                    for kk, no, ww in reversed(list(zip(p['keys'], p['nos'], p['ws']))):
                        f = FACTS[kk]; hh = f['세로cm'] / 100; aw = f['가로cm'] / 100
                        ax.add_patch(Rectangle((x + s0 + 0.05, p['center'] - hh / 2), aw, hh, fc=COLA[r['artist']], ec='none', alpha=.85, zorder=4))
                        ax.text(x + s0 + ww / 2, p['center'] - hh / 2 - 0.14, no, ha='center', fontsize=6, zorder=5, fontweight='bold')
                        s0 += ww + p['leaf_gap']
                elif p['t'] in ('ext', 'panel', 'thermo'):
                    col = dict(ext='#e02020', panel='#6a6a6a', thermo='#2a9d3a')[p['t']]
                    y0_, hh = dict(ext=(0.9, 0.8), panel=(0.6, 2.0), thermo=(1.5, 0.15))[p['t']]
                    ax.add_patch(Rectangle((x + p['s'] - p['w'] / 2, y0_), p['w'], hh, fc=col, ec='none', zorder=4, alpha=.85))
                    ax.text(x + p['s'], y0_ + hh + 0.08, dict(ext='소화기함', panel='소개 글판', thermo='온습도계')[p['t']], fontsize=6, ha='center', color=col)
            x += L + 0.8
        person(ax, -0.6)
        ax.axhline(1.5, color='#999', lw=.5, ls=':'); ax.text(-1.5, 1.5, '1.5 m', fontsize=6.5, va='center', color='#666')
        ax.axhline(ceil, color='#666', lw=.6, ls='--'); ax.text(-1.5, ceil, f'천장 {ceil} m', fontsize=6.5, va='center', color='#444')
        ax.set_xlim(-1.7, 14.2); ax.set_ylim(-0.6, ceil + 0.3); ax.set_aspect('equal'); ax.axis('off')
    sub = '이 방 벽은 모두 12층 회랑(폭 1.8 m) 밑 = 한 층 높이. 가운데 뚫린 곳만 8.4 m. ' if r['extra'].get('hole') is not None else ''
    fig.suptitle(f"{r['id']} {r['theme']}({ARTIST[r['artist']]}) — 벽 펼친 그림(방 안에서 벽을 보고 선 모습)", fontsize=12)
    fig.text(0.01, 0.005, sub + '그림 가운데 1.5 m · 노랑 ▼ = 스포트 · 빨간 선 = 줄(높이 0.4 m) · 흰 네모 = 이름표(높이 1.2 m) · 하늘색 = 유리 진열장 · 번호 = 작품표', fontsize=7)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.94, bottom=0.04, hspace=0.15)
    fig.savefig(path, dpi=160); plt.close(fig)

# ───── 실행
if __name__ == '__main__':
    import shutil
    OUTD = {11: os.path.join(H, '11F'), 12: os.path.join(H, '12F')}
    os.makedirs(OUTD[12], exist_ok=True)
    # 1. 안 A로 덮어쓰기
    for fl in (11, 12):
        src = os.path.join(H, '11F_12F_새안', f'안A_{fl}층.json'); dst = os.path.join(OUTD[fl], f'plan_{fl}F.json')
        d = json.load(open(src, encoding='utf-8'))
        for z in d['zones']:
            if z['id'] == '11F-31': z['what'] = '김홍도 25점: 벽 유리 진열장 21점 · 가운데 진열대 1(4점) · 의자 1 (작품표_11F.json)'
        d['status'] = '확정(광수 12/17 20:48 "미술관만 딱 하면 끝나겠다", 할일.md 13번) — 안 B는 11F_12F_새안/에 기록만'
        json.dump(dict(plan=d), open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        shutil.copy(os.path.join(H, '11F_12F_새안', f'안A_{fl}층.png'), os.path.join(OUTD[fl], f'{fl}F_평면_공간번호.png'))
    ALL = {11: [], 12: []}; CH = {}
    CHG = {'11F-35': ['수련 연못 1917~19·수련 1916~19·수련 1919 3점 뺌(자유 이용 표시 없음/못 찾음) → 공개 모네 2점(일본식 다리·건초 더미)을 남쪽 벽에', '소개 글판 = 관람 길로 들어오는 북쪽 방화문 옆'],
           '11F-36': ['비로봉 못 찾음 → 같은 화첩 「백천교」로 바꿈', '낱장 6장 크기는 1장만 확인, 나머지는 같은 화첩 값(추정)'],
           '11F-31': ['전시안 = 벽 17 + 가운데 진열대 2(8점). 가운데 진열대 2개째는 벽 것 앞 1.8 m 보는 길을 지키면 자리가 없음(격자 0.1 m로 다 찾아봄) → 4장을 남쪽 벽 진열장으로: 벽 21 + 가운데 1(4점) = 25점 그대로', '낱장 크기는 3장만 확인, 나머지 22장은 그 사이 값(추정)'],
           '12F-31': []}
    for r in ROOMS:
        ALL[r['fl']] += rows(r); CH[r['id']] = checks(r)
        elev_sheet(r, os.path.join(OUTD[r['fl']], f"{r['id']}_벽펼침.png"))
    for fl in (11, 12):
        floor_sheet(fl, os.path.join(OUTD[fl], f'{fl}F_미술관_한눈.png'))
        rs = [r for r in ROOMS if r['fl'] == fl]
        js = dict(층=f'{fl}F', 쓰임='하늘 미술관(안 A 확정)', 작품=ALL[fl], 뺀작품=OUT if fl == 11 else [],
                  방=[dict(id=r['id'], 주제=r['theme'], 작가=ARTIST[r['artist']], 벽색=r['wall'], 바닥색=r['floor'], 밝기lx=r['lux'], 작품수=r['nart'],
                          벽검사=r['walllog'], 전시안과다른점=CHG.get(r['id'], []), 가운데=[dict(n=q['n'], 자리=None if q['fp'] is None else [round(v, 2) for v in q['c']]) for q in r['centers']],
                          지킴이=None if r['guard'] is None else [round(r['guard'].x, 2), round(r['guard'].y, 2)], 카메라=[round(v, 2) for v in r.get('cam', (0, 0))],
                          검사={k: [v[0], v[1]] for k, v in CH[r['id']].items()}) for r in rs],
                  기준=dict(층사이높이=f'{FH} m [계산]', 회랑밑천장=f'{CLR} m [추정]', 줄=f'그림 앞 {ROPE_D} m · 높이 {ROPE_H} m', 이름표='12 × 18 cm · 높이 1.2 m · 그림 오른쪽',
                          간격='그림 사이 1.0 m 이상, 큰 작품(폭 2 m 이상) 옆 1.5 m, 소화기함–작품 1 m', 보는길='벽 것 앞(줄 포함)에서 가운데 것까지 1.8 m 이상'))
        json.dump(js, open(os.path.join(OUTD[fl], f'작품표_{fl}F.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(fl, '작품', len(ALL[fl]))
    for r in ROOMS:
        print(r['id'], r['theme'], '작품', r['nart'], {k: v[0] for k, v in CH[r['id']].items()})
        for l in r['walllog']:
            if l['필요'] > 0 or l['뺀것'] or l['문제']: print('   ', l)
        print('   가운데', [(q['n'], q['fp'] is not None, q.get('c')) for q in r['centers']], '지킴이', r['guard'])
    pickle_out = dict(ALL=ALL, CH=CH, OUT=OUT)
    json.dump(pickle_out, open('/tmp/미술관_out.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
