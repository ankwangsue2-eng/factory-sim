# 에스컬레이터 정보(교차형) — 에스컬레이터 회의 결론(docs/dept/회의/에스컬레이터/결론.md, 광수 OK 2026-12-11 17:13)
# 자리·크기는 spec.py 그대로(4 × 15 m). 여기서는 줄(오르기·내리기)·방향·타는 끝·내리는 끝만 정함.
#
# 교차형: 오르는 것끼리 이어짐 — 위층에서 내리자마자 몸만 돌려 바로 옆 줄에서 다음 층으로(층마다 방향 지그재그).
#         내리는 것도 같음. 한 구간(층 사이) 안에서 오르는 줄과 내리는 줄은 서로 반대쪽 줄, 기울기도 반대(옆에서 보면 X).
# 끝 번호: 끝 0 = 자료 좌표 x+y가 작은 쪽(서·동 = 남쪽 끝 W1·E1 홀 쪽, 남 = 정문 통로 쪽), 끝 1 = 반대쪽.
# 줄 번호: 줄 0 = 안쪽(중정·통로 쪽), 줄 1 = 바깥쪽(매장 쪽). 줄 폭 2 m(4 m 칸을 두 줄로).
# 기준 층 = 1층: 1층→2층 구간은 오르기가 줄 0(통로에서 보이는 쪽), 타는 끝은 PHASE(아래).
#   그 위·아래 구간은 한 칸마다 끝·줄이 바뀜.
# 내린 뒤 걸어 나가는 방향(walk): 서·동은 끝이 W1/E1·W2/E2 홀(EV 문·피난계단 부속실 문이 바깥쪽 벽에 있음)로 바로
#   이어지므로 홀 문 반대쪽 = 안쪽(통로·중정 쪽)으로 꺾어 나감(결론 ②). 남은 곧장(끝 바깥 = 통로).
import math
from geom import to_sim, LEVEL

ORDER = ['B5', 'B4', 'B3', 'B2', 'B1'] + [f'{i}F' for i in range(1, 18)] + ['RF']
COURT = (40.0, 24.0)          # 중정 가운데(자료 좌표)
ANG, LAND = 30.0, 4.4         # 기울기 30°, 위·아래 평평한 곳 합(제조사 계획 안내서 기준 — 구조 의견서 127줄)
SHOW = {'ESC-S'}              # 대표 에스컬레이터(유리 난간·난간 아래 조명 띠, 대수 그대로)
WALK_IN = {'ESC-W', 'ESC-E'}  # 내린 뒤 안쪽으로 꺾어 나감

def frame(g):
    """구멍 다각형 → 끝 0·끝 1 가운데, 길이 방향 단위, 안쪽 단위, 길이, 폭(자료 좌표)."""
    r = g.minimum_rotated_rectangle; cs = list(r.exterior.coords)[:4]
    e = sorted([(cs[i], cs[(i + 1) % 4]) for i in range(4)], key=lambda ab: math.dist(*ab))
    mids = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in e[:2]]
    mids.sort(key=lambda p: p[0] + p[1])
    (x0, y0), (x1, y1) = mids
    L = math.dist(mids[0], mids[1]); ux, uy = (x1 - x0) / L, (y1 - y0) / L
    W = math.dist(*e[0])
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    nx, ny = -uy, ux
    if (COURT[0] - cx) * nx + (COURT[1] - cy) * ny < 0: nx, ny = -nx, -ny   # 안쪽 = 중정 쪽
    return mids, (ux, uy), (nx, ny), L, W

# 1층→2층 오르기가 타는 끝: 남 = 끝 0(정문 통로 쪽). 서·동 = 끝 1(북쪽, W2·E2 홀 쪽) — 11층 남쪽 끝이 바닥 끝이라(아래) 맨 위에서
#   오르기가 북쪽 끝에 닿게 하려고 고름.
PHASE = {'ESC-W': 1, 'ESC-E': 1, 'ESC-S': 0}
# 맨 위 층 끝 안으로 들인 승강장: 서·동 11층은 바닥이 남쪽 끝(끝 0) 밖으로 1 m뿐(y 30, 화장실 줄 끝)이라 3 m 비움을 못 둠.
#   10층→11층 구간은 층 높이 4.2 m라 기계 길이 11.67 m → 15 m 칸에 3.33 m 남음. 그래서 이 구간 두 대는 끝 1(북쪽)에 붙이고,
#   11층에서는 끝 0 쪽 3.33 m를 바닥으로 덮어 승강장으로 씀(1 m + 3.33 m = 4.33 m 비움). 교차형은 그대로.
TOP_INSET = {'ESC-W': 0, 'ESC-E': 0}     # 끝 번호
def well_plan(floors, k, cid=''):
    """구간 k(floors[k] → floors[k+1])의 오르기·내리기 줄과 아래 끝(낮은 층 쪽 끝)."""
    par = (ORDER.index(floors[k]) - ORDER.index('1F')) % 2
    up_lane, up_lo = par, (par + PHASE.get(cid, 0)) % 2     # 1층→2층: 줄 0(안쪽)
    o = dict(up=dict(lane=up_lane, lo=up_lo), down=dict(lane=1 - up_lane, lo=1 - up_lo))
    return o

