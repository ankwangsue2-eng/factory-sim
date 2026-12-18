# 6층 남쪽 '수유실·기저귀 교환' 나누기 (소장님계정 12/17): 6F-36 = 수유실 30 ㎡, 남은 자리 6F-41 + 6F-37 = 가족 휴게실
# 실행: 재조립.py 6F → 매장집기.py 6F → python3 lab/gpt/duet3/2F14F/수유실_6F.py  (앞의 둘이 6F 파일을 새로 쓴 뒤 덧붙임)
# 앞의 두 파일의 좌표·이름 짓기·검사 기준(겹침 0, 길 1.2 m, 틈, 문 앞 비움)·그림 모양을 그대로 씀. shapely 없이 돌아감.
# 좌표 = 평면 m (x 동+, y 북+). 게임 X = 260 + x, Z = 18 − y.
import json, math, os, re, sys
import numpy as np, cv2
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as FM
from matplotlib.path import Path as MPath
from matplotlib.patches import PathPatch, Arc, FancyArrow, Patch
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '6F')
A19 = os.path.normpath(os.path.join(H, '../../a19/src/layout198'))
_f = {f.name for f in FM.fontManager.ttflist}
plt.rcParams['font.family'] = next((n for n in ('NanumGothic', 'Noto Sans CJK KR', 'Noto Sans CJK JP') if n in _f), 'sans-serif')
plt.rcParams['axes.unicode_minus'] = False
TB = (21.4, -3.4); TB_MAT = (17.5, -1.2); W_OUTER = ((17.7, -4.3), (22.4, -7.4))   # 서쪽 칸 탁자·놀이매트 가운데 자리(12/18 21:36 북서 벽 90°로 바뀐 뒤)
AREA = 30.0; XW = 36.95            # 수유실 넓이(정한 값), 수유실 동쪽 벽
OWN, WEST = '가족 휴게실', '가족 휴게실·서쪽 칸'

# ───── 기하
def sarea(r): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2
def area(r): return abs(sarea(r))
def op(r): r = [tuple(p) for p in r]; return r[:-1] if r[0] == r[-1] else r
def clip(r, a, b):                 # 선 a→b 왼쪽만 남김
    s = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    out = []
    for p, q in zip(r, r[1:] + r[:1]):
        sp, sq = s(p), s(q)
        if sp >= 0: out.append(p)
        if sp * sq < 0: t = sp / (sp - sq); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out
def inter(r, conv):                # 아무 다각형 ∩ 볼록 다각형 넓이(정확값)
    if sarea(conv) < 0: conv = conv[::-1]
    for a, b in zip(conv, conv[1:] + conv[:1]):
        r = clip(r, a, b)
        if len(r) < 3: return 0.0
    return area(r)
def ears(r):                       # 귀 자르기 → 삼각형
    r = [p for i, p in enumerate(r) if math.dist(p, r[i - 1]) > 1e-9]
    if sarea(r) < 0: r = r[::-1]
    T = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(r) > 3:
        for i in range(len(r)):
            a, b, c = r[i - 1], r[i], r[(i + 1) % len(r)]; k = cr(a, b, c)
            if abs(k) < 1e-12: r.pop(i); break
            if k > 0 and not any(cr(a, b, p) >= -1e-12 and cr(b, c, p) >= -1e-12 and cr(c, a, p) >= -1e-12 for p in r if p not in (a, b, c)):
                T.append([a, b, c]); r.pop(i); break
        else: raise RuntimeError('귀 자르기 실패')
    return T + [r]
