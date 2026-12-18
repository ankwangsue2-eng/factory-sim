# 11·12층 새 쓰임 두 안 (할일.md 11번, Duet3) — 옛 11층 로비·대기 방 8곳을 빼고, 안 A 하늘 미술관 / 안 B 웰니스·클라이밍을 그림.
# 실행: python3 lab/gpt/duet3/2F14F/11F_12F_새안/새안.py
# 근거: docs/dept/인수인계/인수인계_소장님계정_1214_1215.md 3장, docs/dept/인수인계/wip_1214/회의_중정영화관/회의결과.md 149~205줄.
# 뼈대·바닥판·복도·피난 문 앞 = ../재조립.py 의 11F 그대로(1층 19.10 줄). a19 코드는 안 고침.
import os, sys, json, math, heapq
H = os.path.dirname(os.path.abspath(__file__))
sys.argv = ['x']; sys.path.insert(0, os.path.dirname(H))
import 재조립 as R
import numpy as np
import shapely
from shapely.geometry import box, Point, LineString, Polygon
from shapely.ops import unary_union
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrow

P0 = R.build('11F'); R.doors(P0); R.round_corners(P0)   # round_corners: 둥근 모서리 조각 되돌림(점검 43, 부계정 12/18)
Z0 = {z['id']: z for z in P0['zones']}
GONE = ['11F-26', '11F-23', '11F-07', '11F-22', '11F-16', '11F-13', '11F-03', '11F-06']   # 옛 로비·대기 방 8곳
MOVEWC = ['11F-21', '11F-08']   # 장애인·가족 화장실 — 큰 방 자리에 있어 북쪽 화물 EV 옆으로 옮김
KEEP = [z for z in P0['zones'] if z['id'] not in GONE + MOVEWC]

# ───── 자리(두 안 공통)
SLOT = dict(
    WF1=unary_union([Z0['11F-26']['g'], Z0['11F-23']['g']]), EF1=unary_union([Z0['11F-03']['g'], Z0['11F-06']['g']]),
    WN=Z0['11F-16']['g'], EN=Z0['11F-13']['g'],
    WH=box(8.0, 49.0, 17.0, 60.5), EH=box(63.0, 49.0, 72.0, 60.5),
    WWC=box(4.0, 57.0, 8.0, 59.4).difference(Z0['11F-24']['g']), EWC=box(72.0, 57.0, 76.0, 59.4).difference(Z0['11F-05']['g']))
INSET = 1.8   # 12층 회랑 폭
HOLE = dict(W=box(8.0 + INSET, 49.0 + INSET, 17.0 - INSET, 60.5 - INSET), E=box(63.0 + INSET, 49.0 + INSET, 72.0 - INSET, 60.5 - INSET))
INSET_C = 2.4   # 안 C(2층 미술관, 광수 12/18 20:28): 동쪽 회랑 폭 2.4 m — 회랑 벽에 그림을 걸고도 사람 길 1.8 m 남게
HOLE_C = dict(W=box(8.0, 49.0, 17.0, 60.5), E=box(63.0 + INSET_C, 49.0 + INSET_C, 72.0 - INSET_C, 60.5 - INSET_C))
def holef(opt, side):   # 12층 뚫린 곳: 안 B 서쪽(클라이밍)은 벽 쪽까지 터서 클라이밍 벽이 8 m 서게, 안 B 동쪽(요가)은 큰 방 전체
    if opt == 'C': return HOLE_C[side]   # 안 C 서쪽 = 미디어아트관 위 12층 바닥 통째로 뚫음
    if opt == 'B' and side == 'W': return box(8.0, 49.0 + INSET, 17.0 - INSET, 60.5 - INSET)
    if opt == 'B' and side == 'E': return SLOT['EH']
    return HOLE[side]
def D(x, y, w, dx, dy, **k): return dict(x=x, y=y, w=w, dx=dx, dy=dy, **k)
DOOR = dict(WF1=D(12.0, 38.2, 1.8, 0, 1), EF1=D(68.0, 38.2, 1.8, 0, 1), WN=D(30.9, 65.4, 1.8, 1, 0), EN=D(49.1, 65.4, 1.8, 1, 0),
            WH=D(17.0, 55.0, 2.4, 0, 1), EH=D(63.0, 55.0, 2.4, 0, 1), WWC=D(6.2, 59.4, 1.0, 1, 0, slide=True), EWC=D(73.8, 59.4, 1.0, -1, 0, slide=True))
DOOR2 = dict(WH=D(12.5, 60.5, 1.8, 1, 0), EH=D(67.5, 60.5, 1.8, 1, 0))   # 큰 방 두 번째 문(북쪽 복도) — 피난 두 방향
COLX = dict(gal='#cfe3f7', shop='#f6c89f', cafe='#f9d98b', ticket='#b9e4b0', lounge='#a8dccf', climb='#f4b183', yoga='#c9e4c5', spa='#e9c7e8',
            pil='#f2d0a4', look='#dbe9f7', staff='#c7c7e8', wc='#7fc9cf', media='#f7c47a')
R.COL.update(COLX)

