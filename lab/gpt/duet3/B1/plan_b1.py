# B1(지하 1층) 새 평면 초안 — 1층 19.9 v5 위층 맞춤. 읽기만 함(a19 코드 안 고침).
# 실행: python3 lab/gpt/duet3/B1/plan_b1.py  → B1/평면_초안.png, B1/규칙검사.json, B1/plan_b1.json
# 좌표: 3D X(동+), Z(남+) m. 축 X300 대칭. 바깥 곡벽 = 옛 B1-13 둘레 창고의 안쪽 구멍(건물 외곽).
import json, os, math
from shapely.geometry import Polygon, box, LineString, Point, MultiPolygon
from shapely.ops import unary_union
from shapely.affinity import scale

H = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(H, '../../a19/B1/B1.js'), encoding='utf-8').read()
OLD = json.loads(s[s.index('={') + 1:].rstrip().rstrip(';'))
OR = {r['id']: r for r in OLD['rooms']}
def oldpoly(i):
    ps = []
    for pol in OR[i]['p']:
        ps.append(Polygon(pol[0], pol[1:]))
    return unary_union(ps)
RING_OLD = oldpoly('B1-13')
FP = Polygon(OR['B1-13']['p'][0][1])            # 건물 외곽(곡벽) = 둘레 창고의 구멍
FP = FP.buffer(0)

def M(g):  # X300 거울
    return scale(g, xfact=-1, yfact=1, origin=(300, 0))
def B(x1, z1, x2, z2):
    return box(min(x1, x2), min(z1, z2), max(x1, x2), max(z1, z2))
def mb(x1, z1, x2, z2):
    return B(600 - x1, z1, 600 - x2, z2)

S = []   # 공간 목록: dict(id,n,k,g,to,core,brand,old)
def add(i, n, k, g, to, core=False, brand='', old='', clip=True):
    if clip: g = g.intersection(FP)
    S.append(dict(id=i, n=n, k=k, g=g.buffer(0), to=to, core=core, brand=brand, old=old))

# ───────────── 북쪽 띠 (Z -60 ~ -47.6) : 1층 v5 A·B 코어 그대로 위아래 맞춤
add('B1-01', '청소·미화 창고(서)', 'staff', B(264, -54.7, 269, -47.6), ['R'], old='새로')
add('B1-02', '방재 분실(소방 장비)(동)', 'staff', mb(264, -54.7, 269, -47.6), ['R'], old='새로')
add('B1-03', '손님 화장실 A(서)', 'wc', B(269, -57.6, 275.2, -47.6), ['C'], old='A 코어 화장실')
add('B1-04', '손님 화장실 B(동)', 'wc', mb(269, -57.6, 275.2, -47.6), ['C'], old='B 코어 화장실')
for side, f in (('A', B), ('B', mb)):
    add(side + '.비상EV', '비상용 EV(%s)' % side, 'ev', f(275.2, -57.2, 279.2, -53.2), [side + '.승강장'], core=True)
    add(side + '.승강장', '비상용 EV 승강장(%s)' % side, 'lobby', f(275.2, -53.2, 279.2, -47.6), ['C'], core=True)
    add(side + '.계단', '특별피난계단(%s) B5~RF' % side, 'stair', f(279.2, -57.8, 283.2, -51.6), [side + '.부속실'], core=True)
    add(side + '.부속실', '계단 부속실(%s)' % side, 'lobby', f(279.2, -51.6, 283.2, -47.6), ['C'], core=True)
    add(side + '.EV', '손님 EV 2대(%s) B5~13F' % side, 'ev', f(283.2, -54.7, 286.3, -47.6), ['C'], core=True)
    add(side + '.DSPS', '설비 샤프트 DS·PS(%s) + 곡벽 뒤 배관 공간' % side, 'pipe', f(283.2, -62, 286.3, -54.7).union(f(279.2, -62, 283.2, -57.8)).union(f(275.2, -62, 279.2, -57.2)), ['%s.EV홀' % side], core=True)
    add(side + '.EV홀', 'EV홀(%s)' % side, 'hall', f(286.3, -62, 289.3, -47.6), ['C'], core=True)
