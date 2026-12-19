# 11·12층 2층짜리 미술관(안 C, 광수 12/18 20:28) — 작품 자리 도면·걸 수 있는 수 (할일.md 13번, Duet3 → 부계정 12/18)
# 12/18 20:28 바뀜: 안 A(층마다 따로) → 안 C(안 계단 2곳으로 11↔12층 한 바퀴, 서쪽 큰 방 = 11·12층 통째 미디어아트관, 매표 = 입구 카운터 한 곳).
#   옛 모네 방(11F-35)은 미디어아트관이 되어 모네 5점은 11F-32(입구·전시실)로 옮김 — 작품 고르기는 다른 쪽이 함, 여기선 자리·수만.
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
def fact(key, title, h, w, st, free, label, url, museum, mid, date, note='', artist=None, img=None):
    FACTS[key] = dict(제목=title, 세로cm=h, 가로cm=w, 크기=st, 자유이용=free, 표시=label, 주소=url, 소장=museum, 소장번호=mid, 연도=date, 비고=note, 작가=artist, 그림=img)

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
    dict(작품='모네 수련 연못 1900(시카고 87088)', 까닭='시카고 주소 → 같은 작가·같은 묶음 새 작품으로 바꿈(Duet D2 12/19)', 주소=AIC + '87088'),
    dict(작품='모네 수련 1906(시카고 16568)', 까닭='시카고 주소 → 바꿈(Duet D2 12/19)', 주소=AIC + '16568'),
    dict(작품='모네 건초 더미(여름의 끝)(시카고 1985.1103)', 까닭='시카고 주소 → 바꿈(Duet D2 12/19)', 주소='https://www.artic.edu/artworks/64818/stacks-of-wheat-end-of-summer'),
    dict(작품='고흐 침실(시카고 28560)', 까닭='시카고 주소 → 고흐 새 작품으로 바꿈(Duet D2 12/19)', 주소=AIC + '28560'),
    dict(작품='고흐 자화상 1887(시카고 80607)', 까닭='시카고 주소 → 바꿈(Duet D2 12/19)', 주소=AIC + '80607'),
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

# ───── 새 작품 후보 65(제미나이 12/18 → 부장이 장변 2048px로 내려받음 12/19, 작품/목록.csv) — Duet D2(12/19): 확인 통과한 것만 씀
import csv as _csv
_MUS = {'메트': ('메트로폴리탄 미술관', 'Public Domain (Open Access)'), '클리블랜드': ('클리블랜드 미술관', 'CC0'),
        '워싱턴 NGA': ('워싱턴 국립미술관', 'Open Access (Public Domain)'), '국립중앙박물관': ('국립중앙박물관', '공공누리 제1유형(출처 표시)')}
NEWX = {32: '그림 파일이 초상이 아니라 옷 사진(자료 사진) — 작품 그림 아님', 33: '그림 파일이 화첩 표지와 색표 사진 — 그림 면 아님',
        34: '그림 파일이 틀에 든 기록 사진 + 색표 — 그림만 따로 없음', 35: '그림 아래 색표가 같이 찍힌 기록 사진',
        31: '실제 크기 미기재 — 걸 크기를 못 정함', 38: '실제 크기 미기재 — 걸 크기를 못 정함'}
NEWROW = {}
def _load_new():
    md = os.path.join(H, '미술관_새작품후보_65.md'); cs = os.path.join(H, '작품', '목록.csv')
    files = {int(r['번호']): r['파일 이름'] for r in _csv.DictReader(open(cs, encoding='utf-8-sig'))}
    for l in open(md, encoding='utf-8'):
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) != 10 or not c[0].isdigit(): continue
        n = int(c[0]); NEWROW[n] = c
        if n in NEWX: continue
        hh, ww = [float(v) for v in c[6].split('×')]
        mus, lab = _MUS[c[5]]
        fact('n%02d' % n, c[3], hh, ww, '확인(후보표 크기)', True, lab, c[8], mus, c[8].rstrip('/').split('/')[-1].split('=')[-1], c[4],
             artist=files[n].split('_')[1], img='작품/' + files[n])
_load_new()
ARTIST = dict(m='클로드 모네', j='겸재 정선', k='단원 김홍도', g='빈센트 반 고흐', i='인상파(여러 작가)', f='꽃·정물(여러 작가)')

# ───── 방
OPT = 'C'
PL = {fl: S.build(OPT, fl) for fl in (11, 12)}
STAIR = {fl: {t['id']: t for t in PL[fl]['inner']} for fl in PL}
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
    ex = dict(extra or {})
    tk = [t for t in S.tickets(fl) if t['zid'] == zid]   # 방마다 매표(광수 12/18 21:15)
    ex['counter'] = bool(tk); ex['tickets'] = tk
    ost = [t['g'] for t in PL[fl]['inner'] if t['g'].intersects(z['g'])]
    ocs = [g_ for t in tk for g_ in (t['counter'], t['staff'])]; oq = [t['queue'] for t in tk]
    obst = ost + ocs + oq
    ROOMS.append(dict(fl=fl, id=zid, z=z, W=W, doors=doors, theme=theme, artist=artist, wall=wall_color, floor=floor_color, lux=lux, plans=plans, center=center, extra=ex,
                      obst=unary_union(obst) if obst else None, ost=unary_union(ost) if ost else None, ocs=unary_union(ocs) if ocs else None, oq=unary_union(oq) if oq else None))

# 11F-32 작은 전시실 3(동) — 모네(옛 11F-35에서 옮김). 매표대 = 입구 문 안(S.TICKETS)
# Duet D2(12/19): 시카고 주소 3점(수련 연못·수련·건초 더미) → 모네 「봄꽃」 + 같은 물·풍경 인상파(피사로·시슬레·세잔·카유보트) — ⑤ 모네는 미디어아트관
room(11, '11F-32', '모네와 인상파의 물·풍경', 'm', '#DDE3E1', '#B79E7C', 200, [
    ('동벽', (76, 40), [art('m_aga', bottom=0.6), art('n13'), art('n52')]),
    ('서벽', (72, 44), [art('n09'), art('n12')]),
    ('남벽', (74, 35), [art('m_bridge', center=1.5)]),
    ('남벽', (70, 36.4), [art('n06'), art('n07')]),
    ('북벽', (74, 46), [thing('panel', 1.2, 2.0), thing('thermo', 0.15, 0.15)]),
    ('서벽', (68, 40), [thing('ext', 0.5, 0.8, at=1.0)]),
], center=dict(bench=('long', 1.2, 0.45)))
# 11F-36 큰 전시실 동 — 정선
room(11, '11F-36', '우리 강산', 'j', '#3A3B3A', '#8C7B64', 50, [
    ('동벽', (72, 54), [case(['j_inwang'], center=1.45, depth=0.8, at=5.75)]),
    ('북벽', (67, 60.5), [case(['j_danbal', 'j_naesan', 'j_jangan'], at=-2.0)]),
    ('남벽', (67, 49), [case(['j_bodeok', 'j_chongseok', 'j_buljeong']), thing('ext', 0.5, 0.8, at=-0.9), thing('thermo', 0.15, 0.15, at=-2.4)]),
    ('서벽', (63, 54), [case(['j_baekcheon'], at=2.3), thing('panel', 1.2, 2.0, at=-2.4)]),
    ('동벽', (72, 51), [case(['n30', 'n36', 'n37'])]),   # Duet D2(12/19): 새 조선 그림 3(김수철 겨울 산수·조속 금궤도·최북 호취도)
], center=dict(bench=('long', 2.0, 0.5)), extra=dict(proj=True, hole=S.HOLE_C['E']))
# 11F-31 작은 전시실 1 — 김홍도(벽 진열장 17장 + 가운데 진열대 2개 8장)
k = KH
room(11, '11F-31', '조선 사람들의 하루', 'k', '#EFE8D8', '#9B7B55', 50, [
    ('서벽', (4.05, 40), [case(['k_' + x for x in k[4:8]]), case(['k_' + x for x in k[0:2] + k[2:3]]), case(['k_' + x for x in k[8:11]])]),
    ('북벽', (6, 46), [case(['k_' + x for x in k[11:14]])]),
    ('동벽', (12, 40), [thing('panel', 1.2, 2.0, at=5.45), thing('ext', 0.5, 0.8, at=3.6)]),   # 소화기함 앞 0.6 m = 매표 줄 밖(12/18 21:15)
    ('동벽', (8, 44), [case(['k_' + x for x in k[14:17]])]),
    ('남벽', (6, 35), [case(['k_' + x for x in k[17:18]]), thing('thermo', 0.15, 0.15)]),
    ('남벽', (10, 36.4), [case(['k_' + x for x in k[22:25]] + ['k_' + k[3]])]),   # 가운데 진열대 2개째가 보는 길 1.8 m로 안 들어가 이 벽으로
], center=dict(tables=[['k_' + x for x in k[18:22]]], bench2=('long', 1.2, 0.45)))
# 12F-31 작은 전시실 2 — 반 고흐
# Duet D2(12/19): 시카고 2점(침실·자화상) → 고흐 「협죽도」「해바라기」「파란 장갑과 오렌지·레몬 정물」(⑤ 고흐는 미디어아트관)
room(12, '12F-31', '반 고흐의 방', 'g', '#27364F', '#A58A62', 150, [
    ('서벽', (4.05, 40), [art('g_cyp'), art('g_iris'), art('n40'), art('n41')]),
    ('북벽', (6, 46), [art('g_straw'), art('n42')]),
    ('남벽', (6, 35), [art('g_rose')]),
    ('동벽', (12, 40), [thing('panel', 1.2, 2.0, at=5.2), thing('ext', 0.5, 0.8, at=3.3)]),
    ('동벽', (8, 44), [thing('thermo', 0.15, 0.15)]),
], center=dict(bench=('long', 1.8, 0.5)))

