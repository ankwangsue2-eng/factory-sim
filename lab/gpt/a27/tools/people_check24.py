#!/usr/bin/env python3
# 사람 자리 ↔ 가구·벽 충돌 검사(L2 12/20, 도안팀 눈검사 "사람·의자가 식탁·벽에 박힘" 공통 원인).
# 전 층(10~17층 a20 판) packs/people.js 의 lanes(걷는 길, 0.1 m 마다)·byFloor21(서 있는 직원) 자리를
#   벽(edges)·코어(cores)·고체(solids)·바닥판 밖·가구(units20·support20·lounge24)와 맞대어 겹침을 셈.
# 사람 = 반지름 0.22 m 원. 쓰는 법: python3 tools/people_check24.py [--fix] [층...]  → 겹침 줄 + 합계, 겹침 있으면 종료 코드 1
#   --fix: 겹친 걷는 길은 길 전체를, 서 있는 자리는 그 점을 가장 가까운 빈 자리로 옮겨 packs/people.js에 씀(1.2 m 안에서 못 찾으면 그대로 두고 알림).
import json, re, sys, math, os
from shapely.geometry import Polygon, Point, box, LineString
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = 0.22
src = open(f'{A}/packs/people.js', encoding='utf-8').read()
lanes = json.loads(re.search(r'const lanes=(\{.*?\})\n', src).group(1))
by21 = json.loads(re.search(r'const byFloor21=(\{.*?\})\n', src).group(1))
def rect(x, y, a, w, d):
    return translate(rotate(box(-w/2, -d/2, w/2, d/2), a, origin=(0, 0), use_radians=True), x, y)
def polys(o):
    out = []
    def rec(v):
        if isinstance(v, list) and v and isinstance(v[0], list) and v[0] and isinstance(v[0][0], (int, float)):
            if len(v) >= 3:
                p = Polygon(v).buffer(0)
                if p.area > 0: out.append(p)
            return
        if isinstance(v, list):
            for e in v: rec(e)
    rec(o); return out
def obstacles(d):
    obs = []
    for e in d.get('edges', []):
        X, Z, a, L, t = e[:5]; x, y = X - 260, 18 - Z
        obs.append(('벽 ' + '/'.join(map(str, e[5:7])), rect(x, y, -a, L, t)))
    for c in d.get('cores', []):
        for p in polys(c[3]): obs.append(('코어 ' + str(c[2]), p))
    for p in polys(d.get('solids', [])): obs.append(('막힌 덩어리', p))
    for u in d.get('units20', []):
        _, k, x, y, a, w, dd = u[:7]; n = u[7] if len(u) > 7 else 0
        obs.append(('집기 ' + k, rect(x, y, a, w, dd).buffer(0.55 if n and k in ('two', 'four', 'booth', 'table') else 0, join_style=2)))   # 자리 있는 집기 = 둘레 의자 0.55 m까지(의자 깊이 0.45 + 사람 여유)
    for u in d.get('support20', []):
        k, x, y, a, w, dd = u[:6]; obs.append(('설비 ' + k, rect(x, y, a, w, dd)))
    for it in d.get('lounge24', []):
        k = it[0]
        if k in ('R', 'W'): continue
        obs.append(('라운지 ' + k, box(*it[1:5])))
    return obs