# 9번(12/16 18:27): 검품·냉장 창고 → 매장 2칸 + 가운데 마켓 보충 창고(둘레 복도 ↔ 마켓 직원 문). 창고는 바깥 B1-33·B1-32 씀
add('B1-05', '한결 발효식품(김치·장·젓갈)', 'shop', B(289.3, -60, 297, -47.6), ['C', 'R'], brand='한결', old='B1-05 검품·냉장 창고 서쪽 → 매장')
add('B1-48', '마켓 보충 창고(푸른장)', 'store', B(297, -60, 303, -44), ['R', 'B1-12'], old='B1-05 가운데 → 마켓 보충 창고')
add('B1-13', '다온 차·건강식품(차·꿀·홍삼)', 'shop', B(303, -60, 310.7, -47.6), ['C', 'R'], brand='다온', old='B1-05 검품·냉장 창고 동쪽 → 매장')

# ───────────── 화물 EV(W2·E2) : 1층 v5 264.4~268 / -47.6~-44.6
add('W2.화물', '화물 EV(W2) B5~15F', 'ev', B(264.4, -47.6, 268, -44.0), ['R'], core=True)
add('E2.화물', '화물 EV(E2) B2~15F', 'ev', mb(264.4, -47.6, 268, -44.0), ['R'], core=True)

# ───────────── 서쪽 Z -44 ~ -31 : 물비늘 수산 / 동쪽: 오늘찬 델리
add('B1-06', '수산 손질실', 'kitchen', B(264, -44.0, 268, -39), ['R', 'B1-07'], old='B1-02')
add('B1-07', '물비늘 수산', 'shop', B(268, -44.0, 277, -31), ['C'], brand='물비늘', old='B1-03')
add('B1-08', '반찬 조리실', 'kitchen', mb(264, -44.0, 268, -39), ['R', 'B1-09'], old='B1-12 (동북 → 여기, 1층 코어와 겹쳐서)')
add('B1-09', '오늘찬 델리', 'shop', mb(268, -44.0, 277, -31), ['C'], brand='오늘찬', old='새 매장 자리(반찬 조리실 붙음)')
for side, f in (('W2', B), ('E2', mb)):
    add(side + '.계단', '특별피난계단(%s) B5~12F' % side, 'stair', f(264, -39, 268, -31), [side + '.부속실'], core=True)
    add(side + '.부속실', '계단 부속실(%s)' % side, 'lobby', f(264, -31, 268, -28), ['C'], core=True)
    add(side + '.EV', '손님 EV(%s) B5~12F' % side, 'ev', f(268, -28, 270.5, -23.6), ['C'], core=True)
add('B1-10', '고객 물품 보관함', 'service', B(264, -28, 268, -23.6).union(B(264, -23.6, 272, -17)), ['C'], old='B1-33·34 직원 화장실·샤프트 자리')
add('B1-11', '수유실·유모차 대여', 'service', mb(264, -28, 268, -23.6).union(mb(264, -23.6, 272, -17)), ['C'], old='B1-32')
for side, f in (('W1', B), ('E1', mb)):
    add(side + '.계단', '특별피난계단(%s) B5~10F' % side, 'stair', f(264, -17, 268, -9), [side + '.부속실'], core=True)
    add(side + '.부속실', '계단 부속실(%s)' % side, 'lobby', f(264, -9, 270.5, -6), ['C'], core=True)
    add(side + '.EV', '손님 EV 2대(%s) B5~10F' % side, 'ev', f(268, -17, 270.5, -9), ['C'], core=True)

# ───────────── 에스컬레이터(복도 안 물건) 1층 v5: 275~279 / 321~325, Z -28~-13
ESC = {'ESC-W': B(275, -28, 279, -13), 'ESC-E': mb(275, -28, 279, -13)}
CIN = {'ESC-C(영화관 로비↓B1) 1층 v5 자리': B(288.6, 7.67, 302.2, 10.53),
       'ESC-C 3 m 동쪽으로 옮긴 경우': B(291.6, 7.67, 305.2, 10.53)}

# ───────────── 마켓 (옛 B1-16·17 자리 그대로)
add('B1-12', '푸른장 마켓(신선·그로서리·계산대)', 'shop', B(280, -44, 320, -16.3), ['C'], brand='푸른장', old='B1-16·17 합침(가운데 벽 없앰, 9번)')