def inset(cid, floors, k, L, nd):
    """맨 위 구간이면서 TOP_INSET이면: 위층 끝 e 쪽을 (L − 기계 길이) m 바닥으로 덮음 — 두 대 모두 반대쪽 끝에 붙임."""
    if cid not in TOP_INSET or k != len(floors) - 2: return {}
    e = TOP_INSET[cid]; d = round(L - nd, 2)
    return dict(inset=dict(end=e, m=d, note=f'{floors[k + 1]} 끝 {e} 밖 바닥이 1 m뿐 — 이 구간 두 대는 끝 {1 - e}에 붙이고, {floors[k + 1]}에서는 끝 {e} 쪽 {d} m를 바닥(승강장)으로 덮음'))

def need_len(rise): return round(rise / math.tan(math.radians(ANG)) + LAND, 2)

def v2(v): return [round(v[0], 4), round(-v[1], 4)]   # 자료 방향 → 시뮬 방향(Z = −y)

def info(cid, floors, f, g):
    """floors.json 층별 cores[].parts[](kind esc)에 붙는 'esc' 값(시뮬 좌표 [X, Z])."""
    mids, u, n, L, W = frame(g)
    i = floors.index(f)
    lw = W / 2
    lanes = [dict(side='안쪽(중정·통로 쪽)', off=v2((n[0] * lw / 2, n[1] * lw / 2)), w=round(lw, 2)),
             dict(side='바깥쪽(매장 쪽)', off=v2((-n[0] * lw / 2, -n[1] * lw / 2)), w=round(lw, 2))]
    o = dict(id=cid, type='교차형', show=cid in SHOW, len=round(L, 2), w=round(W, 2),
             ends=[to_sim(*m) for m in mids], ax=v2(u), lanes=lanes, well=None, below=None, board=[], alight=[])
    if i + 1 < len(floors):
        p = well_plan(floors, i, cid); hi = floors[i + 1]; rise = round(LEVEL[hi] - LEVEL[f], 2); nd = need_len(rise)
        o['well'] = dict(to=hi, rise=rise, angle=ANG, need=nd, slack=round(L - nd, 2), up=p['up'], down=p['down'], **inset(cid, floors, i, L, nd))
        o['board'].append(dict(dir='up', end=p['up']['lo'], lane=p['up']['lane'], to=hi))
        o['alight'].append(dict(dir='down', end=p['down']['lo'], lane=p['down']['lane'], frm=hi))
    if i > 0:
        p = well_plan(floors, i - 1, cid); lo = floors[i - 1]
        o['below'] = dict(frm=lo, up=dict(lane=p['up']['lane'], hi=1 - p['up']['lo']), down=dict(lane=p['down']['lane'], hi=1 - p['down']['lo']))
        o['alight'].append(dict(dir='up', end=1 - p['up']['lo'], lane=p['up']['lane'], frm=lo))
        o['board'].append(dict(dir='down', end=1 - p['down']['lo'], lane=p['down']['lane'], to=lo))
    if cid in WALK_IN: o['walk'] = [v2(n), v2(n)]
    else: o['walk'] = [v2((-u[0], -u[1])), v2(u)]
    if i > 0 and cid in TOP_INSET and i == len(floors) - 1:
        e = TOP_INSET[cid]; d = round(L - need_len(round(LEVEL[f] - LEVEL[floors[i - 1]], 2)), 2)
        o['floor_in'] = dict(end=e, m=d, note=f'이 층에서는 끝 {e}에서 {d} m까지 구멍을 바닥으로 덮어 승강장으로 씀(걸어 다님)')
    if i == 0: o['pit'] = dict(ends=[0, 1], note='맨 아래 층: 두 끝 아래 기계 구덩이(깊이는 제조사 도면 — 모름)')
    return o

def summary(cid, floors, g):
    mids, u, n, L, W = frame(g)
    wells = []
    for k in range(len(floors) - 1):
        p = well_plan(floors, k, cid); rise = round(LEVEL[floors[k + 1]] - LEVEL[floors[k]], 2); nd = need_len(rise)
        wells.append(dict(lo=floors[k], hi=floors[k + 1], rise=rise, need=nd, slack=round(L - nd, 2), up=p['up'], down=p['down'], **inset(cid, floors, k, L, nd)))
    return dict(id=cid, type='교차형', show=cid in SHOW, floors=floors, len=round(L, 2), w=round(W, 2), wells=wells)
