# 11·12층 하늘 미술관 정식 도면 v3.1 — v3에 도안팀 v3 검토(11F 89점·12F 85점 합격)의 작은 지적 W1~W5만 고침. 아래는 v3 설명 그대로.
# v3 — 두 층 공통 만들기(도안팀 v2 검토 11F 79점·12F 78점 고침: 들어가는 문·나가는 문 따로)(두 층이 한 시설이라 틀 하나). 14층 v3 방식.
#   바탕 = lab/gpt/a26/src/layout20/floor-11F·12F.json(읽기만). 방·큰 벽·작품·전시 자리·매표대 9곳은 그대로, 가구·문·소방·화장실·EV 홀·난간만 채움.
#   쓰는 법: 11F_v3.1_안.py · 12F_v3.1_안.py 가 build(11) · build(12)를 부름. 유리 = 고를 것 1의 '후'(기본값). build(층, 유리안=False) = 돌벽이던 옛 모습(json만)
# 좌표 = 평면(m) x, y(위 = 북). 게임 X = 260 + x, Z = 18 − y. 서 ↔ 동 = 좌우 거울(80 − x)
import json, math, os, subprocess
import numpy as np
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union, linemerge
from shapely.affinity import scale as mirror
REPO = '/home/claude/factory-sim/'
A26 = REPO + 'lab/gpt/a26/'
PI = math.pi
def poly(p):
    if isinstance(p[0][0], (int, float)): return Polygon(p).buffer(0)
    return unary_union([poly(q) for q in p])
def r3(v): return round(float(v), 3)
def rnd(g):
    if g.geom_type != 'Polygon': return [rnd(q) for q in g.geoms if q.area > 0.02]
    return [[r3(x), r3(y)] for x, y in g.exterior.coords]
def parts(g): return list(g.geoms) if hasattr(g, 'geoms') else [g]
def ob(o): return box(*o['box'])
NM = {'11F-27': '앞 화장실(서)', '11F-02': '앞 화장실(동)', '11F-10': '직원 휴게(동)', '11F-19': '직원 휴게(서)', '11F-29': '장애인·가족 화장실 1(서)', '11F-30': '장애인·가족 화장실 2(동)',
      '11F-31': '작은 전시실 1(서)', '11F-32': '작은 전시실 3(동)', '11F-33': '아트 카페', '11F-34': '아트숍', '11F-35': '미디어아트관', '11F-36': '큰 전시실(동)', '11F-SW': '직원 EV 홀(서)', '11F-SE': '직원 EV 홀(동)',
      '12F-10': '직원 휴게(동)', '12F-19': '직원 휴게(서)', '12F-29': '장애인·가족 화장실 1(서)', '12F-30': '장애인·가족 화장실 2(동)', '12F-31': '작은 전시실 2(서)', '12F-32': '작품 수장고',
      '12F-33': '빛 전시실(서)', '12F-34': '빛 전시실(동)', '12F-36': '회랑 전시실(동)', '12F-SW': '직원 EV 홀(서)', '12F-SE': '직원 EV 홀(동)'}
USE = {'앞 화장실(서)': '손님 화장실 — 남·여 문 따로, 입구 가림벽(남 = 대변기 1 + 소변기 2, 여 = 대변기 2)', '앞 화장실(동)': '손님 화장실 — 남·여 문 따로, 입구 가림벽(남 = 대변기 1 + 소변기 2, 여 = 대변기 2)',
       '직원 휴게(서)': '직원 휴게 — 탁자 6석 + 소파 2석, 정수기·작은 냉장고', '직원 휴게(동)': '직원 휴게 — 탁자 6석 + 소파 2석, 정수기·작은 냉장고',
       '장애인·가족 화장실 1(서)': '장애인·가족 화장실(미닫이, 기저귀 갈이대)', '장애인·가족 화장실 2(동)': '장애인·가족 화장실(미닫이, 기저귀 갈이대)',
       '작은 전시실 1(서)': '조선 사람들의 하루 — 김홍도 풍속도 25점(유리 진열장)', '작은 전시실 3(동)': '모네와 인상파의 물·풍경 — 8점', '작은 전시실 2(서)': '반 고흐의 방 — 7점',
       '아트 카페': '음료 카페 — 11석 + 휠체어 1, 북쪽 창', '아트숍': '기념품점 — 도록·엽서·포스터·소품', '미디어아트관': '영상 벽·바닥 전시(11·12층 통째), 안 계단으로 12층', '큰 전시실(동)': '우리 강산 — 정선 등 11점 + 소장품 17점·조각 1(11·12층 통, 안 계단)',
       '회랑 전시실(동)': '인상파, 사람과 정원 — 8점 + 소장품 15점·조각 2, 가운데는 11층이 내려다보이는 뚫린 곳', '빛 전시실(서)': '마네의 꽃과 과일 — 3점', '빛 전시실(동)': '팡탱라투르의 꽃과 정물 — 3점', '작품 수장고': '작품 보관(직원 카드) — 걸이 레일 10줄·상자 선반 6·작업대',
       '직원 EV 홀(서)': '직원 EV W3 타는 곳(카드 문)', '직원 EV 홀(동)': '직원 EV E3 타는 곳(카드 문)'}
KIND = {'앞 화장실': 'wc', '장애인': 'wc', '직원 휴게': 'rest', '직원 EV 홀': 'evhall', '아트 카페': 'cafe', '아트숍': 'shop', '미디어아트관': 'media', '작품 수장고': 'store'}
# K24 소장품 그림 32점·조각 3·의자(retail/upper.js HANG24·SCULPT24·BENCH24 — 검사.py가 원본과 대조)
HANG24 = {11: [['E',50,1.1,.9,.6],['E',51.3,1.1,.9,.6],['E',52.6,1.1,.9,.6],['E',50,1.95,.9,.72],['E',51.3,1.95,.9,.72],['E',52.6,1.95,.9,.72],['W',50.15,1.1,.8,.6],['W',51.75,1.1,.8,.6],['W',50.15,1.9,.8,.65],['W',51.75,1.9,.8,.65],
               ['W',57,1.5,.7,.85],['W',59.55,1.5,.8,1],['N',69.35,1.5,1.1,.8],['N',70.85,1.55,.9,1.1],['S',67.9,1.55,.9,1.1],['S',69.4,1.5,1.2,.85],['S',70.95,1.55,.9,1.1]],
          12: [['S',66,1.6,.8,1],['S',67.5,1.65,1.1,.75],['S',69,1.6,.8,1],['W',50,1.1,.75,.55],['W',51.35,1.1,.75,.55],['W',50,1.85,.75,.65],['W',51.35,1.85,.75,.65],['N',65.55,1.55,.75,.95],['N',69.4,1.55,.9,1.1],['N',70.9,1.5,.9,.7],
               ['E',50.1,1.5,1,.8],['E',51.55,1.55,.9,1.15],['E',53,1.5,1,.8],['E',57.3,1.5,.7,.9],['E',59.6,1.5,.7,.9]]}
SCULPT24 = {11: [[66.4, 57.3, '쌓인 시간']], 12: [[70.25, 50.75, '물방울 기둥'], [64.75, 58.75, '세 개의 돌']]}
BENCH24 = {11: [[70.2, 51.3]], 12: []}
TICKETS = {11: [('미디어아트관', 'W', '미디어아트관', [14.8, 55.6, 16.8, 56.5]), ('큰 전시실(동)', 'W', '큰 전시실 동 + 회랑', [63.55, 53.55, 64.45, 55.6]), ('작은 전시실 1(서)', '', '작은 전시실 1', [9.85, 39.0, 11.85, 39.9]), ('작은 전시실 3(동)', '', '작은 전시실 3', [68.5, 40.05, 69.4, 42.05])],
           12: [('서쪽 복도', '', '미디어아트관(12층에서 내려가는 손님)', [9.95, 61.95, 11.95, 62.85]), ('동쪽 복도', '', '큰 전시실 동 + 회랑', [68.75, 62.0, 70.75, 62.9]), ('작은 전시실 2(서)', '', '작은 전시실 2', [9.85, 36.55, 11.85, 37.45]),
                ('빛 전시실(서)', '', '빛 전시실(서)', [29.35, 65.55, 30.25, 67.55]), ('빛 전시실(동)', '', '빛 전시실(동)', [49.75, 65.55, 50.65, 67.55])]}
EXIT_ONLY = {11: [(12.5, 60.5), (67.5, 60.5)], 12: [(63.0, 55.0)]}        # 나가는 문만(안에서만 열림, 불나면 열림 고정)
STAFF_FIX = {(12, '미디어아트관(12층에서 내려가는 손님)'): (10.95, 61.3), (12, '빛 전시실(서)'): (29.75, 69.3), (12, '빛 전시실(동)'): (50.25, 69.3)}   # 직원 의자 자리(작은 전시실 3은 v3에서 a26 자리 = 매표대 남쪽 그대로)
def stool_of(b):                                                          # upper.js 매표대 직원 의자 자리 그대로(local(0, −0.535))
    x0, y0, x1, y1 = b; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    a = (PI if x0 > 40 else 0) if x1 - x0 > 1 else (-PI / 2 if x0 > 40 else PI / 2)
    return cx + (-.535) * math.sin(a), cy - (-.535) * math.cos(a)
def cover(g, r=2.3, step=3.0):                                            # 14층 v3와 같은 헤드 놓기
    g = max(parts(g), key=lambda q: q.area); x0, y0, x1, y1 = g.bounds; inner = g.buffer(-0.3)
    if inner.is_empty: inner = g.buffer(-0.05)
    pts = [Point(x0 + step / 2 + i * step, y0 + step / 2 + j * step) for i in range(int((x1 - x0) / step) + 1) for j in range(int((y1 - y0) / step) + 1)]
    pts = [p for p in pts if inner.contains(p)]
    smp = [Point(x0 + i * 0.25, y0 + j * 0.25) for i in range(int((x1 - x0) / 0.25) + 1) for j in range(int((y1 - y0) / 0.25) + 1)]
    smp = [p for p in smp if g.buffer(-0.05).contains(p)]
    S = np.array([[p.x, p.y] for p in smp]); d = np.full(len(S), 99.0)
    for p in pts: d = np.minimum(d, np.hypot(S[:, 0] - p.x, S[:, 1] - p.y))
    while d.max() > r - 0.02:
        q = S[d.argmax()]; near = np.hypot(S[:, 0] - q[0], S[:, 1] - q[1]) <= r * 0.75
        best = max(np.where(near)[0], key=lambda i: d[i] - 0.4 * math.hypot(*(S[i] - q)))
        pts.append(Point(*S[best])); d = np.minimum(d, np.hypot(S[:, 0] - S[best][0], S[:, 1] - S[best][1]))
    return [[round(p.x, 2), round(p.y, 2)] for p in pts]

