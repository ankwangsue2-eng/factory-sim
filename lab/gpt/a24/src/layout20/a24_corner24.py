# a24 D12: ㄱ자 모서리 고치기(광수 12/20 19:45 '항상 문제가 있었어', RULES 5장) — Duet, 2026-12-20. 검사 = python3 tools/모서리검사.py a24
#  걸린 쌍(창고·주방·준비실·바 뒤·직원방의 선반·설비·카운터·사물함이 직각으로 0.3 m 안)마다, 둘 중 하나를
#  ① 등 쪽 벽으로 붙이기(통로를 안 좁힘 — 먼저) ② 자기 벽을 따라(긴 축) 모서리에서 멀어지게 — 가장 조금 움직여 0.3 m 이상 떼어 놓음.
#  (벽에 붙이는 것 말고 다른 쪽으로 옮기면 0.2 m 벌점: 옆 통로를 좁히지 않는 쪽을 고름)
#  움직일 수 있는 조건: 같은 방(구역) 안 · 다른 물건(의자·탁자 포함)과 안 겹침 · 새 ㄱ자 안 만듦 · 문 앞 0.9 m 안으로 안 들어감.
#  못 찾으면 고치지 않고 '손으로' 로 남김. 다시 돌려도 같은 결과(멱등: 걸린 것이 없으면 아무것도 안 바꿈).
#  json 고친 뒤 packs/floor-NF.js 를 같은 내용으로 다시 씀(src/build1912.py R20과 같은 꼴, a24_M_plate.py와 같은 방식).
import json, os, sys, math
from shapely.geometry import Polygon, LineString, box
from shapely.affinity import rotate
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(os.path.dirname(R)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(A)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import importlib; MC = importlib.import_module('모서리검사')
r3 = lambda v: round(v + 0.0, 4)


def save(f, d):
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{R}/floor-{f}F.json', 'w', encoding='utf-8').write(txt)
    pk = f'{A}/packs/floor-{f}F.js'; old = open(pk, encoding='utf-8').read()
    open(pk, 'w', encoding='utf-8').write(old[:old.index('=') + 1] + txt + ';\n')


def geom(row, src):
    t, x, y, a, w, d = (row[0], row[1], row[2], row[3], row[4], row[5]) if src == 'support20' else (row[1], row[2], row[3], row[4], row[5], row[6])
    return rotate(box(x - w / 2, y - d / 2, x + w / 2, y + d / 2), a, origin=(x, y), use_radians=True), x, y, a


def setxy(row, src, x, y):
    if src == 'support20': row[1], row[2] = r3(x), r3(y)
    else: row[2], row[3] = r3(x), r3(y)


done = []
for f in range(2, 18):
    if f == 16: continue
    path = f'{R}/floor-{f}F.json'
    if not os.path.exists(path): continue
    d = json.load(open(path, encoding='utf-8'))
    bad, _ = MC.scan_floor(d)
    if not bad: continue
    Z = {i: Polygon(z[2][0]).buffer(0) for i, z in zip(d['zoneIDs'], d['zones'])}
    doors = []
    for dr in d['doors']:
        x, y = (dr[0] - 260, 18 - dr[1]) if dr[0] > 150 else (dr[0], dr[1]); c, s = math.cos(dr[2]), -math.sin(dr[2])
        doors.append(LineString([(x - c * dr[3] / 2, y - s * dr[3] / 2), (x + c * dr[3] / 2, y + s * dr[3] / 2)]))
    changed = False
    for b in bad:
        bad_now, _ = MC.scan_floor(d)
        key = {(q[4], q[5]) for q in bad_now} | {(q[5], q[4]) for q in bad_now}
        if (b[4], b[5]) not in key: continue  # 앞에서 고친 것으로 이미 풀림
        best = None
        for (src, k) in (b[5], b[4]):  # 둘 다 해 봄(작게 움직이는 쪽)
            row = d[src][k]; g0, x0, y0, a = geom(row, src)
            zone = [P for P in Z.values() if P.buffer(.05).contains(g0.centroid)]
            if not zone: continue
            zone = zone[0].buffer(.02)
            others = [geom(r, s2)[0] for s2 in ('support20', 'units20') for kk, r in enumerate(d.get(s2, [])) if (s2, kk) != (src, k)]
            for lst in ('lounge24',):
                for l in d.get(lst, []): others.append(box(*l[1:5]))
            ax = (math.cos(a), math.sin(a)); nx = (-ax[1], ax[0])
            bnd = zone.exterior
            back = nx if bnd.distance(g0.centroid.__class__(x0 + nx[0] * .5, y0 + nx[1] * .5)) < bnd.distance(g0.centroid.__class__(x0 - nx[0] * .5, y0 - nx[1] * .5)) else (-nx[0], -nx[1])
            for step in [i * .01 for i in range(1, 121)]:
                for v in (ax, (-ax[0], -ax[1]), nx, (-nx[0], -nx[1])):
                    x, y = x0 + v[0] * step, y0 + v[1] * step
                    old = list(row); setxy(row, src, x, y); g, *_ = geom(row, src)
                    ok = zone.contains(g) and all(g.intersection(o).area < 1e-6 for o in others) \
                        and all(g.distance(dl) >= min(.9, g0.distance(dl)) - 1e-6 for dl in doors)
                    if ok:
                        nb, _ = MC.scan_floor(d)
                        mine = [q for q in nb if (src, k) in (q[4], q[5])]
                        ok = not mine and len(nb) < len(bad_now)
                    row[:] = old
                    cost = step + (0 if v == back else .2)
                    if ok and (best is None or cost < best[0]): best = (cost, src, k, x, y, step)
                if best and best[0] <= step: break
        if best:
            _, src, k, x, y, step = best; row = d[src][k]; t = row[0] if src == 'support20' else row[1]
            px, py = (row[1], row[2]) if src == 'support20' else (row[2], row[3])
            setxy(row, src, x, y); changed = True
            done.append(f'{f}F {b[0]}: {MC.EQ[t]}({px:.2f},{py:.2f}) → ({x:.2f},{y:.2f}) {step:.2f} m 옮김')
        else: done.append(f'{f}F {b[0]}: {b[1]}↔{b[2]} 자동으로 못 고침(손으로)')
    if changed: save(f, d)
print('\n'.join(done) if done else '고칠 것 없음(걸린 곳 0)')
