# 9·8층 v2.1 검사 — 안.json을 좌표로 다시 잼(안.py 말은 믿지 않음). check('9F') / check('8F'), 지금 게임 재기 = now('9F')
import json, math
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from shapely.geometry import Polygon, box, Point, LineString
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from shapely import contains_xy
REPO = '/home/claude/factory-sim/'
def pg(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([pg(q) for q in p])
S = .1; X0, Y0 = 3.5, 5.; NX, NY = 730, 735
GX, GY = np.meshgrid(X0 + (np.arange(NX) + .5) * S, Y0 + (np.arange(NY) + .5) * S)
def mask(g): return contains_xy(g, GX.ravel(), GY.ravel()).reshape(NY, NX)
def paint(free, g, v):
    x0, y0, x1, y1 = g.bounds; i0, i1 = max(0, int((x0 - X0) / S) - 1), int((x1 - X0) / S) + 2; j0, j1 = max(0, int((y0 - Y0) / S) - 1), int((y1 - Y0) / S) + 2
    gx, gy = GX[j0:j1, i0:i1], GY[j0:j1, i0:i1]; free[j0:j1, i0:i1][contains_xy(g, gx.ravel(), gy.ravel()).reshape(gx.shape)] = v
class Walk:      # 몸 반지름 r로 실제 걷는 길(8방향 + 나이트 걸음으로 거리 오차 3 % 안)
    def __init__(s, free, r, eight=False):
        s.ok = nd.distance_transform_edt(free) * S >= r - .02; idn = np.full(s.ok.shape, -1); idn[s.ok] = np.arange(s.ok.sum()); s.idn = idn; I, J, D = [], [], []
        for a, b in ((0, 1), (1, 0), (1, 1), (1, -1), (1, 2), (2, 1), (1, -2), (2, -1)):
            u = idn[max(0, -a):NY - max(0, a), max(0, -b):NX - max(0, b)]; v = idn[max(0, a):, max(0, b):] if b >= 0 else idn[a:, :NX + b]
            if eight and abs(a) + abs(b) == 3: continue
            if b < 0: u = idn[:NY - a, -b:]
            m = (u >= 0) & (v >= 0)
            if abs(a) + abs(b) == 3:      # 나이트 걸음은 사이 칸도 비어야
                sa, sb = (a > 1), (b > 0) - (b < 0)
                mid = np.zeros_like(m); jj, ii = np.nonzero(m); y, x = jj, ii + (-b if b < 0 else 0)
                c1 = s.ok[y + (1 if a == 2 else 0), x + (0 if a == 2 else sb)]; c2 = s.ok[y + 1, x + sb]; mid[jj, ii] = c1 & c2; m = m & mid
            I.append(u[m]); J.append(v[m]); D.append(np.full(m.sum(), math.hypot(a, b) * S))
        n = int(s.ok.sum()); s.G = coo_matrix((np.concatenate(D), (np.concatenate(I), np.concatenate(J))), shape=(n, n)).tocsr(); s.near = nd.distance_transform_edt(~s.ok, return_distances=False, return_indices=True)
    def dist(s, starts, lim=1.2):
        src = []
        for x, y in starts:
            i, j = int((x - X0) / S), int((y - Y0) / S); jj, ii = s.near[0][j, i], s.near[1][j, i]
            if math.hypot(ii - i, jj - j) * S < lim: src.append(s.idn[jj, ii])
        out = np.full(s.ok.shape, np.inf)
        if src: out[s.ok] = dijkstra(s.G, directed=False, indices=sorted(set(src)), min_only=True)
        return out
def quad(o, dep, side=1, shr=.02):     # 앞(+1)·뒤(−1)로 dep 만큼
    a, b, c, d = [np.array(p) for p in o['poly'][:4]]; e, f = (d, c) if side > 0 else (a, b); v = np.array(o['fv']) * side; u = (f - e) / np.linalg.norm(f - e)
    e, f = e + u * shr, f - u * shr; return Polygon([e, f, f + v * dep, e + v * dep])
def width(o): return math.dist(o['poly'][0], o['poly'][1])
def dseg(d): return LineString([d['a'], d['b']])
def dfront(d, v, dep): a, b = np.array(d['a']), np.array(d['b']); v = np.array(v); return Polygon([a, b, b + v * dep, a + v * dep])
def dn(d): u = np.array(d['b']) - np.array(d['a']); u = u / np.linalg.norm(u); return np.array((-u[1], u[0]))
def headroom(F):
    r = json.load(open(f'{REPO}lab/gpt/a26/src/layout20/floor-{F}.json'))['roof20']; P = np.array(r['positions']).reshape(-1, 3); T = P[np.array(r['index']).reshape(-1, 3)]
    def h(x, y):
        A, B, C = T[:, 0], T[:, 1], T[:, 2]; d = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); d = np.where(abs(d) < 1e-9, np.nan, d)
        s = ((x - A[:, 0]) * (C[:, 1] - A[:, 1]) - (y - A[:, 1]) * (C[:, 0] - A[:, 0])) / d; u = ((B[:, 0] - A[:, 0]) * (y - A[:, 1]) - (B[:, 1] - A[:, 1]) * (x - A[:, 0])) / d; m = (s >= -1e-6) & (u >= -1e-6) & (s + u <= 1.000001)
        return float((A[m, 2] * (1 - s[m] - u[m]) + s[m] * B[m, 2] + u[m] * C[m, 2]).min()) if m.any() else 99
    return h
def cores(f):
    q = {}
    for k, i, n, p in json.load(open(f'{REPO}lab/gpt/a26/src/layout20/floor-{f}.json'))['cores']: q[(k, i, n)] = q.get((k, i, n), Polygon()).union(pg(p))
    return q
def free_of(D, solids):      # 걷는 바닥 칸
    RM = {n: pg(r['poly']) for n, r in D['칸'].items()}; CO = {n: pg(r['poly']) for n, r in D['코어'].items()}; K = {n: r['kind'] for n, r in {**D['칸'], **D['코어']}.items()}
    f = mask(unary_union(list(RM.values()) + [g for n, g in CO.items() if K[n] in ('hall', 'vest', 'wc')]).buffer(.03))
    for w in D['walls']:
        if w['kind'] != 'door': paint(f, LineString(w.get('pts') or [w['a'], w['b']]).buffer(.07, cap_style=2), False)
    for d in D['walls']:
        if d['kind'] == 'door' and d['typ'] not in ('ev', 'shaft', 'pipe'): paint(f, dseg(d).buffer(.16, cap_style=2), True)
    for g in solids: paint(f, g, False)
    return f
def egress(D, free, r=.35, eight=False):
    """섬 안에서만(다리 막음). 칸마다 가까운 계단 문까지, 그 계단이 막혔을 때 둘째 계단까지"""
    f = free.copy(); paint(f, box(39, 61, 41, 66), False); paint(f, box(39, 23, 41, 31), False); W = Walk(f, r, eight)
    st = [(d['x'], d['y'] - .3) for d in D['walls'] if d['kind'] == 'door' and d['typ'] == 'fire' and abs(d['b'][0] - d['a'][0]) > .1 and min(abs(d['y'] - v) for v in (67.8, 49, 27)) < .01]
    return np.sort(np.stack([W.dist([p]) for p in st]), 0), W, len(st)