def over(r1, r2): return sum(inter(r1, t) for t in ears(r2))
def pseg(p, a, b):
    L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2
    t = 0 if L == 0 else max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L))
    return math.dist(p, (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
def edist(p, r): return min(pseg(p, a, b) for a, b in zip(r, r[1:] + r[:1]))
def inside(p, r):
    c = False
    for a, b in zip(r, r[1:] + r[:1]):
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
    return c
def rect(cx, cy, fx, fy, w, d):
    tx, ty = -fy, fx
    return [(cx + s * tx * w / 2 + u * fx * d / 2, cy + s * ty * w / 2 + u * fy * d / 2) for s, u in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
def gap(a, b): return 0.0 if inter(a, b) > 1e-9 else min([edist(p, b) for p in a] + [edist(p, a) for p in b])
def crosses(p, q, a, b):
    o = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    return o(p, q, a) * o(p, q, b) < 0 and o(a, b, p) * o(a, b, q) < 0
def door_in(d, r):                 # 문의 벽 방향 u, 방 안쪽 방향 n
    L = math.hypot(d['dx'], d['dy']); ux, uy = d['dx'] / L, d['dy'] / L; nx, ny = -uy, ux
    if not inside((d['x'] + nx * .4, d['y'] + ny * .4), r): nx, ny = -nx, -ny
    return ux, uy, nx, ny

# ───── 집기 사전. '저장소' = 저장소에 있는 치수, 나머지는 추정
LIB = {'넓은수유칸': (2.2, 1.45, 1.9, 'nurse', '추정(유모차 같이 들어가는 칸)', {'수유 의자': 1}),
       '수유칸': (1.6, 1.45, 1.9, 'nurse', '추정(저장소: 1층 dept_1f.js 1.4×1.25, 지하1층 dept_food.js 1.6×1.8)', {'수유 의자': 1}),
       '기저귀갈이대': (1.0, 0.7, 0.85, 'wash', '저장소(dept_1f.js·dept_food.js 1.0×0.7)', {}),
       '손씻는대·정수기': (1.3, 0.55, 0.86, 'wash', '저장소(dept_1f.js 1.2×0.55, dept_food.js 1.4×0.57 사이)', {}),
       '가림벽': (3.2, 0.1, 2.1, 'wall', '추정', {}),
       '소파세트': (2.4, 1.0, 0.8, 'seat', '추정(매장집기.py와 같음)', {'좌석': 3}),
       '앉는자리': (1.8, 0.6, 0.45, 'seat', '추정(매장집기.py와 같음)', {'좌석': 3}),
       '4인탁자': (1.7, 1.4, 0.74, 'seat', '추정(매장집기.py와 같음, 의자 포함)', {'좌석': 4}),
       '놀이매트': (3.0, 3.0, 0.05, 'play', '추정(매장집기.py와 같음)', {}),
       '낮은책장': (0.9, 0.35, 1.0, 'play', '추정', {'그림책': 40}),
       '유모차자리': (0.75, 1.05, 1.0, 'cart', '추정(저장소 유모차 0.6×0.9 + 여유)', {'유모차': 1})}
COLG = dict(nurse='#8e6bbf', wash='#3d6fb6', wall='#222222', seat='#2e9d55', play='#e08a2c', cart='#a08a5a')
LABG = dict(nurse='수유 칸', wash='기저귀 갈이·손 씻기', wall='가림벽', seat='앉을 자리', play='놀이·그림책', cart='유모차 자리')

def split(ring):
    """6F-36 고리를 x=XW, y=yb 선으로 나눔(바깥 점은 원래 점 그대로)."""
    r = op(ring)
    i = next(i for i in range(len(r)) if abs(r[i][0] - 31.55) < .002 and r[i][1] < -8.3 and abs(r[(i + 1) % len(r)][1] + 3.2) < .01)
    r = r[i + 1:] + r[:i + 1]      # r[0] = (31.55,-3.2) … r[-1] = (31.55,-8.39)
    j = next(j for j in range(5, len(r)) if r[j][0] < XW <= r[j + 1][0] and r[j][1] > -3)
    a, b = r[j], r[j + 1]; yf = round(a[1] + (b[1] - a[1]) * (XW - a[0]) / (b[0] - a[0]), 3)
    head, tail = r[:j + 1] + [(XW, yf)], r[j + 1:]
    f = lambda yb: area(head + [(XW, yb), (31.55, yb)])
    lo, hi = -12.0, -3.3
    for _ in range(60):
        m = (lo + hi) / 2
        if f(m) > AREA: lo = m
        else: hi = m
    yb = round(hi, 3)
    return head + [(XW, yb), (31.55, yb)], [(31.55, yb), (XW, yb), (XW, yf)] + tail, yb

class Room:
    def __init__(s, z, name, ring, stores):
        s.z, s.id, s.name, s.g, s.fx = z, z['id'], name, ring, []
        d = s.door = z['door']; s.ux, s.uy, s.nx, s.ny = door_in(d, ring)
        kd = 2.0 if area(ring) >= 60 else 1.4     # 매장집기.py Shop과 같은 입구 비움
        s.keep = [('입구 앞 비움', rect(d['x'] + s.nx * kd / 2, d['y'] + s.ny * kd / 2, s.nx, s.ny, d['w'] + .6, kd))]
        for o in stores:
            if o['kind'] == 'passage':   # 매장 안 통로(문 없음): 방과 맞닿은 면 앞 1.3 m를 비움(광수 12/18 17:42)
                pr = op(o['poly'][0][0]); seg = [(a, b) for a, b in zip(ring, ring[1:] + ring[:1]) if math.dist(a, b) > .05 and edist(a, pr) < .02 and edist(b, pr) < .02 and edist(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), pr) < .02]
                for a, b in seg:
                    L = math.dist(a, b); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; nx, ny = -uy, ux; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                    if not inside((m[0] + nx * .4, m[1] + ny * .4), ring): nx, ny = -nx, -ny
                    s.keep.append((o['name'] + ' 앞 비움', rect(m[0] + nx * .65, m[1] + ny * .65, nx, ny, L, 1.3)))
                continue
            e = o['door']
            if edist((e['x'], e['y']), ring) > .35: continue
            ux, uy, nx, ny = door_in(e, ring)
            s.keep.append((o['name'] + ' 문 앞 비움', rect(e['x'] + nx * .65, e['y'] + ny * .65, nx, ny, e['w'] + .3, 1.3)))
    def put(s, t, x, y, fx, fy, label=''):
        w, d, h, grp, src, cap = LIB[t]; L = math.hypot(fx, fy); fx, fy = fx / L, fy / L
        s.fx.append(dict(t=t, x=x, y=y, fx=fx, fy=fy, w=w, d=d, h=h, grp=grp, src=src, cap=cap, label=label, g=rect(x, y, fx, fy, w, d)))
    def back(s, t, x, y, fx, fy, label=''):
        """등을 벽에: (x,y) 벽 쪽 점에서 앞으로 밀어 방 안에 다 들어갈 때까지(벽과 2 cm)."""
        w, d = LIB[t][:2]; L = math.hypot(fx, fy); fx, fy = fx / L, fy / L; o = d / 2 - .3
        while True:
            q = rect(x + fx * o, y + fy * o, fx, fy, w, d + .04)
            if abs(inter(s.g, q) - w * (d + .04)) < 1e-6: break
            o += .01
            if o > 3: raise RuntimeError(f'{t} 자리 없음 {x},{y}')
        s.put(t, x + fx * o, y + fy * o, fx, fy, label); s.fx[-1]['bk'] = True
    def check(s):
        F, c = s.fx, {}; s.nar = []
        c['겹침'] = sum(inter(F[i]['g'], F[j]['g']) > .001 for i in range(len(F)) for j in range(i + 1, len(F)))
        c['방 밖으로 나감'] = sum(abs(inter(s.g, f['g']) - f['w'] * f['d']) > .002 for f in F)
        c['입구 막힘'] = sum(inter(f['g'], s.keep[0][1]) > 1e-6 for f in F)
        c['남의 문 앞 막음'] = sum(inter(f['g'], k) > 1e-6 for _, k in s.keep[1:] for f in F)
        back = {'nurse', 'wash', 'cart', 'wall'}; g_ = []
        for i, a in enumerate(F):
            for b in F[i + 1:]:
                if (a['grp'] in back or a.get('bk')) and (b['grp'] in back or b.get('bk')) and a['fx'] * b['fx'] + a['fy'] * b['fy'] > -.5 and 'wall' not in (a['grp'], b['grp']): continue
                v = gap(a['g'], b['g'])
                if v > .45: g_.append(v)
                if .45 < v < 1.19: s.nar.append((a['no'] + a['t'], b['no'] + b['t'], round(v, 2)))
        c['1.2 m 안 되는 틈'] = sum(v < 1.19 for v in g_); c['가장 좁은 집기 사이 m'] = round(min(g_), 2) if g_ else None
        # 바닥 0.02 m 칸: 벽·집기에서 0.6 m(길 폭 1.2) / 0.75 m(유모차 도는 원 1.5) 떨어진 곳이 문에서 이어지나
        e = .02; xs = [p[0] for p in s.g]; ys = [p[1] for p in s.g]; x0, y0 = min(xs) - .2, min(ys) - .2
        px = lambda r: np.round((np.array(r) - (x0, y0)) / e * 256).astype(np.int32)
        m = np.zeros((int((max(ys) - y0 + .2) / e) + 1, int((max(xs) - x0 + .2) / e) + 1), np.uint8)
        cv2.fillPoly(m, [px(s.g)], 1, shift=8)
        for f in F:
            if f['t'] != '놀이매트': cv2.fillPoly(m, [px(f['g'])], 0, shift=8)
        for f in F:
            if f['t'] == '놀이매트': cv2.fillPoly(m, [px(f['g'])], 0, shift=8)   # 매트 위는 길로 안 침
        s.dt = dt = cv2.distanceTransform(m, cv2.DIST_L2, cv2.DIST_MASK_PRECISE) * e
        P = lambda x, y: (int(round((y - y0) / e)), int(round((x - x0) / e)))
        def comp(r):
            n, lb = cv2.connectedComponents((dt >= r).astype(np.uint8)); a, b = P(s.door['x'] + s.nx * .8, s.door['y'] + s.ny * .8); k = int(.3 / e)
            w = lb[max(0, a - k):a + k, max(0, b - k):b + k]; v = w[w > 0]
            return lb == np.bincount(v).argmax() if len(v) else np.zeros_like(lb, bool)
        near = lambda M, x, y, r: (lambda a, b, k: M[max(0, a - k):a + k + 1, max(0, b - k):b + k + 1].any())(*P(x, y), int(r / e))
        M6, M75 = comp(.59), comp(.74); s.M6 = M6           # 칸 크기 오차 1 cm 빼고 봄
        ap = lambda f, r: (f['x'] + f['fx'] * (f['d'] / 2 + r) - f['fy'] * f.get('off', 0), f['y'] + f['fy'] * (f['d'] / 2 + r) + f['fx'] * f.get('off', 0))
        bad = [f for f in F if f['t'] != '가림벽' and not near(M6, *ap(f, .62), .12)]
        c['1.2 m 길로 못 닿음'] = len(bad)
        s.turn = [f['no'] + f['t'] for f in F if f['t'] != '가림벽' and not near(M75, *ap(f, .77), .30)]
        c['유모차 도는 원(지름 1.5 m)이 못 가는 집기'] = len(s.turn)
        c['남의 문까지 1.2 m 길 없음'] = sum(not near(M6, *(np.mean(k, axis=0)), .65) for _, k in s.keep[1:])
        c['바닥 차지 %'] = round(100 * sum(f['w'] * f['d'] for f in F) / area(s.g)); s.bad = bad
        return c
    def seen(s):
        """문을 다 열어도 문틀에서 보이는 것(벽·가림벽에 안 막힌 눈길) 수: 수유칸·기저귀갈이대."""
        d = s.door; scr = [f['g'] for f in s.fx if f['t'] == '가림벽']; n = 0
        eds = list(zip(s.g, s.g[1:] + s.g[:1])) + [e for r in scr for e in zip(r, r[1:] + r[:1])]
        for t in np.linspace(-.5, .5, 41):
            p = (d['x'] + s.ux * d['w'] * t + s.nx * .02, d['y'] + s.uy * d['w'] * t + s.ny * .02)
            for f in s.fx:
                if f['grp'] not in ('nurse', 'wash') or f['t'].startswith('손'): continue
                cx, cy = f['x'], f['y']
                for a in np.linspace(-.49, .49, 9):
                    for b in np.linspace(-.49, .49, 9):
                        q = (cx - f['fy'] * f['w'] * a + f['fx'] * f['d'] * b, cy + f['fx'] * f['w'] * a + f['fy'] * f['d'] * b)
                        n += not any(crosses(p, q, *e) for e in eds)
        return n

def furnish(N, E, W, yb):
    # ① 수유실: 문 → 짧은 길 → 가림벽 뒤. 서쪽 벽 한 줄 = 손 씻는 대 + 갈이대 2, 남쪽 벽 = 수유 칸 3
    N.put('가림벽', XW - 3.2 / 2, -5.0, 0, 1, '문에서 안이 안 보이게')
    N.put('손씻는대·정수기', 31.55 + .275, -3.2 - .65, 1, 0, '서쪽 벽')
    for i in range(2): N.put('기저귀갈이대', 31.9, -3.2 - 1.3 - .5 - i, 1, 0, '서쪽 벽(밑에 쓰레기통)')
    N.put('넓은수유칸', 31.55 + 1.1, yb + 1.45 / 2, 0, 1, '남쪽 벽, 커튼 + 1인 의자, 들어가는 곳 = 동쪽 반'); N.fx[-1]['off'] = -.5
    for i in range(2): N.put('수유칸', 33.75 + .8 + 1.6 * i, yb + 1.45 / 2, 0, 1, '남쪽 벽, 커튼 + 1인 의자')
    # ② 가족 휴게실(가운데, 6F-41)
    for x in (36.2, 39.2, 42.2): E.back('소파세트', x, -11.9, (x - 40) * -.09, 1, '바깥벽')
    for y in (-4.75, -7.9): E.put('4인탁자', 40.5, y, 0, 1, '가운데')
    for i in range(4): E.put('유모차자리', XW + .55, -4.2 - .75 * i, 1, 0, '수유실 벽 옆 줄')
    n = (-.99, -.14)
    E.back('앉는자리', 44.95, -2.9, -1, 0, '동쪽 벽'); E.back('앉는자리', 44.95, -9.2, -1, 0, '동쪽 벽')   # 동쪽 벽 = x 44.95 곧은 벽(광수 12/18 21:36 사선 → 90°)
    for i in range(2): E.back('낮은책장', 33.5 + .95 * i, yb, 0, -1, '수유실 벽')   # 서쪽 계단 뒤 통로(6F-38) 앞 1.3 m 비움 → 동쪽으로 0.9 m(광수 12/18 17:42)
    # ③ 가족 휴게실·서쪽 칸(6F-37): 벽 = 북서 벽(패밀리 라운지 쪽), 바깥벽, 계단 벽
    #   북서 벽 = 옛 사선(41.5°) → 가로 벽 y 2.8 + 세로 벽 x 20.71(광수 12/18 21:36 '사각 90도', 재조립.py square46)
    for x in (13.7, 16.4, 19.1): W.back('소파세트', x, 2.8, 0, -1, '북쪽 벽')
    W.put('놀이매트', *TB_MAT, 0, 1, '가운데(신 벗는 자리, 길로 안 침)')
    W.put('4인탁자', *TB, 0, -1, '가운데')
    for x, y in W_OUTER:
        W.back('앉는자리' if x < 20 else '소파세트', x, y, *((.7, .72) if x < 18 else (.58, .81) if x < 21 else (.44, .9)), '바깥벽')
    for i in range(4): W.put('유모차자리', 24.5 - .55, .75 - .75 * i, -1, 0, '화장실 벽 옆 줄')
    for i in range(3): W.back('낮은책장', 25.1 + .95 * i, -3.4, 0, -1, '화장실 벽')
    W.back('앉는자리', 27.75, -6.9, -1, 0, '계단 벽')
    for R in (N, E, W):
        for i, f in enumerate(R.fx): f['no'] = f'F{i + 1:02d}'

def fj(f):
    o = {'번호': f['no'], '집기': f['t'], '쓰임': LABG[f['grp']], '자리': f['label'], 'x': round(f['x'], 2), 'y': round(f['y'], 2), 'X': round(260 + f['x'], 2), 'Z': round(18 - f['y'], 2),
         '가로': f['w'], '깊이': f['d'], '높이': f['h'], '앞면각도': round(math.degrees(math.atan2(f['fy'], f['fx'])), 1), 'rotY': round(math.atan2(f['fx'], -f['fy']), 4),
         '크기근거': f['src'], '자리근거': '계산(이 도면에 놓음)'}
    if f['cap']: o['놓는 것'] = f['cap']
    return o
def rj(R, c):
    cnt, gd = {}, {}
    for f in R.fx:
        cnt[f['t']] = cnt.get(f['t'], 0) + 1
        for k, v in f['cap'].items(): gd[k] = gd.get(k, 0) + v
    return {'id': R.id, '이름': R.name, '종류': '편의시설', '넓이': round(area(R.g), 1), '주입구': {'x': round(R.door['x'], 2), 'y': round(R.door['y'], 2), '폭': R.door['w']},
            '집기수': cnt, '놓는것수': gd, '검사': c, '집기': [fj(f) for f in R.fx]}

# ───── 그림 (재조립.py·매장집기.py 그림과 같은 색·크기)
COL = dict(void='#bdbdbd', shop='#f6c89f', service='#b9e4b0', staff='#c7c7e8', store='#d9d2b6', hall='#ffd75e', wc='#7fc9cf', shaft='#bbb')
CK = dict(stair='#4a4a4a', vest='#8a8a8a', ev='#2f2f2f', wc='#7fc9cf', esc='#c94f4f', shaft='#9a9a9a', hall='#ffd75e')
GC = {'벽 집기': '#5a5a5a', '가운데(높이 1.35 m 안팎)': '#3d6fb6', '낮은 평대': '#6fc4d6', '피팅룸': '#8e6bbf', '계산대': '#d0393b', '쇼윈도 마네킹': '#2e9d55', '체험·상담·장면': '#e08a2c', '창고칸': '#a08a5a'}
def pg(ax, polys, **k):
    vs, cs = [], []
    for p in polys:
        for i, r in enumerate(p):
            c = op(r)
            if (sarea(c) > 0) != (i == 0): c = c[::-1]
            vs += c + [c[0]]; cs += [MPath.MOVETO] + [MPath.LINETO] * (len(c) - 1) + [MPath.CLOSEPOLY]
    if vs: ax.add_patch(PathPatch(MPath(vs, cs), **k))
def mid(polys):                     # 방 안쪽 가장 넓은 자리
    r = op(max(polys, key=lambda p: area(op(p[0])))[0]); xs, ys = [p[0] for p in r], [p[1] for p in r]; best = None
    for x in np.linspace(min(xs), max(xs), 41)[1:-1]:
        for y in np.linspace(min(ys), max(ys), 41)[1:-1]:
            if inside((x, y), r):
                v = min(edist((x, y), r), 4) - .02 * math.dist((x, y), np.mean(r, axis=0))
                if best is None or v > best[0]: best = (v, x, y)
    return best[1:] if best else tuple(np.mean(r, axis=0))
F1 = json.load(open(os.path.join(A19, 'floor-1F.json'), encoding='utf-8'))
PLATE = [[[(X - 260, 18 - Z) for X, Z in F1['perimeter199']]]]
COURT = [[[(40 - 20 * math.cos(i * math.pi / 80), 14 - 10 * math.sin(i * math.pi / 80)) for i in range(81)] + [(60, 59), (58, 61.5), (55, 62), (25, 62), (22, 61.5), (20, 59)]]]
def skdoors(SK):
    out = []
    for d in F1['doors']:
        t = 'wc' if d[4] == 'slide' and len(d) > 5 and str(d[5]).startswith('wc') else d[4]
        p = (d[0] - 260, 18 - d[1])
        on = [s['kind'] for s in SK if inside(p, op(s['poly'][0][0])) or edist(p, op(s['poly'][0][0])) < .2]
        if t in ('ev', 'fire', 'wc') and on and not (t == 'fire' and on == ['stair']): out.append(p)
    return out
def arc(ax, d, col):
    L = math.hypot(d['dx'], d['dy']) or 1; ux, uy = d['dx'] / L, d['dy'] / L; w = max(.8, d['w']); h = d['w'] / 2
    ax.plot([d['x'] - ux * h, d['x'] + ux * h], [d['y'] - uy * h, d['y'] + uy * h], color='white', lw=2.2, zorder=9)
    a = math.degrees(math.atan2(uy, ux)); o = (d['x'] - ux * w / 2, d['y'] - uy * w / 2)
    ax.add_patch(Arc(o, 2 * w, 2 * w, theta1=a - 90, theta2=a, color=col, lw=.6, zorder=10)); ax.add_patch(Arc(o, 2 * w, 2 * w, theta1=a, theta2=a + 90, color=col, lw=.3, ls=':', zorder=10))
def skel(ax, SK, lab):
    for s in SK:
        pg(ax, s['poly'], fc=CK.get(s['kind'], '#999'), ec='k', lw=.5, zorder=3); r = op(s['poly'][0][0]); x0, x1 = min(p[0] for p in r), max(p[0] for p in r); y0, y1 = min(p[1] for p in r), max(p[1] for p in r)
        if lab:
            t = s['name']
            for a, b in (('고객 ', ''), ('설비·배관 샤프트', '샤프트'), ('장애인·가족 겸용 화장실', '장애인WC'), ('비상 승강장', '비상\n승강장'), (' 화장실', '\n화장실'), ('에스컬레이터', '에스컬'), ('서쪽 EV 홀', 'EV\n홀'), ('동쪽 EV 홀', 'EV\n홀')): t = t.replace(a, b)
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, t[:12], fontsize=5.8, ha='center', va='center', color='w' if s['kind'] in ('stair', 'ev', 'esc', 'vest') else '#222', zorder=6, clip_on=True)
        if s['kind'] == 'esc':
            for xx, up in ((x0 + 1, 1), (x1 - 1, -1)): ax.add_patch(FancyArrow(xx, y0 + 2 if up > 0 else y1 - 2, 0, up * (y1 - y0 - 4), width=.15, head_width=.9, head_length=1.2, color='w', zorder=7))
    for x, y in skdoors(SK): ax.plot([x], [y], marker='s', ms=2.2, color='#0a7', zorder=8)
def esc_keep(ax, SK):
    for s in SK:
        if s['kind'] != 'esc': continue
        r = op(s['poly'][0][0]); x0, x1 = min(p[0] for p in r), max(p[0] for p in r); y0, y1 = min(p[1] for p in r), max(p[1] for p in r)
        for a, b in ((y0 - 3, y0), (y1, y1 + 3)): pg(ax, [[[(x0, a), (x1, a), (x1, b), (x0, b)]]], fc='none', ec='#c94f4f', lw=.6, ls='--', zorder=4)
def plan_fig(P, path):
    Z, SK = P['zones'], P['skeleton']; fig, ax = plt.subplots(figsize=(10, 12))
    pg(ax, PLATE, fc='#fff6d8', ec='k', lw=1.2, zorder=1); pg(ax, P['corridor'], fc='#ffe9a8', ec='none', zorder=1.5)
    pg(ax, COURT, fc='#e8e8e8', ec='#666', lw=.8, hatch='//', zorder=2); esc_keep(ax, SK)
    def zones(a_, big):
        for z in Z:
            pg(a_, z['poly'], fc=COL.get(z['kind'], '#ddd'), ec='#333', lw=.6, zorder=3); c = mid(z['poly']); A = z['area']
            if big and A >= 15:
                nm = z['name'].split('(')[0] if len(z['name']) > 9 else z['name']
                if len(nm) > 6 and A < 120: nm = nm.replace(' ', '\n', 1).replace('·', '·\n', 1) if A < 60 else nm.replace(' ', '\n', 1)
                if z['name'] == WEST: nm = '가족 휴게실\n·서쪽 칸'
                a_.text(*c, f"{z['id'][-2:]}\n{nm}\n{A:.0f}㎡", ha='center', va='center', fontsize=7 if A > 60 else 5.5, zorder=6)
            elif big and A >= 1.5 and z['kind'] != 'void': a_.text(*c, z['id'][-2:], ha='center', va='center', fontsize=7.5, fontweight='bold', zorder=6, bbox=dict(boxstyle='round,pad=0.1', fc='white', ec='none', alpha=.75))
            elif not big and 3.5 < c[0] < 15.5 and 61 < c[1] < 75 and z['kind'] != 'void': a_.text(*c, f"{z['id'][-2:]} {z['name'].split('(')[0][:7]}", fontsize=6, ha='center', va='center', zorder=6, bbox=dict(boxstyle='round,pad=0.1', fc='white', ec='none', alpha=.8))
            if z['door']: arc(a_, z['door'], '#c00' if z['via'] == '손님 복도' else '#55a')
            if big and z.get('sign'): g = z['sign']; a_.plot([g['x0'], g['x1']], [g['y0'], g['y1']], color='#1d2b6b', lw=2.4, solid_capstyle='butt', zorder=9.5)
            if big and z['kind'] not in ('store', 'staff', 'void'):
                q = [p for pp in z['poly'] for p in pp[0]]; x0, x1, y0 = min(p[0] for p in q), max(p[0] for p in q), min(p[1] for p in q)
                if x1 - x0 > 5: a_.text((x0 + x1) / 2, y0 + .5, f'{x1 - x0:.1f}', fontsize=5, ha='center', color='#555', zorder=7)
            if '직원 뒷방' in z['name'] or '직원 통로' in z['name']: pg(a_, z['poly'], fc='none', ec='#333', lw=1.4, zorder=4)
    zones(ax, True); skel(ax, SK, True)
    q = PLATE[0][0]; x0, x1 = min(p[0] for p in q), max(p[0] for p in q); y0, y1 = min(p[1] for p in q), max(p[1] for p in q)
    ax.annotate('', (x0, y0 - 3), (x1, y0 - 3), arrowprops=dict(arrowstyle='<->', lw=.6)); ax.text((x0 + x1) / 2, y0 - 4.6, f'{x1 - x0:.1f} m', ha='center', fontsize=7)
    ax.annotate('', (x1 + 2.5, y0), (x1 + 2.5, y1), arrowprops=dict(arrowstyle='<->', lw=.6)); ax.text(x1 + 3.3, (y0 + y1) / 2, f'{y1 - y0:.1f} m', rotation=90, va='center', fontsize=7)
    ia = ax.inset_axes([24, 22, 32, 32], transform=ax.transData); pg(ia, PLATE, fc='#fff6d8', ec='k', lw=1); pg(ia, P['corridor'], fc='#ffe9a8', ec='none', zorder=1.5); zones(ia, False); skel(ia, SK, True)
    ia.set_xlim(3.5, 15.5); ia.set_ylim(61.5, 73.5); ia.set_aspect('equal'); ia.set_xticks([]); ia.set_yticks([]); ia.set_title('북서 구석 확대 (동쪽은 좌우 같음)', fontsize=8)
    yb = y0 - 9; ax.set_xlim(-4, 86); ax.set_ylim(yb - 3, 84); ax.set_aspect('equal'); ax.axis('off'); ax.set_title(f"6F 새 평면 · 공간 번호 — {P['name']} (1층 19.10 뼈대에 옛 6F 매장 옮김)", fontsize=11)
    ax.text(-3, yb + .5, '노랑 = 손님 복도 · 빨간 호 = 손님 문 · 파란 호 = 직원 문 · 초록 점 = 1층과 같은 EV·계단·화장실 문\n빨간 점선 = 에스컬 앞 3 m 비움 · 흰 화살표 = 에스컬 오르내림 · 위 = 북쪽 · 큰 숫자 = 공간 번호(점검표의 번호표) · 매장 아래 작은 회색 숫자 = 매장 폭 m\n남색 굵은 선 = 간판(주 입구 위)', fontsize=7.5, va='top', linespacing=1.5)
    fig.savefig(path, dpi=130, bbox_inches='tight'); plt.close(fig)
def before_after(P, path):
    O = json.load(open(os.path.join(A19, 'floor-6F.json'), encoding='utf-8')); SK = P['skeleton']; fig, axs = plt.subplots(1, 2, figsize=(16, 9.5))
    hd = lambda a, b: max([edist(p, b) for p in a] + [edist(p, a) for p in b]); moved = [c[3] for c in O['cores'] if not any(hd(op(c[3]), op(s['poly'][0][0])) <= .1 for s in SK)]
    for ax, w in zip(axs, ('전 (옛 위층 뼈대)', '후 (1층 줄에 맞춤 + 수유실 나눔)')):
        pg(ax, PLATE, fc='#fff6d8', ec='k', lw=1, zorder=1); pg(ax, COURT, fc='#e8e8e8', ec='#666', lw=.6, hatch='//', zorder=2); old = w[0] == '전'
        if not old: pg(ax, P['corridor'], fc='#ffe9a8', ec='none', zorder=1.5)
        for k, n, pl in ([(z[0], z[1], [z[2]]) for z in O['zones']] if old else [(z['kind'], z['name'], z['poly']) for z in P['zones']]):
            pg(ax, pl, fc=COL.get(k, '#ddd'), ec='#333', lw=.5, zorder=3)
            if sum(area(op(p[0])) for p in pl) >= 25 and k != 'void': ax.text(*mid(pl), '수유실' if n == '수유실·기저귀 교환' and not old else '창고' if n.startswith('창고(') else n[:7], fontsize=7, ha='center', zorder=9)
        if old:
            for c in O['cores']: pg(ax, [[c[3]]], fc=CK.get(c[0], '#999'), ec='k', lw=.4, zorder=4)
        else: skel(ax, SK, False)
        for r in moved: pg(ax, [[r]], fc='none', ec='#e00', lw=1.1, ls='--', zorder=8)
        ax.set_title('6F ' + w, fontsize=11); ax.set_xlim(-4, 84); ax.set_ylim(-15, 82); ax.set_aspect('equal'); ax.axis('off')
    fig.text(.5, .02, '빨간 점선 = 옛 위층 뼈대 중 1층과 안 맞던 것(옮기거나 없앰)', ha='center', fontsize=9); fig.savefig(path, dpi=110, bbox_inches='tight'); plt.close(fig)

def shop_geo(P, J):                 # 손님 매장 모양(한 층 안 나눈 두 매장은 매장집기.py split_side와 같은 곧은 선)
    Zs = {z['id']: z for z in P['zones']}; out = []
    for s in J['매장']:
        zid = s['id'].replace('·안', ''); z = Zs[zid]; g = op(max(z['poly'], key=lambda p: area(op(p[0])))[0]); mates = [t for t in J['매장'] if t['id'].replace('·안', '') == zid]
        if len(mates) == 2:
            d = z['door']; L = math.hypot(d['dx'], d['dy']); u = (d['dx'] / L, d['dy'] / L); pr = [p[0] * u[0] + p[1] * u[1] for p in g]; tgt = next(t for t in mates if '안' in t['id'])['넓이']
            lo, hi = min(pr), max(pr); dp = d['x'] * u[0] + d['y'] * u[1]; side = 1 if dp - lo < hi - dp else -1
            cut = lambda c, sg: clip(g, (c * u[0], c * u[1]), (c * u[0] + sg * u[1], c * u[1] - sg * u[0]))   # sg=1: u 큰 쪽
            a, b = lo, hi
            for _ in range(50):
                c = (a + b) / 2
                if (area(cut(c, side)) > tgt) == (side == 1): a = c
                else: b = c
            g = cut(c, side if '안' in s['id'] else -side)
        m = s['주입구']; p = (m['x'], m['y']); e = min(zip(g, g[1:] + g[:1]), key=lambda e: (pseg(p, *e) > .02, -math.dist(*e)) if pseg(p, *e) < .05 else (2, pseg(p, *e)))
        d = dict(x=p[0], y=p[1], w=m['폭'], dx=e[1][0] - e[0][0], dy=e[1][1] - e[0][1]); out.append((s, g, d))
    return out
def draw_shop(ax, s, g, d, nums, big):
    real = s.get('실제브랜드'); svc = s['종류'] == '편의시설'
    pg(ax, [[g]], fc='#e6f5e2' if svc else '#fde2c8' if real else '#fbf3e3', ec='#333', lw=.8, zorder=2); ux, uy, nx, ny = door_in(d, g); kd = 2.0 if s['넓이'] >= 60 else 1.4
    if nums or not svc or True: pg(ax, [[rect(d['x'] + nx * kd / 2, d['y'] + ny * kd / 2, nx, ny, d['w'] + .6, kd)]], fc='none', ec='#c00', lw=.4, ls=':', zorder=3)
    for f in s['집기']:
        a = math.radians(f['앞면각도']); fx, fy = math.cos(a), math.sin(a); x, y = f['x'], f['y']
        if '뒤 직원 길' in f: o = f['깊이'] / 2 + .45; pg(ax, [[rect(x - fx * o, y - fy * o, fx, fy, f['가로'], .9)]], fc='#eeeeee', ec='#bbb', lw=.3, hatch='...', zorder=3)
        c = GC.get(f['쓰임']) or next(COLG[k] for k, v in LABG.items() if v == f['쓰임']); pg(ax, [[rect(x, y, fx, fy, f['가로'], f['깊이'])]], fc=c, ec='k', lw=.25, zorder=4, alpha=.9)
        if nums: ax.text(x, y, f['번호'][1:], fontsize=5 if svc else 3.2, ha='center', va='center', color='w', zorder=5, clip_on=True)
        if f['집기'] != '가림벽': ax.plot([x + fx * f['깊이'] / 2], [y + fy * f['깊이'] / 2], marker='.', ms=1.2, color='#ff0', zorder=5)
    ax.plot([d['x'] - ux * d['w'] / 2, d['x'] + ux * d['w'] / 2], [d['y'] - uy * d['w'] / 2, d['y'] + uy * d['w'] / 2], color='#0a0', lw=2.4, zorder=6, solid_capstyle='butt')
    if big: ax.text(*mid([[g]]), s['이름'].replace('·서쪽', '\n·서쪽'), fontsize=9 if real else 6, ha='center', va='center', zorder=8, weight='bold' if real else 'normal', bbox=dict(fc='#fff' if real else '#ffffffaa', ec='#c00' if real else 'none', lw=.8, pad=1.2))
def overview(P, G, J, path):
    fig, ax = plt.subplots(figsize=(9, 11.5)); pg(ax, PLATE, fc='#fff6d8', ec='k', lw=1.2, zorder=1); pg(ax, COURT, fc='#fff', ec='k', lw=.8, zorder=1.2); pg(ax, P['corridor'], fc='#ffe9a8', ec='none', zorder=1.5)
    for z in P['zones']:
        if z['kind'] != 'shop': pg(ax, z['poly'], fc=COL.get(z['kind'], '#ddd'), ec='#666', lw=.4, zorder=2)
    for s in P['skeleton']: pg(ax, s['poly'], fc=CK.get(s['kind'], '#999'), ec='k', lw=.4, zorder=3)
    for s, g, d in G: draw_shop(ax, s, g, d, False, True)
    T, V = J['합계'], J['편의시설합계']; ax.set_title(f"6F 매장·집기 한눈 — 손님 매장 {T['매장']}곳 · 집기 {T['집기']}개 · 실제 브랜드 {sum(s['실제브랜드'] for s in J['매장'])}곳(빨간 테두리)\n+ 수유실·가족 휴게실 {V['방']}곳 · 집기 {V['집기']}개", fontsize=11)
    ax.legend(handles=[Patch(fc=c, label=k) for k, c in GC.items()] + [Patch(fc='#0a0', label='주 입구')] + [Patch(fc=COLG[k], label='(휴게) ' + LABG[k]) for k in COLG], loc='lower left', fontsize=6, ncol=3, framealpha=.9)
    ax.set_aspect('equal'); ax.axis('off'); ax.set_xlim(3, 77); ax.set_ylim(-18.5, 79); fig.tight_layout(); fig.savefig(path, dpi=170); plt.close(fig)
def sheet(P, G, path):
    n = len(G); rows = math.ceil(n / 4); fig, axs = plt.subplots(rows, 4, figsize=(16.8, rows * 4.4)); axs = axs.reshape(-1)
    for ax, (s, g, d) in zip(axs, G):
        pg(ax, P['corridor'], fc='#ffe9a8', ec='none', zorder=1); draw_shop(ax, s, g, d, True, False); xs, ys = [p[0] for p in g], [p[1] for p in g]
        ax.set_xlim(min(xs) - 1, max(xs) + 1); ax.set_ylim(min(ys) - 1, max(ys) + 1); ax.set_aspect('equal'); ax.tick_params(labelsize=5)
        ax.set_title(f"{s['id']} {s['이름']}\n{s['넓이']:.0f}㎡ · 집기 {len(s['집기'])} · 바닥 {s['검사']['바닥 차지 %']}%", fontsize=8, color='#c00' if s.get('실제브랜드') else 'k')
    for ax in axs[n:]: ax.axis('off')
    fig.suptitle('6F 매장별 집기 그림 (숫자 = 집기 번호 F, 표와 같음 · 노란 점 = 앞면 · 초록 굵은 선 = 주 입구 · 점선 = 입구 앞 비움)', fontsize=10); fig.tight_layout(rect=(0, 0, 1, .97)); fig.savefig(path, dpi=150); plt.close(fig)
def south(P, G, path, title):       # 남쪽만 크게(전후 비교용)
    fig, ax = plt.subplots(figsize=(13, 8.6)); pg(ax, PLATE, fc='#fff', ec='k', lw=1.4, zorder=1); pg(ax, P['corridor'], fc='#ffe9a8', ec='none', zorder=1.5); pg(ax, COURT, fc='#e8e8e8', ec='#666', hatch='//', lw=.6, zorder=2)
    for z in P['zones']:
        pg(ax, z['poly'], fc=COL.get(z['kind'], '#ddd'), ec='#333', lw=.9, zorder=2); c = mid(z['poly'])
        if z['door']: arc(ax, z['door'], '#c00' if z['via'] == '손님 복도' else '#55a')
        if 12 < c[0] < 56 and c[1] < 7 and z['kind'] != 'void' and not any(s['id'] == z['id'] for s, _, _ in G): ax.text(*c, f"{z['id']}\n{z['name'].replace('(', chr(10) + '(')}\n{z['area']:.1f}㎡", fontsize=8, ha='center', va='center', zorder=12)
    skel(ax, P['skeleton'], True)
    for s, g, d in G:
        draw_shop(ax, s, g, d, False, False)
        for f in s['집기']:
            t = f['집기'].replace('·', '\n').replace('유모차자리', '유모차').replace('기저귀갈이대', '갈이대'); r = f['앞면각도'] - 90; r = (r + 90) % 180 - 90
            if f['집기'] != '가림벽': ax.text(f['x'], f['y'], t, fontsize=5.5 if f['집기'] not in ('낮은책장', '유모차자리') else 4.3, rotation=r, ha='center', va='center', color='w', zorder=13)
    if G: ax.text(17.2, -8.6, f"6F-37 {WEST} {G[2][0]['넓이']}㎡", fontsize=9, ha='center', weight='bold'); ax.text(43.5, -13.3, f"6F-41 {OWN} {G[1][0]['넓이']}㎡", fontsize=9, ha='center', weight='bold'); ax.annotate(f"6F-36 수유실·기저귀 교환 {G[0][0]['넓이']:.1f}㎡", (35.9, -1.6), (31, 3.0), fontsize=9, weight='bold', zorder=14, arrowprops=dict(arrowstyle='->', lw=1)); ax.annotate('가림벽', (35, -5), (45.3, -13.9 + 11.2), fontsize=8, zorder=14, arrowprops=dict(arrowstyle='->', lw=.8))
    ax.set_xlim(12, 50); ax.set_ylim(-14, 8); ax.set_aspect('equal'); ax.axis('off'); ax.set_title(title, fontsize=12); fig.tight_layout(); fig.savefig(path, dpi=130); plt.close(fig)

def main():
    pj, jj = os.path.join(D, 'plan_6F.json'), os.path.join(D, '집기_6F.json')
    DOC = json.load(open(pj, encoding='utf-8')); P = DOC['plan']; Z = {z['id']: z for z in P['zones']}; J = json.load(open(jj, encoding='utf-8'))
    if '6F-41' in Z: sys.exit('이미 나눈 파일 — 재조립.py 6F, 매장집기.py 6F를 먼저 돌려 새로 쓴 뒤 실행')
    old = json.loads(json.dumps(P)); z36, z37 = Z['6F-36'], Z['6F-37']; a0 = area(op(z36['poly'][0][0])); d36 = z36['door']; sg36 = z36['sign']
    if len(sys.argv) > 1: south(old, [], os.path.join(sys.argv[1], '6F_남쪽_전.png'), '6F 남쪽 — 전 (수유실 한 이름으로 126㎡ + 120㎡)')
    rn, rl, yb = split(z36['poly'][0][0]); R_ = lambda r: [[[[round(x, 3), round(y, 3)] for x, y in r + r[:1]]]]
    # 수유실 문: 복도 쪽 벽 하나, 폭 1.2 m(추정). 벽 점 위
    e = next((a, b) for a, b in zip(rn, rn[1:]) if a[0] < 35.70 <= b[0] and a[1] > -3); t = (35.70 - e[0][0]) / (e[1][0] - e[0][0]); dy = e[0][1] + t * (e[1][1] - e[0][1])
    door = dict(x=35.70, y=dy, w=1.2, dx=e[1][0] - e[0][0], dy=e[1][1] - e[0][1]); ux, uy, nx, ny = door_in(door, rn); c = (door['x'] + nx * .35, door['y'] + ny * .35); h = .85
    sign = dict(x0=round(c[0] - ux * h, 2), y0=round(c[1] - uy * h, 2), x1=round(c[0] + ux * h, 2), y1=round(c[1] + uy * h, 2), 자리=sg36['자리'])
    z36.update(name='수유실·기저귀 교환', area=round(area(rn), 1), poly=R_(rn), door=door, sign=sign)
    z41 = dict(id='6F-41', kind='service', name=OWN, area=round(area(rl), 1), poly=R_(rl), door=d36, via='손님 복도', sign=sg36, split_of='6F-36'); P['zones'].append(z41)
    z37['name'] = WEST; nm = '창고(수유실·기저귀 교환)'
    assert Z['6F-38']['kind'] == 'passage' and Z['6F-38']['name'] == '수유실·기저귀 교환 매장 안 통로(서쪽 칸과 이음)', '6F-38 통로가 아님 — 재조립.py join_west 확인'
    Z['6F-38']['name'] = f'{OWN} 매장 안 통로(서쪽 칸과 이음)'   # 서쪽 계단 뒤 통로 = 가족 휴게실 ↔ 서쪽 칸(광수 12/18 17:42)
    assert Z['6F-39']['name'] == nm; Z['6F-39']['name'] = f'창고({OWN})'
    new = [f"수유실·기저귀 교환(12/17 나눔): 6F-36 {a0:.1f} ㎡ → 수유실 {area(rn):.1f} ㎡(6F-36, 문 하나 = 가운데 복도, 폭 1.2 m 추정) + 가족 휴게실 {area(rl):.1f} ㎡(새 번호 6F-41, 옛 6F-36 문·간판 자리 그대로)",
           f"수유실·기저귀 교환·서쪽 칸(6F-37, {z37['area']} ㎡): 모양·문 그대로, 이름만 {WEST}", f"창고 6F-39: 모양·문 그대로, 문이 가족 휴게실로 열리므로 이름만 창고({OWN})", f"6F-38(서쪽 계단 뒤 7.8 ㎡) = 창고 → {OWN} 매장 안 통로: {OWN}(6F-41)과 {WEST}(6F-37)을 계단 뒤로 이음(2~5층과 같은 틀, 광수 12/18 17:42)"]
    P['log'] += new
    # 방·집기
    st = [Z['6F-38'], Z['6F-39']]; N, E, W = Room(z36, z36['name'], rn, st), Room(z41, OWN, rl, st), Room(z37, WEST, op(z37['poly'][0][0]), st); furnish(N, E, W, yb)
    RS = (N, E, W); CS = [r.check() for r in RS]; CS[0]['문 밖에서 보이는 수유 칸·갈이대'] = N.seen()
    # 평면 검사: 방끼리 겹침, 안 바뀐 것
    rings = [(z['id'], op(p[0])) for z in P['zones'] for p in z['poly']] + [(s['id'] + ' ' + s['name'], op(p[0])) for s in P['skeleton'] for p in s['poly']]
    ov = 0.0; worst = ('', 0.0)
    for k, r in (('6F-36', rn), ('6F-41', rl), ('6F-37', W.g)):
        for i, q in rings:
            if i == k: continue
            v = over(q, r); ov += v
            if v > worst[1]: worst = (f'{k}·{i}', v)
    cov = sum(over(op(h_), r) for r in (rn, rl, W.g) for h_ in [P['corridor'][0][0]]) - sum(area(r) for r in (rn, rl, W.g))   # 복도 바깥 고리 안이면서 구멍 안 = 복도와 안 겹침
    cor = [op(h_) for h_ in P['corridor'][0]]; corov = sum(over(cor[0], r) - sum(over(h_, r) for h_ in cor[1:]) for r in (rn, rl, W.g))
    oz = {z['id']: z for z in old['zones']}; same = all(Z[i]['poly'] == oz[i]['poly'] and Z[i]['door'] == oz[i]['door'] for i in oz if i != '6F-36') and P['skeleton'] == old['skeleton'] and P['corridor'] == old['corridor'] and all(Z[i] == oz[i] for i in oz if i not in ('6F-36', '6F-37', '6F-38', '6F-39'))
    chk = {'넓이 ㎡': {'옛 6F-36': round(a0, 2), '수유실 6F-36': round(area(rn), 2), '가족 휴게실 6F-41': round(area(rl), 2), '서쪽 칸 6F-37': round(area(W.g), 2), '나눈 뒤 합 - 앞': round(area(rn) + area(rl) - a0, 3)},
           '방·뼈대와 겹친 넓이 ㎡': round(ov, 3), '가장 큰 겹침': [worst[0], round(worst[1], 4)], '복도와 겹친 넓이 ㎡': round(corov, 3), '다른 방·복도·뼈대 좌표 그대로': same,
           '문과 복도 사이 m': round(min(edist((door['x'], door['y']), h_) for h_ in cor), 3), '두 문 사이 m': round(math.dist((door['x'], door['y']), (d36['x'], d36['y'])), 2)}
    # 점검 9(가운데 복도를 봄): 재조립.py faces_court와 같은 식
    q = min(((p, math.dist(p, (door['x'], door['y']))) for a, b in zip(COURT[0][0], COURT[0][0][1:]) for p in [a, b]), key=lambda t: t[1]); cs = (-nx * (q[0][0] - door['x']) - ny * (q[0][1] - door['y'])) / q[1]
    chk['수유실 문이 가운데 복도를 봄'] = bool(q[1] <= 9.5 and cs >= .6); c9 = DOC['check']['9']; nshop = sum(z['kind'] in ('shop', 'service') for z in P['zones'])
    c9[1] = re.sub(r'손님 매장 \d+곳', f'손님 매장 {nshop}곳', c9[1]); c9[0] = bool(c9[0] and chk['수유실 문이 가운데 복도를 봄'])
    print(json.dumps(chk, ensure_ascii=False, indent=1))
    for r, c in zip(RS, CS): print(r.id, r.name, round(area(r.g), 1), '집기', len(r.fx), c, [f['no'] + f['t'] for f in r.bad], r.nar, r.turn)
    zero = ('겹침', '방 밖으로 나감', '입구 막힘', '남의 문 앞 막음', '1.2 m 안 되는 틈', '1.2 m 길로 못 닿음', '유모차 도는 원(지름 1.5 m)이 못 가는 집기', '남의 문까지 1.2 m 길 없음', '문 밖에서 보이는 수유 칸·갈이대')
    ok = same and ov < .01 and corov < .01 and c9[0] and all(not c.get(k, 0) for c in CS for k in zero); print('모두 통과' if ok else '★ 안 맞는 것 있음')
    if not ok and '--force' not in sys.argv: sys.exit(1)
    # 쓰기
    json.dump(DOC, open(pj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    J['편의시설'] = [rj(r, c) for r, c in zip(RS, CS)]; V = dict(방=3, 집기=sum(len(r.fx) for r in RS), 놓는것={}, 집기종류={})
    for s in J['편의시설']:
        for a, b in (('놓는것', '놓는것수'), ('집기종류', '집기수')):
            for k, v in s[b].items(): V[a][k] = V[a].get(k, 0) + v
    J['편의시설합계'] = V; J['편의시설검사'] = chk; json.dump(J, open(jj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    md = ['', '## 수유실·가족 휴게실(12/17 나눔, 손님 매장 합계에는 안 넣음)', '', '| 자리 | 방 | ㎡ | 집기 | 바닥 % | 놓은 것 | 집기 사이 가장 좁은 곳 m | 검사 |', '|---|---|---|---|---|---|---|---|']
    for s in J['편의시설']: c = s['검사']; md.append(f"| {s['id']} | {s['이름']} | {s['넓이']} | {len(s['집기'])} | {c['바닥 차지 %']} | " + ', '.join(f'{k} {v}' for k, v in s['집기수'].items()) + f" | {c['가장 좁은 집기 사이 m'] or '-'} | O |")
    md += ['', f"- 검사: 집기 겹침 0 · 방 밖 0 · 문 앞 막음 0 · 1.2 m 길로 못 닿음 0 · 유모차 도는 원 지름 1.5 m(추정 기준)가 못 가는 집기 0 · 문을 다 열어도 보이는 수유 칸·갈이대 0.",
           '- 크기 근거: 갈이대 1.0×0.7·손 씻는 대는 저장소(dept_1f.js·dept_food.js), 매트·소파·탁자는 매장집기.py 추정값, 수유 칸·가림벽·유모차 자리·책장은 추정.',
           '- 3D 때: 수유실 복도 쪽 벽은 유리 말고 막힌 벽, 문은 닫힘이 기본.', '', '| 자리 | F | 집기 | 어디 | x | y | 가로×깊이×높이 | 앞면° | 크기 근거 |', '|---|---|---|---|---|---|---|---|---|']
    md += [f"| {s['id']} | {f['번호']} | {f['집기']} | {f['자리']} | {f['x']} | {f['y']} | {f['가로']}×{f['깊이']}×{f['높이']} | {f['앞면각도']} | {f['크기근거']} |" for s in J['편의시설'] for f in s['집기']]
    p = os.path.join(D, '집기_6F.md'); t = open(p, encoding='utf-8').read().split('\n## 수유실·가족 휴게실(')[0].rstrip('\n'); open(p, 'w', encoding='utf-8').write(t + '\n' + '\n'.join(md) + '\n')
    p = os.path.join(D, '6F_점검표.md'); t = open(p, encoding='utf-8').read(); n = len(P['zones'])
    t = re.sub(r'방 \d+곳 ·', f'방 {n}곳 ·', t, count=1); t = re.sub(r'손님 매장 \d+곳 모두', f'손님 매장 {nshop}곳 모두', t)
    for i in ('6F-36', '6F-37', '6F-38', '6F-39'): t = re.sub(rf'^\| {i} \|.*$', f"| {i} | {Z[i]['name']} | {Z[i]['area']:.1f} | {Z[i]['via']} |", t, flags=re.M)
    t = re.sub(r'^(\| 6F-40 \|.*)$', rf"\1\n| 6F-41 | {OWN} | {z41['area']:.1f} | 손님 복도 |", t, flags=re.M)
    a, b = t.split('\n## 바뀐 것'); i = b.index('\n\n## 다른 눈') if '\n\n## 다른 눈' in b else len(b.rstrip('\n')); b = b[:i].rstrip('\n') + ''.join('\n- ' + l for l in new) + '\n\n'
    open(p, 'w', encoding='utf-8').write(a + '\n## 바뀐 것' + b + open(os.path.join(D, '다른눈.md'), encoding='utf-8').read() + '\n')
    G = shop_geo(P, J); GV = [(s, r.g, r.door) for s, r in zip(J['편의시설'], RS)]
    plan_fig(P, os.path.join(D, '6F_평면_공간번호.png')); before_after(P, os.path.join(D, '6F_전후.png')); overview(P, G + GV, J, os.path.join(D, '6F_매장집기_한눈.png')); sheet(P, G + GV, os.path.join(D, '6F_매장별_집기.png'))
    if len(sys.argv) > 1: south(P, GV, os.path.join(sys.argv[1], '6F_남쪽_후.png'), '6F 남쪽 — 후 (수유실 30㎡ + 가족 휴게실)')
if __name__ == '__main__': main()
