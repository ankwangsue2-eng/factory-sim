# 10층 지금 모습(a26 floor-10F.json)을 상자 목록으로 옮겨 적고, 문제를 좌표로 잼 → 10F_지금.json
#   가구가 그려지는 곳 = retail20(매장 6 + 뒷공간 B, packs/retail-*.js·retail/upper.js) · support20(직원 방·주방) · lounge24(남쪽 창가 라운지, retail/lounge24.js)
#   units20은 이 층에 없음. 화장실 = cinema/wc13.js. 매장 바닥 가구는 [번호,종류,x,y,각,폭,깊이,높이,상품,개수,...]
import json, math
from shapely.geometry import Polygon, box, Point
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
REPO = '/home/claude/factory-sim/'
A = json.load(open(REPO + 'lab/gpt/a26/src/layout20/floor-10F.json'))
def poly(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([poly(q) for q in p])
def rect(x, y, a, W, D): return translate(rotate(box(-W / 2, -D / 2, W / 2, D / 2), a, origin=(0, 0), use_radians=True), x, y)
Z = {}
for z, i in zip(A['zones'], A['zoneIDs']):
    g = poly(z[2]); Z[i] = Z[i].union(g) if i in Z else g
NOW = []
for r in A['retail20']:
    for f in r['fixtures']:
        g = rect(*f[2:7])
        rm = r['id'] if r['id'] != '10F-BK' else next((i for i, q in Z.items() if q.contains(Point(f[2], f[3]))), '?')
        NOW.append(dict(src='retail20', shop=r['name'], room=rm, id=f[0], kind=f[1], poly=[[round(a, 3), round(b, 3)] for a, b in g.exterior.coords[:4]], c=[f[2], f[3]], a=f[4], w=f[5], d=f[6], h=f[7]))
for n, s in enumerate(A['support20']):
    g = rect(*s[1:6]); rm = next((i for i, q in Z.items() if q.contains(Point(s[1], s[2]))), '?')
    NOW.append(dict(src='support20', shop='뒷공간', room=rm, id=f'S{n}', kind=s[0], poly=[[round(a, 3), round(b, 3)] for a, b in g.exterior.coords[:4]], c=[s[1], s[2]], a=s[3], w=s[4], d=s[5], h=0.9))
for n, l in enumerate(A['lounge24']):
    NOW.append(dict(src='lounge24', shop='창가 라운지', room='손님 복도', id=f'L{n}', kind=l[0], poly=[[l[1], l[2]], [l[3], l[2]], [l[3], l[4]], [l[1], l[4]]], c=[(l[1] + l[3]) / 2, (l[2] + l[4]) / 2], a=0, w=l[3] - l[1], d=l[4] - l[2], h=0.8))
G = [Polygon(o['poly']) for o in NOW]
over, out = [], []
FLAT = {'R', 'W', 'WT'}
for i in range(len(NOW)):
    for j in range(i + 1, len(NOW)):
        if NOW[i]['kind'] in FLAT or NOW[j]['kind'] in FLAT: continue
        s = G[i].intersection(G[j]).area
        if s > 0.02: over.append([NOW[i]['room'], NOW[i]['id'], NOW[i]['kind'], NOW[j]['id'], NOW[j]['kind'], round(s, 2)])
    if NOW[i]['room'] in Z:
        s = G[i].difference(Z[NOW[i]['room']].buffer(0.03)).area
        if s > 0.02: out.append([NOW[i]['room'], NOW[i]['id'], NOW[i]['kind'], round(s, 2)])
cover = {i: round(100 * unary_union([g for g, o in zip(G, NOW) if o['room'] == i] or [Polygon()]).area / Z[i].area) for i in Z if i in ('10F-02', '10F-04', '10F-11', '10F-14', '10F-21', '10F-23', '10F-25', '10F-07', '10F-19', '10F-08', '10F-17', '10F-81', '10F-83', '10F-85')}
kinds = {}
for o in NOW: k = (o['kind'], round(o['w'], 2), round(o['d'], 2), round(o['h'], 2)); kinds[k] = kinds.get(k, 0) + 1
items = sum(f[9] for r in A['retail20'] for f in r['fixtures'] if isinstance(f[9], int))
R = dict(가구수=len(NOW), 크기가_다른_종류=len(kinds), 상품수_자료=items, 겹침=over, 방밖=out, 덮은바닥_퍼센트=cover, 가구=NOW)
json.dump(R, open('/home/claude/factory-sim/lab/gpt/in/10F/도면/10F_지금.json', 'w'), ensure_ascii=False, indent=0)
if __name__ == '__main__':
    print({k: v for k, v in R.items() if k != '가구'})
