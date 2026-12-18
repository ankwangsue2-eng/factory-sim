# 2~10층 매장 벽선 매끈하게 (소장님계정 12/17, 광수 "11시·1시 매장이 굴곡지고 7시·5시도 튀어나왔다"). 8~10층은 ③만, 11층부터는 안 건드림.
# 까닭: 옛 위층의 홈·부리(옛 EV·계단·사선 에스컬 자리)가 1층 줄로 옮긴 뒤에도 매장 선에 남은 것. 일부러 한 디자인 아님.
# 실행 차례: 재조립.py <층> → 벽선.py <층> → 매장집기.py <층> → (6층만) 수유실_6F.py
#   재조립.py를 다시 돌리면 옛 벽선으로 돌아가니 그 뒤에 꼭 이 파일도 돌릴 것. 이미 고친 파일은 건너뜀.
# 좌표 = 평면 m (x 동+, y 북+), 동쪽 = 서쪽의 거울(x → 80 − x).
import json, math, os, re, sys
ARGS = sys.argv[1:]; sys.argv = ['x']
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import 재조립 as R
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union, linemerge
from shapely.affinity import translate
TAG = '벽선 매끈하게(12/17)'

# ① 둥근 앞벽: (14.5, 24) → (24.5, 3.5) 부드러운 곡선 하나(굽은 반지름 19~39 m). 옛 앞벽보다 복도로 나온 곳 없음, 영화관 둘레까지 3.0 m 이상
def front(n=40):
    L = math.hypot(1, .65); u = (1 / L, -.65 / L); a, b, d = (14.5, 24.0), (14.5, 11.5), (24.5, 3.5); c = (d[0] - 5 * u[0], d[1] - 5 * u[1])
    return [tuple(round((1 - t) ** 3 * a[i] + 3 * t * (1 - t) ** 2 * b[i] + 3 * t * t * (1 - t) * c[i] + t ** 3 * d[i], 3) for i in (0, 1)) for t in [k / n for k in range(n + 1)]]
W = front(); E = [(round(80 - x, 3), y) for x, y in W]
# ② 7시·5시: 장애인 화장실 바깥 면(x 24.5 / 55.5)에서 곧게 올라가 곡선과 만남 → 턱 1.1 m·부리 3.1 m 없어짐, 좌우 같음
OPEN = Polygon(W + [(24.5, -0.2), (55.5, -0.2)] + E[::-1]).buffer(0)
# ③ 11시·1시: 복도 쪽 벽 x 14.5 / 65.5 한 줄, 매장과 직원 뒷방 사이 벽 y 59.6 한 줄
BLK = [dict(side='서', add=box(11.7, 57.5, 14.5, 59.6), cut=box(14.5, 49.0, 17.0, 62.6)), dict(side='동', add=box(65.5, 57.5, 68.3, 59.6), cut=box(63.0, 49.0, 65.5, 62.6))]

MOVE = {'2F-04': 0.5, '3F-04': 0.5, '6F-01': 0.8}   # 주 입구를 벽 따라 조금(m) — 새 벽선에서 집기가 전만큼 들어가는 자리
# ④ 2~7층: 화물 EV 옆 직원 뒷방 북쪽 벽의 0.3 m 뾰족이와 그 옆 둥근 자투리 → 복도로(벽 y 62.6 한 줄, 화물 EV 옆면까지 곧게)
TOP = unary_union([box(8.0, 62.6, 9.2, 63.3), box(70.8, 62.6, 72.0, 63.3)])
LOW = [f'{i}F' for i in range(2, 8)]; FLS = LOW + ['8F', '9F', '10F']

def mp(p): return unary_union([Polygon(q[0], q[1:]) for q in p]).buffer(0)
def tidy(g): return unary_union([p for p in R.parts(g.simplify(1e-6)) if p.geom_type == 'Polygon' and p.area > 0.02])   # 한 줄 위 남는 점만 없앰
def load(f):
    B0 = R.build(f); R.doors(B0)   # 이 층 바닥판·뼈대·중정을 맞춤(8층부터 다름)
    J = json.load(open(os.path.join(H, f, f'plan_{f}.json'), encoding='utf-8')); p = J['plan']; Z = []
    for z in p['zones']:
        o = dict(k=z['kind'], n=z['name'], id=z['id'], g=mp(z['poly']), door=z['door'], via=z['via'], old=None, src=z)
        for a, b in (('split_of', 'split_of'), ('entrance_moved', 'moved9'), ('shape', 'shape'), ('back_door', 'back'), ('back_via', 'back_via')):
            if a in z: o[b] = z[a]
        if z['kind'] == 'kitchen':
            F = z['fixtures']; o['fix'] = dict(sink=Polygon(F['개수대']), hood=Polygon(F['배기_후드']), tap=Point(F['수전']), duct=Point(F['배기_덕트']))
        Z.append(o)
    return J, dict(f=f, name=p['name'], plate=B0['plate'], plate_src=p['plate_src'], zones=Z, cor=mp(p['corridor']), cmp=p['skeleton_compare'], log=p['log'], old=R.J(f), keep=B0['keep'], log9=B0.get('log9'))