#        자리: (종류, 이름, 무엇이 들어가는지)
PLAN = {
 ('A', 11): dict(WH=('gal', '큰 전시실 서(11·12층 통)', '큰 설치 작품 1~2점 · 가운데 43 ㎡만 12층까지 통(천장 약 8.4 m [회의결과]), 둘레 1.8 m는 한 층 높이'),
                 EH=('gal', '큰 전시실 동(11·12층 통)', '큰 설치 작품 1~2점 · 가운데 43 ㎡만 12층까지 통(천장 약 8.4 m [회의결과]), 둘레 1.8 m는 한 층 높이'),
                 WF1=('gal', '작은 전시실 1', '벽 전시(그림·사진) · 가운데 진열대 2'),
                 EF1=('ticket', '전시 매표·안내(물품 보관)', '매표 창구 2 · 물품 보관함 · 안내대'),
                 WN=('cafe', '아트 카페(창가, 음료만)', '음료 카운터(작은 개수대 1·수전 1) · 창가 긴 탁자 · 조리 주방 없음'),
                 EN=('shop', '아트숍', '벽 선반 한쪽 · 계산대 · 도록·엽서·작은 굿즈')),
 ('A', 12): dict(WH=('look', '내려다보는 회랑(큰 전시실 서 위)', '폭 1.8 m 회랑 · 구멍 둘레 난간'),
                 EH=('look', '내려다보는 회랑(큰 전시실 동 위)', '폭 1.8 m 회랑 · 구멍 둘레 난간'),
                 WF1=('gal', '작은 전시실 2', '11층에 못 넣은 두 번째 작은 전시실'),
                 EF1=('staff', '작품 수장고(직원)', '작품 보관 선반 · 화물 EV W2·E2로 작품 들임'),
                 WN=('lounge', '빛 라운지(서)', '아치 쪽 · 12층 다리와 이어짐 [회의결과]'),
                 EN=('lounge', '빛 라운지(동)', '아치 쪽 · 12층 다리와 이어짐 [회의결과]')),
 ('B', 11): dict(WH=('climb', '클라이밍·볼더링(11·12층 통)', '클라이밍 벽 높이 약 8 m(서쪽 벽, 12층까지 뚫린 곳 아래 7.9 m) · 볼더링 매트(회랑 밑, 한 층 높이)'),
                 EH=('yoga', '요가·명상 큰 방(11·12층 통)', '매트 약 20장[추정: 1명 4 ㎡, 강사 자리·통로 뺌]'),
                 WF1=('spa', '물 없는 스파(찜질 라운지·소금방)', '찜질 라운지 · 소금방 · 보관함 — 물탕·샤워 없음'),
                 EF1=('pil', '필라테스', '기구(리포머) 약 6대[추정: 1대 약 7 ㎡]'),
                 WN=('ticket', '접수·탈의(칸막이 부스)', '접수대 · 탈의 부스 4칸 · 보관함 — 클라이밍 방에서 약 15 m'),
                 EN=('cafe', '웰니스 카페(창가, 음료만)', '음료 카운터(작은 개수대 1·수전 1) · 창가 긴 탁자 · 조리 주방 없음')),
 ('B', 12): dict(WH=('look', '관람 회랑(클라이밍 위)', 'ㄷ자 회랑 폭 1.8 m(서쪽은 클라이밍 벽이라 회랑 없음) · 구멍 둘레 난간 · 위에서 오르는 사람 봄'),
                 EH=None,   # 요가방 위 = 12층에선 벽으로 둘러 막음(조용히)
                 WF1=('lounge', '쉼 라운지(서)', '눕는 의자 · 낮은 조명'),
                 EF1=('lounge', '쉼 라운지(동, 조용한 방)', '말 없는 방 · 낮잠 의자'),
                 WN=('lounge', '숲 전망(서)', '아치 유리 너머 7층 숲을 내려다봄 · 12층 다리와 이어짐 [회의결과]'),
                 EN=('lounge', '숲 전망(동)', '아치 유리 너머 7층 숲을 내려다봄 · 12층 다리와 이어짐 [회의결과]')),
 ('C', 11): dict(WH=('media', '미디어아트관(11·12층 통째)', '명화 영상 — 벽 4면 + 바닥에 쏨 · 천장 7.6 m(12층 바닥 통째로 뚫음) · 입구 안 매표대 · 서쪽 벽 따라 안 계단(12층 복도 입구, 꼭대기에도 매표대)'),
                 EH=('gal', '큰 전시실 동(11·12층 통, 안 계단)', '원본 그림 전시 · 입구 안 매표대 · 가운데 뚫린 곳(28 ㎡)에 12층 회랑으로 오르는 안 계단(ㄷ자, 폭 1.5 m) — 회랑과 한 표'),
                 WF1=('gal', '작은 전시실 1(서)', '벽 유리 진열장 · 가운데 진열대 — 출구 쪽 마지막 방 아님(관람 길 7번)'),
                 EF1=('gal', '작은 전시실 3(동)', '입구 안 매표대(카운터 1.2×0.6 m + 직원 1) · 벽 = 전시 — 광수 12/18 21:15 매표는 방마다'),
                 WN=('cafe', '아트 카페(창가, 음료만)', '음료 카운터(작은 개수대 1·수전 1) · 창가 긴 탁자 · 조리 주방 없음'),
                 EN=('shop', '아트숍', '벽 선반 한쪽 · 계산대 · 도록·엽서·작은 굿즈')),
 ('C', 12): dict(WH=None,   # 미디어아트관 위 = 12층 바닥 없음(통째로 뚫림), 12층 북쪽 복도 쪽 난간 + 안 계단 꼭대기
                 EH=('gal', '회랑 전시실(동, 큰 방 위)', '폭 2.4 m 회랑 바깥 벽에 그림 · 구멍 둘레 난간 · 안 계단 꼭대기(남쪽 회랑) · 매표대 = 북쪽 문 밖 복도(회랑 폭 2.4 m라 안에 두면 길이 1.2 m로 좁아짐) — 11층 큰 전시실 동과 한 표'),
                 WF1=('gal', '작은 전시실 2(서)', '벽 그림 · 가운데 의자 · 입구 안 매표대'),
                 EF1=('staff', '작품 수장고(직원)', '작품 보관 선반 · 화물 EV E2로 작품 들임 · 12층에 남는 유일한 비전시 방'),
                 WN=('gal', '빛 전시실(서, 창가)', '창가 띠 — 안쪽 벽에 그림 · 입구 안 매표대(서쪽 벽)'),
                 EN=('gal', '빛 전시실(동, 창가)', '창가 띠 — 안쪽 벽에 그림 · 입구 안 매표대(동쪽 벽)')),
}
# ───── 안 C 미술관 안 계단 2곳(광수 12/18 20:28) — 단 높이 0.175 m × 24단 = 4.2 m(층 사이), 디딤 0.27 m, 2.1 m 오르면 계단참 1.5 m [계산]
#   서(미디어아트관 안): 곧은 계단, 서쪽 벽 따라 남 → 북으로 오름, 꼭대기 = 12층 북쪽 복도(난간 틈)
#   동(큰 전시실 동 뚫린 곳 안): ㄷ자 계단(두 줄 나란히), 11층 남쪽 끝에서 북으로 오르고 계단참에서 돌아 남쪽 회랑에 닿음
RISE, TREAD, LAND, SW = 0.175, 0.27, 1.5, 1.6   # SW = 계단 폭(손잡이 사이 1.5 m + 벽·난간 0.1)
def inner_stairs():
    n = round(4.2 / RISE); run = (n - 2) * TREAD + LAND   # 24단: 12단 + 계단참 + 12단 → 디딤 22개
    W = dict(id='IS-W', name='미술관 안 계단 서(미디어아트관 안)', shape='곧은 계단(계단참 1곳)', width=1.5,
             g=box(8.0, 60.5 - run, 8.0 + SW, 60.5), bottom=(8.8, 60.5 - run), top=(8.8, 60.5), dir='north',
             land=box(8.0, 60.5 - run + 11 * TREAD, 8.0 + SW, 60.5 - run + 11 * TREAD + LAND),
             what='11층 바닥(남쪽 끝 y %.2f)에서 북으로 오름 → 12층 북쪽 복도(난간 틈 1.6 m)에 닿음. 관람 길은 12층 → 11층 내려감' % (60.5 - run))
    h = HOLE_C['E']; run2 = 11 * TREAD + LAND; x0 = h.centroid.x - SW
    E = dict(id='IS-E', name='미술관 안 계단 동(큰 전시실 동 안)', shape='ㄷ자 계단(두 줄, 북쪽 계단참)', width=1.5,
             g=box(x0, h.bounds[1], x0 + 2 * SW, h.bounds[1] + run2), bottom=(x0 + SW / 2, h.bounds[1]), top=(x0 + 1.5 * SW, h.bounds[1]), dir='north_then_south',
             land=box(x0, h.bounds[1] + 11 * TREAD, x0 + 2 * SW, h.bounds[1] + run2),
             up=box(x0, h.bounds[1], x0 + SW, h.bounds[1] + 11 * TREAD), down=box(x0 + SW, h.bounds[1], x0 + 2 * SW, h.bounds[1] + 11 * TREAD),
             what='11층: 뚫린 곳 남쪽 끝(서쪽 줄)에서 북으로 12단 → 계단참 → 동쪽 줄 12단 남으로 → 12층 남쪽 회랑(폭 2.4 m)에 닿음')
    return [W, E]
NOFIT = {
 'A': ['작은 전시실을 11층에 2곳 이상: 큰 전시실 둘을 빼면 11층 남은 방 자리가 4곳(66·66·39·39 ㎡)뿐 → 11층 1곳, 두 번째는 12층으로 올림',
       '아트 카페 조리 주방(후드·조리대): 창가 띠 폭 3.2 m라 넣으면 손님 자리가 안 남음 → 음료 카운터(작은 개수대·수전 1개씩)만',
       '전시 매표를 다리 앞 가운데에: 북쪽 다리 띠(폭 3.4 m)는 서·동을 잇는 피난 길이라 매표대·줄 서는 자리를 못 둠 → 동쪽 방(66 ㎡)에 매표·안내'],
 'B': ['물 없는 스파의 샤워·씻는 곳: 66 ㎡에 찜질 라운지·소금방·보관함만 들어감 → 샤워 없음(땀 씻을 곳이 없어 불편할 수 있음 — 광수 확인)',
       '클라이밍 탈의실을 큰 방 옆에: 큰 방 옆은 계단·중정 둘레 복도라 자리 없음 → 북서 창가 띠(39 ㎡, 클라이밍 방에서 약 15 m)에 접수·탈의 부스',
       '긴 리드 클라이밍 벽: 12층까지 뚫린 곳 아래 서쪽 벽 7.9 m·높이 약 8 m 한 면뿐(회랑 밑은 한 층 높이) → 줄 3개 정도[추정]',
       '요가방 위 12층 관람 회랑: 명상·요가는 조용해야 해서 회랑을 안 둠 → 12층에선 구멍 둘레를 벽으로 막음'],
}
FIRE_DOOR = '60분+ 방화문(평소 열림, 불나면 자동으로 닫힘)'