# Duet D2(12/19): 새로 채우는 방 3곳 — 12F-36 회랑 = 인상파 사람·정원, 12F-33·34 빛 전시실(창가) = 유화 꽃·정물만(종이·판화는 빛에 약해 안 둠)
room(12, '12F-36', '인상파, 사람과 정원', 'i', '#E8E2D6', '#A58A62', 150, [
    # 남벽 가운데(x 65.9~69.1)는 안 계단 앞 1.8 m라 비움(의자 자리), 북벽 동쪽은 문 밖 매표대·줄과 1.8 m 지킴
    ('남벽', (67, 49), [art('n01', at=1.6), art('n53', at=7.5)]),
    ('서벽', (63, 54), [art('n02'), art('n04'), art('n14'), thing('panel', 1.2, 2.0)]),
    ('북벽', (65, 60.5), [thing('ext', 0.5, 0.8, at=6.0), art('n10', at=7.65)]),
    ('동벽', (72, 54), [thing('img', 3.4, 2.2), art('n11'), art('n05'), thing('thermo', 0.15, 0.15)]),
], center=dict(bench=('long', 1.2, 0.45)))
room(12, '12F-33', '마네의 꽃과 과일', 'f', '#F1ECE2', '#A58A62', 150, [
    ('서벽', (29.3, 71), [art('n45', at=1.15), art('n43', at=3.1), art('n44', at=4.72), thing('ext', 0.5, 0.8, at=6.255), thing('thermo', 0.15, 0.15, at=7.58)]),
    ('북벽', (30.9, 77.5), [thing('panel', 1.2, 2.0)]),
], center=dict(bench=('long', 1.2, 0.45)))
room(12, '12F-34', '팡탱라투르의 꽃과 정물', 'f', '#F1ECE2', '#A58A62', 150, [
    ('동벽', (50.7, 72), [art('n48', at=-1.2), art('n46', at=-3.2), art('n47', at=-5.05), thing('ext', 0.5, 0.8, at=-6.68), thing('thermo', 0.15, 0.15, at=-8.01)]),
    ('북벽', (49.1, 77.5), [thing('panel', 1.2, 2.0)]),
], center=dict(bench=('long', 1.2, 0.45)))

# ───── 배치 계산
LETTER = dict(m='M', j='J', k='K', g='G', i='I', f='F')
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
    x0, y0, x1, y1 = g.bounds
    # 가운데 것 자리: 먼저 방 가운데 쪽으로, 하나라도 자리가 없으면 진열대를 남·북·서·동 쪽으로 밀어 다시(매표대가 들어와 좁아진 방, 12/18 21:15)
    for pref in (None, (0, -1), (0, 1), (-1, 0), (1, 0)):
        got = place_centers(r, g, want, wallstuff, dz, x0, y0, x1, y1, pref)
        if all(q['fp'] is not None for q in got): break
    for q in got:   # 그래도 의자 자리가 없으면 벽에 등 댄 의자(RULES 5장 '아니면 벽에 등') — 매표대가 들어와 좁아진 방(11F-31, 12/18 21:15)
        if q['fp'] is None and q['n'] == '의자': wall_bench(r, g, q, got, dz)
    r['centers'] = got
    finish_centers(r, g, got, dz, x0, y0, x1, y1)
def wall_bench(r, g, q, got, dz):
    L, D = q['spec'][1], q['spec'][2]
    fronts = [front_poly(p) for p in r['items']]
    arts = unary_union([front_poly(p) for p in r['items'] if p['t'] in ('art', 'case')] or [Point(0, 0).buffer(0)])
    tk = unary_union([r['ocs'], r['oq']]) if r['ocs'] is not None else None
    best = None
    for w in r['W']:
        for i in range(int((w['L'] - L) / 0.05) + 1):
            s0 = 0.05 + i * 0.05
            if s0 + L > w['L'] - 0.05: break
            fp = Polygon([at(w, s0, 0.05), at(w, s0 + L, 0.05), at(w, s0 + L, 0.05 + D), at(w, s0, 0.05 + D)])
            if not g.buffer(-0.02).contains(fp) or fp.intersects(dz): continue
            if any(fp.buffer(0.3).intersects(f) for f in fronts): continue
            if fp.distance(arts) < 1.2 - 1e-6: continue
            if tk is not None and fp.distance(tk) < 1.2 - 1e-6: continue
            if r['ost'] is not None and fp.distance(r['ost']) < 1.8 - 1e-6: continue
            if any(o['fp'] is not None and fp.distance(o['fp']) < 1.2 - 1e-6 for o in got if o is not q): continue
            c = fp.centroid; sc = -c.distance(g.centroid)
            if best is None or sc > best[0]: best = (sc, fp, (round(c.x, 2), round(c.y, 2)))
    if best: q.update(fp=best[1], rot=0, c=best[2], wall=True)
def place_centers(r, g, want, wallstuff, dz, x0, y0, x1, y1, pref):
    got = []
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
                    if r['ost'] is not None and fp.distance(r['ost']) < 1.8 - 1e-6: continue   # 안 계단 1.8 m
                    if r['ocs'] is not None and fp.distance(unary_union([r['ocs'], r['oq']])) < 1.2 - 1e-6: continue   # 매표대·줄 1.2 m(줄 서는 사람 길)
                    if 'hole' in r['extra'] and nm == '의자':   # 큰 방 의자는 뚫린 곳 가운데(천 아래)
                        sc = -Point(cx, cy).distance(r['extra']['hole'].centroid)
                    elif pref is not None and nm != '의자':
                        sc = pref[0] * cx + pref[1] * cy
                    else:
                        sc = -Point(cx, cy).distance(g.centroid) - (0.0 if nm == '의자' else 0.0)
                    if best is None or sc > best[0]: best = (sc, fp, rot, (cx, cy))
        if best: got.append(dict(n=nm, fp=best[1], rot=best[2], c=best[3], spec=spec))
        else: got.append(dict(n=nm, fp=None, spec=spec))
    return got