def build(F, 유리안=True):
    fl = f'{F}F'; A = json.load(open(A26 + f'src/layout20/floor-{fl}.json')); OUT = REPO + f'lab/gpt/in/{fl}/도면/'
    MAP = [dict(x=m[0], y=m[1], cat=m[2], side=m[3]) for m in json.load(open(REPO + 'lab/gpt/in/11F/도면/유리가능지도_점_11F_12F.json'))['층'][str(F)]]
    MP = np.array([[m['x'], m['y']] for m in MAP])
    PL = [Polygon(p).buffer(0) for p in A['plate']]; BR = [Polygon(b) for b in A['bridges']]
    PLATE = unary_union(PL + [b.buffer(0.01) for b in BR]); VOID = [Polygon(v[0]) for v in A['voids']]
    # ---------- 칸 ----------
    ROOMS, SK = {}, {}
    def room(n, g, kind, use, src, zid=None, **kw): ROOMS[n] = dict(g=g, kind=kind, use=use, src=src, zid=zid, **kw)
    wall_g = unary_union([poly(z[2]) for z in A['zones'] if z[0] == 'wall'])
    for i, z in enumerate(A['zones']):
        if z[0] == 'wall': continue
        zid = A['zoneIDs'][i]; n = NM[zid]; g = poly(z[2]); extra = {}
        if zid in ('12F-33', '12F-34'):        # 12층 바닥판은 x 33.28 · 46.72까지 → 방 옆 0.78 m 띠(칸 이름 없던 곳)를 방에 합침(벽 옮김 0 — 바깥 아치 벽이 곧 방 벽)
            strip = PLATE.intersection(box(32.5, 65.4, 33.5, 79) if zid == '12F-33' else box(46.5, 65.4, 47.5, 79)); extra['합친띠'] = r3(strip.area); g = unary_union([g, strip.buffer(0.001)]).buffer(0)
        room(n, g, next((k for p, k in KIND.items() if n.startswith(p)), 'gal'), USE[n], 'a26 그대로' + (' + 옆 띠 합침' if extra else ''), zid, **extra)
    SIDE = lambda g: '서' if g.centroid.x < 40 else '동'
    for kind, cid, name, pp in A['cores']:
        g = poly(pp).buffer(0.002).buffer(-0.002); s = SIDE(g)
        if kind == 'esc':
            if F == 12:
                room(f'벤치 쉼터({s})', g, 'lounge', '미술관 벤치 쉼터 — 도록 보는 탁자·벤치·화분 (게임 자료에는 에스컬레이터로 적혔지만 에스컬은 11층이 끝, 그냥 빈 바닥)', '광수 12/20 07:04 "12층 = 미술관 벤치"'); continue
            key, use = f'에스컬레이터 {cid[-1]}', '에스컬레이터 — 11층이 꼭대기(10층과 이어짐)'
        elif kind == 'stair': key, use = f'계단 {cid}', f'피난 계단 {cid}'
        elif kind == 'vest': key, use = f'{name} {cid}', '부속실(방화문)' if name == '부속실' else '비상 승강장'
        elif kind == 'hall': key, use = name, f'고객 EV 홀({s}) — 벤치 3·분리수거함 2·화분 + 층 안내판'
        elif kind == 'shaft': key, use = f'설비·배관 샤프트({s})', '설비·배관 샤프트'
        elif name == '화물 EV': key, use = f'화물 EV {cid}', '화물 EV — 작품·물건 들이는 길'
        elif name == '직원 EV': key, use = f'직원 EV {cid}', '직원 EV(1~15층, 카드)'
        elif cid in ('W2', 'E2'): key, use = f'고객 EV {cid}', '고객 EV(12층까지)'
        else: key, use = f'{name}({s})', dict(ev='승강기', wc='화장실').get(kind, name)
        SK[key] = dict(g=g, kind=kind, id=cid, use=use)
    taken = unary_union([r['g'] for r in ROOMS.values()] + [s['g'] for s in SK.values()] + [wall_g])
    if F == 12: taken = unary_union([taken, VOID[0]])
    for s, p in zip(('동', '서'), PL):
        c = p.difference(taken).buffer(-0.06).buffer(0.06); c = max(parts(c), key=lambda q: q.area)
        room(f'{s}쪽 복도', c, 'corridor', '손님 복도' + (' — 에스컬 도착·안내, 남쪽 = 손님 창가 라운지(a24 그대로)' if F == 11 else ' — 12층은 다리가 없음(동 ↔ 서 = 11층 다리)'), 'a26 판에서 계산')
    if BR: room('아치 다리', BR[0], 'bridge', '서 ↔ 동 다리 — 폭 3.4 m, 양쪽 유리 난간 1.2 m, 양 끝 실내 천장 속 자동 방화셔터', 'a26 그대로')
    if F == 12:
        ROOMS['회랑 전시실(동)']['g'] = ROOMS['회랑 전시실(동)']['g'].difference(VOID[1])
    HOLES = {}
    if F == 12: HOLES = {'미디어아트관 윗부분(뚫린 곳)': VOID[0], '큰 전시실 윗부분(뚫린 곳)': VOID[1]}
    # ---------- 안 계단(upper.js flight 그대로) ----------
    ST = [dict(name='안 계단(서)', fl=[[8.05, 53.06, 9.55, 56.03], [8.05, 57.53, 9.55, 60.5]], land=[8.05, 56.03, 9.55, 57.53], room='미디어아트관', 폭=1.5),
          dict(name='안 계단(동)', fl=[[65.95, 51.4, 67.45, 54.37], [67.55, 51.4, 69.05, 54.37]], land=[65.9, 54.37, 69.1, 55.87], room='큰 전시실(동)', 폭=1.5)]
    for s in ST: s.update(단높이=0.175, 디딤=0.27, 단수=24, 손잡이='양쪽 0.92 + 난간 1.2, 끝 수평 마감')
    # ---------- 바깥벽 ----------
    VIEW = {'아트 카페', '아트숍', '직원 휴게(서)', '직원 휴게(동)', '직원 EV 홀(서)', '직원 EV 홀(동)', '빛 전시실(서)', '빛 전시실(동)', '서쪽 복도', '동쪽 복도', '서쪽 EV 홀', '동쪽 EV 홀'}
    def where(pt):
        for d in (ROOMS, SK):
            for n, r in d.items():
                if r['g'].buffer(0.001).contains(pt): return n
        return next((n for n, g in HOLES.items() if g.contains(pt)), None)
    EXT = []
    for p in PL:
        ring = list(p.exterior.coords); ring = ring if p.exterior.is_ccw else ring[::-1]; pc = []
        for (x0, y0), (x1, y1) in zip(ring[:-1], ring[1:]):
            L = math.hypot(x1 - x0, y1 - y0)
            if L < 1e-6: continue
            k = max(1, int(L / 0.1) + 1); nx, ny = -(y1 - y0) / L, (x1 - x0) / L
            for i in range(k):
                a = (x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k); b = (x0 + (x1 - x0) * (i + 1) / k, y0 + (y1 - y0) * (i + 1) / k); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                sp = next((s for s in (where(Point(m[0] + nx * d, m[1] + ny * d)) for d in (0.3, 0.6, 0.9, 1.2)) if s), None) or (pc[-1][2] if pc else None)
                pc.append((a, b, sp, m))
        segs = []
        for a, b, sp, m in pc:
            arch = abs(abs(m[0] - 40) - (7.5 if F == 11 else 6.72)) < 0.05
            j = int(((MP - m) ** 2).sum(1).argmin()); q = MAP[j]
            if arch:
                if F == 11 and 62 <= m[1] <= 65.4: k, lb = 'open', '다리로 나가는 트임(문 없음 — 불나면 안쪽 셔터)'
                else: k, lb = 'wall_arch', '아치 구멍 쪽 막힌 벽(지금 그대로)'
            elif q['cat'] != '가능' and not (F == 12 and abs(q['x'] - 32.65) < .01):      # v3: 이 점 하나만 막힘이고 양옆·동쪽 거울 점은 다 가능 → 유리(3D에서 바깥 확인)
                k, lb = 'wall_ext', '막힌 벽 — 경사 지붕에 막힘'
            elif q['side'] == '안쪽': k, lb = ('glass_court', '중정 쪽 유리') if 유리안 else ('wall_court', '중정 쪽 돌벽(지금 그대로)')
            elif F == 11 or 유리안: k, lb = ('glass_ext', f'{sp} 바깥 유리') if sp in VIEW else ('skin_ext', f'겉 유리 띠 + 안 막힌 벽({sp or "벽"})')
            else: k, lb = 'wall_ext2', '바깥 돌벽(지금 그대로 — 12층은 유리 띠 없는 층)'
            ra, rb = [r3(a[0]), r3(a[1])], [r3(b[0]), r3(b[1])]
            if segs and segs[-1]['kind'] == k and segs[-1]['label'] == lb: segs[-1]['pts'].append(rb)
            else: segs.append(dict(kind=k, label=lb, pts=[ra, rb]))
        if len(segs) > 1 and segs[0]['kind'] == segs[-1]['kind'] and segs[0]['label'] == segs[-1]['label']: segs[0]['pts'] = segs[-1]['pts'][:-1] + segs[0]['pts']; segs.pop()
        EXT += segs
    for w in EXT:
        ls = LineString(w['pts']).simplify(0.01); w['pts'] = [[r3(x), r3(y)] for x, y in ls.coords]; w['a'], w['b'], w['len'] = w['pts'][0], w['pts'][-1], round(ls.length, 2)
    EXTL = unary_union([LineString(w['pts']) for w in EXT])
    GUARD = []
    def guard(a, b, label): GUARD.append(dict(kind='guard', a=[r3(v) for v in a], b=[r3(v) for v in b], label=label, 높이=1.2))
    if F == 11:
        for y in (62.0, 65.4): guard((32.5, y), (47.5, y), '다리 유리 난간 1.2 m')
    else:
        guard((8.0, 49.0), (17.0, 49.0), '뚫린 곳 유리 난간 1.2 m'); guard((17.0, 49.0), (17.0, 60.5), '뚫린 곳 유리 난간 1.2 m'); guard((9.55, 60.5), (13.5, 60.5), '뚫린 곳 유리 난간 1.2 m')
        guard((65.4, 51.4), (67.5, 51.4), '뚫린 곳 유리 난간 1.2 m'); guard((65.4, 51.4), (65.4, 58.1), '뚫린 곳 유리 난간 1.2 m'); guard((65.4, 58.1), (69.6, 58.1), '뚫린 곳 유리 난간 1.2 m'); guard((69.6, 51.4), (69.6, 58.1), '뚫린 곳 유리 난간 1.2 m')
        guard((69.05, 51.4), (69.6, 51.4), '뚫린 곳 유리 난간 0.55 m — 새로(계단 꼭대기 옆 틈 막음)')
    SG = '안 계단 옆 유리 난간 1.2 m(계단 따라 비스듬히, 손잡이 0.92)'
    guard((9.55, 53.06), (9.55, 60.5), SG)
    for a, b in (((65.9, 51.4), (65.9, 55.87)), ((65.9, 55.87), (69.1, 55.87)), ((69.1, 55.87), (69.1, 51.4)), ((67.5, 51.4), (67.5, 54.37))): guard(a, b, SG)
    # ---------- 매표 막이: 낮은 유리 칸막이 1.0 m + 한 방향 문(불나면 다 열림) — 매표대 자리는 그대로 ----------
    BAR = []
    def bar(rm, *pts):
        for a, b in zip(pts[:-1], pts[1:]): BAR.append(dict(kind='barrier', a=[r3(v) for v in a], b=[r3(v) for v in b], label='매표 낮은 유리 칸막이 1.0 m', 방=rm, 높이=1.0))
    def gate(rm, a, b, k): BAR.append(dict(kind='gate', a=[r3(v) for v in a], b=[r3(v) for v in b], label=('표 보여 주고 들어가는 문' if k == '들어감' else '안 계단 표 문(두 짝, 올라옴 = 저절로 열림 · 내려감 = 표 확인, 옆으로 접히는 날개문)') + f' {math.hypot(b[0] - a[0], b[1] - a[1]):.2f}(불나면 열림 고정)', 방=rm, 방향=k))
    # v3 한 틀: 들어가는 문(매표대 옆)과 나가는 문(밖에서 못 엶)을 따로 둠 → 칸막이가 문을 가르지 않음. 들어가는 문 안쪽 1.5 m는 비움, 표 문 1.1~1.2, 도는 자리 Ø1.5
    if F == 11:
        n = '작은 전시실 1(서)'; bar(n, (12.0, 38.8), (9.8, 38.8)); bar(n, (9.8, 40.0), (9.8, 40.1)); gate(n, (9.8, 40.1), (9.8, 41.3), '들어감'); bar(n, (9.8, 41.3), (9.8, 41.59))
        n = '작은 전시실 3(동)'; bar(n, (68.0, 40.0), (68.2, 40.0)); bar(n, (69.4, 40.0), (69.7, 40.0), (69.7, 40.1)); gate(n, (69.7, 40.1), (69.7, 41.3), '들어감'); bar(n, (69.7, 41.3), (69.7, 41.59))
        n = '미디어아트관'; bar(n, (17.0, 53.6), (14.8, 53.6), (14.8, 55.35)); gate(n, (14.8, 55.35), (14.8, 56.45), '들어감'); bar(n, (14.8, 56.45), (14.8, 56.8), (15.6, 56.8)); bar(n, (16.8, 56.8), (17.0, 56.8))
        n = '큰 전시실(동)'; bar(n, (63.0, 53.2), (63.2, 53.2)); bar(n, (64.4, 53.47), (64.5, 53.47), (64.5, 53.52)); gate(n, (64.5, 53.52), (64.5, 54.72), '들어감'); bar(n, (64.5, 54.72), (64.5, 56.4), (63.0, 56.4))
    else:
        n = '서쪽 복도'; bar(n, (9.9, 60.5), (9.9, 60.7)); bar(n, (8.0, 61.55), (8.05, 61.55)); gate(n, (8.05, 61.55), (9.65, 61.55), '양쪽'); bar(n, (9.65, 61.55), (9.9, 61.55))      # v3.1: 직원 EV 홀 문틀과 0.03 → 0.10
        n = '동쪽 복도'; bar(n, (66.5, 62.0), (67.45, 62.0)); gate(n, (67.45, 62.0), (68.65, 62.0), '들어감'); bar(n, (68.65, 62.0), (68.7, 62.0), (68.7, 61.9)); bar(n, (68.7, 60.7), (68.7, 60.5))
        n = '작은 전시실 2(서)'; bar(n, (9.5, 36.5), (9.5, 36.9)); bar(n, (9.8, 38.1), (9.8, 38.15)); gate(n, (9.8, 38.15), (9.8, 39.35), '들어감'); bar(n, (9.8, 39.35), (9.8, 39.45), (12.0, 39.45))
        for m in (0, 1):
            f = (lambda x, y: (80 - x, y)) if m else (lambda x, y: (x, y)); n = f"빛 전시실({'동' if m else '서'})"
            bar(n, f(31.7, 65.4), f(31.7, 68.85)); gate(n, f(31.7, 68.85), f(30.55, 68.85), '들어감'); bar(n, f(30.55, 68.85), f(30.5, 68.85), f(30.5, 68.8)); bar(n, f(29.3, 67.7), f(29.9, 67.7))
    # ---------- 문 ----------
    DOORS = []
    def door(x, y, o, w, frm, to, swing=None, slide=False, label='', exit=False, double=False, pocket=None, new=None, **kw):
        DOORS.append(dict(dkind='door', x=r3(x), y=r3(y), o=o, w=w, frm=frm, to=to, swing=swing, slide=slide, double=double, exit=exit, label=label, new=new, pocket=pocket, **kw))
    TY = {'wc': '화장실 문', 'ev': 'EV 문', 'fire': '방화문', 'shaft': '샤프트 점검문'}
    for X, Z, a, w, t, rm in A['doors']:
        x, y = X - 260, 18 - Z; o = 'h' if abs(math.sin(a)) < 0.5 else 'v'; s = '서' if x < 40 else '동'
        if rm == 'core':
            lb = f'{TY[t]} {w}'
            if t == 'fire': lb += ' — ' + ('계단 A' if abs(x - 21.2) < .1 else '계단 B' if abs(x - 58.8) < .1 else '비상 승강장' if y > 60 else '계단 W2' if x < 40 else '계단 E2')
            if t == 'ev' and abs(y - 64.1) < .1: lb = f'화물 EV 문 {w}'
            if t == 'ev' and abs(y - 59.6) < .1: lb = f'직원 EV 문 {w}'
            door(x, y, o, w, '코어', '코어', slide=t in ('ev', 'shaft'), pocket='both' if t == 'ev' else None, label=lb, exit=t == 'fire'); continue
        n = NM[rm]; frm = f'{s}쪽 복도'
        if n.startswith('앞 화장실'):          # 남·여가 문 하나(1.8 m, 문 바로 뒤 0.22 m에 가름벽)를 같이 쓰던 것 → 문 두 개
            door(x, 33.85, 'v', 0.9, frm, n, slide=True, pocket='S', 문짝=[[x - .05, 32.48, x + .05, 33.4]], label='남자 화장실 문 0.9 자동 닫힘 미닫이', new=1); door(x, 34.95, 'v', 0.9, frm, n, slide=True, pocket='N', 문짝=[[x - .05, 35.4, x + .05, 36.32]], label='여자 화장실 문 0.9 자동 닫힘 미닫이', new=1)
        elif n.startswith('직원 휴게'): door(x, y, o, w, frm, n, swing='N', label='직원 휴게 카드 문 0.9')
        elif n.startswith('직원 EV') and F == 12: door(x, 62.1, o, .9, frm, n, swing='W' if s == '서' else 'E', label='직원 EV 홀 카드 문 0.9(0.55 m 북쪽으로 — 표 없는 복도에서 바로)', new=3)
        elif n.startswith('직원 EV'): door(x, y, o, w, frm, n, swing='W' if s == '서' else 'E', label='직원 EV 홀 카드 문 1.0')
        elif n.startswith('장애인'): door(x, y, o, w, frm, n, slide=True, pocket='W' if s == '서' else 'E', 문짝=[[x - 1.55, y - .05, x - .5, y + .05] if s == '서' else [x + .5, y - .05, x + 1.55, y + .05]], label='장애인 화장실 자동 미닫이 1.0(누름 단추)')
        elif n == '작품 수장고': door(x, y, o, w, frm, n, swing='E', double=True, label='수장고 카드 문 1.8 양여닫이')
        elif (round(x, 1), round(y, 1)) in EXIT_ONLY[F]: door(x, y, o, w, frm, n, swing='N' if o == 'h' else 'W', double=True, exit=True, 나감=True, label=f'나가는 문만 {w} 쌍여닫이(복도 쪽으로 밀어 염, 밖에는 손잡이 없음, 불나면 밖에서도 열림)', new=2)
        else:
            X_ = lambda v: v if x < 40 else 80 - v; w1 = 1.0; EL = '나가는 문만 1.0 여닫이(복도 쪽으로 밀어 엶, 밖에는 손잡이 없음, 불나면 밖에서도 열림)'      # v3: 들어가는 문 옆에 나가는 문을 따로
            if n[:7] in ('작은 전시실 ',): door(x, 42.4 if F == 12 else 37.4, 'v', w1, frm, n, swing='E' if s == '서' else 'W', 경첩='b' if F == 12 else 'a', exit=True, 나감=True, label=EL, new=2); y, w = 38.6 if F == 12 else 41.8, 1.4
            elif n.startswith('빛'): door(X_(32.65), y, 'h', w1, frm, n, swing='S', exit=True, 나감=True, label=EL, new=2); w = 1.4
            elif n == '회랑 전시실(동)': x, w = 67.25, 1.4
            elif n in ('아트 카페', '아트숍'): x, w = X_(30.65), 1.6
            c = {'h': -1 if y > 65 else 1, 'v': 1 if x < 40 else -1}[o]; q = w / 4 + .05      # 복도 쪽 벽 밖 레일(방 안 그림과 안 닿음), 짝마다 2장 겹침
            st = (lambda a, b: [a, min(y, y + .14 * c), b, max(y, y + .14 * c)]) if o == 'h' else (lambda a, b: [min(x, x + .14 * c), a, max(x, x + .14 * c), b]); m = x if o == 'h' else y
            if n == '회랑 전시실(동)': P, t = [st(m + w / 2, m + w / 2 + w / 3 + .1)], '동쪽으로 3장 겹쳐 열림'
            else: P, t = [st(m - w / 2 - q, m - w / 2), st(m + w / 2, m + w / 2 + q)], '짝마다 2장 겹쳐 열림'
            door(x, y, o, w, frm, n, slide=True, pocket='rail', 문짝=P, exit=True, label=f'들어가는 문 {w} 자동 미닫이(복도 쪽 레일, {t}, 불나면 열림 고정)', new=2)
    if F == 11:                                 # 10층 v3와 같은 방식: 다리 끝 = 천장 셔터 2.2 + 옆 방화문 0.9 / 에스컬 = 셔터 3 m 안에 따로 선 방화문
        for x, s, sw in ((32.42, '서', 'W'), (47.58, '동', 'E')): door(x, 62.55, 'v', .9, '아치 다리', f'{s}쪽 복도', swing=sw, exit=True, 옆문='다리', 경첩='a', label=f'다리 {s}쪽 옆 방화문 0.9 (경첩 = 남쪽 끝 y 62.1, 평소 복도 쪽으로 90° 열린 채 자석에 붙어 있음, 연기 때 닫힘)', new=12)
        for x, s, sw in ((15.0, '서', 'W'), (65.0, '동', 'E')):
            for y, k in ((31.6, '남'), (45.05, '북')): door(x, y, 'v', .9, '에스컬레이터 안', f'{s}쪽 복도', swing=sw, 옆문='에스컬', label=f'에스컬({s}) {k}쪽 옆 방화문 0.9 (평소 닫힘, 안에서 밀면 열림)', new=12)
    # ---------- 화장실 4실 북쪽 배관 벽 ----------
    PIPE = {}
    for rm, xa, xb, yw, xd in [('남자 화장실(서)', 9.0, 12.4, 72.65, 10.37), ('여자 화장실(서)', 12.4, 15.2, 74.07, 13.0), ('남자 화장실(동)', 67.6, 71.0, 72.65, 69.63), ('여자 화장실(동)', 64.8, 67.6, 74.07, 67.0)]:
        PIPE[rm] = max(parts(SK[rm]['g'].intersection(box(0, yw, 80, 80))), key=lambda q: q.area)
        door(xd, yw, 'h', 0.7, rm, '배관 점검칸 — ' + rm, None, label='배관 점검판 0.7(떼어 냄, 잠금)', new=3)
    STAIR_DOORS = [(21.2, 67.8), (58.8, 67.8), (6.0, 49.0), (74.0, 49.0)]
    # ---------- 가구 ----------
    OBJ = []
    H = dict(fframe=3.2, bench=0.45, plant=1.2, equip=0.9, sign=1.6, table=0.74, chair=0.85, stool=0.5, counter=1.0, shelf=1.9, rack=1.9, rail=2.4, case=2.3, casein=1.1, art=2.0, sculpt=1.8, ticket=0.97, desk=1.0, locker=1.8, sofa=0.8, steel=0.9, wheel=0, sink=0.9)
    def add(rm, label, kind, x0, y0, x1, y1, col, seat=0, new=None, **kw):
        if x0 > x1: x0, x1 = x1, x0
        if y0 > y1: y0, y1 = y1, y0
        o = dict(room=rm, label=label, kind=kind, box=[r3(x0), r3(y0), r3(x1), r3(y1)], h=H.get(kind, 0.9), col=col, seat=seat, new=new); o.update(kw); OBJ.append(o); return o
    FL = {'E': 'W', 'W': 'E', 'N': 'N', 'S': 'S'}
    def both(rm, label, kind, x0, y0, x1, y1, col, **kw):         # rm = '…(서)' → 동쪽도 거울로
        add(rm, label, kind, x0, y0, x1, y1, col, **kw); k = dict(kw)
        if 'face' in k: k['face'] = FL[k['face']]
        add(rm.replace('(서)', '(동)').replace('서쪽', '동쪽'), label.replace('서쪽', '동쪽'), kind, 80 - x1, y0, 80 - x0, y1, col, **k)
    ASH, CUSH = '#DCD3C3', '#6E7A86'
    HW = '서쪽 EV 홀'                              # 고객 EV 홀 = 14·15층과 같은 꾸밈
    for lab, kd, y0, y1 in [('분리수거함 3칸', 'equip', 65.75, 66.65), ('화분', 'plant', 66.78, 67.22), ('얕은 벤치 3인(깊이 0.32)', 'bench', 68.15, 69.95), ('얕은 벤치 3인(깊이 0.32)', 'bench', 71.75, 73.55), ('얕은 벤치 3인(깊이 0.32)', 'bench', 73.6, 75.4), ('분리수거함 3칸', 'equip', 75.55, 76.45)]:
        both(HW, lab, kd, {'plant': 28.81, 'bench': 28.96}.get(kd, 28.75), y0, 29.28 if kd == 'bench' else 29.25, y1, {'equip': '#7E8B6A', 'plant': '#4F7A3A', 'bench': ASH}[kd], face='W', seat=3 if kd == 'bench' else 0, cushion=CUSH if kd == 'bench' else None)
    both(HW, f'층 안내판 "{F}층 하늘 미술관 — 방마다 표 따로 · ' + ('동 ↔ 서 = 이 층 다리"' if F == 11 else '동 ↔ 서 = 11층 다리로"'), 'sign', 29.15, 70.1, 29.3, 71.6, '#5B7894', wall=True)
    SH = '직원 EV 홀(서)'
    both(SH, '벤치 3인', 'bench', 4.6, 62.05, 6.3, 62.55, ASH, face='S', seat=3, cushion=CUSH); both(SH, '벤치 3인', 'bench', 4.1, 59.65, 4.6, 61.45, ASH, face='E', seat=3, cushion=CUSH)
    both(SH, '분리수거함 2칸', 'equip', 6.38, 62.1, 6.98, 62.55, '#7E8B6A'); both(SH, '화분', 'plant', 4.12, 62.08, 4.56, 62.52, '#4F7A3A')
    RS = '직원 휴게(서)'
    both(RS, '탁자 6인 2.1×0.8', 'table', 5.45, 66.55, 7.55, 67.35, '#D8C7A8')
    for x in (5.7, 6.5, 7.3):
        for y in (66.3, 67.6): both(RS, '의자', 'chair', x - .21, y - .21, x + .21, y + .21, '#5B7894', seat=1)
    both(RS, '2인 소파', 'sofa', 8.42, 68.3, 8.93, 69.6, '#8FA58C', seat=2, face='W'); both(RS, '작은 냉장고·전자레인지장', 'steel', 8.42, 69.9, 8.95, 70.8, '#B9BBBD', face='W'); both(RS, '정수기', 'steel', 8.55, 71.1, 8.95, 71.5, '#B9BBBD', face='W')
    W1 = '장애인·가족 화장실 1(서)'
    def acc(rm, m):
        f = (lambda a, b, c, d: (80 - c, b, 80 - a, d)) if m else (lambda a, b, c, d: (a, b, c, d)); fx = (lambda v: FL[v]) if m else (lambda v: v)
        add(rm, '변기(벽에서 가운데 0.45)', 'toilet', *f(13.55, 60.725, 14.25, 61.175), '#F4F2EE', face=fx('E')); add(rm, '안전손잡이(벽)', 'grab', *f(13.65, 60.5, 14.55, 60.54), '#A88B5E', wall=True); add(rm, '안전손잡이(접이)', 'grab', *f(13.75, 61.36, 14.45, 61.4), '#A88B5E', wall=True)
        add(rm, '세면대(무릎 빈칸)', 'sink', *f(15.0, 60.5, 15.6, 61.05), '#F4F2EE', face='N'); add(rm, '기저귀 갈이대(접이)', 'steel', *f(16.45, 60.6, 16.95, 61.45), '#EDE6DA', face=fx('W'))
        add(rm, '휠체어 회전 Ø1.5(비움)', 'turn', *f(14.5, 61.62, 16.0, 63.12), '#FFFFFF', mark=True); add(rm, '비상 호출 버튼', 'sign', *f(13.5, 61.2, 13.53, 61.34), '#D32F2F', wall=True)
    acc(W1, False); acc('장애인·가족 화장실 2(동)', True)
    # 코어 화장실 4실 = a26 wc13 'standard'(a20 고친 판) 그대로
    src = open(A26 + 'cinema/wc13.js', encoding='utf-8').read(); code = src[src.index('const wc13Rooms'):src.index('function wc13(')] + ';process.stdout.write(JSON.stringify(alignPrivacy1910(wc13Rooms.standard,"2F")))'
    WCR = json.loads(subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout); WCC = {}
    for r in WCR:
        r['entrance'][1] = 65.6; d = 67.132 - r['privacy'][1]; r['privacy'][1] += d; r['privacy'][3] += d; d = 67.292 - r['counter'][1]; r['counter'][1] += d; r['counter'][3] += d
        if r['sex'] == 'F':
            for p in r['stalls']: p[1] += 0.72; p[3] += 0.72
        if r.get('clean'): r['clean'][1] = r['stalls'][-1][3]; r['clean'][3] = r['clean'][1] + 0.7
        rm = f"{'남자' if r['sex'] == 'M' else '여자'} 화장실({'서' if r['num'] == 'A' else '동'})"; WCC[rm] = dict(칸=len(r['stalls']), 소변기=len(r['urinals']), 세면기=len(r['basins']))
        for i, (x0, y0, x1, y1, ex) in enumerate(r['stalls']): add(rm, f'대변기 칸 {i + 1}', 'stall', x0, y0, x1, y1, '#E8E3DA', face=ex, src='wc13')
        for i, (ux, uy, f_, ch) in enumerate(r['urinals']): add(rm, '소변기' + ('(어린이)' if ch else ''), 'urinal', ux - (.25 if f_ == 'E' else .1), uy - .2, ux + (.1 if f_ == 'E' else .25), uy + .2, '#F4F2EE', face=f_, src='wc13')
        add(rm, '입구 가림벽', 'screen', *r['privacy'], '#E8E3DA', src='wc13'); add(rm, f"세면대 {len(r['basins'])}", 'sink', *r['counter'], '#E8E3DA', src='wc13')
        if r.get('clean'): add(rm, '청소 칸', 'equip', *r['clean'], '#CFC8BC', src='wc13')
    # ---------- 매표대(a26 그대로) ----------
    for (rm, _, name, q), b in zip(TICKETS[F], A['ticket20']):
        add(rm, f'매표대 — {name}', 'ticket', *b, '#1B7A34', 표=name); sx, sy = STAFF_FIX.get((F, name)) or stool_of(b); add(rm, '매표 직원 의자', 'stool', sx - .2, sy - .2, sx + .2, sy + .2, '#4A4F55', staff=True)
        add(rm, '줄 서는 자리 2 m', 'line', *q, '#FFF3B0', mark=True, 표=name)
    # ---------- 작품(a26 pictures20 · K24 그대로) ----------
    ART = []
    RM = {k: v for k, v in NM.items()}
    def art(rm, aid, title, who, x, y, a, w, dep0, dep1, kind, z, panel=None):
        u = (math.cos(a), math.sin(a)); n = (math.sin(a), -math.cos(a)); L = (panel or w) / 2
        c = [(x + s * L * u[0] + d * n[0], y + s * L * u[1] + d * n[1]) for s in (-1, 1) for d in (dep0, dep1)]; xs, ys = zip(*c); f = max('NSEW', key=lambda q: {'N': n[1], 'S': -n[1], 'E': n[0], 'W': -n[0]}[q])
        o = add(rm, f'{aid} {title}', kind, min(xs), min(ys), max(xs), max(ys), '#6B4A2F' if kind == 'art' else '#CFE3E6', wall=kind == 'art', face=f, art=aid, 폭=round(w, 2), 가운데높이=z)
        ART.append(dict(id=aid, 방=rm, 제목=title, 작가=who, box=o['box'], 앞=f, 종류='벽 액자' if kind == 'art' else '유리 진열장', 폭=round(w, 2), 가운데높이=z))
    for key, x, y, z, a, w, t, uv, title, author, year, owner, tag, line, lights, how in A['pictures20']:
        rm = RM[key[:6]]; aid = key[7:]
        if a is None:
            ART.append(dict(id=aid, 방=rm, 제목=title, 작가=author, box=[x - .2, y - .15, x + .2, y + .15], 앞=None, 종류='가운데 진열대', 폭=round(w, 2), 가운데높이=z)); continue
        if '벽 유리' in how: art(rm, aid, title, author, x, y, a, w, -.265, .124, 'case', z, max(w + .064 + .171, .537 if '-K' in key else .565))
        else: art(rm, aid, title, author, x, y, a, w + .114, -.05, .05, 'art', z)
    WALL24 = {'S': (PI, None, 49.05), 'N': (0, None, 60.45), 'E': (PI * 1.5, 71.95, None), 'W': (PI / 2, 63.05, None)}; g24 = '큰 전시실(동)' if F == 11 else '회랑 전시실(동)'
    for j, (wl, s, z, w, t) in enumerate(HANG24[F]):
        a, X, Y = WALL24[wl]; art(g24, f'S{j + 1 + (0 if F == 11 else 17)}', '미술관 소장 그림(가상)', "작가 없음", X if X is not None else s, Y if Y is not None else s, a, w, -.02, .062, 'art', z)
    for x, y, nm in SCULPT24[F]: add(g24, f'조각 — {nm}', 'sculpt', x - .3, y - .3, x + .3, y + .3, '#B99764'); ART.append(dict(id='조각', 방=g24, 제목=nm, 작가='작가 없음', box=[r3(x - .3), r3(y - .3), r3(x + .3), r3(y + .3)], 앞=None, 종류='조각', 폭=0.6, 가운데높이=1.3))
    for q in A['gallery20']:
        rm = RM[q['id']]
        for c in q['가운데']:
            x, y = c['자리']
            if c['n'] == '진열대': add(rm, '가운데 낮은 유리 진열대 1.6×0.8', 'casein', x - .4, y - .8, x + .4, y + .8, '#CFE3E6') if q['id'] != '11F-36' else add(rm, '붙박이 낮은 유리 진열대 1.6×0.7(안 계단 옆면에 붙임)', 'casein', 69.1, *((52.65,) if y < 55 else (54.26,)), 69.8, *((54.25,) if y < 55 else (55.86,)), '#CFE3E6')
            else:
                if q['id'] == '11F-31': x, y = 6.2, 41.6                  # 방 가운데(문 옆 틈은 표 사는 자리로 씀)
                if q['id'] == '12F-36': x, y = 65.6, 51.08              # 계단 꼭대기에서 1.28 m, 그림 앞 1.8 m 비움
                if q['id'] == '11F-32': x, y = 73.35, 41.35            # 모네 큰 그림 정면에서 비킴, 표 문 앞 1.5 m 비움
                if q['id'] in ('12F-33', '12F-34'): x, y = (33.0 if x < 40 else 47.0), 71.67
                v = q['id'] in ('12F-33', '12F-34'); w2, d2 = (.265, .67) if v else (.67, .265)
                add(rm, '관람 의자 2인', 'bench', x - w2, y - d2, x + w2, y + d2, ASH, seat=2, new=4 if q['id'] in ('12F-36', '11F-31', '11F-32', '12F-33', '12F-34') else None, 관람=True)
        x, y = {'12F-36': (63.35, 60.15), '11F-36': (63.32, 49.36), '12F-33': (32.95, 70.35), '12F-34': (47.05, 70.35), '11F-31': (7.7, 42.3), '11F-32': (71.6, 41.3), '12F-31': (10.8, 42.05)}.get(q['id'], q['지킴이']); add(rm, '지킴이 의자', 'stool', x - .21, y - .21, x + .21, y + .21, '#2B6E6A', staff=True)
        x, y = q['카메라']; y -= .2 if q['id'] in ('12F-33', '12F-34') else 0; x += {'12F-33': .1, '12F-34': -.2}.get(q['id'], 0); add(rm, '감시 카메라·온습도계(천장)', 'cam', x - .1, y - .1, x + .1, y + .1, '#333333', wall=True)
    for x, y in BENCH24[F]: x, y = x - .15, y + .15; add(g24, '관람 의자 2인', 'bench', x - .23, y - .7, x + .23, y + .7, ASH, seat=2, 관람=True)
    CW, CE = '서쪽 복도', '동쪽 복도'
    # ---------- 소개 글판(방 문 옆, 복도 쪽 벽 = 표 사기 전에 읽음) ----------
    def panel(rm, x0, y0, x1, y1, t): add(rm, f'소개 글판 — {t}', 'sign', x0, y0, x1, y1, '#33475B', wall=True, new=5, 글판=t)
    if F == 11:
        panel(CW, 10.75, 42.95, 11.65, 43.03, '작은 전시실 1'); panel(CE, 68.35, 42.95, 69.25, 43.03, '작은 전시실 3'); panel(CW, 17.0, 57.2, 17.08, 58.3, '미디어아트관'); panel(CE, 62.92, 57.2, 63.0, 58.3, '큰 전시실')
    else:
        panel(CW, 12.0, 41.05, 12.08, 41.55, '작은 전시실 2'); panel(CE, 70.4, 60.5, 71.6, 60.58, '회랑 전시실'); panel(CW, 33.2, 62.34, 33.28, 62.94, '빛 전시실(서)'); panel(CE, 46.72, 62.34, 46.8, 62.94, '빛 전시실(동)')
    # ---------- 복도·쉼 ----------
    COURT = unary_union([LineString(w['pts']) for w in EXT if w['kind'] in ('wall_court', 'glass_court')])
    def ctop(a, b):
        g = COURT.intersection(box(a, 58, b, 63)); return max(y for ln in parts(g) for _, y in ln.coords)
    y0 = r3(ctop(25.6, 27.4) + .05); both(CW, '중정 벽 앞 벤치 3인', 'bench', 25.6, y0, 27.4, y0 + .5, ASH, face='N', seat=3, cushion=CUSH, new=6)
    y0 = r3(ctop(27.7, 28.14) + .05); both(CW, '화분', 'plant', 27.7, y0, 28.14, y0 + .44, '#4F7A3A', new=6)
    both(CW, '중정 벽 앞 벤치 2인', 'bench', 19.4, 50.2, 19.95, 51.4, ASH, face='W', seat=2, cushion=CUSH, new=6)
    both(CW, '정수기(손님)', 'steel', 17.02, 61.5, 17.38, 62.0, '#B9BBBD', face='E', new=6)
    both(CW, '기둥 둘레 둥근 의자(a26 그대로)', 'column', 13.265, 45.665, 14.535, 46.935, '#C9A577', seat=4)
    if F == 11:
        both(CW, '물품 보관함 12칸(4열 × 3단)', 'locker', 17.0, 49.5, 17.5, 50.7, '#D8D5CF', face='E', lockers=12, new=7)
        add(CW, '안내대 — 표 안내·음성 안내기 빌림', 'desk', 9.9, 47.6, 11.5, 48.2, '#5A3B26', face='S', new=7); add(CW, '안내 직원 의자', 'stool', 10.5, 48.3, 10.9, 48.7, '#4A4F55', staff=True, new=7)
        both(CW, '휠체어·유아차 빌리는 곳', 'equip', 8.1, 48.45, 9.7, 48.95, '#7E8B6A', face='S', new=7)
        both(CW, '미술관 안내판(방 7·표 9곳·11/12층 그림)', 'sign', 11.65, 48.92, 12.95, 49.0, '#33475B', wall=True, new=7)
        both('아치 다리', '바닥 글씨 "← 서쪽 전시실 · 동쪽 전시실 →"', 'floor', 34.0, 63.4, 36.6, 64.0, '#33475B', mark=True, new=7) if False else None
        both(CW, '천장 매단 안내판 1.6×0.45(아래 높이 2.6) "다리 → 맞은편 전시실·12층 가는 길"', 'hang', 30.94, 62.7, 31.06, 64.3, '#6A1B9A', mark=True, new=7)      # v3.1: 옆 방화문과 0.12 m였던 벽 표지를 천장으로
        K = '아트 카페'
        for y, t in ((30.35, 'S'), (47.45, 'N')): both(CW, '천장 매단 안내판 2.6×0.45(아래 높이 2.6) "11층 하늘 미술관 · 표는 방마다"', 'hang', 15.7, y - .06, 18.3, y + .06, '#6A1B9A', mark=True, new=7)
        add(K, '주문·계산·픽업 카운터 3.0 m', 'counter', 30.5, 67.2, 31.05, 70.2, '#5A3B26', face='W', new=8); add(K, '뒷줄 3.0 m(개수대·얼음·잔 선반, 한 줄)', 'steel', 31.97, 67.2, 32.45, 70.2, '#9FB3C0', face='W', new=8)
        def seat2(xc, yc):
            add(K, '2인 탁자 60×60', 'table', xc - .3, yc - .3, xc + .3, yc + .3, '#D8C7A8', new=8)
            for q in (-1, 1): add(K, '의자', 'chair', xc - .22, yc + q * .55 - .22, xc + .22, yc + q * .55 + .22, '#8A4B2A', seat=1, new=8, 앞='N' if q < 0 else 'S')
        for yc in (71.8, 73.85, 75.9): seat2(29.72, yc)
        for yc in (71.5, 73.55): seat2(32.08, yc)
        add(K, '휠체어 같이 앉는 탁자 90×90', 'table', 31.55, 75.3, 32.45, 76.2, '#D8C7A8', new=8); add(K, '의자', 'chair', 31.78, 74.83, 32.22, 75.27, '#8A4B2A', seat=1, new=8, 앞='N'); add(K, '휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', 'wheel', 31.55, 75.75, 32.45, 77.05, '#FFFFFF', seat=1, mark=True, new=8)
        P = '아트숍'
        for a, b, t in ((67.2, 69.6, '도록 책장'), (73.0, 75.19, '도록 책장'), (75.3, 77.45, '도록 책장')): add(P, t, 'shelf', 47.55, a, 47.95, b, '#B28F67', face='E')
        add(P, '계산대 1.6 m(직원 자리 = 서쪽 0.9 m)', 'counter', 48.4, 70.6, 48.9, 72.2, '#5A3B26', face='E', new=9)
        for a, b, t in ((67.4, 68.7, '엽서·포스터대'), (68.8, 70.1, '엽서·포스터대'), (70.2, 71.5, '엽서·포스터대'), (71.6, 72.9, '엽서·포스터대'), (73.0, 74.3, '엽서·포스터대'), (74.4, 75.7, '소품 진열대')): add(P, t, 'shelf', 50.32, a, 50.68, b, '#C9A577', face='W', new=9)
        M = '미디어아트관'
        add(M, '영상 보는 긴 의자 4인(등받이 없음)', 'bench', 10.5, 53.65, 12.9, 54.1, '#33363B', seat=4, face='S', new=10, 관람=True); add(M, '영상 보는 긴 의자 4인(등받이 없음)', 'bench', 10.5, 55.5, 12.9, 55.95, '#33363B', seat=4, face='S', new=10, 관람=True)
        add(M, '휠체어 보는 자리 0.90×1.30', 'wheel', 13.0, 53.65, 13.9, 54.95, '#FFFFFF', seat=1, mark=True, new=10)
        add(M, '영상 벽 5.56×2.84(남쪽 벽, a26 그대로)', 'screenm', 9.88, 49.05, 15.44, 49.17, '#1C2430', wall=True, face='N')
        ART.append(dict(id='영상', 방=M, 제목='명화 영상 12편', 작가='여러 작가', box=[9.88, 49.05, 15.44, 49.17], 앞='N', 종류='영상 벽', 폭=5.56, 가운데높이=1.74))
        for nm, rm, bx in (('안 계단(서)', M, (8.05, 53.1, 9.53, 58.2)), ('안 계단(동) 첫 계단·계단참', '큰 전시실(동)', (65.92, 51.42, 67.48, 55.85)), ('안 계단(동) 둘째 계단 낮은 곳·계단참', '큰 전시실(동)', (67.52, 52.62, 69.08, 55.86))): add(rm, f'{nm} 아래 막음(머리 부딪힘 막이 + 수납)', 'stairbox', *bx, '#D9CDBB', new=11)
    else:
        V1 = '벤치 쉼터(서)'
        for y in (39.6, 43.7):
            both(V1, '벤치 3인', 'bench', 16.4, y, 16.95, y + 1.8, ASH, face='W', seat=3, cushion=CUSH, new=6); both(V1, '벤치 3인', 'bench', 17.05, y, 17.6, y + 1.8, ASH, face='E', seat=3, cushion=CUSH, new=6)
        both(V1, '큰 화분', 'plant', 16.6, 42.15, 17.4, 42.95, '#4F7A3A', new=6)
        both(V1, '도록 보는 탁자 2.6×0.7(남쪽 벽에 붙임)', 'table', 15.6, 36.55, 18.2, 37.25, '#D8C7A8', new=6)
        for x in (15.95, 16.7): both(V1, '의자', 'chair', x - .22, 37.29, x + .22, 37.73, '#5B7894', seat=1, new=6, 앞='S')
        both(V1, '휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑)', 'wheel', 17.25, 36.8, 18.15, 38.1, '#FFFFFF', seat=1, mark=True, new=6)
        add(CW, '아래 미디어아트 내려다보는 벤치 3인', 'bench', 11.4, 47.2, 13.2, 47.7, ASH, face='N', seat=3, cushion=CUSH, new=6)
        both(CW, '아치 벽 앞 벤치 2인', 'bench', 32.72, 63.0, 33.22, 64.1, ASH, face='W', seat=2, cushion=CUSH, new=6)
        both(CW, '천장 매단 안내판 1.6×0.45(아래 높이 2.6) "맞은편(동·서) 전시실 = 11층 다리로"', 'hang', 30.84, 62.7, 30.96, 64.3, '#6A1B9A', mark=True, new=7)
        T_ = '표지 "맞은편(동 ↔ 서) = 엘리베이터로 11층, 다리 건너기"'
        both(CW, T_, 'sign', 10.72, 42.95, 11.68, 43.03, '#33475B', wall=True, new=7); both(CW, T_, 'sign', 13.42, 62.05, 13.5, 62.45, '#33475B', wall=True, new=7); add(CE, T_, 'sign', 62.92, 57.6, 63.0, 58.6, '#33475B', wall=True, new=7)
        both('빛 전시실(서)', '관람 의자 2인(벽에 등)', 'bench', 32.735, 75.0, 33.265, 76.34, ASH, seat=2, new=6, 관람=True); both('빛 전시실(서)', '휠체어 보는 자리 0.90×1.30', 'wheel', 32.35, 72.95, 33.25, 74.25, '#FFFFFF', seat=1, mark=True, new=6)
        add('작은 전시실 2(서)', '휠체어 보는 자리 0.90×1.30', 'wheel', 8.25, 39.6, 9.15, 40.9, '#FFFFFF', seat=1, mark=True, new=6)
        S = '작품 수장고'
        for i in range(5): add(S, f'끌어내는 그림 걸이 레일 2줄({i + 1})', 'rail', 71.98 + i * .79, 36.55, 71.98 + i * .79 + .7, 38.45, '#7C8A93', face='N', new=12)
        for b, f in (((75.45, 41.9, 75.93, 43.5), 'W'), ((75.45, 43.55, 75.93, 45.15), 'W'), ((72.6, 45.5, 73.98, 45.98), 'S'), ((74.02, 45.5, 75.4, 45.98), 'S'), ((72.05, 41.87, 72.53, 43.45), 'E'), ((72.05, 43.5, 72.53, 45.08), 'E')): add(S, '작품 상자 선반', 'rack', *b, '#8E9396', face=f, new=12)
        add(S, '작업대 2.0×0.8(포장·상태 보기, 서쪽 벽)', 'table', 68.1, 39.6, 68.9, 41.6, '#B9BBBD', new=12); add(S, '항온항습기', 'steel', 69.9, 41.0, 70.9, 41.54, '#9EA7A9', face='S', new=12)
    # ---------- 앞 화장실(11층): 방 크기 그대로, 남 = 대변기 1 + 소변기 2, 여 = 대변기 2, 입구 가림벽 ----------
    if F == 11:
        for m, rm in ((False, '앞 화장실(서)'), (True, '앞 화장실(동)')):
            f = (lambda a, b, c, d: (80 - c, b, 80 - a, d)) if m else (lambda a, b, c, d: (a, b, c, d)); fx = (lambda v: FL[v]) if m else (lambda v: v)
            add(rm, '남자 대변기 칸 1.45×0.92', 'stall', *f(8.05, 32.42, 9.5, 33.34), '#E8E3DA', face=fx('E'))      # v3: 깊이 1.45, 문은 넓은 쪽(1.4 m)으로
            for i, x in enumerate((8.4, 9.1)): add(rm, '소변기' + ('(어린이)' if i == 0 else '') + ' + 작은 칸막이', 'urinal', *f(x - .2, 34.09, x + .2, 34.39), '#F4F2EE', face='S')
            add(rm, '남자 입구 가림벽 2.1', 'screen', *f(10.92, 33.35, 11.0, 34.39), '#5B4636'); add(rm, '남자 세면대 0.95×0.45(가림벽 뒷면)', 'sink', *f(10.46, 33.4, 10.91, 34.35), '#E8E3DA', face=fx('W'))
            for i in range(2): add(rm, '여자 대변기 칸 1.4×0.92', 'stall', *f((8.03, 7.67)[i], 34.45 + .94 * i, 9.42, 35.37 + .94 * i), '#E8E3DA', face=fx('E'))
            add(rm, '여자 입구 가림벽 2.1', 'screen', *f(10.98, 34.41, 11.06, 35.45), '#5B4636'); add(rm, '여자 세면대 0.95×0.45(가림벽 뒷면)', 'sink', *f(10.52, 34.45, 10.97, 35.4), '#E8E3DA', face=fx('W'))
    for l in A['lounge24']:                      # a24 창가 라운지 그대로(가구만 옮겨 적음)
        L_ = {'B': ('라운지 붙박이 의자', 'bench', ASH), 'T': ('라운지 탁자', 'table', '#D8C7A8'), 'R': ('라운지 바 탁자 줄', 'line2', '#EADFCB'), 'W': ('휠체어 자리', 'wheel', '#FFFFFF'), 'WT': ('휠체어 탁자', 'table', '#D8C7A8'), 'P': ('화분', 'plant', '#4F7A3A'), 'SC': ('콘센트 기둥', 'steel', '#B9BBBD'), 'CF': ('라운지 의자', 'chair', '#5B7894')}
        rm = CW if l[1] < 40 else CE
        if l[0] == 'X':
            if F == 11: add(rm, 'ABC 소화기(a24 그대로)', 'fire', *l[1:5], '#C8102E', wall=True, face='E' if l[1] > 40 else 'W', fire='소화기')
            continue
        if l[0] == 'R': continue
        t, k, c = L_[l[0]]; add(rm, t, k, *l[1:5], c, lounge=True, mark=k == 'wheel', seat=1 if k in ('chair', 'wheel') else 0)
    # ---------- 소방 ----------
    both(CW, '옥내소화전함 + 소화기 + 비상벨(벽 매립)', 'fire', 24.3, 65.48, 25.2, 65.6, '#C8102E', wall=True, face='S', fire='소화전')
    for rm_, a_ in (((CW, (12.0, 39.2, 12.12, 40.1)), (CE, (67.88, 39.2, 68.0, 40.1))) if F == 11 else ((CW, (12.0, 40.0, 12.12, 40.9)), (CE, (67.88, 40.4, 68.0, 41.3)))): add(rm_, '옥내소화전함 + 소화기 + 비상벨(벽 매립)', 'fire', *a_, '#C8102E', wall=True, face='E' if a_[0] < 40 else 'W', fire='소화전')
    both(CW, 'ABC 소화기(벽 매립)', 'fire', 9.6, 46.0, 9.84, 46.12, '#C8102E', wall=True, face='N', fire='소화기'); both(CW, 'ABC 소화기(벽 매립)', 'fire', 13.38, 62.6, 13.5, 62.84, '#C8102E', wall=True, face='W', fire='소화기')
    if F == 11: add('아트 카페', 'ABC 소화기(벽 매립)', 'fire', 29.3, 66.4, 29.42, 66.64, '#C8102E', wall=True, face='E', fire='소화기'); add('아트숍', 'ABC 소화기(벽 매립)', 'fire', 50.58, 66.4, 50.7, 66.64, '#C8102E', wall=True, face='W', fire='소화기'); both(CW, '옥내소화전함 + 소화기 + 비상벨(벽 매립)', 'fire', 17.0, 51.35, 17.12, 52.25, '#C8102E', wall=True, face='E', fire='소화전')
    else: both(CW, 'ABC 소화기(벽 매립)', 'fire', 33.16, 61.95, 33.28, 62.19, '#C8102E', wall=True, face='W', fire='소화기'); add(CE, '옥내소화전함 + 소화기 + 비상벨(벽 매립)', 'fire', 62.88, 51.35, 63.0, 52.25, '#C8102E', wall=True, face='W', fire='소화전')
    def rat(p):
        q = Point(p); return next((n for d in (ROOMS, SK) for n, r in d.items() if r['g'].buffer(0.02).contains(q)), None)
    for d in DOORS:
        if not d['exit']: continue
        x, y = d['x'] if not d.get('옆문') else 32.5 if d['x'] < 40 else 47.5, d['y']; tst = [(0, -.06), (0, .06)] if d['o'] == 'h' else [(.06, 0), (-.06, 0)]
        want = d['frm'] if d.get('옆문') else d['to'] if d['to'] in ROOMS else None
        for dx, dy in tst:
            n = rat((x + dx * 3, y + dy * 3))
            ok = n == want if want else (n and (('복도' in n) if abs(y - 65.6) < .01 or abs(y - 47.5) < .01 else n.startswith('부속실')))
            if ok: b = (x - .3, min(y, y + 2 * dy), x + .3, max(y, y + 2 * dy)) if d['o'] == 'h' else (min(x, x + 2 * dx), y - .3, max(x, x + 2 * dx), y + .3); add(n, '피난구 유도등(문 위)', 'exitsign', *b, '#1E9E55', wall=True, door=d['label'], fire='유도등'); break
        else: raise SystemExit('유도등 자리 없음 ' + d['label'] + str((x, y)))
    for x, y, dr in [(14.85, 65.55, 'E'), (22.6, 65.55, 'W'), (12.05, 38.4 if F == 11 else 36.8, 'N'), (8.6, 46.05, 'W')] + ([(17.05, 52.55, 'S')] if F == 11 else [(13.45, 61.6, 'N')]):
        v = dr in 'NS'; both(CW, '통로 유도등(벽 아래)', 'guide', x - (.05 if v else .15), y - (.15 if v else .05), x + (.05 if v else .15), y + (.15 if v else .05), '#1E9E55', wall=True, mark=True, dir=dr, fire='유도등')
    AR = {n: r['g'] for n, r in ROOMS.items()}; AR.update({n: s['g'].difference(PIPE[n]) if n in PIPE else s['g'] for n, s in SK.items() if s['kind'] in ('wc', 'hall', 'vest')})
    MIST = {'작은 전시실 1(서)', '큰 전시실(동)', '작품 수장고'}
    SOLID = unary_union([LineString(w['pts']) for w in EXT if w['kind'] not in ('glass_ext', 'glass_court', 'open')] + [g.boundary for n, g in AR.items() if '복도' not in n and '쉼터' not in n and n != '아치 다리']).difference(unary_union([LineString([(26.3, 65.6), (29.3, 65.6)]), LineString([(50.7, 65.6), (53.7, 65.6)])] + ([h.boundary for h in HOLES.values()] if F == 12 else [])).buffer(.12)).difference(unary_union([ob(o) for o in OBJ if o['kind'] in ('art', 'sign', 'fire', 'case', 'screenm')]).buffer(.2)).difference(unary_union([LineString(w['pts']) for w in EXT if w['kind'] in ('glass_ext', 'glass_court', 'open')] + [LineString([w['a'], w['b']]) for w in GUARD if '다리' not in w['label']]).buffer(.12)).difference(unary_union([Point(d['x'], d['y']).buffer(d['w'] / 2 + .3) for d in DOORS]))
    TALL = {n: unary_union([ob(o) for o in OBJ if o['room'] == n and (o['kind'] in ('stairbox', 'stall', 'screen', 'case', 'rack', 'shelf', 'rail', 'locker', 'screenm', 'bench', 'sofa') or not o.get('mark') and not o.get('wall') and o['h'] >= 1.5 and o['kind'] != 'plant')] + [box(*q) for s in ST if s['room'] == n and F == 11 for q in s['fl'] + [s['land']]] + [Polygon()]).buffer(.32) for n in {o['room'] for o in OBJ}}      # v3.1: 높은 진열장·계단 막음·선반·칸막이·앉는 자리 0.3 m 안에는 경보기 안 둠
    PKT = unary_union([box(*q).buffer(.2) for d in DOORS for q in d.get('문짝') or []])      # 자동문 문짝이 겹쳐 열리는 벽에도 안 둠
    def alarm(n, g):
        solid = SOLID.difference(TALL.get(n, Polygon())).difference(PKT)
        if n == '빛 전시실(서)': solid = solid.intersection(mirror(SOLID.difference(TALL['빛 전시실(동)']), -1, 1, origin=(40, 0)).buffer(.02))      # 동쪽 거울 자리도 빈 벽인 곳만
        c = [q.interpolate(t, True) for q in parts(solid.intersection(g.buffer(.09))) if q.length > .2 for t in (.1, .3, .5, .7, .9)]; c = c or [Point(g.representative_point())]
        x0, y0, x1, y1 = g.bounds; S = [Point(x, y) for x in np.arange(x0 + .2, x1, 1.) for y in np.arange(y0 + .2, y1, 1.) if g.contains(Point(x, y))] or [g.representative_point()]; out = []; d = [99.] * len(S)
        while max(d) > 13. and len(out) < 8:
            p = max(c, key=lambda p: (sum(e > 13 and p.distance(q) <= 13 for e, q in zip(d, S)), -round(max(min(e, p.distance(q)) for e, q in zip(d, S)), 1), -p.distance(g.centroid))); out.append(p); d = [min(e, p.distance(q)) for e, q in zip(d, S)]
        inn = max(parts(g), key=lambda q: q.area); mv = lambda p: max((Point(p.x + .06 * i, p.y + .06 * j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))), key=lambda q: inn.contains(q) * inn.exterior.distance(q))      # v3: 벽 가운데가 아니라 방 안쪽 벽면에
        return [[r3(q.x), r3(q.y)] for q in map(mv, out)]
    ALM = {n: alarm(n, g) for n, g in AR.items() if n != '아치 다리'}
    if F == 12: ALM['빛 전시실(동)'] = [[r3(80 - x), y] for x, y in ALM['빛 전시실(서)']]      # 서·동 거울
    SHUT = [dict(이름=f'에스컬 방화셔터({q})', line=[[x - .05, 30.95], [x + 4.05, 30.95], [x + 4.05, 46.05], [x - .05, 46.05], [x - .05, 30.95]], 문자리=[[31.15, 32.05], [44.6, 45.5]], 고정벽=[[30.95, 32.25], [44.4, 45.7]], 옆문='3 m 안에 따로 선 방화문 0.9 두 곳(셔터에 달린 문 아님)') for x, q in ((15.0, '서'), (61.0, '동'))] if F == 11 else []
    if F == 11:
        SHUT += [dict(이름=f'다리 {q} 끝 자동 방화셔터 2.2(실내 천장 속, 두 번에 나눠 내려옴 + 다리 쪽 다시 여는 단추)', line=[[x, 63.12], [x, 65.32]], 옆문='방화문 0.9(y 62.1~63.0)') for x, q in ((32.42, '서쪽'), (47.58, '동쪽'))]
        for x, rm in ((32.42, CW), (47.58, CE)):
            for a, b, t in ((62.0, 62.1, '방화문 틀'), (63.0, 63.12, '방화문 틀 + 셔터 레일 기둥'), (65.32, 65.4, '셔터 레일')): add(rm, t + '(다리 끝)', 'fframe', x - .06, a, x + .06, b, '#A9A6A0', new=12)
        for x, rm in ((15.0, CW), (65.0, CE)):
            for a, b in ((30.95, 31.15), (32.05, 32.25), (44.4, 44.6), (45.5, 45.7)): add(rm, '에스컬 옆 고정 방화 유리벽(문 양옆)', 'fframe', min(x, x + (-.08 if x < 40 else .08)), a, max(x, x + (-.08 if x < 40 else .08)), b, '#A9A6A0', wall=True, new=12)
    FIRE = dict(셔터=SHUT, S=[dict(room=n, p=p, 종류='미분무 헤드(전문가 확인)' if n in MIST else '습식 스프링클러') for n, g in AR.items() for p in cover(g)], D=[dict(room=n, p=p, 종류='연기감지기 2종') for n, g in AR.items() for p in cover(g, 6.0, 9.0)],
                비상조명=[dict(room=n, p=p) for n, g in AR.items() for p in cover(g, 5., 6.)], 시각경보기=[dict(room=n, p=p) for n, v in ALM.items() for p in v],
                기준=dict(소화기='걸어서 20 m 안 · 앞 1.0 m 비움 · 그림에서 1.0 m 밖(전시실 안에는 두지 않고 문 앞 복도)', 방화셔터='에스컬 구멍 둘레 2곳 + 다리 양 끝 2곳(천장 속, 2.2 m) — 셔터에 달린 문은 안 씀, 3 m 안에 따로 선 방화문 0.9(에스컬 4 · 다리 2). 내려오는 줄 밑 가구 0. 10층 v3와 같은 방식, 법·인증은 소방 전문가 확인' if F == 11 else '없음(12층은 다리 없음, 11·12층 = 위아래 한 구획 서·동 둘)',
                          방화문='계단 A·B·W2·E2·부속실·비상 승강장' + (' + 다리 양 끝·에스컬 옆 방화문' if F == 11 else ''), 제연='부속실 급기 가압 + 두 층 통 전시실 2곳 천장 배연구(전문가 확인)', 피난='서쪽 계단 A·W2 / 동쪽 계단 B·E2 — 다리와 안 계단은 피난 길로 안 셈', 그림='종이 그림 방(정선·김홍도)·수장고 = 물 대신 가스·미분무 소화를 전문가와 확인'))
    # ---------- 통로 ----------
    AIS = []
    def ais(name, b, w, rm=None): AIS.append(dict(name=name, box=[r3(v) for v in b], minw=w, room=rm))
    def ais2(name, b, w): ais(name + '(서)', b, w); ais(name + '(동)', (80 - b[2], b[1], 80 - b[0], b[3]), w)
    ais2('고객 EV 문 앞 2.2 m', (26.3, 65.65, 28.5, 76.4), 2.2); ais2('직원 EV 문 앞', (6.35, 59.6, 7.75, 61.0), 1.4); ais2('화물 EV 문 앞 → 복도', (8.05, 63.25, 13.2, 65.0), 1.7); ais2('고객 EV W2·E2 문 앞', (10.5, 43.1, 12.5, 44.5), 1.4)
    ais2('북쪽 복도', (13.5, 63.3, 29.0, 65.4), 2.0); ais2('중정 옆 복도(전시실 앞)', (17.55, 49.0, 19.35, 58.0), 1.8); ais2('장애인 화장실 문 → 원', (14.8, 62.4, 15.7, 63.15), .7)
    ais2('계단 W2·E2 부속실 가는 길', (8.0, 46.05, 10.2, 47.55), 1.5)
    if F == 11:
        ais('다리', (32.5, 62.1, 47.5, 65.3), 3.0); ais2('에스컬 내리는 곳 3 m 비움(북쪽)', (15.0, 46.05, 19.0, 48.95), 2.9); ais2('에스컬 타는 곳(남쪽)', (15.2, 30.05, 19.0, 31.0), .9); ais2('에스컬 옆 길', (12.6, 36.6, 14.9, 45.6), 2.2)
        ais('카페: 문 → 카운터 앞 → 자리', (29.35, 65.5, 30.5, 71.0), 1.14); ais('카페: 직원 자리', (31.05, 67.2, 31.97, 70.2), .9); ais('카페: 탁자 사이', (30.05, 71.0, 31.5, 77.0), 1.4)
        ais('아트숍: 가운데 길', (48.9, 65.5, 50.3, 77.0), 1.4); ais('아트숍: 계산대 직원 자리', (47.5, 70.6, 48.4, 72.2), .9)
        ais('미디어아트관: 의자 옆 길(서)', (9.57, 53.1, 10.5, 56.0), .9); ais('미디어아트관: 안 계단 앞', (8.05, 51.5, 9.55, 53.0), 1.5); ais('미디어아트관: 북쪽 나가는 문 앞', (9.7, 56.95, 14.7, 60.4), 1.8); ais('큰 전시실: 안 계단 앞', (65.95, 49.9, 67.45, 51.4), 1.4)
        ais('안내대 앞', (10.5, 46.05, 13.0, 47.55), 1.5)
    else:
        ais('미디어아트관 계단 꼭대기 ↔ 표 문 1.05 m', (8.05, 60.55, 9.85, 61.55), .95); ais('회랑: 안 계단 꼭대기 앞', (67.55, 49.7, 69.05, 51.4), 1.5); ais2('쉼터 옆 길', (12.6, 39.2, 16.3, 45.6), 3.0); ais('회랑: 남쪽(그림 ↔ 의자)', (64.4, 49.1, 69.6, 50.8), 1.7)
        ais('수장고: 문 안 큰 작품 도는 자리 2.5×2.5', (68.95, 36.6, 71.6, 40.3), 2.5); ais('수장고: 레일 끌어내는 자리 1.9 + 서는 자리 1.5', (71.98, 38.45, 75.4, 41.86), 3.4); ais('수장고: 선반 사이', (72.6, 41.9, 75.4, 45.4), 2.8); ais('수장고: 작업대 앞', (68.95, 39.6, 69.85, 41.5), .9)
        ais('빛 전시실(서): 그림 앞 길', (30.0, 70.0, 31.9, 76.6), 1.8); ais('빛 전시실(동): 그림 앞 길', (48.1, 70.0, 50.0, 76.6), 1.8)
    if F == 12: ais2('직원 EV 홀 문 앞(표 없는 복도)', (8.05, 61.66, 9.85, 62.6), .9)
    # ---------- 안쪽 벽 ----------
    INNER = []
    opened = [LineString([(26.3, 65.6), (29.3, 65.6)]), LineString([(50.7, 65.6), (53.7, 65.6)])]
    if F == 11: opened += [LineString([(32.5, 62), (32.5, 65.4)]), LineString([(47.5, 62), (47.5, 65.4)]), LineString([(15.1, 31), (18.9, 31)]), LineString([(61.1, 31), (64.9, 31)]), LineString([(15.1, 46), (18.9, 46)]), LineString([(61.1, 46), (64.9, 46)])]
    base = [r['g'] for n, r in ROOMS.items() if r['kind'] not in ('corridor', 'bridge', 'lounge')] + [s['g'] for s in SK.values()]
    if F == 12: base = [b for b in base if b is not ROOMS['회랑 전시실(동)']['g']] + [box(63, 49, 72, 60.5)]
    ln = unary_union([g.boundary for g in base]).difference(EXTL.buffer(0.03)).difference(unary_union(opened).buffer(0.03)); ln = linemerge(ln) if ln.geom_type == 'MultiLineString' else ln
    cut = unary_union([(LineString([(d['x'] - d['w'] / 2, d['y']), (d['x'] + d['w'] / 2, d['y'])]) if d['o'] == 'h' else LineString([(d['x'], d['y'] - d['w'] / 2), (d['x'], d['y'] + d['w'] / 2)])).buffer(.02, cap_style=2) for d in DOORS])
    def wall(a, b, label, kind='wall'):
        for q in parts(LineString([a, b]).difference(cut)):
            if q.is_empty or q.length < .05: continue
            c = list(q.coords); INNER.append(dict(kind=kind, a=[r3(v) for v in c[0]], b=[r3(v) for v in c[-1]], label=label))
    GF = [((29.3, 65.4), (32.5, 65.4)), ((47.5, 65.4), (50.7, 65.4))] if F == 11 else []
    for q in parts(ln):
        c = list(q.simplify(.01).coords)
        for a, b in zip(c[:-1], c[1:]):
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if any(LineString(g).distance(Point(m)) < .02 for g in GF): wall(a, b, '카페·아트숍 앞 유리 칸막이(지금 그대로)', 'glass_shop')
            elif F == 11 and (abs(m[0] - 15) < .02 or abs(m[0] - 19) < .02 or abs(m[0] - 61) < .02 or abs(m[0] - 65) < .02) and 31 < m[1] < 46: wall(a, b, '에스컬 옆 유리 난간 1.2', 'guard')
            else: wall(a, b, '칸 경계 벽(그대로)')
    for rm, xa, xb, yw in [('남자 화장실(서)', 9.0, 12.4, 72.65), ('여자 화장실(서)', 12.4, 15.2, 74.07), ('남자 화장실(동)', 67.6, 71.0, 72.65), ('여자 화장실(동)', 64.8, 67.6, 74.07)]: wall((xa, yw), (xb, yw), '배관 벽')
    if F == 11: wall((8.02, 34.4), (12.0, 34.4), '남·여 가름벽'); wall((68.0, 34.4), (71.98, 34.4), '남·여 가름벽'); None
    # ---------- 바뀐 곳 ----------
    CH = []
    def ch(pos, t): CH.append(dict(n=len(CH) + 1, pos=list(pos), t=t))
    if F == 11:
        ch((40.0, 58.6), '중정 쪽 복도 벽 79 m = 유리(지금은 돌벽). 비스듬한 다리에 막히는 끝은 벽 그대로'); ch((13.2, 39.6), '매표 4곳: 들어가는 문(매표대 옆)과 나가는 문을 따로. 문 안 1.5 m 비움, 표 문 1.1~1.2 m, 휠체어 도는 자리'); ch((18.0, 59.0), '자동문 6곳 = 복도 쪽 레일에 겹쳐 열림(그림·소화전·글판과 안 닿음), 글판·소화전 옮김')
        ch((11.0, 61.6), '나가는 문 4곳 = 복도로 밀어 여는 문, 밖에는 손잡이 없음'); ch((10.15, 59.7), '안 계단 2곳: 옆 유리 난간 1.2 m + 낮은 밑은 모두 막음'); ch((9.0, 47.3), '안내대·휠체어/유아차·물품 보관함·안내판, 에스컬 앞 3 m 비움, 천장 매단 안내판')
        ch((30.1, 70.65), '카페: 한 줄 주방, 직원 자리 0.92 m, 의자 등 사이 0.5 m, 11석 + 휠체어 1'); ch((49.6, 76.6), '아트숍: 가운데 길 0.66 → 1.4 m, 계산대 직원 자리 0.9 m'); ch((14.3, 52.2), '미디어아트관: 앉을 곳 0 → 8석 + 휠체어 1(화면에서 4.5 m)')
        ch((13.0, 34.4), '앞 화장실: 남·여 문 따로, 가림벽이 문을 다 가림, 남 = 소변기 2 + 대변기 1, 여 = 대변기 2(세면대 앞 1.1 m)'); ch((5.4, 37.4), '작품 앞을 막던 화분·의자·지킴이 의자 치우거나 옮김(작품은 그대로)'); ch((40.0, 66.3), '다리 끝 = 천장 셔터 2.2 + 옆 방화문 0.9, 에스컬 = 셔터 + 옆 방화문(10층과 같은 방식)'); ch((24.0, 62.9), '전 층 소방 자리(소화전·소화기·유도등·비상조명·경보등) + 재질표, EV 홀·화장실 꾸밈')
    else:
        ch((40.0, 59.4), '바깥 벽·중정 쪽 복도 벽 = 유리(지금은 돌벽). 그림 벽·화장실·계단 안쪽은 막힘, 비스듬한 끝은 벽'); ch((10.4, 55.0), '서쪽 안 계단 옆 떨어짐 막는 유리 난간 1.2 m'); ch((11.6, 63.3), '서쪽 계단 꼭대기 1.05 m 앞에 표 문 하나(두 짝). 직원 EV 홀 문은 표 없는 복도 쪽(0.55 m 북쪽)')
        ch((67.1, 63.5), '매표 5곳: 들어가는 문과 나가는 문을 따로. 문 안(회랑은 문 앞) 1.5 m 비움, 표 문 1.15~1.2 m'); ch((62.0, 56.9), '회랑 나가는 문 = 복도로 밀어 염(그림 I4·I5와 안 닿음), 다른 자동문은 복도 쪽 레일'); ch((29.7, 70.4), '빛 전시실: 직원 의자를 표 문에서 0.6 m 떼고 줄은 벽에 붙임, 의자는 벽에 등, 소화기는 복도로, 북쪽 창')
        ch((71.0, 37.0), '수장고: 문 안 2.5 m 도는 자리, 끌어낸 레일 앞 1.5 m 넘게, 작업대 서쪽 벽으로, 레일 10·선반 6 그대로'); ch((15.8, 41.2), '빈 바닥 2곳 → 벤치 쉼터(14석 + 휠체어 1씩)'); ch((70.0, 52.2), '동쪽 안 계단 꼭대기 옆 난간 틈 0.55 m 막음'); ch((11.2, 51.6), '게임에서 빠진 벽 3곳(계단 W2·직원 EV·장애인 화장실) 다시 세우기')
        ch((12.9, 43.7), '"맞은편 = 11층 다리" 표지 5곳 더(EV·계단 앞, 회랑 나가는 문)'); ch((66.0, 50.3), '회랑: 의자를 계단에서 1.3 m 떼고 휠체어 보는 자리는 다른 전시실에 3곳'); ch((24.0, 62.9), '전 층 소방 자리(소화전·소화기·유도등·비상조명·경보등) + 재질표, EV 홀·화장실 꾸밈')
    # ---------- 재질표 ----------
    def M(a, b, h, c, d, ro, me, p): return dict(부위=a, 재료=b, hex=h, 마감=c, 질감=d, roughness=ro, metalness=me, 폰=p)
    ceil = M('천장', '석고보드 도장 + 작품 스포트 레일', '#F4F3EF', '무광', '민무늬', .95, 0, '색만'); stone = M('바닥', '베이지 돌 타일 600(지금 그대로)', '#CFC8BC', '무광', '얕은 돌무늬', .6, 0, '타일 256 반복'); wal = M('벽', '아이보리 도장(M1)', '#EDE8DF', '무광', '민무늬', .85, 0, '색만'); ash = M('가구', '애쉬 벤치 + 차콜 방석', '#DCD3C3 / #6E7A86', '무광', '나뭇결', .6, 0, '색만')
    wc = [M('바닥', '돌 타일(M2, 미끄럼 방지)', '#CFC8BC', '무광', '돌무늬', .6, 0, '화장실 공용'), M('벽', '대리석 무늬 타일(M3)', '#E8E3DA', '반광', '돌무늬', .3, 0, '공용'), M('기구', '위생도기 + 샴페인 손잡이', '#F4F2EE / #A88B5E', '유광', '없음', .15, .9, '공용')]; G20 = {RM[q['id']]: q for q in A['gallery20']}; MAT = {}
    for n, r in ROOMS.items():
        if n in G20: q = G20[n]; MAT[n] = [M('바닥', '무광 마루(a26 색 그대로)', q['바닥색'], '무광', '나뭇결', .7, 0, '색만'), M('벽', '무광 도장(a26 색 그대로)', q['벽색'], '무광', '민무늬', .9, 0, '색만'), M('조명', f"작품 스포트 3000~3500K · 그림 {q['밝기lx']} lx", '#FFE6C7', '없음', '없음', 0, 0, '빛 색만'), M('가구', '월넛 받침 + 놋쇠 띠 + 저반사 유리', '#5A3B26 / #B89B6A', '반광', '나뭇결', .4, .3, '공용'), ceil]
        elif r['kind'] == 'wc': MAT[n] = wc
        elif r['kind'] == 'media': MAT[n] = [M('바닥', '영상 비추는 밝은 회색 바닥', '#EEEBE5', '무광', '민무늬', .8, 0, '색만'), M('벽', '영상 벽(흰 회색 도장)', '#D8CFC3', '무광', '민무늬', .9, 0, '색만'), M('가구', '차콜 긴 의자', '#33363B', '무광', '천 짜임', .9, 0, '색만'), ceil]
        elif r['kind'] == 'store': MAT[n] = [M('바닥', '정전기 막는 에폭시', '#9C9A95', '반무광', '민무늬', .8, 0, '색만'), wal, M('설비', '레일·선반 철판 도장', '#7C8A93', '무광', '민무늬', .6, .3, '색만'), ceil]
        elif r['kind'] in ('cafe', 'shop'): MAT[n] = [M('바닥', '오크 마루', '#B79E7C', '반무광', '나뭇결', .6, 0, '나뭇결 공유'), wal, M('가구', '월넛 카운터 + 오크 선반', '#5A3B26 / #C9A577', '반무광', '나뭇결', .55, 0, '나뭇결 공유'), M('유리', '앞 유리 칸막이', '#CFD9DB', '유광', '없음', .1, 0, '불투명도 0.16 한 겹'), ceil]
        else: MAT[n] = [stone, wal, ash, ceil]
    C_ = lambda t: M('천장', t, '#26282C' if '검은' in t else '#F4F3EF', '무광', '민무늬', .95, 0, '색만'); CE_ = {'corridor': '석고보드 도장 + 매입 다운라이트', 'lounge': '석고보드 도장 + 매입 다운라이트', 'evhall': '석고보드 도장 + 매입 다운라이트', 'rest': '흡음 텍스 + 매입 다운라이트', 'store': '석고보드 도장 + 밀폐형 LED 방습등', 'cafe': '석고보드 도장 + 펜던트 등', 'shop': '석고보드 도장 + 다운라이트', 'wc': '방습 석고보드 + 매입 다운라이트', 'bridge': '금속 판 + 야외용 방수등', 'media': '검은 회색 도장 + 영상 빔 프로젝터', 'gal': '석고보드 도장 + 작품 스포트 레일'}
    for n, r in ROOMS.items():
        MAT[n] = [m for m in MAT[n] if m['부위'] != '천장'] + [C_(CE_[r['kind']])]
        if r['kind'] == 'bridge': MAT[n] = [m for m in MAT[n] if m['부위'] in ('바닥', '천장')] + [M('유리 난간', '접합 강화 유리', '#DCE6E8', '유광', '없음', .1, 0, '불투명도 0.16 한 겹')]
        if r['kind'] == 'rest': MAT[n] = [m for m in MAT[n] if m['부위'] != '가구'] + [M('가구', '애쉬 식탁 + 회청 의자 + 연두 소파', '#D8C7A8 / #5B7894 / #8FA58C', '무광', '천 짜임', .8, 0, '색만')]
        if n.startswith('빛'): MAT[n].append(M('창', '복층 유리 + 자외선 막는 필름 + 전동 롤블라인드', '#CEDCE4 / #F1ECE2', '유광', '없음', .1, 0, '불투명도 0.102 한 겹'))
        if r['kind'] == 'corridor': MAT[n].append(M('유리', '저반사 복층 유리(중정 쪽)', '#CEDCE4', '유광', '없음', .1, 0, '불투명도 0.102 한 겹'))
    wc = wc + [M('칸막이·가림벽', '물에 강한 HPL 월넛 무늬(M5-WP)', '#5B4636', '반무광', '나뭇결', .55, 0, '나뭇결 공유')]
    for n, r in ROOMS.items():
        if r['kind'] == 'wc': MAT[n] = wc + [C_(CE_['wc'])]
    MAT['코어 화장실(남·여 4실)'] = wc + [C_(CE_['wc'])]; MAT['난간'] = [M('유리 난간', '접합 강화 유리 + 놋쇠 손잡이', '#DCE6E8 / #8C6A43', '유광', '없음', .1, .6, '불투명도 0.16 한 겹(투명)')]; MAT['소방'] = [M('소화전함·소화기', '적색 분체도장', '#C8102E', '반광', '없음', .5, .2, '색만'), M('다리·에스컬 옆 방화문', '회색 분체도장 철 + 방화 유리', '#A9A6A0', '무광', '민무늬', .6, .4, '색만'), M('유도등', '초록 발광 판', '#1E9E55', '발광', '없음', 0, 0, '빛 색')]
    # ---------- 저장 ----------
    walls = EXT + GUARD + BAR + INNER
    for d in DOORS:
        a, b = ([d['x'] - d['w'] / 2, d['y']], [d['x'] + d['w'] / 2, d['y']]) if d['o'] == 'h' else ([d['x'], d['y'] - d['w'] / 2], [d['x'], d['y'] + d['w'] / 2]); q = dict(d); h = q.pop('경첩', 'a'); e = dict(kind='door', a=[r3(v) for v in a], b=[r3(v) for v in b], **q)
        if d['swing'] and not d.get('double'):                          # v3.1: 경첩 자리와 90° 열린 문짝 끝을 숫자로
            c = e[h]; L = d['w']; e['경첩'] = h; e['경첩자리'] = c; e['열린끝'] = [r3(c[0] + {'E': L, 'W': -L}.get(d['swing'], 0)), r3(c[1] + {'N': L, 'S': -L}.get(d['swing'], 0))]
        walls.append(e)
    CAT = [('벤치·소파', ('bench', 'sofa', 'column')), ('의자', ('chair', 'stool')), ('탁자', ('table',)), ('매표대·카운터', ('ticket', 'desk', 'counter')), ('선반·레일', ('shelf', 'rack', 'rail')), ('보관함', ('locker',)), ('화분', ('plant',)), ('분리수거·빌리는 곳', ('equip',)), ('기계·냉장·정수', ('steel',)), ('안내·글판', ('sign',)), ('벽 그림', ('art',)), ('유리 진열장', ('case', 'casein')), ('조각', ('sculpt',)), ('소화기·소화전', ('fire',)), ('유도등', ('exitsign', 'guide')), ('화장실 기구', ('toilet', 'grab', 'stall', 'urinal', 'sink', 'screen')), ('휠체어 자리', ('wheel',))]
    CNT = {}
    for o in OBJ:
        c = next((n for n, k in CAT if o['kind'] in k), None)
        if c: CNT.setdefault(o['room'], {}); CNT[o['room']][c] = CNT[o['room']].get(c, 0) + 1
    seats = {}
    for o in OBJ: seats[o['room']] = seats.get(o['room'], 0) + (o.get('seat') or 0)
    D = dict(설명=f'{F}층 v3.1 정식 도면 — 하늘 미술관({"아래" if F == 11 else "위"}층, 11·12층 한 시설). 바탕 = a26 floor-{fl}.json. 좌표 = 평면(m), 위 = 북. 사람 0명.', 층=F, 판=[rnd(p) for p in PL] + [rnd(b) for b in BR], 바탕=f'lab/gpt/a26/src/layout20/floor-{fl}.json', 유리안=유리안,
             칸={n: dict(kind=r['kind'], 쓰임=r['use'], 출처=r['src'], zone=r['zid'], 면적=round(r['g'].area, 1), poly=rnd(r['g']), **({'구멍': [rnd(Polygon(h)) for h in r['g'].interiors]} if r['g'].geom_type == 'Polygon' and r['g'].interiors else {})) for n, r in ROOMS.items()},
             코어={n: dict(kind=s['kind'], id=s['id'], 쓰임=s['use'], poly=rnd(s['g'])) for n, s in SK.items()}, 뚫린곳={n: rnd(g) for n, g in HOLES.items()}, 안계단=ST, objs=OBJ, walls=walls, aisles=AIS, 작품=ART, 계단문=STAIR_DOORS, 배관칸={n: dict(poly=rnd(g), 면적=round(g.area, 2)) for n, g in PIPE.items()},
             매표=[dict(방=t[0], 표=t[2], 카운터=b, 줄=t[3]) for t, b in zip(TICKETS[F], A['ticket20'])], 화장실_코어=WCC, 소방=FIRE, 재질표=MAT, 자리=seats, 가구개수표=dict(방별=CNT, 합계={n: sum(r.get(n, 0) for r in CNT.values()) for n, _ in CAT}), 바뀐곳=CH, 사람=0,
             관람순서=['11층 서쪽 에스컬 → 안내 → ① 작은 전시실 1 → ② 미디어아트관 → 안 계단 ↑', '12층 → ③ 작은 전시실 2 → ④ 빛 전시실(서) → EV ↓', '11층 아트 카페 → 다리 → ⑤ 작은 전시실 3 → ⑥ 큰 전시실 → 안 계단 ↑', '12층 ⑦ 회랑 → ⑧ 빛 전시실(동) → EV ↓', '11층 아트숍 → 동쪽 에스컬·EV로 나감', '강제 아님(광수 12/18 21:15): 보고 싶은 방 표만 사고 아무 순서로'],
             운영=['매표대 9곳(11층 4·12층 5) 자리 = 광수 OK 판(12/18 21:36) 그대로. 들어가는 문과 나가는 문이 따로라 칸막이가 문을 가르지 않음(표 문·나가는 문은 불나면 다 열림)', '휠체어 = 방마다 평평한 바닥, 표 문 1.1 m 넘게·도는 자리 1.5 m(큰 전시실 표 문 안쪽 길만 1.4 m), 11 ↔ 12층은 고객 EV(안 계단은 걷는 손님만)', '작품 들이기 = 문 닫은 뒤, 화물 EV E2(폭 1.8 문, 카 2.2×2.3 m) → 동쪽 복도 → 수장고 카드 문 1.8. 모네 큰 그림(4.26 m)은 EV에 안 들어감 → 전시용 복제라 말아서 들이고 방에서 틀에 끼움', '사람 0명(직원 의자만)'])
    fn = OUT + (f'고를것/{fl}_v3.1_돌벽안.json' if not 유리안 else f'{fl}_v3.1_안.json'); os.makedirs(os.path.dirname(fn), exist_ok=True); json.dump(D, open(fn, 'w'), ensure_ascii=False, indent=0)
    if 유리안:
        md = [f'# {F}층 v3.1 재질표(안.py가 만듦)', '', '| 칸 | 부위 | 재료 | 색 hex | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 |', '|---|---|---|---|---|---|---:|---:|---|'] + [f"| {k} | " + ' | '.join(str(m[c]) for c in ('부위', '재료', 'hex', '마감', '질감', 'roughness', 'metalness', '폰')) + ' |' for k, v in MAT.items() for m in v]; open(OUT + f'{fl}_v3.1_재질표.md', 'w').write('\n'.join(md) + '\n')
    k = {}
    for w in walls: k[w['kind']] = k.get(w['kind'], 0) + 1
    print(fn, '칸', len(ROOMS), '코어', len(SK), '가구', len(OBJ), '작품', len(ART), k, '자리', sum(seats.values()))
    return D