def build(opt, fl):
    """옵션·층의 방 목록(P 꼴) — 재조립.check()가 그대로 읽음."""
    M = PLAN[(opt, fl)]
    Z = [dict(z, id=z['id'].replace('11F', f'{fl}F')) for z in KEEP]
    nid = max(int(z['id'][-2:]) for z in P0['zones'])
    holes = []
    for nm in ('WWC', 'EWC'):   # 옮긴 장애인·가족 화장실
        nid += 1
        Z.append(dict(k='wc', n=f"장애인·가족 화장실 {'1' if nm[0]=='W' else '2'}(옮김)", g=SLOT[nm], id=f'{fl}F-{nid:02d}', door=DOOR[nm], via='손님 복도', slot=nm))
    for nm in ('WF1', 'EF1', 'WN', 'EN', 'WH', 'EH'):
        side = nm[0]
        if nm[1:] == 'H' and fl == 12:
            hole = holef(opt, side)
            holes.append(dict(side=side, g=hole, rail=bool(M[nm]) or opt == 'C', name=f"큰 방 위 뚫린 곳({'서' if side=='W' else '동'})" if opt != 'C' or side == 'E' else '미디어아트관 위 뚫린 곳(12층 바닥 통째로)',
                              rail_side=('north' if (opt == 'C' and side == 'W') else None)))
            if not M[nm]:
                if opt == 'C': nid += 1   # 안 C: 12F-35 번호 비움 → 동쪽 회랑이 11F-36 바로 위 12F-36
                continue
            g = SLOT[nm].difference(hole)
        else:
            g = SLOT[nm]
        nid += 1
        k, n, what = M[nm]
        z = dict(k=k, n=n, g=g, id=f'{fl}F-{nid:02d}', door=dict(DOOR[nm]), via='손님 복도', what=what, slot=nm)
        if k == 'staff': z['via'] = '손님 복도(직원 카드 문)'
        if nm[1:] == 'H': z['door']['fire'] = True; z['door2'] = dict(DOOR2[nm], fire=True); z['twofloor'] = True
        Z.append(z)
    rooms = unary_union([z['g'] for z in Z if z.get('slot')] + [h['g'] for h in holes])
    gone = unary_union([Z0[i]['g'] for i in GONE + MOVEWC])
    cor = R.clean(unary_union([P0['cor'], gone]).difference(rooms).difference(unary_union([z['g'] for z in KEEP])), 0.3)
    plate = P0['plate'].difference(unary_union([h['g'] for h in holes])) if holes else P0['plate']
    # 번호 = 옛 번호는 그대로(남은 방), 새 방은 뒤에 이어 붙임
    P = dict(f=f'{fl}F', fl=fl, opt=opt, name=f"안 {opt} {fl}층", plate=plate, cor=cor, keep=P0['keep'], zones=Z, holes=holes,
             plate_src=P0['plate_src'] + (' (12층 = 11층 바닥판·뼈대 그대로, a19에 12층 파일 없음)' if fl == 12 else ''), cmp=P0['cmp'], log=[],
             inner=inner_stairs() if opt == 'C' else [])
    for z in Z: z['id'] = z['id'].replace('11F', f'{fl}F')
    R.jaturi(P); R.shaft_fill(P); R.room_kinks(P, True); R.straight_arcs(P)   # 막음 자투리 붙이기(부계정 12/18, RULES 8장) — 옛 11층 '막음' 칸을 옆 방·샤프트·복도로
    return P

# ───── 피난: 격자 걸음 길(0.25 m) — 방 문 → 계단 부속실 문
STAIRS = {'W1': (8.0, 25.0), 'W2': (8.0, 47.5), 'A': (21.2, 65.6), 'E1': (72.0, 25.0), 'E2': (72.0, 47.5), 'B': (58.8, 65.6)}
STEP = 0.25
def grid(P, extra=None):
    walk = unary_union([P['cor']] + ([extra] if extra is not None else [])).buffer(0.02)
    xs = np.arange(4.0, 76.0, STEP) + STEP / 2; ys = np.arange(24.0, 78.0, STEP) + STEP / 2
    X, Y = np.meshgrid(xs, ys)
    m = shapely.contains_xy(walk, X, Y)
    return m, xs, ys
def cell(xs, ys, m, x, y):
    i0, j0 = int((y - 24.0) / STEP), int((x - 4.0) / STEP); best = None
    for r in range(0, 12):
        for i in range(i0 - r, i0 + r + 1):
            for j in range(j0 - r, j0 + r + 1):
                if 0 <= i < m.shape[0] and 0 <= j < m.shape[1] and m[i, j]:
                    d = math.hypot(xs[j] - x, ys[i] - y)
                    if best is None or d < best[0]: best = (d, i, j)
        if best: return best[1], best[2]
    return None
def dijkstra(m, src):
    INF = 1e9; dist = np.full(m.shape, INF); prev = {}
    dist[src] = 0; pq = [(0.0, src)]
    nb = [(-1, 0, 1), (1, 0, 1), (0, -1, 1), (0, 1, 1), (-1, -1, 1.4142), (-1, 1, 1.4142), (1, -1, 1.4142), (1, 1, 1.4142)]
    while pq:
        d, (i, j) = heapq.heappop(pq)
        if d > dist[i, j]: continue
        for di, dj, w in nb:
            a, b = i + di, j + dj
            if 0 <= a < m.shape[0] and 0 <= b < m.shape[1] and m[a, b] and (di == 0 or dj == 0 or (m[i + di, j] and m[i, j + dj])):
                nd = d + w * STEP
                if nd < dist[a, b]: dist[a, b] = nd; prev[(a, b)] = (i, j); heapq.heappush(pq, (nd, (a, b)))
    return dist, prev
def door_out(z, d):   # 문 바깥 0.4 m 점
    L_ = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L_, d['dy'] / L_; nx, ny = -uy, ux
    if z['g'].buffer(0.01).contains(Point(d['x'] + nx * 0.4, d['y'] + ny * 0.4)): nx, ny = -nx, -ny
    return d['x'] + nx * 0.4, d['y'] + ny * 0.4
def room_far(z, d):   # 방 안 가장 먼 곳 → 이 문 (방 안 격자 걸음, 구멍은 돌아감)
    xs = np.arange(4.0, 76.0, STEP) + STEP / 2; ys = np.arange(24.0, 78.0, STEP) + STEP / 2
    X, Y = np.meshgrid(xs, ys); m = shapely.contains_xy(z['g'].buffer(-0.05), X, Y)
    if not m.any(): return 0.0
    L_ = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L_, d['dy'] / L_; nx, ny = -uy, ux
    if not z['g'].buffer(0.01).contains(Point(d['x'] + nx * 0.4, d['y'] + ny * 0.4)): nx, ny = -nx, -ny
    c = cell(xs, ys, m, d['x'] + nx * 0.4, d['y'] + ny * 0.4)
    dist, _ = dijkstra(m, c)
    return float(dist[dist < 1e8].max()) + 0.4
def evac(P):
    """모든 손님 방: 가장 먼 방 안 점 → 문 → 서로 다른 계단 2곳까지 걸음 거리."""
    m, xs, ys = grid(P)
    sc = {k: cell(xs, ys, m, *v) for k, v in STAIRS.items()}
    D_ = {k: dijkstra(m, c) for k, c in sc.items() if c}
    out = []
    for z in P['zones']:
        if z['k'] in ('void', 'shaft') or not z.get('door'): continue
        ds = [z['door']] + ([z['door2']] if z.get('door2') else [])
        far = {i_: room_far(z, d) for i_, d in enumerate(ds)}
        res = []
        for k, (dist, prev) in D_.items():
            best = None
            for i_, d in enumerate(ds):
                c = cell(xs, ys, m, *door_out(z, d))
                if c is None: continue
                v = dist[c] + far[i_]
                if dist[c] < 1e8 and (best is None or v < best[0]): best = (v, c)
            if best: res.append((round(best[0], 1), k, best[1]))
        res.sort()
        paths = []
        for v, k, c in res[:2]:
            prev = D_[k][1]; pts = [c]
            while pts[-1] in prev: pts.append(prev[pts[-1]])
            paths.append(dict(stair=k, m=v, line=[(round(xs[j], 2), round(ys[i], 2)) for i, j in pts[::4]] + [STAIRS[k]]))
        out.append(dict(id=z['id'], n=z['n'], two=[(p['stair'], p['m']) for p in paths], paths=paths, k=z['k'], twofloor=z.get('twofloor')))
    return out