def finish_centers(r, g, got, dz, x0, y0, x1, y1):
    # 진열대 안 작품 번호 이어 붙임
    cnt = r['nart']
    for q in got:
        if q['n'] == '진열대' and q['fp'] is not None:
            q['nos'] = []
            for kk in q['spec'][3]:
                cnt += 1; q['nos'].append(f"{LETTER[r['artist']]}{cnt}")
    r['nart'] = cnt
    # 휠체어 1.5 m 원이 들어가는 자리(벽 것·가운데 것 빼고)
    taken = unary_union([front_poly(p) for p in r['items']] + [q['fp'] for q in got if q['fp'] is not None] + ([r['obst']] if r['obst'] is not None else []))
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
            out.append(dict(번호=p['no'], 방=r['id'], 작가=f.get('작가') or ARTIST[r['artist']], 그림=f.get('그림'), 제목=f['제목'], 연도=f['연도'], 세로cm=f['세로cm'], 가로cm=f['가로cm'], 크기=f['크기'],
                            소장=f['소장'], 소장번호=f['소장번호'], 자유이용=f['표시'], 주소=f['주소'], 거는법='벽(액자)', 벽=p['side'], 평면x=round(x, 2), 평면y=round(y, 2),
                            게임X=gx(x), 게임Z=gz(y), 아래끝m=round(bot, 2), 가운데m=round(bot + p['ah'] / 2, 2), 위끝m=round(bot + p['ah'], 2), 바닥기준=f"{r['fl']}층 바닥",
                            방향도=fdeg, 줄=f"앞 {ROPE_D} m, 높이 {ROPE_H} m", 조명=f"스포트 {2 if p['aw'] > 1.5 else 1}개 · {r['lux']} lx · 3000~3500K",
                            이름표=dict(x=round(lab[0], 2), y=round(lab[1], 2), 높이m=1.2, 크기='12 × 18 cm', 글='작가·제목·연도·크기·소장처 · 전시용 복제')))
        elif p['t'] == 'case':
            s0 = p['s'] - p['w'] / 2 + 0.2
            for kk, no, ww in zip(p['keys'], p['nos'], p['ws']):
                f = FACTS[kk]; sc = s0 + ww / 2; x, y = at(w, sc, p['d'] * 0.6); s0 += ww + p['leaf_gap']
                out.append(dict(번호=no, 방=r['id'], 작가=f.get('작가') or ARTIST[r['artist']], 그림=f.get('그림'), 제목=f['제목'], 연도=f['연도'], 세로cm=f['세로cm'], 가로cm=f['가로cm'], 크기=f['크기'],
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
            out.append(dict(번호=no, 방=r['id'], 작가=f.get('작가') or ARTIST[r['artist']], 그림=f.get('그림'), 제목=f['제목'], 연도=f['연도'], 세로cm=f['세로cm'], 가로cm=f['가로cm'], 크기=f['크기'],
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
    if r['ost'] is not None:
        dd = min([front_poly(p).distance(r['ost']) for p in arts] + [99])
        C['안 계단 ↔ 벽 작품 앞 1.8 m'] = (dd >= 1.8 - 1e-3, f"벽 작품 앞(줄 포함)에서 안 계단까지 가장 가까운 {dd:.2f} m")
    if r['ocs'] is not None:
        d1 = min([front_poly(p).distance(r['ocs']) for p in arts] + [99]); d2 = min([front_poly(p).distance(r['oq']) for p in arts] + [99])
        wall_hit = [p['t'] for p in r['items'] if front_poly(p).buffer(0.6 if p['t'] == 'ext' else 0.0).intersects(unary_union([r['ocs'], r['oq']]))]   # 소화기함 앞 0.6 m 비움
        C['매표대 ↔ 작품 1.8 m · 줄 ↔ 작품 1.2 m · 벽 물건 안 가림'] = (d1 >= 1.8 - 1e-3 and d2 >= 1.2 - 1e-3 and not wall_hit,
            f"카운터·직원까지 {d1:.2f} m · 줄 자리까지 {d2:.2f} m · 매표대에 가린 벽 물건 {wall_hit or 0}")
    C['그림 사이 1.0 m·큰 작품 옆 1.5 m'] = (not any(l['문제'] for l in r['walllog']), '모든 벽 간격 기준 지킴' if not any(l['문제'] for l in r['walllog']) else str([l['문제'] for l in r['walllog']]))
    return C

# ───── 그림
COLA = dict(m='#3f8f8a', j='#222222', k='#a0702a', g='#2b4a8f', i='#8a4f9e', f='#b5523b')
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
        elif p['t'] in ('ext', 'panel', 'thermo', 'img'):
            fp_ = Polygon([at(w, p['s'] - p['w'] / 2), at(w, p['s'] + p['w'] / 2), at(w, p['s'] + p['w'] / 2, 0.2), at(w, p['s'] - p['w'] / 2, 0.2)])
            col = dict(ext='#e02020', panel='#6a6a6a', thermo='#2a9d3a', img='#8899aa')[p['t']]
            R.pg(ax, fp_, fc=col, ec='none', zorder=12)
            if not small:
                t = at(w, p['s'], 0.45)
                ax.text(t[0], t[1], dict(ext='소화기함', panel='글판', thermo='온습도', img='확대 이미지')[p['t']], fontsize=6.5, ha='center', va='center', color=col, zorder=14)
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

ROUTE_A = {11: [(68, 38.6), (66, 42), (61, 48), (61, 55), (63, 55), (67, 55.5), (67.5, 60.5), (67.5, 62.3), (40, 63.7), (12.5, 62.3), (12.5, 60.5), (13.5, 56.5), (17, 55), (19, 52), (19, 44), (14, 39), (12, 38.2), (9, 38.6)],
           12: [(12, 38.2), (14, 39), (19, 44), (19, 52), (17, 55), (16.2, 55), (16.2, 59.6), (8.9, 59.6), (8.9, 49.9), (16.2, 49.9), (16.2, 54.0), (13.8, 60.5), (13.8, 62.3), (40, 63.7),
                (66.2, 62.3), (66.2, 60.5), (63.9, 59.6), (63.9, 49.9), (71.1, 49.9), (71.1, 59.6), (68.6, 59.6), (68.6, 62.3), (49.1, 64.5), (49.1, 66.5)]}   # 옛 안 A(층마다 따로) — 전후 그림 '전'용
# 안 C 관람 한 바퀴(광수 12/18 20:28): 입구 매표(11F-32) → 11층 전시 → 동 안 계단 ↑ → 12층 전시 → 서 안 계단 ↓ → 미디어아트관 → 11F-31 → 출구
ISW, ISE = STAIR[11]['IS-W'], STAIR[11]['IS-E']
ROUTE_C = {11: [[(65.0, 44.6), (66.6, 38.6), (70.3, 38.6), (74.8, 38.2), (74.8, 44.6), (73.6, 39.2), (68.8, 39.2), (66.4, 40.2), (66.4, 47.6), (62.0, 49.5), (62.0, 55.0), (64.4, 55.0),
                 (64.4, 59.5), (70.9, 59.5), (70.9, 50.2), (ISE['bottom'][0], 50.2), ISE['bottom']],
                [ISW['bottom'], (8.8, 50.2), (15.8, 50.2), (15.8, 59.4), (12.6, 59.4), (12.6, 55.0), (17.8, 55.0), (18.2, 46.0), (14.0, 39.2), (12.0, 38.4), (5.6, 37.6), (5.6, 44.6), (7.2, 44.6),
                 (9.9, 40.2), (13.2, 38.9), (18.6, 45.0), (18.6, 61.8), (29.8, 63.3)]],
           12: [[ISE['top'], (70.9, 50.2), (70.9, 59.5), (64.2, 59.5), (64.2, 55.0), (61.8, 55.0), (61.8, 61.6), (48.8, 62.8), (48.8, 72.5), (49.6, 72.5), (49.6, 63.3), (40.0, 63.6), (31.3, 63.3),
                 (31.3, 72.5), (30.5, 72.5), (30.5, 62.8), (18.4, 61.6), (18.4, 44.0), (14.2, 39.2), (12.0, 38.4), (5.6, 37.6), (5.6, 44.6), (7.2, 44.6), (9.9, 40.2), (13.2, 38.9), (18.9, 44.5),
                 (18.9, 62.2), (ISW['top'][0], 62.2), (ISW['top'][0], 60.7)]]}
# 관람 순서 번호(그림의 동그라미) — (층, x, y, 번호, 설명)
STEPS = [(11, 64.6, 40.6, 1, '입구·매표'), (11, 73.4, 45.0, 2, '11F-32 모네'), (11, 61.0, 52.4, 3, '11F-36 정선'), (11, ISE['bottom'][0] - 1.6, 52.9, 4, '동 안 계단 ↑'),
         (12, 72.9, 54.8, 5, '12F-36 회랑'), (12, 51.9, 70.0, 6, '12F-34 빛 동'), (12, 28.2, 70.0, 7, '12F-33 빛 서'), (12, 5.4, 35.9, 8, '12F-31 고흐'), (12, 11.6, 63.4, 9, '서 안 계단 ↓'),
         (11, 12.4, 51.6, 10, '미디어아트관'), (11, 5.4, 35.9, 11, '11F-31 김홍도'), (11, 25.0, 64.2, 12, '출구 → 카페·아트숍')]
PURPLE = '#7b2cbf'
def draw_route(ax, segs, big=False):
    for seg in segs:
        xs, ys = zip(*seg)
        ax.plot(xs, ys, color=PURPLE, lw=2.6 if big else 1.8, ls=(0, (4, 2)), zorder=15, alpha=.95, solid_capstyle='round')
        for i, (a_, b_) in enumerate(zip(seg, seg[1:])):
            if math.dist(a_, b_) < 1.6: continue
            m_ = ((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2)
            ax.annotate('', xy=(m_[0] + (b_[0] - a_[0]) * 0.08, m_[1] + (b_[1] - a_[1]) * 0.08), xytext=m_, arrowprops=dict(arrowstyle='-|>', color=PURPLE, lw=1.6 if big else 1.2, mutation_scale=14 if big else 9), zorder=15.5)
def draw_steps(ax, fl, big=False):
    for f_, x, y, n, t in STEPS:
        if f_ != fl: continue
        ax.add_patch(Circle((x, y), 1.05 if big else 0.75, fc=PURPLE, ec='white', lw=1.2, zorder=17))
        ax.text(x, y, str(n), color='white', fontsize=11 if big else 7, ha='center', va='center', fontweight='bold', zorder=18)

# ───── 걸 수 있는 작품 수(지금 판 크기 기준) — 방마다 벽 길이·쓸 수 있는 길이
PAINT_W = sorted([FACTS[k]['가로cm'] / 100 + 0.16 for k in FACTS if k[0] in 'mg' and FACTS[k]['가로cm'] < 200])
PW = round(PAINT_W[len(PAINT_W) // 2], 2)   # 지금 걸린 그림(모네·고흐 액자) 가로 가운데 값 [계산]
PGAP = 1.0
EXH = {11: ['11F-32', '11F-36', '11F-31'], 12: ['12F-36', '12F-34', '12F-33', '12F-31']}
FIX = {   # 방마다 꼭 있어야 하는 벽 물건(소화기함·소개 글판·온습도계) — 차지 길이(앞뒤 간격 포함)
    '12F-36': [('소화기함', 0.5), ('소개 글판', 1.2), ('인왕제색도 확대 이미지(동벽)', 5.4)], '12F-33': [('소화기함', 0.5), ('소개 글판', 1.2)], '12F-34': [('소화기함', 0.5), ('소개 글판', 1.2)]}
def wall_kind(fl, z, w):
    m = at(w, w['L'] / 2, -0.35)   # 벽 바깥 0.35 m
    pt = Point(m)
    if fl == 12 and any(h['g'].contains(pt) for h in PL[12]['holes']): return '뚫린 곳(난간)'
    if R.COURT.contains(pt): return '중정'
    if z['id'][-2:] in ('33', '34') and abs(w['a'][0] - w['b'][0]) < 0.05 and (abs(w['a'][0] - 32.5) < 0.1 or abs(w['a'][0] - 47.5) < 0.1): return '아치 쪽 유리'
    if not S.P0['plate'].buffer(0.05).contains(pt): return '바깥벽'
    return '안벽'
def capacity(fl, zid):
    z = ZZ[fl][zid]; W = walls_of(z['g']); doors = [z.get('door'), z.get('door2')]
    rows_ = []; tot = 0; ext11 = 0
    fixes = list(FIX.get(zid, []))
    r = next((r for r in ROOMS if r['id'] == zid), None)
    if r: fixes = [(dict(ext='소화기함', panel='소개 글판', thermo='온습도계', img='인왕제색도 확대 이미지(동벽)')[it['t']], it['w']) for _, _, its in r['plans'] for it in its if it['t'] in ('ext', 'panel', 'thermo', 'img')]
    ivs = []
    for w in W:
        k = wall_kind(fl, z, w)
        lo, hi = 0.5, w['L'] - 0.5
        cut = sorted([(a_, b_) for a_, b_, _ in door_iv(w, doors)])
        ln_ = LineString([w['a'], w['b']])
        for t in S.tickets(fl):   # 매표대(카운터·직원·줄)에서 1.0 m 안 벽 = 못 씀(그림 앞 줄·보는 자리가 겹침)
            if t['zid'] != zid or not z['g'].buffer(0.02).contains(t['counter']): continue   # 방 밖(복도) 매표대는 방 벽을 안 가림
            blk = unary_union([t['counter'], t['staff'], t['queue']]).buffer(1.0)
            seg = ln_.intersection(blk)
            if seg.is_empty: continue
            ss = [ln_.project(Point(c)) for g_ in getattr(seg, 'geoms', [seg]) if not g_.is_empty for c in g_.coords]
            if ss: cut.append((min(ss), max(ss)))
        iv = [(lo, hi)]
        for a_, b_ in cut:
            nv = []
            for x0, x1 in iv:
                if b_ <= x0 or a_ >= x1: nv.append((x0, x1)); continue
                if a_ > x0: nv.append((x0, a_))
                if b_ < x1: nv.append((b_, x1))
            iv = nv
        use = sum(x1 - x0 for x0, x1 in iv) if k in ('안벽', '바깥벽') else 0.0
        rows_.append(dict(벽=f"{side_name(w['n'])}({w['a'][0]:.1f},{w['a'][1]:.1f})→({w['b'][0]:.1f},{w['b'][1]:.1f})", 종류=k, 길이=round(w['L'], 2), 쓸수있는길이=round(use, 2), iv=iv if k in ('안벽', '바깥벽') else []))
        if k in ('안벽', '바깥벽'): ivs += [(x1 - x0, k, len(rows_) - 1) for x0, x1 in iv]
    # 벽 물건은 가장 긴 칸부터 차지(물건 + 앞뒤 1.0 m)
    ivs.sort(reverse=True); ivs = [list(v) for v in ivs]
    for nm, wd in sorted(fixes, key=lambda t: -t[1]):
        ivs.sort(key=lambda v: -v[0])
        if ivs: ivs[0][0] -= wd + PGAP
    for L_, k, ri in ivs:
        n = max(0, int((L_ + PGAP + 1e-6) // (PW + PGAP)))
        rows_[ri]['그림수'] = rows_[ri].get('그림수', 0) + n; tot += n
        if fl == 11 and k == '바깥벽': ext11 += n
    for rr in rows_: rr.setdefault('그림수', 0); rr.pop('iv', None)
    return dict(id=zid, 이름=z['n'], 넓이=round(z['g'].area, 1), 벽=rows_, 벽길이합=round(sum(x['길이'] for x in rows_), 1),
                쓸수있는길이합=round(sum(x['쓸수있는길이'] for x in rows_), 1), 걸수있는수=tot, 그중11층바깥벽=ext11, 벽물건=[n for n, _ in fixes],
                지금=(r['nart'] if r else 0), 작가=(ARTIST[r['artist']] if r else '(새로 고를 방)'))
def media_hall():
    z = ZZ[11]['11F-35']; x0, y0, x1, y1 = z['g'].bounds; H2 = TOP2; st = STAIR[11]['IS-W']
    run = st['g'].bounds[3] - st['g'].bounds[1]
    d1 = z['door']; d2 = z['door2']
    walls = [dict(벽='서벽(안 계단 쪽)', 길이=round(y1 - y0, 2), 높이=H2, 넓이=round((y1 - y0) * H2, 1), 뺌=round(run * (4.2 / 2 + 2.1), 1), 까닭='안 계단 옆 띠(계단 높이 + 머리 위 2.1 m) — 사람이 오르내리며 가림'),
             dict(벽='남벽', 길이=round(x1 - x0, 2), 높이=H2, 넓이=round((x1 - x0) * H2, 1), 뺌=0.0, 까닭='문 없음'),
             dict(벽='동벽(주 입구 쪽)', 길이=round(y1 - y0, 2), 높이=H2, 넓이=round((y1 - y0) * H2, 1), 뺌=round(d1['w'] * 2.4 + TKW * 2.4, 1), 까닭=f"문 {d1['w']} × 2.4 m + 매표대·직원 앞 {TKW:.1f} × 2.4 m"),
             dict(벽='북벽(12층 복도 쪽)', 길이=round(x1 - x0, 2), 높이=CLR, 넓이=round((x1 - x0) * CLR, 1), 뺌=round(d2['w'] * 2.4 + SW_ * CLR, 1), 까닭=f"12층 바닥 위는 난간(트임) → 11층 높이 {CLR} m만 · 나가는 문 {d2['w']} × 2.4 m · 계단 꼭대기 폭 {SW_} m")]
    for w in walls: w['쏠수있는넓이'] = round(w['넓이'] - w['뺌'], 1)
    tka = sum(unary_union([t['counter'], t['staff'], t['queue']]).area for t in S.tickets(11) if t['zid'] == '11F-35')
    floor_a = round(z['g'].area - st['g'].area - tka, 1)
    return dict(id='11F-35', 이름=z['n'], 넓이=round(z['g'].area, 1), 천장=f'{H2} m(11층 바닥 → 12층 천장, 12층 바닥 통째로 뚫음) [계산]', 벽=walls,
                벽합=round(sum(w['쏠수있는넓이'] for w in walls), 1), 바닥=floor_a, 바닥까닭=f"방 {z['g'].area:.1f} ㎡ − 안 계단 {st['g'].area:.1f} ㎡ − 매표대·줄 {tka:.1f} ㎡")
SW_ = S.SW
_t35 = [t for t in S.TICKETS if t['zid'] == '11F-35' and t['fl'] == 11][0]
TKW = _t35['staff'].bounds[3] - _t35['counter'].bounds[1]   # 매표대+직원이 동벽 따라 차지하는 길이

def floor_sheet(fl, path):
    P = PL[fl]
    fig = plt.figure(figsize=(10, 12.6))
    ax = fig.add_axes([0.0, 0.50, 1.0, 0.46])
    S.draw(ax, P, [], small=True)
    for r in ROOMS:
        if r['fl'] == fl: draw_room_plan(ax, r, small=True)
    if fl == 12:
        ax.plot([71.9, 71.9], [52.05, 57.45], color='#d4a017', lw=3.5, zorder=16)
        ax.text(70.9, 54.75, '인왕제색도\n확대 이미지', fontsize=5.5, ha='center', va='center', rotation=90, color='#7a5c00', zorder=16, bbox=dict(fc='white', ec='none', alpha=.85, pad=.2))
    ax.set_xlim(1, 79); ax.set_ylim(31, 79); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title({11: '11층 미술관(2층짜리, 안 C) — 작품 자리 한눈', 12: '12층 미술관(2층짜리, 안 C) — 고흐 방·회랑·빛 전시실·수장고 한눈'}[fl], fontsize=14)
    rs = [r for r in ROOMS if r['fl'] == fl]
    boxes = {11: [[0.01, 0.08, 0.32, 0.38], [0.34, 0.08, 0.32, 0.38], [0.67, 0.08, 0.32, 0.38]], 12: [[0.01, 0.08, 0.40, 0.38]]}[fl]
    for r, bx in zip(rs, boxes):
        a2 = fig.add_axes(bx)
        g = r['z']['g']; x0, y0, x1, y1 = g.bounds
        R.pg(a2, P['cor'], fc='#ffe9a8', ec='none', zorder=1)
        for z in P['zones']: R.pg(a2, z['g'], fc='#eeeeee', ec='#999', lw=.5, zorder=2)
        draw_room_plan(a2, r)
        for t in P['inner']:
            if t['g'].intersects(g): S.draw_stair(a2, t, fl)
        if r['extra'].get('counter'):
            S.draw_tickets(a2, fl)
            for t in r['extra']['tickets']: a2.text(t['counter'].centroid.x, t['counter'].bounds[3] + 0.35, '매표대', fontsize=7, ha='center', zorder=14, color='#1b7a34', fontweight='bold')
        for d in r['doors']:
            if d: R.door_arc(a2, d, '#c00' if not d.get('fire') else '#d35400')
        if r['extra'].get('hole') is not None:
            R.pg(a2, r['extra']['hole'], fc='none', ec='#1f5fa8', lw=.9, ls=':', zorder=11)
        a2.set_xlim(x0 - 1.2, x1 + 1.2); a2.set_ylim(y0 - 0.8, y1 + 0.8); a2.set_aspect('equal'); a2.axis('off')
        a2.set_title(f"{r['id']} {r['theme']}\n{ARTIST[r['artist']]} · {r['nart']}점", fontsize=10)
    if fl == 12:
        a3 = fig.add_axes([0.44, 0.08, 0.55, 0.38]); a3.axis('off')
        t = ('12층 다른 방\n\n'
             '· 미디어아트관 위: 12층 바닥 없음(통째로 뚫림) · 북쪽 복도 쪽 난간 + 서 안 계단 꼭대기\n'
             '· 12F-36 회랑 전시실(폭 2.4 m): 바깥 벽에 그림, 뚫린 곳 둘레 난간, 동 안 계단 꼭대기(남쪽)\n'
             '· 동 회랑 동쪽 벽(11층 바닥에서 4.5~7.6 m): 정선 「인왕제색도」 확대 이미지\n'
             '· 12F-33·34 빛 전시실: 창가 띠, 안쪽 벽에 그림(아치 쪽 유리 벽은 안 씀)\n'
             '· 12F-32 작품 수장고(직원): 12층에 남는 유일한 비전시 방\n'
             '· 매표: 방마다 따로(광수 12/18 21:15) — 회랑은 북쪽 문 밖 복도, 미디어아트관은 서 안 계단 꼭대기에도')
        a3.text(0.0, 0.95, t, fontsize=9, va='top')
    lg = ('굵은 색 선 = 벽에 건 그림(번호 = 작품표) · 하늘색 칸 = 유리 진열장 · 빨간 점선 = 그림 앞 줄(0.6 m 앞, 높이 0.4 m) · 보라 칸 = 안 계단(화살표 = 오르는 쪽)\n'
          '"지" = 지킴이 의자 · 검은 네모 = 감시 카메라 · 빨강 = 소화기함 · 초록 = 온습도계 · 회색 = 소개 글판 · 엑스 무늬 = 뚫린 곳\n'
          '진초록 네모·점 = 매표대(카운터 1.2 × 0.6 m)·직원 · 노랑 점선 칸 = 줄 설 자리 2 m · "나감" = 나가는 문만(밖에서 안 열림) — 매표는 방마다(광수 12/18 21:15)\n'
          '그림은 모두 미술관이 자유 이용으로 표시한 것만 · 이름표에 "전시용 복제" · 새로 생긴 전시 벽(12층 회랑·빛 전시실 등)에 걸 작품은 다른 쪽이 고름')
    fig.text(0.02, 0.01, lg, fontsize=8, va='bottom')
    fig.savefig(path, dpi=160); plt.close(fig)

# ───── 폰용 전·후 그림(광수가 보는 것) — 위에서 본 도면, 방 이름·용도·넓이, 관람 길 보라 화살표, 안 계단
SHORT = {'11F-31': '작은 전시실 1', '11F-32': '입구·매표\n+ 전시실', '11F-33': '아트 카페', '11F-34': '아트숍', '11F-35': '미디어아트관\n(11·12층 통째)', '11F-36': '큰 전시실 동\n(안 계단)',
         '12F-31': '작은 전시실 2', '12F-32': '작품 수장고\n(직원)', '12F-33': '빛 전시실', '12F-34': '빛 전시실', '12F-36': '회랑 전시실'}
SHORT_T = dict(SHORT); SHORT_T['11F-32'] = '작은 전시실 3'   # 방마다 매표(12/18 21:15) — 옛 '입구·매표'는 '전' 그림에만
def phone_label(ax, z, fl, opt, mode='tickets'):
    a = z['g'].area
    if z['k'] in ('wall', 'void', 'shaft') or a < 8: return
    ins = z['g'].buffer(-0.8); p = (max(R.parts(ins), key=lambda q: q.area) if not ins.is_empty else z['g']).representative_point()
    nm = (SHORT_T if mode == 'tickets' else SHORT).get(z['id'], z['n']) if opt == 'C' else z['n']
    nm = nm.replace('(남·여, 서)', '').replace('(남·여, 동)', '').replace('(옮김)', '')
    if z['k'] == 'wc': nm = '화장실' if '장애인' not in nm else '장애인\n화장실'
    if z['k'] == 'staff' and '휴게' in nm: nm = '직원\n휴게'
    if opt != 'C': nm = nm.replace('(11·12층 통)', '\n(11·12층 통)').replace('(', '\n(', 1) if '\n' not in nm and len(nm) > 7 else nm
    rot = 90 if z.get('slot') in ('WN', 'EN') else 0
    fs = 10 if a > 50 else (8.5 if a > 20 else 7)
    if z.get('slot') == 'EH' and fl == 12:
        p = Point(z['g'].bounds[0] + 1.2, (z['g'].bounds[1] + z['g'].bounds[3]) / 2); rot = 90
        nm = nm.split('\n')[0]
    if z.get('slot') == 'WH' and fl == 11 and opt == 'C': p = Point(13.0, 57.0) if mode == 'loop' else Point(12.6, 52.6)
    if mode == 'tickets' and z.get('slot') in ('WF1', 'EF1'):   # 매표 ● 와 안 겹치게 — 두 줄로 좁게, 방 바깥 쪽 위
        p = Point(6.0, 43.6) if z.get('slot') == 'WF1' else Point(74.0, 43.6); nm = nm.replace('작은 전시실', '작은\n전시실').replace('작품 수장고\n(직원)', '작품\n수장고\n(직원)')
    if z.get('slot') == 'EH' and fl == 11 and opt == 'C': p = Point(67.5, 57.4) if False else Point(64.6, 58.9)
    txt = f"{z['id'][-2:]} {nm}\n{a:.0f}㎡" if rot == 0 else f"{z['id'][-2:]} {nm.replace(chr(10), ' ')} {a:.0f}㎡"
    ha = 'left' if (z.get('slot') == 'EH' and fl == 11 and opt == 'C') else 'center'
    ax.text(p.x, p.y, txt, ha=ha, va='center', fontsize=fs, rotation=rot, zorder=19, fontweight='bold', linespacing=1.05,
            bbox=dict(fc='white', ec='none', alpha=.82, pad=.25))
def phone_panel(ax, P, fl, opt, route, mode='tickets'):
    S.SHOW_TICKETS = False
    S.draw(ax, P, [], small=True, labels=False)
    S.SHOW_TICKETS = True
    for z in P['zones']: phone_label(ax, z, fl, opt, mode)
    if opt == 'C':
        if mode == 'loop':
            if fl == 11: R.pg(ax, S.COUNTER, fc='#2b6b2b', ec='none', zorder=8)
            draw_route(ax, route, big=True); draw_steps(ax, fl, big=True)
        else:
            S.draw_tickets(ax, fl, big=True)
        for t in P['inner']:
            c = t['g'].centroid
            ax.annotate('안 계단', xy=(c.x, c.y), xytext=((12.6, 47.5) if t['id'] == 'IS-W' else (63.6, 47.5)), ha='center', fontsize=10, color='#5b3a8c', fontweight='bold', zorder=20,
                        arrowprops=dict(arrowstyle='->', color='#5b3a8c', lw=1.6), bbox=dict(fc='white', ec='#5b3a8c', lw=.8, pad=.25))
        if fl == 12:
            ax.text(13.4, 53.0, '미디어아트관 위\n= 뚫림\n(아래 11층이\n보임)', fontsize=9, ha='center', va='center', zorder=19, fontweight='bold', color='#8a4b00', bbox=dict(fc='white', ec='none', alpha=.85, pad=.25))
            ax.text(13.0, 61.6, '난간', fontsize=9, ha='center', zorder=19, color='#111', fontweight='bold')
        if fl == 11 and mode == 'loop':
            ax.text(70.4, 39.0, '매표', fontsize=8, ha='center', va='top', color='#2b6b2b', fontweight='bold', zorder=19)
    else:
        xs, ys = zip(*route); ax.plot(xs, ys, color=PURPLE, lw=2.2, ls=(0, (4, 2)), zorder=15, alpha=.9)
        if fl == 11: R.pg(ax, box(73.9, 37.2, 74.6, 40.6), fc='#2b6b2b', ec='none', zorder=8)
    for sk in R.SK:   # 뼈대 칸도 용도를 모두 적음(광수 12/18 "다 용도 적어줘")
        c = sk['g'].representative_point(); t = sk['n'].replace('고객 ', '손님 ').replace('설비·배관 샤프트', '샤프트').replace('환기 샤프트', '샤프트')
        t = t.replace('비상 승강장', '비상\n승강장').replace('비상용 EV', '비상\nEV').replace(' 화장실', '\n화장실').replace('에스컬레이터', '에스컬\n레이터').replace('서쪽 EV 홀', 'EV\n홀').replace('동쪽 EV 홀', 'EV\n홀').replace('손님 EV', '손님\nEV').replace('화물 EV', '화물\nEV')
        if sk['k'] == 'stair': t = '바깥\n계단'
        ax.text(c.x, c.y, t, fontsize=7.2, ha='center', va='center', color='w' if sk['k'] in ('stair', 'ev', 'esc', 'vest') else '#222', zorder=7, clip_on=True, linespacing=1.0, fontweight='bold')
    ax.set_xlim(2.5, 77.5); ax.set_ylim(21.0, 79); ax.set_aspect('equal'); ax.axis('off')
def phone_sheets(outd):
    os.makedirs(outd, exist_ok=True)
    out = []
    for fl in (11, 12):
        fig, axs = plt.subplots(2, 1, figsize=(9, 18.5))
        phone_panel(axs[0], PL[fl], fl, 'C', ROUTE_C[fl], mode='loop'); axs[0].set_title(f'{fl}층 — 전 (입구 매표 한 곳, 한 바퀴 관람 길)', fontsize=15, color='#555')
        phone_panel(axs[1], PL[fl], fl, 'C', None); axs[1].set_title(f'{fl}층 — 후 (방마다 매표 ●, 보고 싶은 방만)', fontsize=15, color='#b00')
        t = {11: '초록 ●표 = 그 방 매표대(카운터 1.2 × 0.6 m + 직원 1) · 노랑 점선 = 줄 설 자리 2 m · 빨강 "나감" = 나가는 문만\n한 방만 보면 그 방 표 하나, 두 방이면 두 장 — 한 바퀴 길 강제 없음(광수 12/18 21:15)\n보라 칸 = 안 계단: 미디어아트관 ↔ 12층 복도(꼭대기에도 매표대) · 큰 전시실 동 ↔ 12층 회랑(한 표)',
             12: '초록 ●표 = 그 방 매표대 · 회랑 전시실 = 북쪽 문 밖 복도에(회랑 폭 2.4 m라 안은 좁음), 11층 큰 전시실 동과 한 표\n미디어아트관 = 서 안 계단 꼭대기(난간 틈) 매표대 · 빛 전시실 서·동 = 다리 건너 떨어져 따로\n12층 = 수장고(직원) 하나 빼고 전부 전시 · 검은 선 = 난간 · 갈색 선 = 벽(영상 벽이 천장까지)'}[fl]
        fig.text(0.03, 0.005, t, fontsize=10.5, va='bottom', linespacing=1.5)
        fig.subplots_adjust(left=0.01, right=0.99, top=0.97, bottom=0.085, hspace=0.07)
        pth = os.path.join(outd, f'{fl}F_전후.png'); fig.savefig(pth, dpi=150); plt.close(fig); out.append(pth)
        # 후만 크게(가로) — 폰에서 확대
        fig, ax = plt.subplots(figsize=(12, 9.9))
        phone_panel(ax, PL[fl], fl, 'C', None); ax.set_title(f'{fl}층 — 후 크게 (2층짜리 미술관, 방마다 매표 ●)', fontsize=16)
        fig.subplots_adjust(left=0.01, right=0.99, top=0.95, bottom=0.01)
        pth = os.path.join(outd, f'{fl}F_후_크게.png'); fig.savefig(pth, dpi=150); plt.close(fig); out.append(pth)
    return out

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
                elif p['t'] in ('ext', 'panel', 'thermo', 'img'):
                    col = dict(ext='#e02020', panel='#6a6a6a', thermo='#2a9d3a', img='#8899aa')[p['t']]
                    y0_, hh = dict(ext=(0.9, 0.8), panel=(0.6, 2.0), thermo=(1.5, 0.15), img=(0.5, 2.2))[p['t']]
                    ax.add_patch(Rectangle((x + p['s'] - p['w'] / 2, y0_), p['w'], hh, fc=col, ec='none', zorder=4, alpha=.85))
                    ax.text(x + p['s'], y0_ + hh + 0.08, dict(ext='소화기함', panel='소개 글판', thermo='온습도계', img='인왕제색도 확대 이미지')[p['t']], fontsize=6, ha='center', color=col)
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
FIRE_NOTE = ('11·12층을 위아래로 한 구획(서·동 둘): 서 = 11층 서쪽 반 + 12층 서쪽 반 + 미디어아트관(2개 층 통째) + 서 안 계단, 동 = 11층 동쪽 반 + 12층 동쪽 반 + 큰 전시실 동·회랑 + 동 안 계단. '
             '서·동 사이 = 층마다 다리 가운데 방화셔터(쪽문). 계단실·부속실·EV 승강로·샤프트는 넓이에서 뺌(따로 구획, 그대로). '
             '11↔12 에스컬 구멍은 한 구획 안 → 셔터 필요 없음 · 10↔11 에스컬 구멍(11층 바닥)은 둘레 방화셔터 필요(3D·전문가 단계). '
             '서·동을 하나로 합치면 넓이가 1,500 ㎡를 넘어서 둘로 나눔 [기준 추정: 11층 이상, 스프링클러 + 불연 마감이면 1,500 ㎡마다 — 건축법 시행령 46조, 전문가 확인]. '
             '안 계단은 피난 계단이 아님(피난은 바깥 계단 W1·W2·A·E1·E2·B 그대로).')
def ticket_checks():
    """매표대마다(광수 12/18 21:15): 카운터 1.2×0.6 · 직원 1 · 줄 2 m · 방(또는 바로 밖 복도) 안 · 안 계단·뚫린 곳·다른 방과 안 겹침 · 남는 사람 길."""
    out = []
    for t in S.TICKETS:
        fl = t['fl']; P = PL[fl]; z = ZZ[fl].get(t['zid']) if t['zid'] in ZZ[fl] else None
        allg = unary_union([t['counter'], t['staff'], t['queue']])
        cb = t['counter'].bounds; size_ok = sorted([round(cb[2] - cb[0], 2), round(cb[3] - cb[1], 2)]) == [0.6, 1.2]
        ql = max(t['queue'].bounds[2] - t['queue'].bounds[0], t['queue'].bounds[3] - t['queue'].bounds[1])
        host = z['g'] if (z is not None and z['g'].buffer(0.02).contains(allg)) else (P['cor'] if P['cor'].buffer(0.02).contains(allg) else None)
        where = '방 안' if (z is not None and host is z['g']) else ('바로 밖 복도' if host is not None else '밖으로 나감')
        # 지키는 계단(꼭대기 매표)은 겹침에서 뺌
        clash = [st['id'] for st in P['inner'] if st['g'].buffer(0.3).intersects(allg) and st['g'].distance(Point(t['ent'])) > 0.3] + [h['name'] for h in P['holes'] if h['g'].intersects(allg)] + \
                [o['id'] for o in P['zones'] if o['id'] != t['zid'] and o['g'].intersection(allg).area > 0.01] + [sk['n'] for sk in R.SK if sk['g'].intersection(allg).area > 0.01]
        if where == '바로 밖 복도':   # 복도 남는 폭: 매표대 둘레에서 복도 반대편까지
            rest = P['cor'].difference(allg.buffer(0.01))
            far = max(rest.intersection(allg.buffer(4.0)).bounds[3] - allg.bounds[3], 0)
            free = round(min(far, 99), 2)
        else:
            free = round(z['g'].difference(allg).buffer(-0.6).buffer(0.6).intersection(allg.buffer(2.5)).area, 1) if z is not None else 0
        ok = size_ok and ql >= 2.0 - 1e-6 and host is not None and not clash and (where == '방 안' or free >= 1.8)
        out.append(dict(층=f'{fl}F', 방=t['zid'], 표=t['ticket'], 자리=where, 카운터크기=size_ok, 줄m=round(ql, 2), 겹침=clash, 남는폭=free if where != '방 안' else '-', 통과=ok))
    return out
TARGET_NOTE = {'11F-31': '김홍도 종이 그림은 벽 유리 진열장(작은 장 여러 개) — 걸 수 있는 수(액자 기준)보다 많이 들어감, 지금 25점 그대로'}
def write_md_C(CAP, MH):
    """미술관.md 맨 위 '안 C' 칸을 다시 씀(표시 줄 사이만 바꿈, 아래 옛 안 A 기록은 그대로)."""
    pth = os.path.join(H, '미술관.md'); old = open(pth, encoding='utf-8').read()
    A, B = '<!-- 안C 시작 -->', '<!-- 안C 끝 -->'
    if A in old: old = old[:old.index(A)] + old[old.index(B) + len(B):].lstrip('\n')
    FC = S.compartments_C(PL[11], PL[12])
    ev = {fl: json.load(open(os.path.join(H, f'{fl}F', f'plan_{fl}F.json'), encoding='utf-8'))['plan']['evacuation'] for fl in (11, 12)}
    L = [A, '# 11·12층 2층짜리 미술관(안 C, 광수 12/18 20:28 결정) — 자리·걸 수 있는 수', '',
         '- **매표 = 방마다 따로(광수 12/18 21:15)**: 보고 싶은 방 표만 삼(한 방이면 한 장, 두 방이면 두 장) — 한 바퀴 관람 길 강제 없앰(옛 ①~⑫ 길은 전후 그림 \'전\'에만).',
         '- 매표대 = 카운터 1.2 × 0.6 m + 직원 1자리 + 문 앞 줄 설 자리 2 m(카운터 옆, 남는 문 폭 1.2 m는 드나드는 길). 방마다 들어가는 문 하나, 다른 문은 나가는 문만(밖에서 안 열림, 피난 두 방향 그대로).',
         '',
         '| 매표대 | 층 | 표 | 자리 | 메모 |', '|---|---|---|---|---|']
    for t in S.TICKETS:
        L.append(f"| {t['zid']} | {t['fl']}F | {t['ticket']} | 카운터 ({t['counter'].bounds[0]:.1f}, {t['counter'].bounds[1]:.1f})~({t['counter'].bounds[2]:.1f}, {t['counter'].bounds[3]:.1f}) | {t['note'] or '입구 문 안'} |")
    TC = ticket_checks()
    L += ['', '매표대 검사(미술관.py ticket_checks — 하나라도 X면 멈춤): ' + ' · '.join(f"{c['방']}({c['층']}) {'O' if c['통과'] else 'X'}" for c in TC) + f" — {sum(c['통과'] for c in TC)}/{len(TC)} 통과", '',
         '- 안 계단 2곳(폭 1.5 m, 단 0.175 m × 24, 디딤 0.27 m, 계단참 1.5 m, 양쪽 손잡이 + 뚫린 쪽 난간 1.2 m): 서 = 미디어아트관 서벽 따라 곧은 계단 · 동 = 11F-36 가운데 뚫린 곳 안 ㄷ자. 12층은 작품 수장고(12F-32, 직원)만 비전시.',
         f'- 기준 그림 폭 {PW} m(지금 걸린 모네·고흐 액자 가로 가운데 값) + 사이 {PGAP} m, 문 앞 0.3 m·모서리 0.5 m·소화기함·글판 자리 뺌.', '',
         '## 방별 걸 수 있는 작품 수', '', '| 방 | 넓이 ㎡ | 벽 길이 m | 쓸 수 있는 길이 m | 걸 수 있는 수 | 지금 | 목표 | 메모 |', '|---|---|---|---|---|---|---|---|']
    tot = [0, 0, 0]
    for fl in (11, 12):
        for c in CAP[fl]:
            tgt = max(c['걸수있는수'], c['지금']); tot[0] += c['걸수있는수']; tot[1] += c['지금']; tot[2] += tgt
            L.append(f"| {c['id']} {c['이름']} | {c['넓이']} | {c['벽길이합']} | {c['쓸수있는길이합']} | {c['걸수있는수']} | {c['지금']} | {tgt} | {TARGET_NOTE.get(c['id'], '')} |")
    L += [f'| **합** | | | | **{tot[0]}** | **{tot[1]}** | **{tot[2]}** | 목표 = 방마다 걸 수 있는 수(진열장 방은 지금 수) |', '',
          f"## 미디어아트관(11F-35, 영상 벽) — 천장 {MH['천장']}", '', '| 면 | 길이 m | 높이 m | 넓이 ㎡ | 뺌 ㎡ | 쏠 수 있는 넓이 ㎡ | 까닭 |', '|---|---|---|---|---|---|---|']
    L += [f"| {w['벽']} | {w['길이']} | {w['높이']} | {w['넓이']} | {w['뺌']} | {w['쏠수있는넓이']} | {w['까닭']} |" for w in MH['벽']]
    L += [f"| 바닥 | | | {MH['바닥']} | | {MH['바닥']} | {MH['바닥까닭']} |", f"| **합(벽 4면 + 바닥)** | | | | | **{round(MH['벽합'] + MH['바닥'], 1)}** | 벽 {MH['벽합']} + 바닥 {MH['바닥']} |", '',
          '## 방화 구획(11·12층 위아래 한 구획, 서·동 둘)', '', FIRE_NOTE, '', '| 구획 | 11층 ㎡ | 12층 ㎡ | 합 ㎡ | 기준 1,500 ㎡ 안 |', '|---|---|---|---|---|']
    L += [f"| {c['n']} | {c['a11']:.0f} | {c['a12']:.0f} | {c['a']:.0f} | {'O' if c['a'] <= 1500 else 'X'} |" for c in FC]
    L += ['', '## 피난 거리(방 안 가장 먼 점 → 바깥 계단, 걸음 m)', '', '기준 50 m 이하 [추정: 건축법 시행령 34조, 내화 구조·불연 마감 — 전문가 확인]. 안 계단은 피난 계단으로 세지 않음.', '',
          '| 방 | 가까운 계단 | m | 두 번째 계단 | m | 50 m 안 |', '|---|---|---|---|---|---|']
    for fl in (11, 12):
        for e in ev[fl]:
            t = e['two_stairs']
            if not t: continue
            L.append(f"| {e['id']} {e['name']} | {t[0][0]} | {t[0][1]} | {t[1][0] if len(t) > 1 else '-'} | {t[1][1] if len(t) > 1 else '-'} | {'O' if t[0][1] <= 50 else 'X'} |")
    L += ['', '그림(폰): `/home/claude/ws/museum2/` 11F_전후·11F_후_크게·12F_전후·12F_후_크게 (저장소 밖).', '', B, '']
    open(pth, 'w', encoding='utf-8').write('\n'.join(L) + old)
if __name__ == '__main__':
    import shutil
    OUTD = {11: os.path.join(H, '11F'), 12: os.path.join(H, '12F')}
    os.makedirs(OUTD[12], exist_ok=True)
    # 1. 안 C로 덮어쓰기(평면 json·그림)
    for fl in (11, 12):
        src = os.path.join(H, '11F_12F_새안', f'안{OPT}_{fl}층.json'); dst = os.path.join(OUTD[fl], f'plan_{fl}F.json')
        d = json.load(open(src, encoding='utf-8'))
        for z in d['zones']:
            if z['id'] == '11F-31': z['what'] = '김홍도 25점: 벽 유리 진열장 21점 · 가운데 진열대 1(4점) · 의자 1 (작품표_11F.json) · 입구 안 매표대'
            if z['id'] == '11F-32': z['what'] = '모네 3 + 인상파 물·풍경 5 = 8점(작품표_11F.json, Duet D2 12/19) · 입구 안 매표대(카운터 1.2×0.6 m + 직원 1)'
        d['status'] = '확정(광수 12/18 20:28 "11·12층 2층짜리 미술관 하나, 안 계단, 서쪽 큰 방 통째 미디어아트관") — 옛 안 A(12/17 20:48)·안 B는 11F_12F_새안/에 기록만'
        FC = S.compartments_C(PL[11], PL[12])
        d['fire_compartments'] = dict(note=FIRE_NOTE, 구획=[dict(name=c['n'], area_11F_m2=c['a11'], area_12F_m2=c['a12'], area_m2=c['a'], 기준_m2=1500, ok=c['a'] <= 1500) for c in FC])
        d['evac_max_m'] = max(t[1] for e in d['evacuation'] for t in e['two_stairs'][:1])
        d['evac_rule'] = '방 안 가장 먼 점 → 가장 가까운 바깥 계단 걸음 ≤ 50 m [기준 추정: 건축법 시행령 34조, 주요 구조 내화·불연 마감 — 전문가 확인] · 안 계단은 피난 계단이 아님'
        json.dump(dict(plan=d), open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        shutil.copy(os.path.join(H, '11F_12F_새안', f'안{OPT}_{fl}층.png'), os.path.join(OUTD[fl], f'{fl}F_평면_공간번호.png'))
        # 점검표(재조립.py 꼴) — 안 C 검사 결과 그대로. 옛 다른눈.md(안 A 때)는 붙이지 않음
        import tempfile
        PL[fl]['name'] = '2층짜리 미술관(안 C, 광수 12/18 20:28)'
        with tempfile.TemporaryDirectory() as td:
            R.write_md(PL[fl], {int(k): tuple(v) for k, v in d['check'].items()}, td)
            shutil.copy(os.path.join(td, f'{fl}F_점검표.md'), os.path.join(OUTD[fl], f'{fl}F_점검표.md'))
    ALL = {11: [], 12: []}; CH = {}
    CHG = {'11F-32': ['옛 11F-35(모네 방)가 미디어아트관이 되어 모네 5점을 입구 방(옛 매표 방)으로 옮김 — 작품은 그대로, 자리만', '수련 연못 1917~19·수련 1916~19·수련 1919 3점 뺌(자유 이용 표시 없음/못 찾음) → 공개 모네 2점(일본식 다리·건초 더미)',
                      '매표 카운터 2.4 m = 입구 문 안 1.2 m(문 앞 1.5 m 비움), 카운터 뒤 서벽은 안 씀'],
           '11F-36': ['비로봉 못 찾음 → 같은 화첩 「백천교」로 바꿈', '낱장 6장 크기는 1장만 확인, 나머지는 같은 화첩 값(추정)', '가운데 뚫린 곳(4.2 × 6.7 m)에 ㄷ자 안 계단 — 벽 작품 앞 1.8 m 지킴(검사 칸)'],
           '11F-31': ['전시안 = 벽 17 + 가운데 진열대 2(8점). 가운데 진열대 2개째는 벽 것 앞 1.8 m 보는 길을 지키면 자리가 없음(격자 0.1 m로 다 찾아봄) → 4장을 남쪽 벽 진열장으로: 벽 21 + 가운데 1(4점) = 25점 그대로', '낱장 크기는 3장만 확인, 나머지 22장은 그 사이 값(추정)'],
           '12F-31': ['시카고 2점(침실·자화상) → 고흐 협죽도·해바라기·파란 장갑 정물(Duet D2 12/19) — 고흐 후보가 3점뿐이라 7점(걸 수 있는 8)'],
           '12F-36': ['새로 채움(Duet D2 12/19): 인상파 사람·정원 8점 — 걸 수 있는 10이지만 남벽 가운데는 안 계단 앞 1.8 m, 북벽 동쪽은 문 밖 매표대 1.8 m라 비움', '동벽 인왕제색도 확대 이미지 자리는 비워 둠'],
           '12F-33': ['새로 채움(Duet D2 12/19): 마네 꽃·정물 3점 — 창가라 유화만, 매표대 쪽(남쪽) 벽은 비움'],
           '12F-34': ['새로 채움(Duet D2 12/19): 팡탱라투르 꽃·정물 3점 — 창가라 유화만, 매표대 쪽(남쪽) 벽은 비움']}
    for r in ROOMS:
        ALL[r['fl']] += rows(r); CH[r['id']] = checks(r)
        elev_sheet(r, os.path.join(OUTD[r['fl']], f"{r['id']}_벽펼침.png"))
    CAP = {fl: [capacity(fl, zid) for zid in EXH[fl]] for fl in (11, 12)}
    MH = media_hall()
    MH['영상작품'] = [dict(번호=n, 작가=FACTS['n%02d' % n]['작가'], 제목=FACTS['n%02d' % n]['제목'], 연도=FACTS['n%02d' % n]['연도'], 소장=FACTS['n%02d' % n]['소장'],
                       자유이용=FACTS['n%02d' % n]['표시'], 주소=FACTS['n%02d' % n]['주소'], 그림=FACTS['n%02d' % n]['그림']) for n in range(54, 66)]   # ⑤ 미디어아트 12점(Duet D2 12/19)
    for fl in (11, 12):
        floor_sheet(fl, os.path.join(OUTD[fl], f'{fl}F_미술관_한눈.png'))
        rs = [r for r in ROOMS if r['fl'] == fl]
        js = dict(층=f'{fl}F', 쓰임='2층짜리 미술관(안 C 확정, 광수 12/18 20:28)', 작품=ALL[fl], 뺀작품=OUT if fl == 11 else [],
                  방=[dict(id=r['id'], 주제=r['theme'], 작가=ARTIST[r['artist']], 벽색=r['wall'], 바닥색=r['floor'], 밝기lx=r['lux'], 작품수=r['nart'],
                          벽검사=r['walllog'], 전시안과다른점=CHG.get(r['id'], []), 가운데=[dict(n=q['n'], 자리=None if q['fp'] is None else [round(v, 2) for v in q['c']]) for q in r['centers']],
                          지킴이=None if r['guard'] is None else [round(r['guard'].x, 2), round(r['guard'].y, 2)], 카메라=[round(v, 2) for v in r.get('cam', (0, 0))],
                          검사={k: [v[0], v[1]] for k, v in CH[r['id']].items()}) for r in rs],
                  걸수있는수=dict(기준=f'지금 걸린 그림(모네·고흐 액자) 가로 가운데 값 {PW} m + 사이 {PGAP} m, 문 앞 0.3 m·모서리 0.5 m 빼고, 소화기함·글판 자리 빼고', 방=CAP[fl]),
                  미디어아트관=MH if fl == 11 else None, 매표=[dict(방=t['zid'], 표=t['ticket'], 카운터=[round(v, 2) for v in t['counter'].bounds], 메모=t['note']) for t in S.tickets(fl)], 매표방식='방마다 따로 — 보고 싶은 방 표만(광수 12/18 21:15), 한 바퀴 길 강제 없음',
                  기준=dict(층사이높이=f'{FH} m [계산]', 회랑밑천장=f'{CLR} m [추정]', 줄=f'그림 앞 {ROPE_D} m · 높이 {ROPE_H} m(12층 회랑 2.4 m는 줄 없이 바닥 선)', 이름표='12 × 18 cm · 높이 1.2 m · 그림 오른쪽',
                          간격='그림 사이 1.0 m 이상, 큰 작품(폭 2 m 이상) 옆 1.5 m, 소화기함–작품 1 m', 보는길='벽 것 앞(줄 포함)에서 가운데 것·안 계단·카운터까지 1.8 m 이상'))
        json.dump(js, open(os.path.join(OUTD[fl], f'작품표_{fl}F.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(fl, '작품', len(ALL[fl]))
    for r in ROOMS:
        print(r['id'], r['theme'], '작품', r['nart'], {k: v[0] for k, v in CH[r['id']].items()})
        for l in r['walllog']:
            if l['뺀것'] or l['문제']: print('   ', l)
        print('   가운데', [(q['n'], q['fp'] is not None, q.get('c')) for q in r['centers']], '지킴이', r['guard'])
    for fl in (11, 12):
        for c in CAP[fl]: print('걸수', c['id'], c['이름'], c['벽길이합'], c['쓸수있는길이합'], c['걸수있는수'], '지금', c['지금'], '11층바깥벽', c['그중11층바깥벽'])
    print('미디어', MH['벽합'], MH['바닥'])
    TC = ticket_checks()
    for c in TC: print('매표', c)
    if not all(c['통과'] for c in TC): print('매표대 검사 X — 멈춤'); sys.exit(1)
    bad = [(r['id'], k) for r in ROOMS for k, v in CH[r['id']].items() if not v[0]]
    if bad: print('방 검사 X — 멈춤', bad); sys.exit(1)
    imgs = phone_sheets('/home/claude/ws/museum2')
    write_md_C(CAP, MH)
    print('그림', imgs)
    json.dump(dict(ALL=ALL, CH=CH, OUT=OUT, CAP=CAP, MH=MH, PW=PW), open('/tmp/미술관_out.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
