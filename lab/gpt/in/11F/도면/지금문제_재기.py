# 지금 게임(a26) 11·12층의 문제를 floor-11F·12F.json과 코드 규칙으로 직접 잼 → 지금문제_잰값.json (화면은 안 열어 봄)
import json, math
from shapely.geometry import box, Point, Polygon
R = '/home/claude/factory-sim/'; A = {f: json.load(open(R + f'lab/gpt/a26/src/layout20/floor-{f}F.json')) for f in (11, 12)}; out = {}
def rb(x, y, a, w, d):
    c, s = abs(math.cos(a)), abs(math.sin(a)); W, H = w * c + d * s, w * s + d * c; return box(x - W / 2, y - H / 2, x + W / 2, y + H / 2)
hit = {}; g = [Polygon(z[2][0]) for z in A[11]['zones'] if z[0] == 'gal']
inside = [n for n in A[11]['niches20'] if any(q.contains(Point(n[1], n[2])) for q in g)]
for p in A[11]['pictures20']:
    if p[4] is None: continue
    n = (math.sin(p[4]), -math.cos(p[4])); fr = rb(p[1] + n[0] * .9, p[2] + n[1] * .9, p[4], max(p[5], .54), 1.5)
    k = [round(q[1], 2) for q in inside if rb(q[1], q[2], q[3], q[4], q[5]).intersects(fr)]
    if k: hit[p[0]] = len(k)
out['11층 전시실 안 창가용 화분·의자'] = len(inside); out['앞 1.65 m가 화분·의자에 걸리는 작품'] = hit
u = {f: [(q[1], rb(q[2], q[3], q[4], q[5], q[6])) for q in A[f]['units20']] for f in A}
c = [b for k, b in u[11] if k == 'coffee'][0]; t = [b for k, b in u[11] if k == 'two']; out['카페: 카운터 뒤 ↔ 벽(m)'] = round(32.5 - c.bounds[2], 2); out['카페: 탁자 ↔ 카운터(m)'] = round(min(c.distance(q) for q in t), 2)
P = [b for k, b in u[11] if k == 'print']; B = [b for k, b in u[11] if k == 'books']; S = [b for k, b in u[11] if k == 'pos'][0]; out['아트숍: 책장 ↔ 포스터대(m)'] = round(min(a.distance(b) for a in P for b in B), 2); out['아트숍: 포스터대 ↔ 동쪽 벽(m)'] = round(50.7 - max(b.bounds[2] for b in P), 2); out['아트숍: 계산대 뒤 ↔ 벽(m)'] = round(S.bounds[0] - 47.5, 2)
rk = [b for k, b in u[12] if k == 'rack']; v = [b for k, b in u[12] if k == 'vault']; out['수장고: 선반 ↔ 앞 걸이장 가장 좁은(m)'] = sorted(round(min(a.distance(b) for b in v), 2) for a in rk)
q = [q for q in A[11]['gallery20'] if q['id'] == '11F-31'][0]['가운데'][1]['자리']; b = rb(*q, 0, 1.34, .53); ev = Polygon([c for c in A[11]['cores'] if c[1] == 'W2' and c[2] == '고객 EV'][0][3]); out['작은 전시실 1 의자가 EV 승강로에 들어간 길이(m)'] = round(b.intersection(ev).bounds[2] - b.intersection(ev).bounds[0], 2)
out['작은 전시실 1 의자가 EV 승강로에 들어간 넓이(㎡)'] = round(b.intersection(ev).area, 3)
V = [z[0] for z in A[12]['voids']]
def near(px, py, p):
    for i, a in enumerate(p):
        r = p[(i + 1) % len(p)]; dx, dy = r[0] - a[0], r[1] - a[1]; l = dx * dx + dy * dy; t = max(0, min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l)) if l else 0
        if math.hypot(px - a[0] - t * dx, py - a[1] - t * dy) < .13: return True
    return False
lost = []
for e in A[12]['edges']:                                   # section12.js void24 규칙 그대로: 뚫린 곳 둘레 0.13 m 안의 벽은 안 세움
    x, y, a, L = e[0] - 260, 18 - e[1], e[2], e[3]; E = [(x - math.cos(a) * L / 2, y - math.sin(a) * L / 2), (x + math.cos(a) * L / 2, y + math.sin(a) * L / 2), (x, y)]
    if e[4] >= 0 and any(all(near(*q, p) for q in E) for p in V) and e[5] != 'gal': lost.append([e[5], e[6], round(x, 2), round(y, 2), round(L, 2)])
out['12층에서 안 세워지는 벽(계단·EV·화장실)'] = lost
out['12층 안 계단 꼭대기 옆 난간 틈(m)'] = round(69.6 - 69.05, 2)
out['12층 에스컬 칸(㎡, 에스컬은 11층이 끝)'] = [round(Polygon(c[3]).area, 1) for c in A[12]['cores'] if c[0] == 'esc']
out['12층 라운지 자료(lounge24)'] = [l[0] for l in A[12]['lounge24']]
P_ = A[12]['roof20']; out['안 쓰는 값 없음'] = True; del out['안 쓰는 값 없음']
json.dump(out, open(R + 'lab/gpt/in/11F/도면/지금문제_잰값.json', 'w'), ensure_ascii=False, indent=1); print(json.dumps(out, ensure_ascii=False, indent=1))
