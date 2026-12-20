# 17층 (나)안 설비 검사 — v3 와 v3b 둘 다
# 1) 기존 검사(겹침·기둥·통로·문 앞·판 밖·코어·ㄱ자) 2) 문 열림 반경(냉장고·셀러·세척기·서랍)
# 3) 카트·쟁반 길(16층 → 비상용 EV B → 17층 복도 → 전실 → 팬트리 → 룸 / 바 팬트리 → 바 → 라운지) 4) v3 치수 잼
import json, math, subprocess, sys
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
DIR = '/home/claude/review/17F_완성/도면/'
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-17F.json'))
PL = Polygon(F['plate'][0]); plate = PL.buffer(0.002)
cores = unary_union([Polygon(c[3]).buffer(0) for c in F['cores'] if c[0] != 'hall'])
def geo(o):
    if o['shape'] == 'rect': return box(*o['box'])
    if o['shape'] == 'poly': return Polygon(o['pts'])
    return Point(*o['c']).buffer(o['r'], 32)
def sector(cx, cy, r, a0, a1, n=24):
    return Polygon([(cx, cy)] + [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)])

def base(path):
    D = json.load(open(path))
    col = Point(*D['기둥']['c']).buffer(D['기둥']['r_new'], 32)
    O = [o for o in D['objs'] if o['kind'] not in ('zone', 'rug', 'tv')]
    bad = {'겹침': [], '기둥': [], '통로': [], '문앞': [], '판밖': [], '코어': []}
    for i in range(len(O)):
        gi = geo(O[i])
        for j in range(i + 1, len(O)):
            if gi.intersection(geo(O[j])).area > 1e-6: bad['겹침'].append((O[i]['label'], O[j]['label']))
        if gi.distance(col) < 0.3 - 1e-6: bad['기둥'].append(O[i]['label'])
        if not plate.contains(gi): bad['판밖'].append(O[i]['label'])
        if gi.intersection(cores).area > 1e-6: bad['코어'].append(O[i]['label'])
    na = nd = 0
    for a in D['aisles']:
        ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
        door = '문 앞' in a['name'] or '출구 앞' in a['name'] or '입구 앞' in a['name']
        nd += door; na += not door
        if a['minw'] and w + 1e-6 < a['minw']: bad['통로'].append((a['name'], round(w, 2)))
        for o in O:
            if geo(o).intersection(ab).area > 1e-6: bad['문앞' if door else '통로'].append((a['name'], o['label']))
    r = subprocess.run(['python3', '/home/claude/factory-sim/tools/모서리검사.py', path], capture_output=True, text=True)
    corner = r.stdout.strip().splitlines()[-1]
    return D, O, bad, na, nd, corner

WALLS = lambda D: [LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] in ('wall', 'glass_int', 'glass_ext', 'fold')]
def free(D, O, g, skip=()):
    """g 가 바닥판 안이고, 다른 물건·벽에 안 걸리는지 → 걸리는 것 목록"""
    hit = []
    if not plate.contains(g): hit.append('유리/바깥벽 밖 %.2f m²' % g.difference(PL).area)
    for o in O:
        if o['label'] in skip: continue
        if geo(o).intersection(g).area > 1e-4: hit.append(o['label'])
    for wl in WALLS(D):
        if wl.intersection(g.buffer(-0.01)).length > 1e-3: hit.append('벽')
    return hit

def route(D, O, pts, w, skip=()):
    g = LineString(pts).buffer(w / 2, cap_style=2, join_style=2)
    hit = []
    for o in O:
        if o['label'] in skip: continue
        if geo(o).intersection(g).area > 1e-4: hit.append(o['label'])
    for wl in WALLS(D):
        if wl.intersects(g): hit.append('벽')
    if not plate.contains(g): hit.append('바닥판 밖')
    return sorted(set(hit))