# ───── 방화 구획
def compartments(P):
    pl = P0['plate']
    halls = [SLOT['WH'], SLOT['EH']]
    up = [SLOT['WH'].difference(holef(P['opt'], 'W')).area, SLOT['EH'].difference(holef(P['opt'], 'E')).area]
    up = [u if PLAN[(P['opt'], 12)][h] else 0.0 for u, h in zip(up, ('WH', 'EH'))]
    west = pl.intersection(box(0, 0, 40, 90)).difference(unary_union(halls)); east = pl.intersection(box(40, 0, 90, 90)).difference(unary_union(halls))
    return [dict(n='구획 ① 서쪽 반(층마다)', a=round(west.area, 0), g=west), dict(n='구획 ② 동쪽 반(층마다)', a=round(east.area, 0), g=east),
            dict(n='구획 ③ 서쪽 큰 방(11·12층 한 구획)', a=round(halls[0].area + up[0], 0), g=halls[0]),
            dict(n='구획 ④ 동쪽 큰 방(11·12층 한 구획)', a=round(halls[1].area + up[1], 0), g=halls[1])]
SHUTTER = LineString([(40.0, 62.0), (40.0, 65.5)])
CORE_K = ('stair', 'vest', 'ev', 'shaft')   # 계단실·부속실·승강로·샤프트 = 따로 구획(방화벽·방화문)
def compartments_C(P11, P12):
    """안 C: 11·12층을 위아래로 한 구획 — 서(미디어아트관·서 안 계단으로 이어짐)·동(큰 전시실 동·동 안 계단으로 이어짐). 서·동은 층마다 다리 가운데 방화셔터로 나눔."""
    core = unary_union([s['g'] for s in R.SK if s['k'] in CORE_K])
    out = []
    for nm, bx in (('서', box(0, 0, 40, 90)), ('동', box(40, 0, 90, 90))):
        a11 = P0['plate'].intersection(bx).difference(core).area
        a12 = P12['plate'].intersection(bx).difference(core).area
        out.append(dict(n=f'구획 {nm} (11·12층 한 구획)', a11=round(a11, 0), a12=round(a12, 0), a=round(a11 + a12, 0)))
    return out