def snap(z, d, cor, ends=1.2):
    """문을 새 벽선 위로. 같은 면에서 가장 가까운 자리, 벽 끝·모서리에서 ends m 띄움."""
    e = z['g'].boundary.intersection(cor.buffer(0.02)); ls = [l for l in getattr(e, 'geoms', [e]) if l.geom_type == 'LineString' and l.length > 0.05]
    ls = linemerge(ls); ls = list(getattr(ls, 'geoms', [ls])); pcs = []
    for l in ls:   # 25° 넘는 모서리에서만 끊음(둥근 벽은 한 면)
        c = list(l.coords); cur = [c[0]]
        for i in range(1, len(c)):
            cur.append(c[i])
            if i + 1 < len(c):
                a1 = math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]); a2 = math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0])
                if abs((a2 - a1 + math.pi) % (2 * math.pi) - math.pi) > math.radians(25): pcs.append(LineString(cur)); cur = [c[i]]
        pcs.append(LineString(cur))
    p = Point(d['x'], d['y']); ok = [q for q in pcs if q.length >= d['w'] + 0.2]
    if not ok: print("  문 자리 없음:", z["id"], z["n"], round(d["x"],2), round(d["y"],2))
    out = []
    for q in sorted(ok, key=lambda q: (round(q.distance(p), 1), -q.length)):
        m = min(ends, (q.length - d['w']) / 2); t = min(max(q.project(p), d['w'] / 2 + m), q.length - d['w'] / 2 - m); a, b, c = q.interpolate(t - d['w'] / 2), q.interpolate(t + d['w'] / 2), q.interpolate(t)
        out.append(dict(d, x=c.x, y=c.y, dx=b.x - a.x, dy=b.y - a.y))
    return next((o for o in out if not R.is_shop(z) or R.faces_court(z, o)), out[0])   # 매장 주 입구는 가운데 복도를 보는 면 먼저