OUT = {}
for name, path in (('v3', DIR + '17F_v3_나_안.json'), ('v3b', DIR + '17F_v3b_나_안.json')):
    D, O, bad, na, nd, corner = base(path)
    R = dict(기존검사={k: len(v) for k, v in bad.items()}, 기존검사_자세히=bad, ㄱ자=corner, 통로수=na, 문앞수=nd)
    by = {o['label']: o for o in O}
    # ---- 카트·쟁반 길 (중심선, 폭) ----
    trol = [o for o in O if o['kind'] == 'cart' and o['side'] == 'W']
    tl = trol[0]['label'] if trol else ''
    R['길'] = {
        '음식: 17층 비상 승강장 B 문 → 복도 → 전실 → 버틀러 팬트리 (보온 운반함 55x75)':
            route(D, O, [(62.8, 65.55), (62.8, 64.8), (71.45, 64.8), (71.45, 69.6)], 0.62),
        '쟁반: 팬트리 → 전실 → 룸 A 문': route(D, O, [(71.45, 69.2), (71.45, 65.35), (72.9, 65.35)], 0.6),
        '쟁반: 팬트리 → 전실 → 룸 B 문': route(D, O, [(71.45, 69.2), (71.45, 68.45), (72.9, 68.45)], 0.6),
        '바 재료: 비상 승강장 A 문 → 복도 → 바 입구 → 바텐더 틈 → 바 팬트리 (카트 50x90)':
            route(D, O, [(17.2, 65.55), (17.2, 64.7), (8.55, 64.7), (8.55, 69.6)], 0.56, skip=(tl,) if name == 'v3b' else ()),
        '트롤리: 세우는 자리 → 바 입구 → 복도 → 라운지 정문': route(D, O, [(8.55, 69.6), (8.55, 64.7), (40.0, 64.7), (40.0, 66.2)], 0.56, skip=(tl,)),
    }
    # ---- 문 열림 ----
    sw = {}
    if name == 'v3':
        sw['바 팬트리 문(여닫이 0.9, 안으로)'] = free(D, O, sector(9.0, 69.0, 0.9, 90, 180))
        sw['바 팬트리 냉장고 문(서쪽으로 0.7)'] = free(D, O, sector(8.25, 70.3, 0.7, 90, 180), skip=('냉장고',))
        sw['바 팬트리 선반 앞 꺼낼 자리(0.6)'] = free(D, O, box(7.9, 71.1, 8.5, 72.15), skip=('선반',))
        sw['버틀러 팬트리 문(여닫이 0.9, 안으로)'] = free(D, O, sector(71.0, 69.0, 0.9, 0, 90))
        sw['버틀러 냉장고 문(남쪽으로 0.7)'] = free(D, O, sector(71.05, 70.3, 0.7, 270, 360), skip=('냉장고',))
        sw['버틀러 와인 셀러 문(남쪽으로 0.6)'] = free(D, O, sector(71.8, 70.6, 0.6, 270, 360), skip=('와인 셀러',))
        sw['버틀러 선반 앞 꺼낼 자리(0.6)'] = free(D, O, box(71.5, 71.1, 72.1, 72.15), skip=('선반',))
        sw['바 카운터 아래 잔 세척기 문(0.6 내려옴, 바텐더 쪽)'] = 'v3 카운터 깊이 0.60 — 세척기 60.3 cm + 손님 상판 걸침 0.2 = 0.80 필요 → 안 들어감'
        sw['백바 2문 냉장(깊이 64.8)'] = 'v3 백바 깊이 0.58 → 안 들어감'
    else:
        sw['바 팬트리 문(미닫이 → 쓸어 가는 자리 없음)'] = []
        sw['바 팬트리 냉장고 문(서쪽으로 0.7, 경첩 남쪽)'] = free(D, O, sector(8.2, 70.95, 0.7, 90, 180), skip=('직립 냉장 1문',))
        sw['버틀러 팬트리 문(미닫이)'] = []
        sw['버틀러 냉장고 문(남쪽으로 0.7, 경첩 서쪽)'] = free(D, O, sector(71.0, 70.15, 0.7, 270, 360), skip=('직립 냉장 1문(동)',))
        sw['버틀러 와인 셀러 문(동쪽으로 0.6, 경첩 남쪽)'] = free(D, O, sector(71.6, 71.05, 0.6, 0, 90), skip=('와인 셀러',))
        sw['데우는 서랍 빼는 자리(0.55)'] = free(D, O, box(72.37, 69.65, 73.11, 70.20))
        sw['바 잔 세척기 문(0.6 내려옴)'] = free(D, O, box(5.70, 67.38, 6.30, 67.98))
        sw['바 2문 냉장 문(0.62씩)'] = free(D, O, box(6.80, 67.71, 8.05, 68.33))
        sw['바 와인 냉장 문(0.6)'] = free(D, O, box(6.20, 67.73, 6.80, 68.33))
        sw['세척기 문 ↔ 맞은편 냉장 문 안 겹침'] = [] if box(5.70, 67.38, 6.30, 67.98).intersection(box(6.20, 67.73, 8.05, 68.33)).area < 0.05 else ['겹침 큼']
        # 설비 줄 길이
        for k, v in D['설비'].items():
            L = v['host'][1] - v['host'][0]; s = sum(i[1] for i in v['items'])
            sw[f'{k} 길이 {s:.2f} / {L:.2f} m'] = [] if s <= L + 1e-6 else [f'{s - L:.2f} m 넘침']
        # 상판 앞 서는 깊이 (가운데마다)
        for nm, x in (('손 씻는 곳', 72.15), ('담는 자리', 72.73), ('개수대', 73.36)):
            yb = PL.intersection(LineString([(x, 69.65), (x, 75)])).bounds[3]
            sw[f'버틀러 {nm} 앞 서는 깊이 {yb - 69.65:.2f} m'] = [] if yb - 69.65 >= 0.6 else ['0.6 m 모자람']
    R['문열림'] = sw
    OUT[name] = R
    print('=====', name, R['기존검사'], 'ㄱ자', corner)
    for k, v in bad.items():
        for x in v: print('  X', k, x)
    for k, v in R['길'].items(): print('  길', '통과' if not v else 'X', k, v)
    for k, v in sw.items(): print('  문', '통과' if not v else 'X', k, v)