# ───────────── 남서 : 한상마루 푸드홀 주방 7곳 (서쪽 5 + 남쪽 2), 앞=손님 쪽, 뒤문=직원 둘레 복도
st = ['무쇠솥 곰탕', '면가락 칼국수', '도롱 분식', '유즈나미 라멘', '붉은등 반점', '사테라 쌀국수', 'BUN & BRICK']
zs = [-6, -2, 2, 6, 10, 14]
zs[-1] = 18.2   # 주방 5 는 남쪽 복도 끝 곡벽 쐐기까지(막다른 틈 안 남게)
for i in range(5):
    add('B1-%02d' % (14 + i), '한상마루 주방 %d · %s' % (i + 1, st[i]), 'stall', B(264, zs[i], 276.5, zs[i + 1]), ['C', 'R'], brand=st[i], old='B1-05 나눔')
add('B1-19', '한상마루 주방 6 · ' + st[5], 'stall', B(264, 18.2, 279, 30), ['C', 'R'], brand=st[5], old='B1-05 나눔')
add('B1-20', '한상마루 주방 7 · ' + st[6], 'stall', B(279, 18.2, 284.5, 30), ['C', 'R'], brand=st[6], old='B1-05 나눔')
# 남동 (같은 덩어리 거울) : 와인 + 베이커리·커피
add('B1-21', 'CAVELIAN 와인', 'shop', mb(264, -6, 276.5, 18.2), ['C', 'R'], brand='CAVELIAN', old='B1-09')
add('B1-22', '밀결 베이커리·커피', 'shop', mb(264, 18.2, 284.5, 30), ['C', 'R'], brand='밀결', old='B1-08')

# ───────────── 남쪽 S 코어 (1층 v5 서 284.5~295.05 / 동 거울, Z 18.2~29.6)
for side, f in (('S서', B), ('S동', mb)):
    add(side + '.장애인WC', '장애인 화장실(%s)' % side, 'wc', f(284.5, 18.2, 287.75, 30), ['C'], core=True)
    add(side + '.부속실', '계단 부속실(%s)' % side, 'lobby', f(287.75, 18.2, 291.55, 21.4), ['C'], core=True)
    add(side + '.계단', '특별피난계단(%s)' % side, 'stair', f(287.75, 21.4, 291.55, 27.4), [side + '.부속실'], core=True)
    add(side + '.EV', '손님 EV(%s)' % side, 'ev', f(291.55, 18.2, 295.05, 21.6), ['C'], core=True)
add('B1-23', '보드레 과자점', 'shop', B(295.05, 18.2, 300, 30).union(B(291.55, 21.6, 295.05, 30)), ['C'], brand='보드레', old='B1-06')
add('B1-24', 'CRÉMOLLE 디저트', 'shop', mb(295.05, 18.2, 300, 30).union(mb(291.55, 21.6, 295.05, 30)), ['C'], brand='CRÉMOLLE', old='B1-07')
# S 코어 계단 아래 남는 곡벽 조각 → 장애인 WC 에 붙임(위에서 Z 30까지 잡음). 계단 뒤 조각 → 과자점에 붙임
for side, f in (('S서', B), ('S동', mb)):
    rest = f(287.75, 27.4, 291.55, 30).intersection(FP)
    tgt = 'B1-23' if side == 'S서' else 'B1-24'
    for o in S:
        if o['id'] == tgt: o['g'] = o['g'].union(rest).buffer(0)
# 9번: 보드레·CRÉMOLLE 뒤(계단 뒤 띠)에 보충 창고 칸 + 둘레 복도 직원 문
for tgt, nid, nm in (('B1-23', 'B1-49', '보드레 보충 창고'), ('B1-24', 'B1-50', 'CRÉMOLLE 보충 창고')):
    o = [q for q in S if q['id'] == tgt][0]
    st_ = o['g'].intersection(B(280, 27.4, 320, 40)).buffer(0)
    o['g'] = o['g'].difference(st_).buffer(0)
    add(nid, nm, 'store', st_, ['R', tgt], old='9번 새로', clip=False)

# ───────────── 좌석 광장(트인 곳 — 복도와 한 덩어리, 벽 없음)
OPEN = {'B1-25 노을 마당(좌석 광장 서)': B(280, -11.7, 300, 14), 'B1-26 해돋이 마당(좌석 광장 동)': B(300, -11.7, 320, 14)}