def fix(f):
    J, P = load(f); Z = P['zones']; log = []; a0 = {z['id']: z['g'].area for z in Z}; g0 = {z['id']: z['g'] for z in Z}
    if any(l.startswith(TAG) for l in P['log']): print(f, '이미 고침 — 건너뜀'); return None
    free = unary_union([OPEN, TOP] if f in LOW else []).difference(R.SKU).difference(R.COURT) if f in LOW else Polygon(); new = set()
    for z in Z:
        if z['g'].intersection(free).area > 1e-4: z['g'] = z['g'].difference(free); new.add(z['id'])
    for b in BLK:
        shop = max([z for z in Z if R.is_shop(z)], key=lambda z: z['g'].intersection(b['add']).area); st = next(z for z in Z if '직원 뒷방' in z['n'] and f"({b['side']})" in z['n'])
        etc = [z for z in Z if z not in (shop, st) and z['k'] != 'void' and z['g'].intersection(unary_union([b['add'], b['cut']])).area > 1e-4]   # 8~10층 장애인 화장실: 복도 쪽 벽만 같은 줄로
        for z in etc: z['g'] = z['g'].difference(b['cut'])
        add = b['add'].difference(unary_union([z['g'] for z in etc])); shop['g'] = shop['g'].union(add).difference(b['cut']); st['g'] = st['g'].difference(b['add']).difference(b['cut']); new |= {shop['id'], st['id']} | {z['id'] for z in etc}
    for z in Z:
        if z['id'] in new: z['g'] = tidy(z['g']); assert len(R.parts(z['g'])) == 1 or z['k'] in ('void', 'wall'), z['id']
    gone = [z for z in Z if z['id'] in new and z['g'].area < 0.03]; Z[:] = [z for z in Z if z not in gone]   # 없어진 자투리(번호는 비워 둠)
    P['cor'] = tidy(unary_union([P['cor']] + [g0[i] for i in new]).difference(unary_union([z['g'] for z in Z])).buffer(0))
    for z in Z:   # 문: 바뀐 벽에 있던 것만 새 벽 위로
        if z['id'] not in new: continue
        for k in ('door', 'back'):
            d = z.get(k)
            if not d or (k == 'door' and z['k'] == 'kitchen'): continue
            L = math.hypot(d['dx'], d['dy']) or 1; ends = [Point(d['x'] + s * d['dx'] / L * d['w'] / 2, d['y'] + s * d['dy'] / L * d['w'] / 2) for s in (-1, 0, 1)]
            if max(z['g'].boundary.distance(q) for q in ends) < 0.002: continue
            if g0[z['id']].boundary.intersection(P['cor'].buffer(1.5)).distance(ends[1]) > 0.1: continue
            n = snap(z, d, P['cor'], (1.2 if f in LOW else 0.5) if k == 'door' and R.is_shop(z) else 0.1)
            if d.get('slide') and n['dx'] * d['dx'] + n['dy'] * d['dy'] < 0: n.update(dx=-n['dx'], dy=-n['dy'])   # 미닫이 밀리는 쪽 그대로
            if k == 'door' and z['id'] in MOVE: L = math.hypot(n['dx'], n['dy']); m = MOVE[z['id']] / L; n = snap(z, dict(n, x=n['x'] + n['dx'] * m, y=n['y'] + n['dy'] * m), P['cor'], 1.2)
            z[k] = n
            log.append(f"{z['id']} {z['n']}: {'문' if k == 'door' else '주방 뒷문'} ({d['x']:.2f}, {d['y']:.2f}) → ({n['x']:.2f}, {n['y']:.2f}), 폭 {d['w']:g} m 그대로")
    for z in Z:   # 주방 개수대·후드가 새 벽에 걸리면 가장 조금 안으로
        if z['id'] not in new or z['k'] != 'kitchen': continue
        for k, dot, nm in (('sink', 'tap', '개수대'), ('hood', 'duct', '배기 후드')):
            q = z['fix'][k]
            if q.difference(z['g'].buffer(0.005)).area < 1e-4: continue
            r, x, y = next((r, x, y) for r in [i / 50 for i in range(1, 100)] for t in range(32) for x, y in [(r * math.cos(t * math.pi / 16), r * math.sin(t * math.pi / 16))] if z['g'].buffer(-0.02).contains(translate(q, x, y)))
            z['fix'][k] = translate(q, x, y); z['fix'][dot] = translate(z['fix'][dot], x, y); log.append(f"{z['id']} {z['n']}: {nm} {r:.2f} m 안으로")
    sq = R.square46(P); new |= sq   # 사선 경계 → 가로·세로 곧은 벽(광수 12/18 21:36, 재조립.py 공통 함수)
    for z in Z:
        if z['id'] in sq: z['g'] = tidy(z['g'])
    say = '둥근 앞벽을 한 곡선으로, 7시 턱·5시 부리를 x 24.5 / 55.5 곧은 벽으로(좌우 같음), 11시·1시 복도 쪽 벽 x 14.5 / 65.5 · 직원 뒷방 사이 벽 y 59.6 · 화물 EV 옆 북쪽 벽 y 62.6 한 줄로' if f in LOW else '11시·1시 복도 쪽 벽 x 14.5 / 65.5 · 직원 뒷방 사이 벽 y 59.6 한 줄로'
    P['log'] = P['log'] + [f"{TAG}: {say}. 넓이 ㎡: " + ', '.join(f"{z['id']} {a0[z['id']]:.1f}→{z['g'].area:.1f}" for z in Z if z['id'] in new)
                           + (' · 없앤 자투리(번호 비움): ' + ', '.join(f"{z['id']} {a0[z['id']]:.1f}" for z in gone) if gone else '')] + log
    return J, P, new

def save(J, P, new):
    f = P['f']; D = os.path.join(H, f); o = R.to_json(P); Z = {z['id']: z for z in P['zones']}
    zs = []
    for z in o['zones']:   # 안 바뀐 방은 옛 줄 그대로
        s = Z[z['id']].get('src')
        if s is None: zs.append(z); continue   # 이 차례에 새로 생긴 칸(바깥벽 두께 등)
        zs.append(dict(s, **{k: z[k] for k in ('area', 'poly', 'door', 'sign', 'back_door', 'fixtures') if k in z and k in s}) if z['id'] in new else s)
    J['plan'].update(zones=zs, corridor=o['corridor'], log=P['log'])
    C = R.check(P); J['check'] = {k: list(C[int(k)]) for k in J['check']}
    if C[46][0] is not True: raise SystemExit(f'멈춤: {f} 점검 46 사선 경계 남음 — {C[46][1][:400]}')   # 광수 12/18 21:36
    json.dump(J, open(os.path.join(D, f'plan_{f}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    R.plan_fig(P, os.path.join(D, f'{f}_평면_공간번호.png'), f"{f} 새 평면 · 공간 번호 — {P['name']} (1층 19.10 뼈대에 옛 {f} 매장 옮김)")
    R.before_after(P, os.path.join(D, f'{f}_전후.png')); R.write_md(P, C, D)
    print(f, 'X', sum(v[0] is False for v in C.values())); i = [k for k, l in enumerate(P['log']) if l.startswith(TAG)][0]; print('  ' + '\n  '.join(P['log'][i:]))

if __name__ == '__main__':
    for f in ARGS or FLS:
        assert f in FLS, '2~10층만'
        r = fix(f)
        if r: save(*r)
