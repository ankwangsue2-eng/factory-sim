# a24 M: 바닥판(plate) 밖으로 나온 방·코어 바로잡기 (2026-12-20, 검사 = tools/plate_검사.py).
#  12층: 작은 전시실 2(서)·작품 수장고(직원) 앞 1.55 m 띠(바닥판 36.5 앞) 잘라냄 + 남쪽 벽 그림 1점·랙 1개 새 벽으로.
#  14층: W2·E2 부속실 앞 1.45 m(바닥판 47.55 앞) 잘라냄 → 4.0×1.45 m(5.7㎡), 남쪽 벽 새로, 복도 쪽 방화문 1.4→1.2 m 안쪽으로.
#  13층 고객 EV(W2·E2) = 승강로 꼭대기 여유 공간 → 옮기지 않음(plate_검사 예외, 부장 12/20).
#  15층 W2·E2 계단·부속실 = 고치지 않음(안 그림만).
# 다시 돌려도 같은 결과(멱등). json 고친 뒤 packs/floor-*.js 를 같은 내용으로 다시 씀.
import json, os
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(os.path.dirname(R))
r2 = lambda v: round(v + 0.0, 3)


def load(f):
    return json.load(open(f'{R}/floor-{f}F.json', encoding='utf-8'))


def save(f, d):
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{R}/floor-{f}F.json', 'w', encoding='utf-8').write(txt)
    pk = f'{A}/packs/floor-{f}F.js'; old = open(pk, encoding='utf-8').read()
    open(pk, 'w', encoding='utf-8').write(old[:old.index('=') + 1] + txt + ';\n')


def ring(p):
    cs = [[round(x, 3), round(y, 3)] for x, y in list(p.exterior.coords)[:-1]]
    return cs


def clip_zone(d, name, plate):
    for z in d['zones']:
        if z[1] != name: continue
        P = Polygon(z[2][0], z[2][1:]).buffer(0)
        Q = P.intersection(plate)
        if Q.geom_type != 'Polygon': Q = max(Q.geoms, key=lambda g: g.area)
        Q = Q.simplify(0.004)
        if P.difference(plate).area < 0.01: return 0
        z[2] = [ring(Q)] + [[[round(x, 3), round(y, 3)] for x, y in list(h.coords)[:-1]] for h in Q.interiors]
        return P.area - Q.area
    raise SystemExit('방 없음 ' + name)


# ---- 12층
d = load(12); plate = unary_union([Polygon(r).buffer(0) for r in d['plate']])
front = min(q[1] for r in d['plate'] for q in r)  # 36.5
cut = [clip_zone(d, n, plate) for n in ('작은 전시실 2(서)', '작품 수장고(직원)')]
for p in d['pictures20']:
    if p[0] == '12F-31-G7' and p[2] < front:  # 남쪽 벽 그림(벽에서 0.10 m)
        dy = front + 0.10 - p[2]; p[2] = r2(p[2] + dy); p[12][1] = r2(p[12][1] + dy)
for u in d['units20']:
    if u[0] == '12F-32' and u[1] == 'rack' and u[3] - u[6] / 2 < front:  # 남쪽 벽에 등 댄 랙
        u[3] = r2(front + 0.01 + u[6] / 2)
save(12, d); print('12F 잘라냄 ㎡', [round(c, 2) for c in cut])

# ---- 13층: 고객 EV(W2·E2) 칸 = 승강로 꼭대기 여유 공간(12층이 맨 위 정지) → 문·버튼·표시 없는 막힌 상자(solids, 높이 3.6 m).
#  숫자(지붕 = src/source/jyp_data.js outer): 12층 바닥 51.5 → y41.6 지붕 59.78(8.28 m 위, 4.0 m 이상 O),
#  상자 꼭대기 55.7+3.6 = 59.3 < 지붕 안쪽선 59.77(y41.6)·60.11(y42.05) → 지붕 밖으로 안 나옴.
d = load(13)
for c in d['cores']:
    if c[0] == 'ev' and c[1] in ('W2', 'E2') and c[2] == '고객 EV':
        rg = [[round(x, 3), round(y, 3)] for x, y in c[3]]
        if not any(Polygon(s[0]).equals(Polygon(rg)) for s in d['solids']):
            d['solids'].append([rg])
save(13, d); print('13F 승강로 꼭대기 막힌 상자', sum(1 for s in d['solids'] if Polygon(s[0]).bounds[1] < 41.7))

# ---- 14층
d = load(14); front = min(q[1] for r in d['plate'] for q in r)  # 47.55
W = lambda x, y: (r2(260 + x), r2(18 - y))
DW = 1.2  # 문 폭(남은 깊이 1.45 m 안에 맞춤)
for c in d['cores']:
    if c[0] == 'vest' and c[1] in ('W2', 'E2'):
        xs = [p[0] for p in c[3]]; x0, x1 = min(xs), max(xs)
        c[3] = [[x0, 49.0], [x0, front], [x1, front], [x1, 49.0]] if c[1] == 'W2' else [[x1, 49.0], [x1, front], [x0, front], [x0, 49.0]]
keep = []
for e in d['edges']:
    if e[5] == 'vest' and e[6] in ('W2', 'E2'):
        x, y = e[0] - 260, 18 - e[1]
        if abs(abs(x - 40) - 32) < .01: continue        # 복도 쪽 벽(문 양옆) — 아래서 다시
        if abs(y - front) < .01 and abs(e[2] - 3.14159265) < 1e-6: continue  # 새 남쪽 벽 — 아래서 다시
    keep.append(e)
d['edges'] = keep
cy = (front + 49.0) / 2  # 48.275
for side, xx, ang, x0, x1 in (('W2', 8.0, -1.57079633, 4.05, 8.0), ('E2', 72.0, 1.57079633, 72.0, 75.95)):
    lo, hi = cy - DW / 2, cy + DW / 2
    for a, b in ((front, lo), (hi, 49.0)):
        if b - a > .02:
            X, Z = W(xx, (a + b) / 2); d['edges'].append([X, Z, ang, r2(b - a), 0.16, 'vest', side])
    X, Z = W((x0 + x1) / 2, front); d['edges'].append([X, Z, 3.14159265, r2(x1 - x0), 0.16, 'vest', side])
for dr in d['doors']:
    x, y = dr[0] - 260, 18 - dr[1]
    if dr[4] == 'fire' and abs(abs(x - 40) - 32) < .01 and 45.5 < y < 49:
        dr[1] = W(0, cy)[1]; dr[3] = DW
save(14, d); print('14F 부속실 깊이', round(49 - front, 2), '문 중심 y', cy, '폭', DW)