# ---- v3 잰 값 ----
M = {}
M['트롤리 ↔ 카운터 의자 틈(v3)'] = round(8.45 - (7.70 + 0.22), 2)
M['트롤리 ↔ 화장실 벽 틈(v3)'] = round(9.0 - 8.95, 2)
M['버틀러 작업대 ↔ 냉장고 틈(v3)'] = round(70.3 - 69.65, 2)
M['버틀러 냉장고 ↔ 셀러 틈(v3)'] = round(71.8 - 71.75, 2)
M['버틀러 셀러 ↔ 유리 틈(v3, y 71.2)'] = round(PL.intersection(LineString([(72.4, 71.2), (76, 71.2)])).bounds[2] - 72.4, 2)
M['버틀러 선반 북쪽 끝 앞 깊이(v3, y 72.1)'] = round(PL.intersection(LineString([(71.5, 72.1), (76, 72.1)])).bounds[2] - 71.5, 2)
M['바 팬트리 선반 북쪽 끝 앞 깊이(v3, y 72.1)'] = round(8.5 - PL.intersection(LineString([(4, 72.1), (8.5, 72.1)])).bounds[0], 2)
M['서쪽 바 앞뒤 깊이(손님 면 → 백바 뒤, v3)'] = round(68.98 - 66.85, 2)
for nm, x in (('작업대 동쪽 끝', 73.4),):
    yb = PL.intersection(LineString([(x, 69.65), (x, 75)])).bounds[3]; M[f'버틀러 {nm} 앞 서는 깊이(v3, x {x})'] = round(yb - 69.65, 2)
OUT['v3_잰값'] = M
print(M)
json.dump(OUT, open(DIR + '17F_v3b_설비검사결과.json', 'w'), ensure_ascii=False, indent=1, default=str)