# ───────────── 건물 밖 직원 구역 (옛 판 그대로 + 동쪽만 다시 짬)
OUT = []
def addo(i, n, k, g, to, old=''):
    OUT.append(dict(id=i, n=n, k=k, g=g.buffer(0), to=to, core=False, brand='', old=old))
for oid, nid, n, k in (('B1-18', 'B1-30', '직원 탈의·휴게(식품관, 서)', 'staff'), ('B1-19', 'B1-31', '사무·보안(검수)', 'staff'),
                       ('B1-20', 'B1-32', '검수장(하역)', 'dock'), ('B1-21', 'B1-33', '냉장·냉동실', 'store'),
                       ('B1-22', 'B1-34', '상온 창고', 'store'), ('B1-26', 'B1-35', '든든 직원식당·주방', 'fnb'),
                       ('B1-27', 'B1-36', '직원 주차장(직원 램프)', 'park')):
    addo(nid, n, k, oldpoly(oid), ['R'], old=oid)
# 9번: 서쪽 탈의·휴게(B1-30) 북서 모서리에 직원 화장실 2칸(탈의실 안에서 들어감)
_g30 = [q for q in OUT if q['id'] == 'B1-30'][0]
_wf = B(254.5, -79.4, 258.25, -73.0).intersection(_g30['g']); _wm = B(258.25, -79.4, 262.0, -73.0).intersection(_g30['g'])
_g30['g'] = _g30['g'].difference(_wf).difference(_wm).buffer(0)
addo('B1-30a', '직원 화장실(여, 탈의실 안)', 'wc', _wf, ['B1-30'], old='9번 새로')
addo('B1-30b', '직원 화장실(남, 탈의실 안)', 'wc', _wm, ['B1-30'], old='9번 새로')
# 동쪽 직원 구역(X 340.7~374.8, Z -48~30) 다시 짬: 직원 복도(동) 357~360 + 위·아래 가지(둘레 복도와 고리)
CUT = RING_OLD.union(FP).union(oldpoly('B1-26')).union(oldpoly('B1-27')).union(oldpoly('B1-22'))
def E_(x1, z1, x2, z2): return B(x1, z1, x2, z2).difference(CUT)   # 동쪽 직원 구역: 서쪽 끝은 둘레 복도 곡선에 딱 붙임
EC = E_(357, -48, 360, 24).union(E_(336, -48, 360, -45)).union(E_(336, 21, 360, 24))
addo('B1-37', '쓰레기·분리수거', 'dock', E_(336, -45, 357, -32), ['R', 'EC'], old='B1-23')
addo('B1-38', '직원 탈의실(여)', 'staff', E_(336, -32, 357, -12), ['R', 'EC'], old='B1-38')
addo('B1-39', '직원 휴게실', 'staff', E_(336, -12, 357, -2), ['R', 'EC'], old='B1-37')
addo('B1-40', '직원 탈의실(남)', 'staff', E_(336, -2, 357, 14), ['R', 'EC'], old='B1-24')
addo('B1-41', '직원 화장실(여)', 'wc', E_(336, 14, 348.85, 21), ['EC'], old='B1-35')
addo('B1-42', '직원 화장실(남)', 'wc', E_(348.85, 14, 357, 21), ['EC'], old='B1-36')
addo('B1-43', '직원 샤워·세면·세탁(여)', 'staff', E_(360, -48, 374.8, -36), ['EC'], old='B1-41')
addo('B1-44', '온라인 주문 담기·포장', 'store', E_(360, -36, 374.8, -6), ['EC'], old='B1-25')
addo('B1-45', '직원 샤워실(남)', 'staff', E_(360, -6, 374.8, 4), ['EC'], old='B1-39')
addo('B1-46', '직원 세면·세탁실(남)', 'staff', E_(360, 4, 374.8, 12), ['EC'], old='B1-40')
addo('B1-47', '온라인 출고 대기', 'store', E_(360, 12, 374.8, 24).union(E_(362, 24, 374.8, 30)), ['EC', 'B1-36'], old='B1-29 막음 칸 흡수')