def check(F, src=None, out=None):
    DIR = f'{REPO}lab/gpt/in/{F}/도면/'; D = json.load(open(src or f'{DIR}{F}_v2.1_안.json')); A = json.load(open(f'{REPO}lab/gpt/a26/src/layout20/floor-{F}.json')); N9 = F == '9F'
    RM = {n: pg(r['poly']) for n, r in D['칸'].items()}; CO = {n: pg(r['poly']) for n, r in D['코어'].items()}; ALL = {**RM, **CO}; K = {n: r['kind'] for n, r in {**D['칸'], **D['코어']}.items()}
    O = D['objs']; B = [Polygon(o['poly']) for o in O]; W = D['walls']; DO = [w for w in W if w['kind'] == 'door']; SHOP = [n for n in RM if K[n] in ('app', 'it', 'real', 'furn', 'bed', 'kit')]
    ISS = {k: [] for k in '겹침 방밖 판밖 천장 벽붙임 유리앞높은진열 문앞 문짝 비움 진열앞 섬사이 침대옆 모서리 계산대 걷는길 피난50 둘째계단50 소화기거리 소화기앞 소화전거리 유리에붙인설비 스프링클러 감지기 유도등 직원EV 코어맞음 화장실 의자 벤치무릎 창고 다리문 다리끝입구 간판 매장이름 업종 점유 빈바닥 미닫이포켓 셔터줄 비상조명 시각경보기 의자뒤 매단안내판 EV홀앉은뒤 용도글자 재질표 방넓이 유리그대로 사람 다리옆문 경보기자리 앉는자리 문끝랙 안내판화살표 죽은틈 재질표코어 8방향50 직원막이 끝틈 경보기가림 발걸림 소화전평지 단옆틈 가려진진열 화면등뒤 소화전매립'.split()}; V = {}
    bad = lambda k, t: ISS[k].append(t)
    solid = lambda o: not o.get('mark')
    nm = lambda o: f"{o['room'].split('(')[0]}/{o['label'][:18]}{o['box']}"
    N = range(len(O))
    for i in N:
        for j in range(i + 1, len(O)):
            a, b = O[i], O[j]
            if not solid(a) or not solid(b) or bool(a.get('on')) != bool(b.get('on')) or (a.get('fix') and b.get('fix') and {a['kind'], b['kind']} & {'grab', 'sign'}): continue
            if B[i].intersects(B[j]) and B[i].intersection(B[j]).area > 1e-4: bad('겹침', f'{nm(a)} × {nm(b)}')
    HR = headroom(F); PL = unary_union([pg(p) for p in D['판']] + [pg(p) for p in D['다리']]).buffer(.01)
    for o, b in zip(O, B):
        if b.difference(ALL[o['room']].buffer(.13 if o.get('wall') else .005)).area > 1e-3: bad('방밖', nm(o))
        if b.difference(PL).area > 1e-3 and o['kind'] != 'shopsign': bad('판밖', nm(o))
        if solid(o):
            h = min(HR(x, y) for x, y in o['poly'])
            if o['h'] + o.get('z0', 0) > h - .05: bad('천장', f"{nm(o)} 높이 {o['h'] + o.get('z0', 0)} 천장 {h:.2f}")
    back = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in W if w['kind'] not in ('door', 'rail')] + [LineString(o['poly'][:2]) for o in O if o['kind'] == 'part'] + [Polygon(o['poly']).exterior for o in O if o['kind'] == 'part'])
    gl = unary_union([LineString([w['a'], w['b']]) for w in W if w['kind'] == 'glass_shop'])
    WALLK = ('gond', 'shelfb', 'fridge', 'wash', 'ward', 'tv', 'side', 'rack', 'dbar', 'recy', 'sofa2')
    for o, b in zip(O, B):
        if o['kind'] in WALLK + ('bench3', 'bed') and o['room'] != '중정 다리' and solid(o):
            p = max(Point(q).distance(back) for q in o['poly'][:2]); lim = .42 if o['kind'] == 'bench3' else .16
            if p > lim: bad('벽붙임', f'{nm(o)} 등 {p:.2f}')
        if o.get('wall') and o['kind'] in ('fire', 'ext', 'sign') and '비상 호출' not in o['label']:
            solidw = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in W if w['kind'] in ('wall', 'wall_ext')] + [Polygon(p['poly']) for p in O if p['kind'] == 'part' and p['h'] >= 1.4])
            if o['kind'] in ('fire', 'ext') and b.distance(solidw) > .07: bad('유리에붙인설비', nm(o) + ' 단단한 벽 아님(난간·유리)')
            if b.distance(back) > .07: bad('벽붙임', nm(o) + ' 벽에서 뜸')
            if b.distance(gl) < .1 or any(b.distance(LineString(w['pts'])) < .1 for w in W if w['kind'] in ('glass_court', 'glass_leg')): bad('유리에붙인설비', nm(o))
        if solid(o) and o['h'] > 1.35 and not o.get('wall') and b.distance(gl) < .3 and not o.get('staffonly'):
            if quad(o, .3, -1).intersection(gl).length > .3: bad('유리앞높은진열', nm(o))
    # 문
    nf = 0
    for d in DO:
        n = dn(d); sides = [n, -n]
        if d['typ'] in ('ev', 'shaft', 'pipe'): sides = [v for v in sides if not any(CO[c].buffer(-.05).contains(Point(d['x'] + v[0] * .4, d['y'] + v[1] * .4)) for c in CO if K[c] in ('ev', 'shaft')) and not (d['typ'] == 'pipe' and v[1] > 0)]
        dep = 1.4 if d['typ'] == 'ev' else .7 if d['typ'] in ('shaft', 'pipe') else 1.5 if d['typ'] == 'open' else .9
        for v in sides:
            q = dfront(d, v, dep).buffer(-.01); nf += 1
            for o, b in zip(O, B):
                if solid(o) and not o.get('wall') and b.intersection(q).area > 2e-3: bad('문앞', f"{d['label'][:18]} ← {nm(o)}")
        if d.get('sv'):
            q = dfront(d, d['sv'], d['w'] / (2 if d['double'] else 1)).buffer(-.02)
            for o, b in zip(O, B):
                if solid(o) and b.intersection(q).area > 2e-3: bad('문짝', f"{d['label'][:18]} ← {nm(o)}")
            for e in DO:
                if e is not d and e.get('sv') and dfront(e, e['sv'], e['w'] / (2 if e['double'] else 1)).intersection(q).area > 2e-3: bad('문짝', f"{d['label'][:16]} ↔ {e['label'][:16]}")
    V['잰 문 앞 면'] = nf
    for k in D['비움']:
        q = box(*k['box']); w = min(k['box'][2] - k['box'][0], k['box'][3] - k['box'][1])
        if w < k['minw'] - .03: bad('비움', f"{k['name']} 폭 {w:.2f} < {k['minw']}")
        for o, b in zip(O, B):
            if solid(o) and not o.get('wall') and b.intersection(q).area > 2e-3: bad('비움', f"{k['name']} ← {nm(o)}")
        for n, g in CO.items():
            if K[n] != 'hall' and g.intersection(q).area > .02: bad('비움', f"{k['name']} ← {n}")
    # 미닫이 문짝이 들어갈 막힌 벽 + 그 앞 0.12 안 물건 0
    SW = unary_union([LineString([w['a'], w['b']]).buffer(.05) for w in W if w['kind'] == 'wall'])
    for d in DO:
        if not d.get('slide') or d['typ'] in ('ev', 'shaft'): continue
        if not d.get('pocket'): bad('미닫이포켓', d['label'] + ' 문짝 자리 없음'); continue
        q = LineString(d['pocket'])
        if q.length < d['w'] - .001 or q.difference(SW).length > .02: bad('미닫이포켓', f"{d['label'][:20]} 막힌 벽 {q.intersection(SW).length:.2f} < {d['w']}")
        for o, b in zip(O, B):
            if solid(o) and b.distance(q) < .1 and not (o.get('wall') and o.get('fix')): bad('미닫이포켓', f"{d['label'][:16]} ← {nm(o)}")
        for e in DO:
            if e is not d and dseg(e).buffer(.02).intersects(q): bad('미닫이포켓', f"{d['label'][:16]} ↔ {e['label'][:16]}")
    # 진열 앞 1.2(손님) · 0.75(직원) · 계산대 앞 1.2 / 뒤 0.9
    nq = 0
    for i, o in enumerate(O):
        if o['kind'] not in WALLK + ('work', 'count', 'count2') or not solid(o) or o['kind'] == 'sofa2' or o.get('on'): continue
        dep = .75 if o.get('staffonly') else 1.2; nq += 1; q = quad(o, dep - .01)
        c = [B[j].intersection(q) for j in N if j != i and solid(O[j]) and not O[j].get('wall') and B[j].intersects(q) and not (O[j]['kind'] == 'stool' and B[j].distance(B[i]) < .1)]
        c = [x for x in c if x.area > 2e-3]
        if c:
            u = np.array(o['poly'][1]) - np.array(o['poly'][0]); u = u / np.linalg.norm(u); t = [np.dot(u, p) for x in c for p in x.exterior.coords]; l = max(t) - min(t)
            if l > (.05 if o['kind'] in ('count', 'count2') else width(o) * .25): bad('진열앞', f'{nm(o)} 앞 {dep} 막힘 {l:.2f}')
        if q.difference(ALL[o['room']].buffer(.03)).area > q.area * .25: bad('진열앞', f'{nm(o)} 앞이 벽')
        if o['kind'] in ('count', 'count2'):
            q = quad(o, .88, -1)
            if q.difference(ALL[o['room']].buffer(.03)).area > .02 or any(solid(O[j]) and not O[j].get('wall') and B[j].intersection(q).area > 2e-3 for j in N if j != i): bad('계산대', f'{nm(o)} 직원 자리 0.9 없음')
    V['앞을 잰 진열·계산대'] = nq
    for n in SHOP:      # 계산대가 입구 가운데(바깥 1 m)에서 보임
        cs = [o for o in O if o['room'] == n and o['kind'] in ('count', 'count2')]; ds = [d for d in DO if d['typ'] == 'open' and d['to'] == n]
        if not cs: bad('계산대', n + ' 없음'); continue
        ok = False
        for d in ds:
            v = dn(d); v = v if not RM[n].contains(Point(d['x'] + v[0] * .3, d['y'] + v[1] * .3)) else -v
            for tx, ty in cs[0]['poly'][2:4] + [list(np.mean(np.array(cs[0]['poly'][2:4]), 0))]:
                ln = LineString([(d['x'] + v[0], d['y'] + v[1]), (tx, ty)])
                hi = [b for o, b in zip(O, B) if solid(o) and o['h'] > 1.35 and not o.get('wall') and b.intersects(ln)]; wl = [w for w in W if w['kind'] in ('wall', 'wall_ext') and LineString(w.get('pts') or [w['a'], w['b']]).crosses(ln)]
                ok |= not hi and not wl
        if not ok: bad('계산대', n + ' 입구에서 안 보임')
    # 섬 사이 1.2
    IS = ('isle', 'flat', 'flat2', 'dgon', 'demo', 'podium'); ot = IS + ('gond', 'shelfb', 'fridge', 'wash', 'ward', 'count', 'dbar', 'side', 'dine', 'fit', 'part', 'stage', 'podium', 'bed', 'bed1', 'talk', 'talk3', 'talkw'); mn = 9
    for i in N:
        if O[i]['kind'] not in IS: continue
        for j in N:
            if i == j or O[j]['kind'] not in ot or O[i]['room'] != O[j]['room'] or O[j].get('staffonly'): continue
            if O[i]['kind'] == 'demo' and O[j]['kind'] == 'part': continue
            a = B[i].distance(B[j]); p, q = O[i]['box'], O[j]['box']
            if a < .02: continue
            ln = LineString([B[i].centroid, B[j].centroid])
            if any(k not in (i, j) and O[k]['kind'] in IS and B[k].intersection(ln).length > .3 for k in N): continue      # 한 줄에 붙은 칸 너머
            if min(p[2], q[2]) - max(p[0], q[0]) > .1 or min(p[3], q[3]) - max(p[1], q[1]) > .1:
                mn = min(mn, a)
                if a < 1.185: bad('섬사이', f'{nm(O[i])} ↔ {nm(O[j])} {a:.2f}')
    V['섬 둘레 가장 좁은 길(m)'] = round(mn, 2)
    for i in N:
        if O[i]['kind'] in ('bed', 'bed1'):
            for j in N:
                if j != i and O[j]['room'] == O[i]['room'] and solid(O[j]) and O[j]['kind'] not in ('night', 'part') and .01 < B[i].distance(B[j]) < .74: bad('침대옆', f'{nm(O[i])} ↔ {nm(O[j])} {B[i].distance(B[j]):.2f}')
    wf = [i for i in N if O[i]['kind'] in ('gond', 'shelfb', 'fridge', 'wash', 'ward', 'rack', 'side', 'tv', 'work')]
    for x in range(len(wf)):
        for y in wf[x + 1:]:
            i = wf[x]
            if O[i]['room'] == O[y]['room'] and abs(np.dot(O[i]['fv'], O[y]['fv'])) < .6 and B[i].distance(B[y]) < .295: bad('모서리', f'{nm(O[i])} ↔ {nm(O[y])} {B[i].distance(B[y]):.2f}')
    # 걷는 길·피난
    sol = [b for o, b in zip(O, B) if solid(o) and not o.get('wall') and not o.get('on')]; free = free_of(D, sol); E, WK, ns = egress(D, free); far, far2 = {}, {}
    # 큰 덩어리(매장 안)까지 폭 0.9(휠체어)
    W9 = Walk(free, .45); d9 = W9.dist([(27.6, 70), (52.6, 70)])
    for n, g in ALL.items():
        if K[n] in ('esc', 'ev', 'stair', 'shaft', 'bridge'): continue
        m = mask(g.buffer(-.05)) & WK.ok
        if n in D['배관칸']: m &= ~mask(pg(D['배관칸'][n]['poly']).buffer(.05))
        v = E[0][m]
        if not len(v): bad('걷는길', n + ' 걸을 바닥 없음'); continue
        if np.isinf(v).mean() > .04: bad('걷는길', f'{n} 못 가는 바닥 {np.isinf(v).mean():.0%}')
        v2 = E[1][m]; far[n] = round(float(v[np.isfinite(v)].max()), 1); far2[n] = round(float(v2[np.isfinite(v2)].max()), 1)
        if n in SHOP:
            j, i = np.unravel_index(np.where(m & np.isfinite(E[1]), E[1], 0).argmax(), m.shape); V.setdefault('매장마다 둘째 계단에서 가장 먼 점', {})[n] = [round(float(X0 + i * S), 1), round(float(Y0 + j * S), 1)]
        if n in SHOP or K[n] == 'corridor':
            a = W9.ok & mask(g.buffer(-.05)); 
            if np.isinf(d9[a]).mean() > .1: bad('걷는길', f'{n} 휠체어(폭 0.9) 못 가는 바닥 {np.isinf(d9[a]).mean():.0%}')
    for o in O:
        if o['kind'] == 'turn':
            x, y = np.mean(np.array(o['poly']), 0); jj, ii = np.nonzero(np.isfinite(d9)); r = np.hypot(X0 + ii * S - x, Y0 + jj * S - y).min()
            if r > .4: bad('화장실', nm(o) + f' 휠체어 길 {r:.2f} 앞에서 끊김')
    V['가까운 계단까지 걸어서 가장 먼(m)'] = max(far.values()); V['그 계단이 막혔을 때 둘째 계단까지(m)'] = max(far2.values()); V['계단 문'] = ns
    for n in far:
        if far[n] > 50: bad('피난50', f'{n} {far[n]}')
        if far2[n] > 48: bad('둘째계단50', f'{n} {far2[n]} (여유 2 m 필요)')
    E8, W8, _ = egress(D, free, .35, True); v8 = {}
    for n in far:
        v = E8[1][mask(ALL[n].buffer(-.05)) & W8.ok]; v = v[np.isfinite(v)]; v8[n] = round(float(v.max()), 1) if len(v) else 0
        if v8[n] > 50: bad('8방향50', f'{n} {v8[n]}')
    V['둘째 계단까지(8방향 걸음으로만, m)'] = max(v8.values())
    ex = [(o, b) for o, b in zip(O, B) if o['kind'] in ('ext', 'fire')]; pt = lambda o: (np.mean([p[0] for p in o['poly'][2:4]]) + o['fv'][0] * .5, np.mean([p[1] for p in o['poly'][2:4]]) + o['fv'][1] * .5)
    fb = free.copy(); paint(fb, box(39, 61, 41, 66), False); W4 = Walk(fb, .35); de, dh = W4.dist([pt(o) for o, _ in ex]), W4.dist([pt(o) for o, _ in ex if o['kind'] == 'fire']); fe, fh = {}, {}
    for n, g in ALL.items():
        if K[n] in ('esc', 'ev', 'stair', 'shaft') or n == '아치 다리': continue
        m = mask(g.buffer(-.05))
        for dd, ff in ((de, fe), (dh, fh)): v = dd[m]; v = v[np.isfinite(v)]; ff[n] = round(float(v.max()), 1) if len(v) else 999
    V['소화기까지 걸어서 가장 먼(m)'] = max(fe.values()); V['소화전까지 걸어서 가장 먼(m)'] = max(fh.values())
    for n in fe:
        if fe[n] > 20: bad('소화기거리', f'{n} {fe[n]}')
        if fh[n] > 25: bad('소화전거리', f'{n} {fh[n]}')
    for o, b in ex:
        q = quad(o, 1.)
        for p, c in zip(O, B):
            if p is not o and solid(p) and not p.get('wall') and c.intersection(q).area > 2e-3: bad('소화기앞', f'{nm(o)} ← {nm(p)}')
        if q.difference(ALL[o['room']].buffer(.03)).area > .02: bad('소화기앞', nm(o) + ' 앞 1 m 없음')
        for p, c in zip(O, B):
            if p is not o and solid(p) and p['room'] == o['room'] and p['kind'] not in ('part', 'stage') and p['h'] > .2 and c.distance(b) < .295: bad('소화기앞', f'{nm(o)} 옆 {c.distance(b):.2f} ← {nm(p)}')
        for d in DO:
            need = (d['w'] / (2 if d['double'] else 1) + .3) if d.get('sv') else (.7 if d['typ'] in ('open', 'wc', 'ev') else .3)
            if d['typ'] not in ('bridge',) and not (d['typ'] == 'ev' and '직원' in d['label']) and not (o['room'] != d['frm'] and o['room'] != d['to'] and d['frm'] != '코어' and not dseg(d).buffer(.2).intersects(ALL[o['room']])) and dseg(d).distance(b) < need - .01: bad('소화기앞', f"{nm(o)} ↔ {d['label'][:16]} {dseg(d).distance(b):.2f} < {need:.2f}")
            if d.get('sv') and dfront(d, d['sv'], d['w'] / (2 if d['double'] else 1)).distance(b) < .25 and dfront(d, d['sv'], .3).centroid.within(ALL[o['room']]): bad('소화기앞', f"{nm(o)} ↔ 문짝")
    for n in SHOP + [n for n in RM if K[n] in ('staff', 'rest')]:
        if not any(o['room'] == n for o, _ in ex): bad('소화기거리', n + ' 안에 없음')
    for n, g in ALL.items():
        if K[n] in ('esc', 'ev', 'stair', 'shaft') or n == '아치 다리': continue
        if n in D['배관칸']: g = g.difference(pg(D['배관칸'][n]['poly']).buffer(.02))
        x0, y0, x1, y1 = g.bounds; xx, yy = np.meshgrid(np.arange(x0 + .05, x1, .2), np.arange(y0 + .05, y1, .2)); m = contains_xy(g.buffer(-.05), xx.ravel(), yy.ravel()); xx, yy = xx.ravel()[m], yy.ravel()[m]
        for key, r, kk in (('S', 2.3, '스프링클러'), ('D', 6., '감지기')):
            P = [q['p'] for q in D['소방'][key] if q['room'] == n]; w = float(np.min([np.hypot(xx - p[0], yy - p[1]) for p in P], axis=0).max()) if P else 99
            if w > r: bad(kk, f'{n} {w:.2f}')
    for d in DO:
        if d['exit'] and not any(o['kind'] == 'exitsign' and b.distance(Point(d['x'], d['y'])) < .1 for o, b in zip(O, B)): bad('유도등', d['label'])
    for d in [d for d in DO if d['typ'] == 'bridge']:      # 다리 끝마다 옆 방화문 0.9↑(3 m 안) + 사이 기둥 0.2
        w = [e for e in DO if e['typ'] == 'wicket' and dseg(e).distance(dseg(d)) < 3 and e['w'] >= .9]
        if not w: bad('다리옆문', d['label'][:20] + ' 옆 방화문 없음'); continue
        if dseg(w[0]).distance(dseg(d)) < .115: bad('다리옆문', f"{d['label'][:14]} 기둥 {dseg(w[0]).distance(dseg(d)):.2f}")
        if any(math.dist(q['a'], q['b']) < .1 for q in W if q['kind'] in ('glass_fire',)): bad('다리옆문', d['label'][:14] + ' 0.1 m 안 되는 유리 조각')
    HW = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in W if w['kind'] in ('wall', 'wall_ext')] + [Polygon(p['poly']) for p in O if p['kind'] == 'part' and p['h'] >= 2.3]); VP = D['소방']['시각경보기']
    for i, q in enumerate(VP):
        p = Point(q['p'])
        if p.distance(HW) > .1: bad('경보기자리', f"{q['room']} {q['p']} 단단한 벽 아님(높이 {q['높이']})")
        if any(p.within(b) for o, b in zip(O, B) if o['kind'] == 'stage'): bad('경보기자리', f"{q['room']} {q['p']} 전시 단 안")
        if any(e['room'] == q['room'] and math.dist(e['p'], q['p']) < 3 for e in VP[i + 1:]): bad('경보기자리', f"{q['room']} {q['p']} 3 m 안에 겹침")
    rail = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in W if w['kind'] != 'door'])
    for i in N:
        o = O[i]
        if o['kind'] in ('bench2', 'bench3', 'sofa2') or o['kind'] == 'arm' and not o.get('on'):
            need = 1.2 if o['kind'] == 'bench3' else .6 if o['kind'] == 'bench2' else .9 if o['kind'] == 'sofa2' else 0
            if need:
                q = quad(o, need - .01); r = [nm(O[j]) for j in N if j != i and solid(O[j]) and not O[j].get('wall') and O[j]['h'] > .45 and B[j].intersection(q).area > 2e-3]
                if r: bad('앉는자리', f'{nm(o)} 앞 {need} ← {r[0]}')
                if q.intersection(rail).length > .02: bad('앉는자리', f'{nm(o)} 앞 {need} 안에 벽·난간')
            for j in N:
                if j == i or not solid(O[j]) or O[j]['room'] != o['room'] or O[j].get('on'): continue
                a = B[i].distance(B[j])
                if o['kind'] == 'arm' and O[j]['kind'] not in ('table_r', 'ctable', 'sofa3', 'part') and a < 1.185: bad('앉는자리', f'{nm(o)} ↔ {nm(O[j])} {a:.2f}')
                if o['kind'] == 'sofa2' and O[j]['kind'] in ('sink', 'chair', 'table') and a < (.3 if O[j]['kind'] == 'sink' else 1.05): bad('앉는자리', f'{nm(o)} ↔ {nm(O[j])} {a:.2f}')
                if o['kind'] == 'bench2' and O[j]['kind'] == 'part' and a < .295: bad('앉는자리', f'{nm(o)} ↔ 돌벽 {a:.2f}')
        if o['kind'] in ('talk', 'talk3', 'talkw'):
            for j in N:
                if O[j]['kind'] == 'window' and O[j]['room'] == o['room'] and B[i].distance(B[j]) < .8: bad('앉는자리', f'{nm(o)} ↔ 앞 진열 {B[i].distance(B[j]):.2f}')
        if o['kind'] == 'chair' and K.get(o['room']) in ('kit', 'furn'):
            q = quad(o, 1.19, -1)
            for j in N:
                if O[j]['kind'] in ('dgon', 'flat', 'flat2', 'isle') and B[j].intersection(q).area > 2e-3: bad('앉는자리', f'{nm(o)} 뒤 1.2 ← {nm(O[j])}')
        if o['kind'] in ('count', 'count2') and any(O[j]['kind'] == 'window' and O[j]['room'] == o['room'] and B[i].distance(B[j]) < .85 for j in N): bad('앉는자리', nm(o) + ' ↔ 앞 진열 0.85 안 됨')
        if o['kind'] == 'fit':
            a = min(B[i].distance(LineString([w['a'], w['b']])) for w in W if w['kind'] == 'wall'); x0, y0, x1, y1 = o['box']; g = []
            for q in (box(x0 - .6, y0 + .1, x0, y1 - .1), box(x1, y0 + .1, x1 + .6, y1 - .1), box(x0 + .1, y0 - .6, x1 - .1, y0), box(x0 + .1, y1, x1 - .1, y1 + .6)): g += [LineString([w['a'], w['b']]).intersection(q).distance(B[i]) for w in W if w['kind'] in ('wall', 'glass_shop') and LineString([w['a'], w['b']]).intersection(q).length > .3]
            for a in g:
                if .06 < a < .6: bad('죽은틈', f'{nm(o)} 벽 사이 {a:.2f}')
            if sum(p['kind'] == 'fitin' for p in O) < 5: bad('죽은틈', '옷 입어 보는 칸 안 기구 안 적음')
        if o['kind'] == 'hang':
            for key, sg in (('down', -1), ('up', 1)):
                for n in o.get(key) or []:
                    g = next((RM[k] for k in SHOP if k.startswith(n)), None)
                    if g is None or (g.centroid.y - o['box'][1]) * sg < 0: bad('안내판화살표', f"{o['box'][1]:.0f} {n}")
            if not o.get('down'):
                t = o['label'].split('"')[1]
                for part, sg in ((t.split('↓')[0], -1), (t.split('↓')[-1], 1)):
                    for k in SHOP:
                        if k.split('(')[0] in part and (RM[k].centroid.y - o['box'][1]) * sg < 0: bad('안내판화살표', f"{o['box'][1]:.0f} {k}")
            miss = [k for k in SHOP if (RM[k].centroid.x < 40) == (o['box'][0] < 40) and k.split('(')[0] not in o['label']]
            if miss: bad('안내판화살표', f'빠진 매장 {miss}')
    for d in DO:      # 열린 문짝 끝 ↔ 랙·선반 0.5
        if d['typ'] == 'card' and d.get('sv'):
            q = dfront(d, d['sv'], d['w'] + .5).buffer(-.02)
            for o, b in zip(O, B):
                if solid(o) and not o.get('wall') and b.intersection(q).area > 2e-3: bad('문끝랙', f"{d['label'][:18]} ← {nm(o)}")
    for n in SHOP:
        if RM[n].bounds[1] > 65 and not any(o['kind'] == 'gate' and o['room'] == n for o in O): bad('직원막이', n)
    # -- v2.1에서 새로 넣은 검사 8가지 --
    LN = [(LineString([w['a'], w['b']]), w) for w in W if w['kind'] in ('door', 'wall', 'glass_fire')]
    def fill(x, y0, y1, nm_):      # 세로 줄 x에서 y0~y1이 문·셔터·기둥·유리로 빈틈없이, 겹침 없이 찼나
        s = sorted((min(w['a'][1], w['b'][1]), max(w['a'][1], w['b'][1])) for l, w in LN if abs(w['a'][0] - x) < .02 and abs(w['b'][0] - x) < .02 and max(w['a'][1], w['b'][1]) > y0 + .001 and min(w['a'][1], w['b'][1]) < y1 - .001); c = y0
        for a, b in s:
            if a - c > .005: bad('끝틈', f'{nm_} {c:.2f}~{a:.2f} 빈틈 {100 * (a - c):.0f} cm')
            if c - a > .005: bad('끝틈', f'{nm_} {a:.2f}~{c:.2f} 겹침')
            c = max(c, b)
        if y1 - c > .005: bad('끝틈', f'{nm_} {c:.2f}~{y1:.2f} 빈틈 {100 * (y1 - c):.0f} cm')
    for x in (32.42, 47.58): fill(x, 62., 65.4, f'아치 다리 끝 x {x}')
    if N9:
        for x in (20., 60.): fill(x, 23.5, 28.5, f'중정 다리 끝 x {x}')
    for x in (14.97, 65.03): fill(x, 30.85, 32.25, f'에스컬 모서리 남 x {x}'); fill(x, 44.75, 46.15, f'에스컬 모서리 북 x {x}')
    for q in VP:
        p = Point(q['p'])
        for o, b in zip(O, B):
            if o['room'] == q['room'] and solid(o) and not o.get('wall') and o['kind'] != 'part' and o['h'] + o.get('z0', 0) >= 1.8 and b.distance(p) < .295: bad('경보기가림', f"{q['room']} {q['p']} ↔ {nm(o)} {b.distance(p):.3f}")
        if any(LineString(w['pts']).distance(p) < .295 for w in W if w['kind'] == 'edge_south'): bad('경보기가림', f"{q['room']} {q['p']} 앞 끝 옆")
    for o, b in zip(O, B):
        if o['kind'] in ('stage', 'podium') and .02 < o['h'] < .28: bad('발걸림', f"{nm(o)} 높이 {o['h']}")
        if o['kind'] == 'fire':
            q = unary_union([box(o['box'][0] - .495, o['box'][1], o['box'][2] + .495, o['box'][3]).buffer(.001), quad(o, 1.)])
            for p, c in zip(O, B):
                if p['kind'] == 'stage' and c.intersection(q).area > 2e-3: bad('소화전평지', f'{nm(o)} ← {nm(p)}')
            for n, g in CO.items():
                if K[n] == 'ev' and g.distance(b) < .05 and '매립' in o['label']: bad('소화전매립', f'{nm(o)} ← {n}')
        if o.get('on') and o['kind'] not in ('stool',):
            q = quad(o, 1.)
            for p, c in zip(O, B):
                if p['kind'] == 'part' and p['h'] >= 1.8 and c.intersection(q).area > .01: bad('가려진진열', f'{nm(o)} ← {nm(p)}')
        if o['kind'] == 'tvst':
            sc = [c for p, c in zip(O, B) if p.get('scene') and p['room'] == o['room'] and c.intersects(b)]
            for p, c in zip(O, B):
                if p['kind'] in ('chair', 'sofa3') and sc and sc[0].contains(c.centroid) and np.dot(p['fv'], np.array(b.centroid.coords[0]) - np.array(c.centroid.coords[0])) < 0: bad('화면등뒤', nm(p))
    for n in SHOP:
        st = [b for o, b in zip(O, B) if o['room'] == n and o['kind'] == 'stage']
        if st:
            rest = RM[n].intersection(box(0, 0, 80, min(7.6, max(b.bounds[3] for b in st if b.bounds[2] - b.bounds[0] > 5) - .02))).difference(unary_union(st)).buffer(-.02)
            if rest.area > .002: bad('단옆틈', f'{n} 남은 틈 {[[round(v, 2) for v in g.bounds] for g in (rest.geoms if hasattr(rest, "geoms") else [rest])]}')
    ms = str(D['재질표'])
    if {'9F': '#4F6F8F', '8F': '#9C7E5C'}[F] not in ms: bad('재질표코어', '층색')
    for n in CO:
        if n not in D['재질표']: bad('재질표코어', n)
    ES = [g for n, g in CO.items() if K[n] == 'esc']; SHU = D['소방'].get('셔터', [])
    if len(SHU) != len(ES): bad('셔터줄', '개수')
    for q in SHU:
        l = LineString(q['line'])
        if not any(Polygon(q['line']).buffer(.01).contains(g) for g in ES): bad('셔터줄', q['이름'] + ' 구멍을 다 안 두름')
        for e in (LineString(q['line'][0:2]), LineString(q['line'][2:4])):
            if not any(d['typ'] == 'wicket' and '에스컬' in d['label'] and dseg(d).distance(l) < .05 and dseg(d).distance(e) < 3 for d in DO): bad('셔터줄', q['이름'] + ' 3 m 안에 옆 방화문 없음')
        for o, b in zip(O, B):
            if solid(o) and not o.get('wall') and b.distance(l) < .3: bad('셔터줄', f"{q['이름']} ← {nm(o)}")
    for n, g in ALL.items():
        if K[n] in ('esc', 'ev', 'stair', 'shaft') or n == '아치 다리': continue
        P = [q['p'] for q in D['소방']['비상조명'] if q['room'] == n]
        if not P: bad('비상조명', n)
        P = [q['p'] for q in D['소방']['시각경보기'] if q['room'] == n]
        x0, y0, x1, y1 = g.bounds; xx, yy = np.meshgrid(np.arange(x0, x1, .5), np.arange(y0, y1, .5)); m = contains_xy(g, xx.ravel(), yy.ravel()); r = float(np.min([np.hypot(xx.ravel()[m] - p[0], yy.ravel()[m] - p[1]) for p in P], axis=0).max()) if P else 99
        if r > 14: bad('시각경보기', f'{n} 가장 먼 곳 {r:.1f}')
        for p in P:
            if n != '중정 다리' and (Point(p).distance(gl) < .1 or any(dseg(d).distance(Point(p)) < .3 for d in DO)): bad('시각경보기', f'{n} {p} 유리·문 위')
    for g in ES:
        for y in (g.bounds[1] - 1, g.bounds[3] + 1):
            if not any(o['kind'] == 'hang' and b.distance(Point(g.centroid.x, y)) < .6 for o, b in zip(O, B)): bad('매단안내판', f'{g.centroid.x:.0f},{y:.0f}')
    for d in DO:      # 손님 EV 문 앞 2.2 m(앉은 사람 무릎 0.45 포함)
        if d['typ'] == 'ev' and abs(abs(d['x'] - 40) - 13.7) < .05:
            v = np.array((1., 0)) if d['x'] < 40 else np.array((-1., 0)); q = dfront(d, v, 2.2).buffer(-.01)
            for o, b in zip(O, B):
                if solid(o) and not o.get('wall') and (b.intersects(q) or o['kind'] == 'bench3' and quad(o, .45).intersection(q).area > .002): bad('EV홀앉은뒤', nm(o))
    # 코어
    ns_ = ['8F', '9F', '10F'] if N9 else ['7F', '8F', '9F']; L = {f: cores(f) for f in ns_}; mine = {}
    for n, r in D['코어'].items(): mine[(r['kind'], r['id'])] = mine.get((r['kind'], r['id']), Polygon()).union(pg(r['poly']))
    for k, g in L[F].items():
        if g.difference(mine[k[:2]].buffer(.01)).area > .05: bad('코어맞음', f'a26과 다름 {k}')
        for f in ns_:
            if k not in L[f] or L[f][k].symmetric_difference(g).area > .05: bad('코어맞음', f'{f}와 다름 {k}')
    for s in ('W3', 'E3'):
        if not any(r['id'] == s for r in D['코어'].values()) or not any(d['typ'] == 'ev' and '직원' in d['label'] and (d['x'] < 40) == (s == 'W3') for d in DO): bad('직원EV', s)
    for n in RM:
        if K[n] == 'wc':
            fx = {o.get('fix') for o in O if o['room'] == n}
            for k in ('변기', '안전손잡이', '세면대', '휠체어 회전', '비상 호출', '기저귀대'):
                if k not in fx: bad('화장실', f'{n} {k}')
            t = next(b for o, b in zip(O, B) if o['room'] == n and o['kind'] == 'turn').centroid.buffer(.75)
            for o, b in zip(O, B):
                if o['room'] == n and solid(o) and b.intersection(t).area > .02: bad('화장실', f'{n} 회전 원 ← {o["label"]}')
    for n in CO:
        if K[n] == 'wc':
            fx = [o for o in O if o['room'] == n]; c = (sum(o.get('fix') == '대변기' for o in fx), sum(o.get('fix') == '소변기' for o in fx), sum(o.get('basins', 0) for o in fx))
            if c != ((4, 5, 3) if '남자' in n else (6, 0, 2)): bad('화장실', f'{n} {c}')
            if n not in D['배관칸'] or not any(d['typ'] == 'pipe' and d['frm'] == n for d in DO): bad('화장실', n + ' 북쪽 빈 끝')
    for i in N:
        o = O[i]
        if o['kind'] in ('chair', 'stool') and not o.get('on'):
            r = min((B[i].distance(B[j]) for j in N if O[j]['room'] == o['room'] and O[j]['kind'] in ('table', 'table_r', 'dine', 'talk', 'talk3', 'talkw', 'desk', 'demo', 'dbar')), default=9)
            if r > .2: bad('의자', f'{nm(o)} 탁자와 {r:.2f}')
            for j in N:
                if j > i and O[j]['kind'] == o['kind'] and B[i].distance(B[j]) < .1: bad('의자', f'{nm(o)} ↔ {nm(O[j])}')
        if o['kind'] in ('chair', 'stool') and not o.get('on'):      # 앉아서 뒤로 밀 0.3 + 바깥 곡벽
            q = quad(o, .6 if o['kind'] == 'chair' else .3, -1).buffer(-.01)
            r = min(LineString(w.get('pts') or [w['a'], w['b']]).distance(B[i]) for w in W if w['kind'] != 'door')
            if r < .295: bad('의자뒤', f'{nm(o)} 벽까지 {r:.2f}')
            if q.difference(ALL[o['room']].buffer(.01)).area > .005 or any(j != i and solid(O[j]) and B[j].intersection(q).area > 2e-3 for j in N): bad('의자뒤', nm(o))
        if o['kind'] in ('bench3', 'sofa2', 'sofa3') and not o.get('on'):
            q = quad(o, .45)
            for j in N:
                if j != i and solid(O[j]) and not O[j].get('wall') and B[j].intersection(q).area > 2e-3: bad('벤치무릎', f'{nm(o)} ← {nm(O[j])}')
            if q.difference(ALL[o['room']].buffer(.03)).area > .05: bad('벤치무릎', nm(o) + ' 앞이 벽')
    # 매장마다 재고 자리·간판·이름·업종·점유·빈 바닥
    cov, hole = {}, {}
    for n in SHOP:
        s = n.split('(')[0]
        if not any(o['kind'] == 'rack' and (o['room'] == n or s in o['room'] or s in o['label']) for o in O): bad('창고', n)
        if not any(o['kind'] == 'shopsign' and o['room'] == n for o in O): bad('간판', n)
        g = RM[n]; u = unary_union([b for o, b in zip(O, B) if o['room'] == n and (solid(o) and not o.get('wall') or o.get('scene'))]); cov[n] = round(100 * u.intersection(g).area / g.area, 1)
        raw = unary_union([b for o, b in zip(O, B) if o['room'] == n and solid(o) and not o.get('wall')]).intersection(g).area / g.area * 100; V.setdefault('깔개 뺀 덮은 바닥 %', {})[n] = round(raw, 1)
        if raw < 20: bad('점유', f'{n} 깔개 빼고 {raw:.1f} %')
        if cov[n] < 20: bad('점유', f'{n} {cov[n]} %')
        f = mask(g) & ~mask(u.buffer(.001)); dt = nd.distance_transform_edt(np.pad(f, 1))[1:-1, 1:-1] * S; j, i = np.unravel_index(dt.argmax(), dt.shape); hole[n] = [round(2 * float(dt.max()), 2), round(float(X0 + i * S), 1), round(float(Y0 + j * S), 1)]
        if hole[n][0] > 3.6: bad('빈바닥', f'{n} 지름 {hole[n]}')
    V['덮은 바닥 %(방 꾸민 자리 포함)'] = cov; V['가장 큰 빈 원[지름, x, y]'] = hole
    for r in A['retail20']:
        if r['id'].endswith('BK'): continue
        nms = [n for n, q in D['칸'].items() if q['zone'] == r['id']]
        if not nms or nms[0].split('(')[0] != r['name']: bad('매장이름', f"{r['id']} {r['name']}")
    if F == '8F':
        for o in O:
            if o['kind'] in ('wash', 'tv', 'fridge') or any(w in o['label'] for w in ('세탁', '냉장고', 'TV 칸')): bad('업종', nm(o))
    bd = [d for d in DO if d['typ'] == 'bridge']
    if any(d.get('sv') for d in bd): bad('다리문', '난간 쪽으로 열림')
    if len(bd) != 2 * len(D['다리']) or any(sum(e['w'] for e in DO if e['typ'] in ('bridge', 'wicket') and dseg(e).distance(dseg(d)) < 1) < 3 for d in bd): bad('다리문', len(bd))
    if any(o['room'] == '아치 다리' and solid(o) for o in O): bad('다리문', '아치 다리 위 물건')
    if N9:
        for d in DO:
            if d['typ'] == 'open' and d['y'] == 23.5 and min(abs(d[k][0] - x) for k in 'ab' for x in (20, 60)) < 3: bad('다리끝입구', d['label'])
    for n, r in {**D['칸'], **D['코어']}.items():
        if not r['쓰임']: bad('용도글자', n)
    for n in RM:
        if n not in D['재질표']: bad('재질표', n)
    def zp(i): return max((pg(z[2]) for z, j in zip(A['zones'], A['zoneIDs']) if j == i), key=lambda g: g.area)
    for n, r in D['칸'].items():
        if r['zone'] and pg(r['poly']).symmetric_difference(zp(r['zone'])).area > .2: bad('방넓이', n)
        if sum(pg(r['poly']).intersection(c).area for c in CO.values()) > .3: bad('방넓이', n + ' 코어와 겹침')
    cl = sum(w['len'] for w in W if w['kind'] in ('glass_court', 'glass_leg')); V['중정 쪽 유리 난간 길이(a26 그대로, m)'] = round(cl, 1); V['그중 말발굽 비스듬한 곳(m)'] = round(sum(w['len'] for w in W if w['kind'] == 'glass_leg'), 1)
    if any(w['kind'] not in ('glass_shop', 'glass_fire', 'glass_court', 'glass_leg', 'edge_south', 'wall', 'wall_ext', 'rail', 'door') for w in W): bad('유리그대로', '모르는 벽 종류')
    if D['사람'] or D['staff']: bad('사람', D['사람'])
    c = {k: len(v) for k, v in ISS.items()}; T = sum(c.values())
    V.update({'자리': sum(D['자리'].values()), '직원 자리': sum(v for k, v in D['자리'].items() if '짧은 휴게' in k), '소방 개수': {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {'비상조명': len(D['소방']['비상조명']), '시각경보기': len(D['소방']['시각경보기']), '셔터': len(SHU), 'S': len(D['소방']['S']), 'D': len(D['소방']['D'])}, '계단까지': far, '둘째 계단까지': far2, '소화기까지': fe})
    json.dump(dict(한줄=f'{F} 검사: {len(c)}가지, 문제 {T}건', 합계=T, 문제=c, 자세히=ISS, 값=V), open(out or f'{DIR}{F}_v2.1_검사결과.json', 'w'), ensure_ascii=False, indent=1)
    print(F, len(c), '가지 문제', T, {k: v for k, v in c.items() if v}); print(json.dumps({k: v for k, v in V.items() if k not in ('계단까지', '둘째 계단까지', '소화기까지')}, ensure_ascii=False))
    for k, v in ISS.items():
        for t in v[:9]: print(' ', k, '|', t)

def now(F):
    """지금 게임(a26) 자료를 같은 자로 잼 + commons.js가 실행 때 벽에 붙이는 소화기를 같은 셈으로 흉내"""
    A = json.load(open(f'{REPO}lab/gpt/a26/src/layout20/floor-{F}.json')); D = json.load(open(f'{REPO}lab/gpt/in/{F}/도면/{F}_v2.1_안.json'))
    Z = {}
    for z, i in zip(A['zones'], A['zoneIDs']): Z[i] = Z[i].union(pg(z[2])) if i in Z else pg(z[2])
    rect = lambda x, y, a, w, d: translate(rotate(box(-w / 2, -d / 2, w / 2, d / 2), a, origin=(0, 0), use_radians=True), x, y)
    now_ = [dict(src='retail20', room=r['id'], id=f[0], kind=f[1], g=rect(*f[2:7]), h=f[7], a=f[4], c=(f[2], f[3]), w=f[5], d=f[6]) for r in A['retail20'] for f in r['fixtures']] + [dict(src='support20', room=f'{F}-BK', id=f'S{n}', kind=s[0], g=rect(*s[1:6]), h=.9, a=s[3], c=(s[1], s[2]), w=s[4], d=s[5]) for n, s in enumerate(A['support20'])]
    R = {}; R['가구 수'] = len(now_); R['겹친 가구'] = [[a['id'], a['kind'], b['id'], b['kind'], round(a['g'].intersection(b['g']).area, 2)] for i, a in enumerate(now_) for b in now_[i + 1:] if a['g'].intersection(b['g']).area > .01]
    shops = [r for r in A['retail20'] if not r['id'].endswith('BK')]; R['매장'] = {}
    tall = ('벽곤도라', '벽선반', '벽행거', '냉장고줄', '세탁건조탑', 'TV벽')
    for r in shops:
        g = Z[r['id']]; f = [o for o in now_ if o['room'] == r['id']]; u = unary_union([o['g'] for o in f]); m = mask(g) & ~mask(u); dt = nd.distance_transform_edt(np.pad(m, 1)) * S
        e = [round(a['g'].distance(b['g']), 2) for i, a in enumerate(f) for b in f[i + 1:] if a['kind'] in tall and b['kind'] in tall and abs(math.cos(a['a'] - b['a'])) < .6 and a['g'].distance(b['g']) < .295]
        dx = [d for d in A['doors'] if d[5] == r['id']][0]; dp = LineString([(dx[0] - 260 - math.cos(dx[2]) * dx[3] / 2, 18 - dx[1] - math.sin(dx[2]) * dx[3] / 2), (dx[0] - 260 + math.cos(dx[2]) * dx[3] / 2, 18 - dx[1] + math.sin(dx[2]) * dx[3] / 2)])
        bk = []
        for o in f:
            if o['kind'] == '계산대':
                s = min((o['g'].distance(p) for p in [g.boundary] + [q['g'] for q in f if q is not o and q['kind'] in tall])); bk.append(round(s, 2))
        R['매장'][r['id'] + ' ' + r['name']] = dict(면적=round(g.area, 1), 덮은바닥=round(100 * u.area / g.area, 1), 빈원지름=round(2 * dt.max(), 2), 모서리0_3미만=len(e), 입구에서_가장_가까운_가구=round(min(o['g'].distance(dp) for o in f), 2), 계산대_둘레_최소=bk, 종류={k: sum(o['kind'] == k for o in f) for k in {o['kind'] for o in f}}, 간판그림=r.get('logo'))
    at = lambda x, y, a, u, v: (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a)); PL = unary_union([pg(p) for p in A['plate']]); core = unary_union([pg(p) for k, _, _, p in A['cores'] if k != 'hall']); zon = unary_union(list(Z.values()) + [pg(p) for p in A['solids']]); ex = []
    for X, Zg, a, L, d, k, *_ in sorted(A['edges'], key=lambda e: -e[3]):
        if d < .13 or L < 1.08 or k not in ('vest', 'stair', 'staff', 'store', 'shaft', 'service', 'kitchen', 'gal', 'office', 'culture'): continue
        x, y = X - 260, 18 - Zg
        if any(abs((x - (q[0] - 260)) * math.cos(q[2]) + (y - (18 - q[1])) * math.sin(q[2])) < q[3] * .5 + .85 and abs((x - (q[0] - 260)) * math.sin(q[2]) - (y - (18 - q[1])) * math.cos(q[2])) < 2.1 for q in A['doors']) or any(math.hypot(e[0] - x, e[1] - y) < 8 for e in ex): continue
        for s in (1, -1):
            if all(PL.contains(Point(p)) and not core.contains(Point(p)) and not zon.contains(Point(p)) for p in (at(x, y, a, u, v * s) for u in (-.39, 0, .39) for v in (.21, .63, 1.14))):
                p = at(x, y, a, 0, .5 * s); ex.append((x, y, p, L > 1.55)); break
    R['실행 때 벽에 붙는 소화기(흉내 셈)'] = [[round(e[0], 1), round(e[1], 1), '소화전+' if e[3] else '소화기'] for e in ex]
    N = json.loads(json.dumps(D)); N['walls'] = [w for w in N['walls'] if not (w['kind'] == 'door' and w.get('new') and w['typ'] in ('open', 'pipe', 'bridge', 'wicket')) and w.get('label', '').find('배관 벽') < 0 and w['kind'] != 'glass_fire']
    for d in A['doors']:
        if d[4] == 'open': x, y = d[0] - 260, 18 - d[1]; c, s = math.cos(d[2]) * d[3] / 2, math.sin(d[2]) * d[3] / 2; N['walls'].append(dict(kind='door', typ='open', a=[x - c, y - s], b=[x + c, y + s], x=x, y=y, w=d[3]))
    fr = free_of(N, [o['g'] for o in now_ if o['kind'] != 'chair']); E, W, _ = egress(N, fr); far = {}
    for n, r in D['칸'].items():
        if r['kind'] == 'bridge': continue
        m = mask(pg(r['poly']).buffer(-.05)) & W.ok; v, v2 = E[0][m], E[1][m]
        if np.isfinite(v).any(): far[n] = [round(float(v[np.isfinite(v)].max()), 1), round(float(v2[np.isfinite(v2)].max()), 1), round(float(np.isinf(v).mean() * 100), 1)]
    R['계단까지·둘째 계단까지(m)·못 가는 바닥 %'] = far; de = W.dist([e[2] for e in ex]); R['그 소화기까지 걸어서 가장 먼(m)'] = {}
    for n, r in D['칸'].items():
        if r['kind'] != 'bridge': v = de[mask(pg(r['poly']).buffer(-.05))]; v = v[np.isfinite(v)]; R['그 소화기까지 걸어서 가장 먼(m)'][n] = round(float(v.max()), 1) if len(v) else None
    R['다리 끝 방화문'] = 0; R['화장실 기구'] = '자료(plan197.accessible)는 비었지만 wc13.js 3802줄이 실행 때 장애인 화장실 2실에 변기·세면대·손잡이·호출·기저귀대를 만듦'; R['스프링클러·감지기·유도등'] = '자료(hardware)는 비었지만 section12.js(commons.js 9040~9145줄)가 실행 때 만듦'
    json.dump(R, open(f'{REPO}lab/gpt/in/{F}/도면/{F}_지금_잰값.json', 'w'), ensure_ascii=False, indent=1); return R