# ───── 그림
def draw(ax, P, E, small=False, labels=True):
    R.pg(ax, P0['plate'] if P['fl'] == 11 else P['plate'], fc='#fff6d8', ec='k', lw=1.2, zorder=1)
    R.pg(ax, P['cor'], fc='#ffe9a8', ec='none', zorder=1.5)
    R.pg(ax, R.COURT, fc='#eeeeee', ec='#888', lw=.6, hatch='//', zorder=1.2)
    ax.text(40, 46, '중정(뚫린 곳)\n둘레 = 난간', ha='center', fontsize=8 if not small else 6, color='#777', zorder=3)
    R.pg(ax, P['keep'], fc='none', ec='#c94f4f', lw=.6, ls='--', zorder=4)
    for z in P['zones']:
        R.pg(ax, z['g'], fc=R.COL.get(z['k'], '#ddd'), ec='#333', lw=.6, zorder=3)
        if z['k'] == 'void': continue
        a = z['g'].area; ins = z['g'].buffer(-1.0)
        p = (max(R.parts(ins), key=lambda q: q.area) if not ins.is_empty else z['g']).representative_point()
        if z.get('slot') in ('WH', 'EH') and P['fl'] == 12:   # 회랑 글자 = 주 입구 쪽 띠
            p = Point(z['g'].bounds[2] - 0.9 if z['slot'] == 'WH' else z['g'].bounds[0] + 0.9, 54.7)
        if not labels: pass
        elif small:
            if z.get('slot') in ('WH', 'EH') and P['fl'] == 12:
                ax.text(SLOT[z['slot']].centroid.x, 49.9, '회랑', ha='center', va='center', fontsize=6.4, zorder=9, fontweight='bold', bbox=dict(fc='white', ec='none', alpha=.8, pad=.2))
            elif z.get('slot') and z['k'] != 'wc':
                t = z['n'].split('(')[0]
                ax.text(p.x, p.y, t.replace(' ', '\n', 1) if len(t) > 4 else t, ha='center', va='center', fontsize=7.6, zorder=9, fontweight='bold', bbox=dict(fc='white', ec='none', alpha=.75, pad=.3),
                        rotation=90 if z.get('slot') in ('WN', 'EN') or (P['fl'] == 12 and z.get('slot') in ('WH', 'EH')) else 0)
        elif a >= 15:
            nm = z['n']
            if z.get('slot') in ('WN', 'EN') or (P['fl'] == 12 and z.get('slot') in ('WH', 'EH')):
                ax.text(p.x, p.y, f"{z['id'][-2:]} {nm.split('(')[0]} {a:.0f}㎡", ha='center', va='center', fontsize=6, rotation=90, zorder=6)
            else:
                nm = nm.replace('(', '\n(', 1) if len(nm) > 8 else nm
                ax.text(p.x, p.y, f"{z['id'][-2:]}\n{nm}\n{a:.0f}㎡", ha='center', va='center', fontsize=6.3 if a > 60 else 5.5, zorder=7, bbox=dict(fc='white', ec='none', alpha=.7, pad=.5) if z.get('twofloor') else None)
        elif a >= 1.5 and labels:
            ax.text(p.x, p.y, z['id'][-2:], ha='center', va='center', fontsize=7, fontweight='bold', zorder=6, bbox=dict(boxstyle='round,pad=0.1', fc='white', ec='none', alpha=.75))
        for dk in ('door', 'door2'):
            d = z.get(dk)
            if d: R.door_arc(ax, d, '#c00' if not d.get('fire') else '#d35400')
        sg = R.sign_of(z)
        if sg and not small: ax.plot([sg['x0'], sg['x1']], [sg['y0'], sg['y1']], color='#1d2b6b', lw=2.4, solid_capstyle='butt', zorder=9.5)
        if not small: inner(ax, z)
    # 2개 층 통 표시
    for side, sl in (('W', 'WH'), ('E', 'EH')):
        g = holef(P['opt'], side)
        if P['fl'] == 11:
            R.pg(ax, g, fc='none', ec='#9cbbe0', lw=0, hatch='.', zorder=3.5)
            R.pg(ax, g, fc='none', ec='#1f5fa8', lw=.8, ls=':', zorder=3.6)
            full = g.equals(SLOT[sl])
            if not small: ax.text(g.centroid.x, g.bounds[3] - 0.7, '점 무늬 = 12층까지 통' if full else '점 무늬만 12층까지', ha='center', fontsize=4.6, color='#1f5fa8', zorder=7, bbox=dict(fc='white', ec='none', alpha=.85, pad=.3))
    for h in P['holes']:
        R.pg(ax, h['g'], fc='#ffffff', ec='none', hatch='xx', zorder=3.6)
        ex = h['g'].exterior
        if h.get('rail_side') == 'north':   # 안 C 미디어아트관 위: 북쪽(12층 복도 쪽)만 난간, 계단 꼭대기 자리는 틈, 나머지 = 벽(영상 벽이 위까지)
            x0, y0, x1, y1 = h['g'].bounds; st = P['inner'][0]['g']
            ax.plot([st.bounds[2], x1], [y1, y1], color='#111', lw=2.6 if not small else 1.6, zorder=8)
            ax.plot([x0, x0, x1, x1], [y1, y0, y0, y1], color='#b5521b', lw=3.4 if not small else 2, zorder=8)
            continue
        if h['rail']:
            sl_ = SLOT['WH' if h['side'] == 'W' else 'EH']
            rail = ex.difference(sl_.exterior.buffer(0.05)); wall = ex.intersection(sl_.exterior.buffer(0.05))
            for ln in R.parts(rail):
                if ln.geom_type == 'LineString': ax.plot(*ln.xy, color='#111', lw=2.6 if not small else 1.6, zorder=8)
            for ln in R.parts(wall):
                if ln.geom_type == 'LineString': ax.plot(*ln.xy, color='#b5521b', lw=3.4 if not small else 2, zorder=8)
            if not small: ax.text(h['g'].centroid.x, h['g'].centroid.y, '아래 11층\n큰 방이\n보이는\n뚫린 곳', ha='center', va='center', fontsize=5.5, zorder=8, bbox=dict(fc='white', ec='none', alpha=.8))
        else:
            ax.plot(*ex.xy, color='#555', lw=3.4 if not small else 2, zorder=8)
            if not small: ax.text(h['g'].centroid.x, h['g'].centroid.y, '아래 11층\n요가방 위\n뚫린 곳\n= 12층에선\n벽으로 막음', ha='center', va='center', fontsize=5.5, zorder=8, bbox=dict(fc='white', ec='none', alpha=.8))
    for st in P.get('inner', []): draw_stair(ax, st, P['fl'], small)
    if P['opt'] == 'C':
        if SHOW_TICKETS: draw_tickets(ax, P['fl'], small)
    # 방화 구획
    for c in (compartments(P)[2:] if P['opt'] != 'C' else []):
        x, y = c['g'].exterior.xy
        ax.plot(x, y, color='#e0301e', lw=1.3, ls='-.', zorder=8.5)
    ax.plot(*SHUTTER.xy, color='#e0301e', lw=3.0, zorder=8.6)
    if not small: ax.text(40, 66.3, '방화셔터(쪽문 있음)\n구획 ' + ('서|동' if P['opt'] == 'C' else '①|②'), ha='center', fontsize=5.5, color='#e0301e', zorder=9)
    # 피난 길: 2개 층 통 방에서 계단 2곳까지
    for e in E:
        if not e.get('twofloor'): continue
        for k, pth in enumerate(e['paths']):
            xs_, ys_ = zip(*pth['line'])
            ax.plot(xs_, ys_, color='#0a8a3a', lw=1.4 if not small else 1, ls=(0, (3, 1.5)), zorder=9)
            ax.plot([xs_[-1]], [ys_[-1]], marker='*', ms=7 if not small else 5, color='#0a8a3a', zorder=9.5)
            if not small:
                mx, my = pth['line'][len(pth['line']) // 2]
                ax.text(mx, my, f"{pth['stair']} {pth['m']:.0f} m", fontsize=5.5, color='#0a6a2a', zorder=10, bbox=dict(fc='white', ec='none', alpha=.8, pad=.5))
    # 다리
    if labels: ax.text(40, 63.7, f"{P['fl']}층 다리 자리(8~12층 그대로)", ha='center', va='center', fontsize=5.5 if not small else 4.5, color='#6b5442', zorder=9)
    R.draw_skel(ax, lab=not small)
COUNTER = box(69.2, 39.9, 71.6, 40.6)   # 옛(12/18 20:28) 미술관 입구 매표 한 곳 — '전' 그림에만 씀
# ───── 방마다 매표(광수 12/18 21:15 "각자 한 방에 하나씩 매표소, 한 방만 보고 싶으면 한 방, 두 방이면 두 방" — 한 바퀴 관람 길 강제 없앰)
#   매표대 = 카운터 1.2 × 0.6 m + 직원 1자리(0.6 × 0.6) + 문 앞 줄 설 자리 2 m(카운터 옆, 문 폭 일부 — 나머지 문 폭 1.2 m는 드나드는 길)
#   (층, 방, 카운터, 직원, 줄, 들어가는 문, 나가는 문만(밖에서 안 열림), 표 이름, 메모)
def _tk(fl, zid, cnt, staff, q, ent, exit_only, ticket, note=''):
    return dict(fl=fl, zid=zid, counter=cnt, staff=staff, queue=q, ent=ent, exit_only=exit_only, ticket=ticket, note=note)
TICKETS = [
    _tk(11, '11F-35', box(15.6, 56.5, 16.8, 57.1), box(15.9, 57.2, 16.5, 57.8), box(14.8, 55.6, 16.8, 56.5), (17.0, 55.0), [(12.5, 60.5)], '미디어아트관',
        '북쪽 문 = 나가는 문만(피난 두 방향 그대로)'),
    _tk(12, '11F-35', box(9.9, 60.7, 10.5, 61.9), box(10.6, 61.0, 11.2, 61.6), box(9.0, 60.7, 9.9, 62.7), (8.8, 60.5), [], '미디어아트관',
        '서 안 계단 꼭대기(12층 북쪽 복도, 난간 틈) — 12층에서 내려가는 손님 표 확인 · 복도 남는 폭 2.9 m'),
    _tk(11, '11F-36', box(63.2, 52.9, 64.4, 53.5), box(63.5, 52.2, 64.1, 52.8), box(63.2, 53.5, 65.2, 54.4), (63.0, 55.0), [(67.5, 60.5)], '큰 전시실 동 + 회랑',
        '북쪽 문 = 나가는 문만 · 안 계단으로 12층 회랑과 한 방(표 하나)'),
    _tk(12, '12F-36', box(68.7, 60.7, 69.3, 61.9), box(69.4, 61.0, 70.0, 61.6), box(67.8, 60.7, 68.7, 62.7), (67.5, 60.5), [(63.0, 55.0)], '큰 전시실 동 + 회랑',
        '회랑 폭 2.4 m라 매표대를 안에 두면 남는 길 1.2 m → 북쪽 문 바로 밖 복도(남는 폭 2.9 m) · 서쪽 문 = 나가는 문만'),
    _tk(11, '11F-31', box(9.2, 38.8, 9.8, 40.0), box(8.5, 39.1, 9.1, 39.7), box(9.8, 38.2, 11.8, 39.1), (12.0, 38.2), [], '작은 전시실 1',
        '방이 좁아(입구 쪽 폭 4 m) 줄을 문 북쪽 절반에서 서쪽으로 2 m 세우고 그 끝에 카운터(직원은 서쪽) — 남쪽 벽 진열장 앞 1.8 m 지킴 · 문 남쪽 0.9 m + 줄이 빌 때 전체로 드나듦'),
    _tk(11, '11F-32', box(68.2, 39.4, 69.4, 40.0), box(68.5, 40.1, 69.1, 40.7), box(68.2, 38.5, 70.2, 39.4), (68.0, 38.2), [], '작은 전시실 3'),
    _tk(12, '12F-31', box(9.2, 36.9, 9.8, 38.1), box(8.5, 37.2, 9.1, 37.8), box(9.8, 37.3, 11.8, 38.2), (12.0, 38.2), [], '작은 전시실 2',
        '방이 좁아(입구 쪽 폭 4 m) 줄을 문 남쪽 절반에서 서쪽으로 2 m 세우고 그 끝에 카운터(직원은 서쪽) — 문 북쪽 0.9 m + 줄이 빌 때 전체로 드나듦'),
    _tk(12, '12F-33', box(29.9, 67.6, 30.5, 68.8), box(29.3, 67.9, 29.9, 68.5), box(30.5, 65.6, 31.3, 68.8), (30.9, 65.4), [], '빛 전시실(서)',
        '서·동 빛 전시실은 다리(복도) 건너 따로 떨어진 두 방이라 매표도 따로(한 곳에서 팔면 다른 방 입구를 지킬 사람이 없음) · 방 폭 3.2 m라 카운터를 서쪽 벽에 붙이고 줄 옆 길 1.2 m'),
    _tk(12, '12F-34', box(49.5, 67.6, 50.1, 68.8), box(50.1, 67.9, 50.7, 68.5), box(48.7, 65.6, 49.5, 68.8), (49.1, 65.4), [], '빛 전시실(동)',
        '서·동 빛 전시실은 다리(복도) 건너 따로 떨어진 두 방이라 매표도 따로 · 방 폭 3.2 m라 카운터를 동쪽 벽에 붙이고 줄 옆 길 1.2 m'),
]
SHOW_TICKETS = True
def tickets(fl): return [t for t in TICKETS if t['fl'] == fl]
def draw_tickets(ax, fl, small=False, big=False):
    for t in tickets(fl):
        R.pg(ax, t['queue'], fc='#fff3b0', ec='#b08900', lw=.6, ls='--', zorder=8.7)
        R.pg(ax, t['counter'], fc='#1b7a34', ec='none', zorder=8.8)
        c = t['staff'].centroid; ax.add_patch(__import__('matplotlib.patches', fromlist=['Circle']).Circle((c.x, c.y), 0.28, fc='#1b7a34', ec='white', lw=.6, zorder=8.9))
        if big:
            cc = t['counter'].centroid
            ax.add_patch(__import__('matplotlib.patches', fromlist=['Circle']).Circle((cc.x, cc.y), 0.95, fc='#1b7a34', ec='white', lw=1.5, zorder=17))
            ax.text(cc.x, cc.y, '표', color='white', fontsize=9, ha='center', va='center', fontweight='bold', zorder=18)
        for ex in t['exit_only']:
            ax.text(ex[0], ex[1] + (0.0), '나감', fontsize=5 if not big else 7.5, color='#c00', ha='center', va='center', zorder=18, fontweight='bold', bbox=dict(fc='white', ec='#c00', lw=.5, pad=.15))
def draw_stair(ax, st, fl, small=False):
    g = st['g']; col = '#5b3a8c'
    R.pg(ax, g, fc='#e9e0f5', ec=col, lw=1.0, zorder=8.2)
    parts_ = [st['up'], st['down']] if 'up' in st else [g]
    for q in parts_:
        x0, y0, x1, y1 = q.bounds
        n = int(round((y1 - y0) / TREAD)) if 'up' in st else 0
        ys_ = [y0 + i * TREAD for i in range(1, 12)] if 'up' in st else [y0 + i * TREAD for i in range(1, 12)] + [st['land'].bounds[3] + i * TREAD for i in range(0, 11)]
        for yy in ys_:
            if y0 < yy < y1: ax.plot([x0, x1], [yy, yy], color=col, lw=.4, zorder=8.3)
    R.pg(ax, st['land'], fc='#d4c4ee', ec=col, lw=.5, zorder=8.25)
    bx, by = st['bottom']; tx, ty = st['top']
    if 'up' in st:
        ax.annotate('', xy=(bx, st['land'].bounds[1]), xytext=(bx, by + 0.3), arrowprops=dict(arrowstyle='->', color=col, lw=1.4), zorder=8.6)
        ax.annotate('', xy=(tx, ty + 0.3), xytext=(tx, st['land'].bounds[1]), arrowprops=dict(arrowstyle='->', color=col, lw=1.4), zorder=8.6)
    else:
        ax.annotate('', xy=(tx, ty - 0.4), xytext=(bx, by + 0.3), arrowprops=dict(arrowstyle='->', color=col, lw=1.4), zorder=8.6)
    if not small:
        c = g.centroid
        ax.text(c.x + (1.9 if 'up' not in st else 0), c.y + (0 if 'up' not in st else 2.6), f"안 계단\n폭 {st['width']} m\n{'11→12층' if fl == 11 else '12↔11층'}", fontsize=5.2, ha='center', va='center', color=col, zorder=9, bbox=dict(fc='white', ec='none', alpha=.85, pad=.2))
def inner(ax, z):   # 방 안 큰 집기(평면 표시만)
    s = z.get('slot'); x0, y0, x1, y1 = z['g'].bounds
    if z['k'] == 'climb' and s == 'WH':
        ax.plot([8.25, 8.25], [50.8, 58.7], color='#b5521b', lw=4, zorder=7); ax.text(9.0, 54.6, '클라이밍 벽 8 m', fontsize=5, rotation=90, color='#b5521b', zorder=8, bbox=dict(fc='white', ec='none', alpha=.85, pad=.3))
        R.pg(ax, box(9.0, 49.25, 16.0, 50.6), fc='#f7d9c4', ec='#b5521b', lw=.6, zorder=6); ax.text(12.5, 49.9, '볼더링 벽·매트(한 층 높이)', fontsize=4.5, ha='center', va='center', zorder=7)
    if z['k'] == 'spa':
        R.pg(ax, box(4.4, 41.6, 8.0, 46.0), fc='none', ec='#7a3b78', lw=.8, ls='--', zorder=6); ax.text(6.2, 43.8, '소금방\n약 16㎡', fontsize=5, ha='center', va='center', zorder=7)
        R.pg(ax, box(4.4, 35.0, 7.6, 37.4), fc='none', ec='#7a3b78', lw=.8, ls='--', zorder=6); ax.text(6.0, 36.2, '보관함', fontsize=5, ha='center', va='center', zorder=7)
    if z['k'] == 'media' and not z.get('nolabel'):
        ax.text((x0 + x1) / 2 + 0.6, y0 + 0.6, '영상 벽 4면 + 바닥', fontsize=4.8, ha='center', color='#8a4b00', zorder=8)
    if z['k'] == 'ticket' and s == 'EF1':
        ax.plot([74.3, 74.3], [37.2, 40.6], color='#2b6b2b', lw=3, zorder=7); ax.text(73.7, 38.9, '매표 창구', fontsize=4.8, rotation=90, ha='center', va='center', zorder=7)
    if s in ('WN', 'EN') and '탈의' in z['n']:
        for yy in (70.0, 72.0, 74.0, 76.0): ax.plot([x0 + 0.3, x1 - 0.3], [yy, yy], color='#555', lw=.6, zorder=7)
        ax.text((x0 + x1) / 2, 77.0, '탈의 부스', fontsize=4.5, ha='center', zorder=7)
    if z['k'] == 'cafe':
        ax.plot([x0 + 0.4, x0 + 0.4], [y0 + 3.0, y1 - 0.6], color='#8a5a00', lw=2.2, zorder=7)
        R.pg(ax, box(x0 + 0.15, y0 + 3.2, x0 + 0.75, y0 + 4.0), fc='#7fb6e8', ec='#222', lw=.5, zorder=8)   # 작은 개수대
        ax.plot([x0 + 0.45], [y0 + 3.6], 'o', ms=1.6, color='#0a3d8f', zorder=8.5)
def sheet(P, E, path):
    fig, ax = plt.subplots(figsize=(10, 9.2))
    draw(ax, P, E)
    R.dims(ax, dict(plate=P0['plate'], zones=[]))
    ax.set_xlim(-2, 82); ax.set_ylim(13, 80); ax.set_aspect('equal'); ax.axis('off')
    ttl = {'A': '안 A 하늘 미술관', 'B': '안 B 웰니스·클라이밍', 'C': '2층짜리 미술관(광수 12/18 20:28 결정)'}[P['opt']]
    ax.set_title(f"{P['fl']}층 · {ttl}" + (' (고르는 중 — 확정 아님)' if P['opt'] != 'C' else ''), fontsize=12)
    lg = ('노랑 = 손님 복도 · 빨간 호 = 손님 문 · 주황 호 = 방화문(평소 열림, 불나면 닫힘) · 초록 점 = 1층과 같은 EV·계단·화장실 문\n'
          '빨강 1점 쇄선 = 방화 구획 경계(큰 방은 11·12층 한 구획) · 빨강 굵은 선 = 방화셔터 · 초록 점선·별 = 큰 방에서 계단 2곳까지 피난 길(걸음 m)\n'
          + ('점 무늬 = 12층까지 2개 층 통 ' if P['fl'] == 11 else '엑스 무늬 = 아래층이 보이는 뚫린 곳 · 검은 굵은 선 = 난간(높이 1.2 m 이상) · 회색 굵은 선 = 벽으로 막음 ')
          + '· 남색 굵은 선 = 간판 · 큰 숫자 = 방 번호 · 위 = 북쪽')
    ax.text(-1, 14.2, lg, fontsize=7, va='bottom', linespacing=1.5)
    fig.savefig(path, dpi=130, bbox_inches='tight'); plt.close(fig)
def compare(PS, ES, path):
    fig, axs = plt.subplots(2, 2, figsize=(7.2, 7.9))
    for c, opt in enumerate('AB'):
        for r, fl in enumerate((11, 12)):
            ax = axs[r][c]; draw(ax, PS[(opt, fl)], ES[(opt, fl)], small=True)
            ax.set_xlim(2, 78); ax.set_ylim(22, 79); ax.set_aspect('equal'); ax.axis('off')
            ax.set_title(f"{'안 A 하늘 미술관' if opt == 'A' else '안 B 웰니스·클라이밍'}\n{fl}층", fontsize=10)
    t = ('같은 점: 계단·EV·에스컬·화장실·다리 자리 그대로 · 서·동 큰 방이 11·12층 통\n'
         'A: 큰 전시실 2 · 작은 전시실 2 · 매표 · 아트숍 · 아트 카페 · 빛 라운지\n'
         'B: 클라이밍 · 요가 · 물 없는 스파 · 필라테스 · 웰니스 카페 · 숲 전망\n'
         '광수가 고름(둘 다 확정 아님)')
    fig.text(0.5, 0.015, t, ha='center', fontsize=8.5, linespacing=1.6)
    fig.subplots_adjust(left=.01, right=.99, top=.93, bottom=.15, wspace=.02, hspace=.14)
    fig.savefig(path, dpi=150); plt.close(fig)

def to_json(P, C, E):
    rr = lambda c: [[round(x, 2), round(y, 2)] for x, y in c.coords]
    rg = lambda g: [[rr(p.exterior)] + [rr(h) for h in p.interiors] for p in R.parts(g) if p.geom_type == 'Polygon']   # [바깥, 구멍…]
    return dict(floor=f"{P['fl']}F", option=P['opt'], status='안(고르는 중, 확정 아님)', plate_src=P['plate_src'],
                zones=[dict(id=z['id'], kind=z['k'], name=z['n'], area=round(z['g'].area, 1), poly=rg(z['g']), door=z.get('door'), door2=z.get('door2'),
                            via=z.get('via'), what=z.get('what'), two_floor=bool(z.get('twofloor'))) for z in P['zones']],
                openings=[dict(name=h['name'], poly=rg(h['g']), edge='난간 1.2 m 이상' if h['rail'] else '벽으로 막음') for h in P['holes']],
                fire_compartments=[dict(name=c['n'], area_m2=c['a']) for c in compartments(P)] if P['opt'] != 'C' else None, fire_shutter=list(SHUTTER.coords),
                inner_stairs=[dict(id=t['id'], name=t['name'], shape=t['shape'], width_m=t['width'], poly=rg(t['g']), landing=rg(t['land']), bottom_11F=t['bottom'], top_12F=t['top'], what=t['what'],
                                   rise=f'{RISE} m × {round(4.2 / RISE)}단 = 4.2 m', tread=f'{TREAD} m', rail='양쪽 손잡이 + 뚫린 쪽 난간 1.2 m') for t in P.get('inner', [])],
                counter=None,
                tickets=[dict(room=t['zid'], ticket=t['ticket'], counter=rg(t['counter']), counter_size='1.2 × 0.6 m', staff=rg(t['staff']), queue=rg(t['queue']), queue_len='2 m',
                              entrance_door=list(t['ent']), exit_only_doors=[list(e) for e in t['exit_only']], note=t['note']) for t in tickets(P['fl'])] if P['opt'] == 'C' else [],
                evacuation=[dict(id=e['id'], name=e['n'], two_stairs=e['two']) for e in E],
                corridor=rg(P['cor']), check={str(k): v for k, v in C.items()},
                skeleton_doors=[dict(x=round(d['x'], 3), y=round(d['y'], 3), a=d['a'], w=d['w'], type=d['t']) for d in R.SKDOORS])

def fix_check(C, P):
    """이 층에 맞게 근거 글을 고침(옛 점검표 글자 중 중정 아래 시설 이름은 안 씀)."""
    ov = unary_union([z['g'] for z in P['zones']]).intersection(R.COURT).area
    C[4] = (C[4][0], f'중정(뚫린 곳)과 겹친 방 넓이 {ov:.2f} ㎡ · 중정 쪽으로 난 문 0개')
    C[25] = (None, '칸·변기 = 3D 단계. 평면: 남·여 화장실 A·B(북쪽, 1층 줄) + 서·동 남·여 화장실 + 장애인·가족 화장실 2곳(큰 방 자리에서 북쪽 화물 EV 아래로 옮김)')
    C[28] = (None, '일부: 평면에 방화 구획 경계·다리 가운데 방화셔터·큰 방 방화문만 표시. 에스컬 구멍(11↔12층)·중정 둘레 셔터, 스프링클러·감지기·유도등 = 3D 단계·전문가 확인')
    cafes = [z['id'] for z in P['zones'] if z['k'] == 'cafe']
    C[16] = (None, '이 층에 음료 매장 없음')
    if cafes: C[16] = (True, f"음료 매장 {len(cafes)}곳({','.join(cafes)}) 모두 음료 카운터에 작은 개수대·수전 1개(그림 하늘색 네모·파란 점). 조리 주방 없음")
    hs = P['holes']
    C[3] = (None, '평면 근사 → 2번과 같음. 북서·북동 장애인 화장실 앞 작은 막다른 자리(폭 2.1 m, 깊이 3.2 m)는 화장실 문 앞이라 둠')
    if hs: C[2] = (C[2][0], C[2][1] + ' · 12층 뚫린 곳 ' + ', '.join(f"{h['g'].area:.0f}㎡ " + ('난간' if h['rail'] else '벽') for h in hs))
    return C
ITEM4 = ('중정(뚫린 곳)과 겹친 방·중정 쪽으로 난 문', '0')
def write_md(PS, CS, ES):
    CPA = [c['a'] for c in compartments(PS[('A', 11)])]; CPB = [c['a'] for c in compartments(PS[('B', 11)])]
    L = ['# 11·12층 새 쓰임 두 안 — 안 A 하늘 미술관 / 안 B 웰니스·클라이밍', '',
         '**고르는 것은 광수. 둘 다 확정 아님.** 할일.md 11번. 근거: `docs/dept/인수인계/인수인계_소장님계정_1214_1215.md` 3장(중정 아래 1~3층으로 옮김, 11~12층 = 새 용도 안 2개), `docs/dept/인수인계/wip_1214/회의_중정영화관/회의결과.md` 149~205줄(두 안의 쓰임).', '',
         '## 한눈에', '',
         '| | 안 A 하늘 미술관 | 안 B 웰니스·클라이밍 |', '|---|---|---|',
         '| 서쪽 큰 방(104 ㎡) | 큰 전시실 서 — 가운데 43 ㎡만 12층까지 통(천장 약 8.4 m) | 클라이밍·볼더링 — 서쪽 벽 쪽 57 ㎡가 12층까지 통(클라이밍 벽 8 m) |',
         '| 동쪽 큰 방(104 ㎡) | 큰 전시실 동 — 가운데 43 ㎡만 통 | 요가·명상 큰 방 — 104 ㎡ 전체가 통 |',
         '| 11층 서쪽 방(66 ㎡) | 작은 전시실 1 | 물 없는 스파(찜질 라운지·소금방) |',
         '| 11층 동쪽 방(66 ㎡) | 전시 매표·안내(물품 보관) | 필라테스 |',
         '| 11층 북서 창가 띠(39 ㎡) | 아트 카페(음료만) | 접수·탈의(칸막이 부스) |',
         '| 11층 북동 창가 띠(39 ㎡) | 아트숍 | 웰니스 카페(음료만) |',
         '| 12층 큰 방 위 | 내려다보는 회랑 2곳(ㅁ자, 폭 1.8 m, 난간) | 서: ㄷ자 관람 회랑(난간, 서쪽은 클라이밍 벽) · 동: 벽으로 막음(요가방 조용히) |',
         '| 12층 서·동 방 | 작은 전시실 2 · 작품 수장고(직원) | 쉼 라운지 2곳 |',
         '| 12층 북쪽 창가 띠(다리와 이어짐) | 빛 라운지 서·동 | 숲 전망 서·동 |',
         '| 좋은 점(회의결과) | 13층 문화층 바로 밑, 사람 밀도 낮아 피난 쉬움 | 숲 아치와 한 이야기, 5층 스포츠(파는 곳)와 안 겹침 |', '',
         '## 그림', '', '| 파일 | 내용 |', '|---|---|',
         '| `안A_11층.png` · `안A_12층.png` | 안 A 층마다 한 장 |', '| `안B_11층.png` · `안B_12층.png` | 안 B 층마다 한 장 |',
         '| `비교_폰.png` | 폰용: 안 A(왼쪽)·안 B(오른쪽), 위 11층·아래 12층 |', '| `안?_1?층.json` | 방 좌표·문·뚫린 곳·방화 구획·피난 거리·점검 결과 |', '| `새안.py` | 다시 그리는 코드(`python3 lab/gpt/duet3/2F14F/11F_12F_새안/새안.py`) |', '',
         '## 뺀 것', '',
         '- 옛 11층 방 8곳 모두 뺌: 11F-26(서쪽 로비 34 ㎡) · 11F-23(서쪽 줄 서는 방 32 ㎡) · 11F-22(서쪽 라운지 66 ㎡) · 11F-16(북서 창가 자리 39 ㎡) · 11F-13(북동 창가 자리 39 ㎡) · 11F-07(동쪽 라운지 66 ㎡) · 11F-03(동쪽 라운지 34 ㎡) · 11F-06(동쪽 줄 서는 방 32 ㎡). 자리는 위 표의 새 방으로.',
         '- 12층: a19에 12층 파일이 없어 옛 관 위 뚫린 곳·그 뒤 기계 방은 원래 도면 자료가 없음. 새 12층 그림에는 0곳(12층 = 11층 바닥판·뼈대 그대로 새로 그림).',
         '- 방 이름·그림·표에 중정 아래 시설 쪽 글자 0개(검사: 파일 안 글자 찾기). 미술관 "전시 매표"만 있음.', '',
         '## 그대로 둔 것', '',
         '- 1층(19.10) 줄 뼈대: 계단 6(W1·W2·A, E1·E2·B) · 비상용 EV 2 · 고객 EV 10 · 화물 EV 2 · 에스컬 서·동 · 남녀 화장실 A·B · 샤프트 3 — 좌표 그대로(오차 0 m).',
         '- 피난 문 앞 길(부속실 문 앞 1.8 m), 에스컬 앞 3 m, EV 문 앞 2.2 m, 중정 둘레 3 m 복도.',
         '- 8~12층 아치 다리 자리: x 32.5~47.5, y 62~65.4(a19 11층 바닥판 그대로). 회의결과의 비스듬한 다리(11층 북서→남동, 12층 남서→북동)는 a19 바닥판에 아직 없음 → 자리만 지키고 방향은 외부 고칠 때.',
         '- 옛 11층 남녀 화장실(서·동)·짧은 휴게(직원) 2곳은 그대로, 12층에도 같은 자리(배관 줄 맞춤).', '',
         '## 2개 층을 트는 곳(서·동 큰 방)', '',
         '| 항목 | 내용 |', '|---|---|',
         '| 자리 | 서 x 8~17, y 49~60.5 / 동 x 63~72, y 49~60.5 (회의결과 "섬 팔 위쪽 y 46~61"에서 부속실·에스컬 앞 3 m·북쪽 복도를 뺀 만큼) [계산] |',
         '| 12층 뚫린 곳 | 안 A 두 곳: 큰 방 안쪽 1.8 m 들여 5.4 × 7.9 m(43 ㎡) 뚫고 둘레 1.8 m = ㅁ자 회랑. 안 B 서쪽: 서쪽 벽까지 터서 7.2 × 7.9 m(57 ㎡), 북·동·남 ㄷ자 회랑 → 클라이밍 벽이 뚫린 곳 아래 8 m로 섬. 안 B 동쪽(요가): 큰 방 전체(104 ㎡) 뚫고 12층에선 벽으로 둘러 막음 [계산] |',
         '| 난간 | 회랑 쪽 뚫린 곳 둘레 전부, 높이 1.2 m 이상 [추정: 건축법 난간 기준 — 전문가 확인] (그림의 검은 굵은 선) |',
         f"| 방화 구획 | 큰 방마다 11층 큰 방 + 12층 회랑을 한 구획(③·④): 안 A {CPA[2]:.0f}·{CPA[3]:.0f} ㎡, 안 B {CPB[2]:.0f}·{CPB[3]:.0f} ㎡ [계산]. 들어가는 문 = 60분+ 방화문(평소 열림, 불나면 닫힘). 층마다 서쪽 반 ①(약 {CPA[0]:.0f} ㎡)·동쪽 반 ②(약 {CPA[1]:.0f} ㎡)는 다리 가운데 방화셔터(쪽문 있음)로 나눔. 에스컬 구멍(11↔12층)·중정 둘레의 셔터는 그림에 아직 없음 → 3D·전문가 단계. 기준: 11층 이상은 스프링클러+불연 마감이면 1,500 ㎡마다 [추정: 건축법 시행령 46조 — 전문가 확인] |", '']
    for opt in 'AB':
        for fl in (11, 12):
            E = ES[(opt, fl)]
            L += [f'## 안 {opt} {fl}층 — 방과 계단 2곳까지 걸음 거리', '', '| 번호 | 방 | 넓이 ㎡ | 무엇이 | 가까운 계단 2곳(m) |', '|---|---|---|---|---|']
            zz = {z['id']: z for z in PS[(opt, fl)]['zones']}
            for e in E:
                z = zz[e['id']]
                L.append(f"| {e['id']} | {e['n']} | {z['g'].area:.1f} | {z.get('what') or ''} | {' · '.join(f'{k} {float(v):.0f}' for k, v in e['two'])} |")
            L.append('')
    L += ['걸음 거리 = 방 안 가장 먼 곳 → 문 → 손님 복도 → 계단 부속실 문(0.25 m 격자 길 찾기) [계산]. 모든 방 50 m 안 [추정 기준: 내화구조 50 m — 전문가 확인]. 계단: W1·W2·A = 서쪽, E1·E2·B = 동쪽.', '',
          '## 못 넣은 방(억지로 안 넣음)', '']
    for opt in 'AB':
        L.append(f'**안 {opt}**'); L += [f'- {t}' for t in NOFIT[opt]]; L.append('')
    L += ['## 알아둘 점', '',
          '- 장애인·가족 화장실 2곳: 옛 자리(x 8~10.4, y 54~57)가 서쪽 큰 방 안이라 북쪽 화물 EV 아래(서 x 4~8, y 57~59.4 / 동 대칭)로 옮김. 11·12층 같은 자리.',
          '- 에스컬: 13층 도면에 에스컬이 없어 12층이 꼭대기(11→12만). 1~14층 이어짐은 12-다에서 한 장으로.',
          '- 큰 방 문: 동쪽 벽(중정 쪽 복도)에 주 입구 2.4 m, 북쪽 복도에 두 번째 문 1.8 m — 피난 두 방향.',
          '- 12층 = a19 자료 없음 → 11층 바닥판·뼈대를 그대로 씀(위 13층과 같은 뼈대 줄).', '',
          '## 점검표 45가지 — 새 그림 4장', '',
          'O = 맞음 · X = 틀림 · 질문 = 광수 결정 · – = 평면에서 못 봄(3D·집기 단계). 9번 = "주 입구가 가운데 복도(중정 쪽)를 봄". 4번은 이 층에 맞게 "중정과 겹침·중정 쪽 문"으로 봄.', '',
          '| 번호 | 점검 | 기준 | 안A 11층 | 안A 12층 | 안B 11층 | 안B 12층 | 근거(안A 11층) |', '|---|---|---|---|---|---|---|---|']
    for i in range(1, 46):
        t, b = ITEM4 if i == 4 else R.ITEMS.get(i, ('', ''))
        ms = [R.mark(CS[k].get(i, (None, ''))[0]) for k in (('A', 11), ('A', 12), ('B', 11), ('B', 12))]
        L.append(f"| {i} | {t} | {b} | {' | '.join(ms)} | {CS[('A', 11)].get(i, (None, ''))[1]} |")
    L += ['', '8번은 다른 층과 같은 광수 질문(화물 EV 앞 = 손님 복도)이라 X(질문)으로 둠.', '']
    ex = os.path.join(H, '다른눈.md')
    if os.path.exists(ex): L += [open(ex, encoding='utf-8').read()]
    open(os.path.join(H, '새안.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')

if __name__ == '__main__':
    PS, ES, CS = {}, {}, {}
    for opt in 'ABC':
        for fl in (11, 12):
            P = build(opt, fl); R.square46(P); C = fix_check(R.check(P), P); E = evac(P)   # 사선 경계 → 90°(광수 12/18 21:36, 공통 함수)
            PS[(opt, fl)], ES[(opt, fl)], CS[(opt, fl)] = P, E, C
            sheet(P, E, os.path.join(H, f'안{opt}_{fl}층.png'))
            json.dump(to_json(P, C, E), open(os.path.join(H, f'안{opt}_{fl}층.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            bad = [k for k, v in C.items() if v[0] is False]
            far = [(e['id'], e['two']) for e in E if len(e['two']) < 2 or e['two'][-1][1] > 50]
            print(opt, fl, 'zones', len(P['zones']), 'X', bad, 'far', far)
    compare(PS, ES, os.path.join(H, '비교_폰.png'))
    write_md(PS, CS, ES)
    print('구획C', compartments_C(PS[('C', 11)], PS[('C', 12)]))
    import pickle
    pickle.dump({k: ([dict((kk, vv) for kk, vv in e.items() if kk != 'paths') for e in ES[k]], {i: v for i, v in CS[k].items()},
                     [(z['id'], z['n'], round(z['g'].area, 1), z.get('what'), z.get('via')) for z in PS[k]['zones'] if z['k'] != 'void'],
                     [(c['n'], c['a']) for c in compartments(PS[k])]) for k in PS}, open('/tmp/새안.pkl', 'wb'))