INNER = unary_union([o['g'] for o in S])
for k, g in ESC.items(): pass
CORR = FP.difference(INNER).buffer(0)          # 손님 복도 + 광장(트인 곳)
outer_rooms = unary_union([o['g'] for o in OUT])
RING = RING_OLD.difference(outer_rooms).difference(EC).buffer(0)
# 둘레 복도 바깥에 남는 옛 판 조각(B1-31 막음, 흙막이) = 방 아님
TARGET = {'C': CORR, 'R': RING, 'EC': EC}
ALL = S + OUT
BYID = {o['id']: o for o in ALL}

# ───────────── 검사
res = {'방': [], '문': [], '요약': {}}
def _lines(g):
    if g.is_empty: return []
    if g.geom_type == 'LineString': return [g]
    if hasattr(g, 'geoms'):
        out = []
        for x in g.geoms: out += _lines(x)
        return out
    return []
def shared(a, b):
    from shapely.ops import linemerge
    ls = _lines(b.boundary.intersection(a.buffer(0.06)))   # 옛 판 꼭짓점이 살짝 어긋나도 맞닿음으로 봄
    if not ls: return 0, None
    m = linemerge(ls); segs = [m] if m.geom_type == 'LineString' else list(m.geoms)
    L = sum(x.length for x in segs)
    sg = max(segs, key=lambda x: x.length)
    return L, sg.interpolate(0.5, normalized=True)
bad = []
arrows = []
for o in ALL:
    row = dict(id=o['id'], n=o['n'], k=o['k'], 넓이=round(o['g'].area, 1), 문=[])
    for t in o['to']:
        tg = TARGET[t] if t in TARGET else BYID[t]['g']
        L, p = shared(o['g'], tg)
        need = 0.9 if o['k'] not in ('shop', 'stall', 'hall', 'lobby') else 1.2
        ok = L >= need
        row['문'].append(dict(to=t, 맞닿은길이=round(L, 2), ok=ok))
        if p is not None: arrows.append((o['id'], t, p.x, p.y, ok))
        if not ok: bad.append('%s %s → %s 맞닿음 %.2f m' % (o['id'], o['n'], t, L))
    # 직사각형(EV·계단·샤프트)
    if o['k'] in ('ev', 'stair'):
        g = o['g']; rect = abs(g.area - g.envelope.area) < 0.2   # 곡벽 꼭짓점 반올림 오차(0.14㎡) 빼고
        row['직사각형'] = rect
        if not rect: bad.append('%s %s 직사각형 아님(곡벽에 잘림)' % (o['id'], o['n']))
    res['방'].append(row)
# 겹침
ov = []
for i in range(len(ALL)):
    for j in range(i + 1, len(ALL)):
        a = ALL[i]['g'].intersection(ALL[j]['g']).area
        if a > 0.05: ov.append('%s × %s %.2f㎡' % (ALL[i]['id'], ALL[j]['id'], a))
# 복도 한 덩어리 / 떠 있는 칸
cp = list(CORR.geoms) if CORR.geom_type == 'MultiPolygon' else [CORR]
cp = [p for p in cp if p.area > 0.01]
cp.sort(key=lambda p: -p.area)
WALL = FP.boundary.buffer(0.45)   # 바깥벽 두께 0.4 m 안쪽 조각 = 벽 속(칸 아님)
wall_bits = [(round(p.centroid.x, 1), round(p.centroid.y, 1), round(p.area, 2)) for p in cp[1:] if p.area < 0.5 and WALL.contains(p)]
float_bits = [(round(p.centroid.x, 1), round(p.centroid.y, 1), round(p.area, 2)) for p in cp[1:] if not (p.area < 0.5 and WALL.contains(p))]
# 좁은 틈: 복도에서 폭 2.4 m 못 되는 곳(넓이 > 1㎡)
fat = CORR.buffer(-1.2).buffer(1.2)
narrow = [round(p.area, 1) for p in (lambda g: list(g.geoms) if hasattr(g, 'geoms') else [g])(CORR.difference(fat).buffer(-0.05).buffer(0.05)) if p.area > 1.0]
nb = [(round(p.centroid.x, 1), round(p.centroid.y, 1), round(p.area, 1)) for p in (lambda g: list(g.geoms) if hasattr(g, 'geoms') else [g])(CORR.difference(fat).buffer(-0.05).buffer(0.05)) if p.area > 1.0]
# 대칭 (모양 덩어리) : 안쪽 공간 합집합 vs 거울
U = unary_union([o['g'] for o in S]); Um = M(U)
sym_iou = U.intersection(Um).area / U.union(Um).area
asym = [(round(p.centroid.x, 1), round(p.centroid.y, 1), round(p.area, 1)) for p in (lambda g: list(g.geoms) if hasattr(g, 'geoms') else [g])(U.symmetric_difference(Um)) if p.area > 0.5]
# 에스컬·영화관 에스컬 겹침
esc = {}
for k, g in list(ESC.items()) + list(CIN.items()):
    hit = [o['id'] for o in S if o['g'].intersection(g).area > 0.01]
    land = None
    if 'ESC-C' in k:
        x1, z1, x2, z2 = g.bounds
        L = B(x1 - 3, z1, x1, z2)       # 1층 화살표 서쪽 → B1 서쪽 끝 내림, 앞 3 m 비워야
        land = [o['id'] for o in S if o['g'].intersection(L).area > 0.01] + (['밖'] if not FP.contains(L) else [])
    esc[k] = dict(겹치는_방=hit, 내리는곳_3m_막힘=land, 안에있음=FP.contains(g))