OFFS = sorted({(round(dx * .05, 2), round(dy * .05, 2)) for dx in range(-24, 25) for dy in range(-24, 25) if dx * dx + dy * dy <= 576}, key=lambda o: o[0] ** 2 + o[1] ** 2)
def check(f, fix=False):
    d = json.load(open(f'{A}/src/layout20/floor-{f}F.json', encoding='utf-8'))
    plate = unary_union(polys(d['plate'])).buffer(-R)
    obs = obstacles(d); bad = []
    def test(tag, x, y):
        c = Point(x, y).buffer(R, 8)
        if not plate.contains(Point(x, y)): return tag + ' 바닥판 밖'
        for n, g in obs:
            if g.intersection(c).area > 0.004: return tag + ' ↔ ' + n
        return None
    for i, (role, pts) in enumerate((lanes.get(f'{f}F') or [0, []])[1]):
        if role == 'transfer': continue
        pl = [(X - 260, 18 - Z) for X, Z in pts]; ln = LineString(pl); n = max(1, int(ln.length / 0.1))
        hit = None
        for k in range(n + 1):
            p = ln.interpolate(k / n, normalized=True); h = test(f'길{i}({role})', p.x, p.y)
            if h: hit = (h, round(p.x, 2), round(p.y, 2)); break
        if hit:
            bad.append(hit)
            if fix:
                for ox, oy in OFFS:
                    if all(not test('', ln.interpolate(k / n, normalized=True).x + ox, ln.interpolate(k / n, normalized=True).y + oy) for k in range(n + 1)):
                        lanes[f'{f}F'][1][i][1] = [[round(X + ox, 3), round(Z - oy, 3)] for X, Z in pts]; bad[-1] += (f'→ 옮김 {ox:+.2f},{oy:+.2f}',); break
                else:
                    # 못 옮기면 길을 빈 구간 중 가장 긴 곳(1 m 이상)으로 줄임
                    ok = [not test('', *ln.interpolate(k / n, normalized=True).coords[0]) for k in range(n + 1)]
                    best, cur, st = (0, 0, 0), 0, 0
                    for k, v in enumerate(ok + [False]):
                        if v: cur += 1
                        else:
                            if cur > best[0]: best = (cur, k - cur, k - 1)
                            cur = 0
                    if best[0] and (best[2] - best[1]) * ln.length / n >= 1.0:
                        from shapely.ops import substring
                        sub = substring(ln, best[1] / n * ln.length, best[2] / n * ln.length)
                        lanes[f'{f}F'][1][i][1] = [[round(x + 260, 3), round(18 - y, 3)] for x, y in sub.coords]; bad[-1] += (f'→ 줄임 {sub.length:.1f} m',)
                    else: bad[-1] += ('→ 못 옮김',)
    for j, r in enumerate(by21.get(f'{f}F', [])):
        if r[0] < 0: continue
        h = test(f'서있는{j}({r[7]})', r[1] - 260, 18 - r[3])
        if h:
            bad.append((h, round(r[1] - 260, 2), round(18 - r[3], 2)))
            if fix:
                for ox, oy in OFFS:
                    if not test('', r[1] - 260 + ox, 18 - r[3] + oy):
                        r[1] = round(r[1] + ox, 3); r[3] = round(r[3] - oy, 3); r[4] = round(r[4] + ox, 3); r[5] = round(r[5] - oy, 3)
                        bad[-1] += (f'→ 옮김 {ox:+.2f},{oy:+.2f}',); break
                else: bad[-1] += ('→ 못 옮김',)
    return bad
if __name__ == '__main__':
    fix = '--fix' in sys.argv
    fl = [int(a) for a in sys.argv[1:] if a != '--fix'] or list(range(10, 18))
    tot = 0
    for f in fl:
        b = check(f, fix); tot += len(b)
        print(f'{f}F 겹침 {len(b)}', *[f'\n   {x}' for x in b])
    if fix and tot:
        t = src
        t = re.sub(r'const lanes=\{.*?\}\n', lambda m: 'const lanes=' + json.dumps(lanes, ensure_ascii=False, separators=(',', ':')) + '\n', t, count=1)
        t = re.sub(r'const byFloor21=\{.*?\}\n', lambda m: 'const byFloor21=' + json.dumps(by21, ensure_ascii=False, separators=(',', ':')) + '\n', t, count=1)
        open(f'{A}/packs/people.js', 'w', encoding='utf-8').write(t); print('packs/people.js 고침 — 다시 돌려 0 확인')
    print('합계', tot); sys.exit(1 if tot else 0)