# 9번 ⑥: 매장마다 "창고(바깥) → 직원 복도 → 매장 직원 문" 길 (손님 복도·다른 매장 안 거침)
BACKK = ('staff', 'store', 'dock', 'kitchen')
adj = {}
for o in ALL:
    for t in o['to']:
        adj.setdefault(o['id'], set()).add(t); adj.setdefault(t, set()).add(o['id'])
supply = {}
for o in ALL:
    if o['k'] not in ('shop', 'stall'): continue
    seen = {'R', 'EC'}; fr = ['R', 'EC']; ok = False
    while fr:
        n_ = fr.pop()
        for m in adj.get(n_, ()):
            if m == o['id']: ok = True
            if m in seen or m in ('C',) or m not in BYID or BYID[m]['k'] not in BACKK: continue
            seen.add(m); fr.append(m)
    supply[o['id']] = ok
res['요약_직원보충길'] = dict(모두있음=all(supply.values()), 없음=[k for k, v in supply.items() if not v], 매장=supply)
res['요약'] = dict(공간수_건물안=len(S), 공간수_밖=len(OUT), 문못붙음=bad, 겹침=ov,
                 복도_덩어리=len(cp) - len(wall_bits), 떠있는칸=float_bits, 벽속_조각=wall_bits, 좁은틈_2_4m미만=nb,
                 대칭_IoU=round(sym_iou, 4), 대칭_어긋남=asym, 에스컬=esc,
                 손님복도_넓이=round(CORR.area - sum(g.area for g in ESC.values()), 1),
                 건물안_넓이=round(FP.area, 1), 둘레복도_넓이=round(RING.area, 1))
res['요약']['직원보충길_없는매장'] = res['요약_직원보충길']['없음']
json.dump(res, open(os.path.join(H, '규칙검사.json'), 'w'), ensure_ascii=False, indent=1)

def gj(g):
    gs = list(g.geoms) if hasattr(g, 'geoms') else [g]
    return [[list(map(lambda c: [round(c[0], 2), round(c[1], 2)], p.exterior.coords))] + [[[round(c[0], 2), round(c[1], 2)] for c in r.coords] for r in p.interiors] for p in gs if p.geom_type == 'Polygon']
json.dump(dict(외곽=gj(FP), 복도=gj(CORR), 둘레복도=gj(RING), 직원복도_동=gj(EC),
               공간=[dict(id=o['id'], n=o['n'], k=o['k'], brand=o['brand'], old=o['old'], to=o['to'], core=o['core'], 넓이=round(o['g'].area, 1), p=gj(o['g'])) for o in ALL],
               트인곳={k: gj(g) for k, g in OPEN.items()}, 에스컬={k: gj(g) for k, g in list(ESC.items()) + list(CIN.items())},
               문화살표=[dict(방=a, 쪽=t, x=round(x, 2), z=round(z, 2), ok=ok) for a, t, x, z, ok in arrows]),
          open(os.path.join(H, 'plan_b1.json'), 'w'), ensure_ascii=False)

if __name__ == '__main__':
    print(json.dumps(res['요약'], ensure_ascii=False, indent=1))
