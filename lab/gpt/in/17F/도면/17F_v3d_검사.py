# 17층 v3c (나)안 검사 — v3 검사 + v3b 설비검사 + 도안팀 v3 검토 #14가 말한 빈 곳(TV 실제 크기·문 열림·의자 뒤·복도 1.8·소방·냉장고 앞 0.9) 다 넣음
import json, math, subprocess, sys
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
DIR = '/home/claude/review/17F_완성/도면/'
PATH = DIR + '17F_v3d_나_안.json'
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-17F.json'))
PL = Polygon(F['plate'][0]); plate = PL.buffer(0.002)
cores = unary_union([Polygon(c[3]).buffer(0) for c in F['cores'] if c[0] != 'hall'])
D = json.load(open(PATH))
FIREK = ('exitsign', 'guide', 'fire')
def geo(o):
    if o['shape'] == 'rect': return box(*o['box'])
    if o['shape'] == 'poly': return Polygon(o['pts'])
    return Point(*o['c']).buffer(o['r'], 32)
def sector(cx, cy, r, a0, a1, n=24):
    return Polygon([(cx, cy)] + [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)])
col = Point(*D['기둥']['c']).buffer(D['기둥']['r_new'], 32)
O = [o for o in D['objs'] if o['kind'] not in ('zone', 'rug') + FIREK]
WL = [(w, LineString([w['a'], w['b']])) for w in D['walls'] if w['kind'] in ('wall', 'glass_int', 'glass_ext', 'fold')]
bad = {k: [] for k in ('겹침', '기둥', '통로', '문앞', '판밖', '코어', '벽뚫음', '문열림', '설비줄', '길', '의자뒤', '스툴', 'TV', '소방', '피난')}
info = {}
# (1) 겹침(벽걸이 TV는 아래 낮은 장과 높이가 달라 같이 놓임) · 기둥 · 판 밖 · 코어 · 벽 뚫음
for i in range(len(O)):
    gi = geo(O[i])
    for j in range(i + 1, len(O)):
        a, b = O[i], O[j]
        if {a['kind'], b['kind']} == {'tv', 'equip'} and 'TV' in (a['label'] + b['label']) and a['side'] == b['side']: continue
        if gi.intersection(geo(b)).area > 1e-6: bad['겹침'].append((a['room'], a['label'], b['label']))
    if gi.distance(col) < 0.3 - 1e-6: bad['기둥'].append(O[i]['label'])
    if not plate.contains(gi): bad['판밖'].append((O[i]['room'], O[i]['label']))
    if gi.intersection(cores).area > 1e-6: bad['코어'].append(O[i]['label'])
    for w, ln in WL:
        if ln.intersection(gi.buffer(-0.005)).length > 1e-3: bad['벽뚫음'].append((O[i]['label'], w['label']))
# (2) 통로 폭·막힘 / 문 앞 비움
na = nd = 0
for a in D['aisles']:
    ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
    door = '문 앞' in a['name'] or '출구 앞' in a['name'] or '입구 앞' in a['name']
    nd += door; na += not door
    if a['minw'] and w + 1e-6 < a['minw']: bad['통로'].append((a['name'], round(w, 2)))
    for o in O:
        if o['label'] == a.get('skip_label'): continue
        if geo(o).intersection(ab).area > 1e-6: bad['문앞' if door else '통로'].append((a['name'], o['label']))
    if a.get('skipcol') is None and ab.intersection(col).area > 1e-6: bad['통로'].append((a['name'], '기둥'))
info['통로수'], info['문앞수'] = na, nd
# 복도 기둥 옆 실제 폭
info['복도 본 통로 폭(m)'] = round(65.6 - 63.45, 2)
info['기둥 남쪽 비켜 가는 폭(m)'] = round(col.bounds[1] - 62.6, 2)
info['기둥 북쪽 폭(m, 출구 없음)'] = round(65.6 - col.bounds[3], 2)
# (3) ㄱ자
r = subprocess.run(['python3', '/home/claude/factory-sim/tools/모서리검사.py', PATH], capture_output=True, text=True)
corner = r.stdout.strip().splitlines()[-1]
# (4) 설비 줄 길이(양 끝 여유 포함) + 문 열림
by = {o['label']: o for o in O}
for k, v in D['설비'].items():
    Lh = v['host'][1] - v['host'][0]; s = sum(i[1] for i in v['items']); need = s + 2 * v.get('pad', 0)
    info[f'설비줄 {k}'] = f'{s:.2f} m + 양 끝 {v.get("pad", 0):.2f}×2 / {Lh:.2f} m (남는 {Lh - s:.2f})'
    if need > Lh + 1e-6: bad['설비줄'].append((k, round(need - Lh, 2)))
def item_x(k, name):
    v = D['설비'][k]; x = v['host'][0] + v.get('pad', 0)
    for nm, w, _ in v['items']:
        if nm == name: return x, x + w
        x += w
WALLS = [ln for w, ln in WL]
def free(g, skip=()):
    hit = []
    if not plate.contains(g): hit.append('유리 밖 %.2f m²' % g.difference(PL).area)
    for o in O:
        if o['label'] in skip: continue
        if geo(o).intersection(g).area > 1e-4: hit.append(o['label'])
    for wl in WALLS:
        if wl.intersection(g.buffer(-0.01)).length > 1e-3: hit.append('벽')
    return hit
SW = {}
x0, x1 = item_x('서쪽바_앞줄', '잔 세척기 60'); SW['바 잔 세척기 문(0.6 내려옴, 바텐더 쪽)'] = free(box(x0, 67.38, x1, 67.98))
x0, x1 = item_x('서쪽바_백바', '2문 냉장 90(우유·과일·디저트)'); SW['바 2문 냉장 문(0.45씩, 남쪽)'] = free(box(x0, 68.33 - 0.47, x1, 68.33))
x0, x1 = item_x('서쪽바_백바', '와인·샴페인 냉장'); SW['바 와인 냉장 문(0.6)'] = free(box(x0, 67.73, x1, 68.33))
x0, x1 = item_x('서쪽바_백바', '제빙기 45kg'); SW['바 제빙기 뚜껑 앞(0.45)'] = free(box(x0, 67.88, x1, 68.33))
a0, a1 = item_x('서쪽바_앞줄', '잔 세척기 60'); b0, b1 = item_x('서쪽바_백바', '와인·샴페인 냉장')
SW['세척기 문 ↔ 맞은편 냉장 문 겹침 작음'] = [] if box(a0, 67.38, a1, 67.98).intersection(box(b0, 67.73, b1, 68.33)).area < 0.05 else ['겹침 큼']
SW['바 팬트리 냉장고 문(남쪽으로 0.7, 경첩 서쪽)'] = free(sector(8.2, 71.0, 0.7, 270, 360), skip=('직립 냉장 1문(문 = 남쪽)',))
SW['바 팬트리 냉장고 앞 0.9 m 비움'] = free(box(8.2, 70.1, 9.0, 71.0))
SW['버틀러 냉장고 문(남쪽으로 0.7, 경첩 서쪽)'] = free(sector(71.0, 70.15, 0.7, 270, 360), skip=('직립 냉장 1문(동)',))
SW['버틀러 냉장고 앞 0.9 m 비움'] = free(box(71.0, 69.25, 71.7, 70.15))
SW['버틀러 와인 셀러 문(동쪽으로 0.6, 경첩 남쪽)'] = free(sector(71.6, 71.05, 0.6, 0, 90), skip=('와인 셀러',))
x0, x1 = item_x('버틀러_상판', '담는 자리(아래 데우는 서랍 2단)'); SW['데우는 서랍 빼는 자리(0.55)'] = free(box(x0, 69.65, x1, 70.20))
x0, x1 = item_x('버틀러_상판', '개수대 1조(아래 온수기)'); SW['버틀러 개수대 앞 서는 자리(폭 0.3, 깊이 0.5)'] = free(box(x0 + 0.1, 69.65, x1 - 0.1, 70.15))
yb = PL.intersection(LineString([((x0 + x1) / 2, 69.65), ((x0 + x1) / 2, 75)])).bounds[3]; SW[f'버틀러 개수대 가운데 앞 깊이 {yb - 69.65:.2f} m(0.6↑)'] = [] if yb - 69.65 >= 0.6 else ['모자람']
SW['코트장 문(서쪽으로 0.55)'] = free(box(71.35, 68.4, 71.9, 69.0))
SW['보조장 문(동쪽으로 0.45)'] = free(box(72.95, 62.68, 73.4, 63.88), skip=())
SW['쓰레기통 꺼내는 자리(동쪽 0.4)'] = free(box(71.40, 71.72, 71.70, 72.0))
for k, v in SW.items():
    if v: bad['문열림'].append((k, v))
# 문(여닫이 sv) 열리는 자리 + 0.3 → 소방 검사용 / 문 열림 자체도 막힘 검사
SWINGS = []
for w in D['walls']:
    if w['kind'] != 'door' or not w.get('sv'): continue
    a, b = w['a'], w['b']; Lw = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / Lw, (b[1] - a[1]) / Lw; vx, vy = w['sv']
    lv = [((a[0], a[1]), (ux, uy), Lw)] if Lw <= 1.0 else [((a[0], a[1]), (ux, uy), Lw / 2), ((b[0], b[1]), (-ux, -uy), Lw / 2)]
    for (hx, hy), (dx, dy), l in lv:
        pts = [(hx, hy)] + [(hx + l * (math.cos(t) * dx + math.sin(t) * vx), hy + l * (math.cos(t) * dy + math.sin(t) * vy)) for t in [k * math.pi / 2 / 16 for k in range(17)]]
        sg = Polygon(pts); SWINGS.append((w, sg.buffer(0.3)))
        h = [o['label'] for o in O if geo(o).intersection(sg).area > 1e-4]
        if h: bad['문열림'].append((w['label'] + ' 열리는 자리', h))
# (5) 카트·쟁반 길
def route(pts, w, skip=()):
    g = LineString(pts).buffer(w / 2, cap_style=2, join_style=2); hit = []
    for o in O:
        if o['label'] in skip: continue
        if geo(o).intersection(g).area > 1e-4: hit.append(o['label'])
    for wl in WALLS:
        if wl.intersects(g): hit.append('벽')
    if not plate.contains(g): hit.append('바닥판 밖')
    return sorted(set(hit))
RT = {
    '음식: 비상 승강장 B 문 → 복도 → 전실 → 버틀러 팬트리 (보온 운반함 55×75)': route([(62.8, 65.55), (62.8, 64.8), (71.45, 64.8), (71.45, 69.6)], 0.62),
    '쟁반: 팬트리 → 전실 → 룸 A 문 → 탁자 옆': route([(71.45, 69.2), (71.45, 65.35), (72.9, 65.35)], 0.6),
    '쟁반: 팬트리 → 전실 → 룸 B 문 → 탁자': route([(71.45, 69.2), (71.45, 66.6), (72.9, 66.6), (72.9, 67.25), (73.6, 67.25)], 0.6),
    '바 재료: 비상 승강장 A 문 → 복도 → 바 입구 → 바텐더 틈 → 바 팬트리 (카트 50×90)': route([(17.2, 65.55), (17.2, 64.7), (8.55, 64.7), (8.55, 69.6)], 0.56),
    '트롤리: 팬트리 자리 → 바 입구 → 복도 → 라운지 정문': route([(7.75, 70.7), (8.6, 70.7), (8.6, 64.7), (40.0, 64.7), (40.0, 66.2)], 0.56, skip=('트롤리 자리(가로)',)),
    '휠체어(0.9): 복도 → 라운지 정문 → 창가 휠체어 자리': route([(40.0, 64.5), (40.0, 66.4), (36.5, 66.4)], 0.9),
    '휠체어(0.9): 복도 → 동쪽 장애인 화장실 문': route([(44.0, 64.6), (48.85, 64.6), (48.85, 65.55)], 0.9),
    '휠체어(0.9): 전실 문 → 룸 A 문(90° 꺾임)': route([(70.5, 64.7), (71.7, 64.7), (71.7, 65.35), (72.5, 65.35)], 0.9),
}
for k, v in RT.items():
    if v: bad['길'].append((k, v))
# (6) 의자 뒤 여유: 식사 0.5 · 상담 0.45 · 소파·벤치 0.10 (뒤로 밀었을 때 벽·유리·가구에 안 닿음)
OBST = unary_union([ln.buffer(0.001) for ln in WALLS] + [PL.exterior.buffer(0.001)])
CB = {}
for o in O:
    if o['room'] not in ('프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)', '룸 전실') or o['seat'] == 0: continue
    if o['shape'] == 'poly': bx, by_ = o['back']
    else: bx, by_ = {'N': (0, -1), 'S': (0, 1), 'E': (-1, 0), 'W': (1, 0)}[o['face']]
    g = geo(o); need = 0.5 if o['kind'] == 'chair' else (0.10 if o['kind'] == 'sofa' else 0.0)
    others = unary_union([geo(q) for q in O if q is not o and q['kind'] not in ('table',)] + [OBST])
    d = 0.0
    while d < 1.5:
        from shapely.affinity import translate
        sw = unary_union([translate(g, bx * t, by_ * t) for t in (d + 0.01,)])
        if sw.difference(g).intersection(others).area > 1e-6 or not PL.contains(sw): break
        d += 0.01
    CB.setdefault(o['room'], []).append(round(d, 2))
    if d + 1e-6 < need: bad['의자뒤'].append((o['room'], o['label'], round(d, 2), need))
info['의자 뒤 여유(m, 방별 가장 작은 값)'] = {k: min(v) for k, v in CB.items()}
# (7) 스툴: 서로 테두리 0.20 m↑ · 뒤 0.3 m에 가구·통로 없음
ST = [o for o in O if o['kind'] == 'stool']
FD = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
gmin = 9
for i in range(len(ST)):
    for j in range(i + 1, len(ST)):
        g = Point(*ST[i]['c']).distance(Point(*ST[j]['c'])) - ST[i]['r'] - ST[j]['r']; gmin = min(gmin, g)
        if g < 0.20 - 1e-6: bad['스툴'].append(('스툴 사이', ST[i]['c'], ST[j]['c'], round(g, 3)))
    dx, dy = FD[ST[i]['face']]; c = ST[i]['c']; rr = ST[i]['r']
    z = Point(c[0] - dx * (rr + 0.15), c[1] - dy * (rr + 0.15)).buffer(0.15).union(LineString([(c[0] - dx * rr, c[1] - dy * rr), (c[0] - dx * (rr + 0.3), c[1] - dy * (rr + 0.3))]).buffer(rr * 0.8, cap_style=2))
    for q in O:
        if q is not ST[i] and q['kind'] not in ('ledge', 'counter') and geo(q).intersection(z).area > 1e-4: bad['스툴'].append(('스툴 뒤 0.3 m에 가구', c, q['label']))
    for a in D['aisles']:
        if ST[i]['side'] == a['side'] and box(*a['box']).intersection(z).area > 1e-4: bad['스툴'].append(('스툴 뒤 0.3 m가 통로와 겹침', c, a['name']))
info['스툴 사이 가장 좁은 테두리(m)'] = round(gmin, 3)
# (8) TV: 실제 해치 1.60×0.90, 유리 0.2 m↑, 우물천장과 안 겹침, 화면 ↔ 창가 통로 0.45↑, 소파 자리 올려보는 각 ≤15° · 비스듬한 각 ≤35°
TVI = []
for t in D['천장TV']:
    h = box(*t['box'])
    if abs((t['box'][2] - t['box'][0]) - 1.6) > 1e-6 or abs((t['box'][3] - t['box'][1]) - 0.9) > 1e-6: bad['TV'].append((t['c'], '해치 크기 1.60×0.90 아님'))
    if not PL.buffer(-0.2).contains(h): bad['TV'].append((t['c'], '유리에서 0.2 m 안'))
    for c in D['우물천장']:
        if Point(*c['c']).buffer(c['r'], 64).intersection(h).area > 1e-6: bad['TV'].append((t['c'], '우물천장과 겹침'))
    gap = 74.86 - t['screen'][3]
    if gap < 0.45: bad['TV'].append((t['c'], f'화면 ↔ 창가 통로 {gap:.2f}'))
    cx, sy, hc = t['c'][0], t['screen'][1], t['center_h']
    for o in O:
        if o['room'] != 'VIP 라운지' or o['kind'] != 'sofa' or not o['mat'].startswith('curve') or abs(geo(o).centroid.x - cx) > 0.5: continue
        for k in range(5):   # 곡선 5인 소파 자리 = 가운데 반지름 1.5, 각 -45..45°
            a = math.radians(270 - 45 + k * 22.5); ex, ey = cx + 1.5 * math.cos(a), 73.05 + 1.5 * math.sin(a)
            dxy = math.hypot(cx - ex, sy - ey); up = math.degrees(math.atan2(hc - 1.1, dxy)); off = math.degrees(math.atan2(abs(cx - ex), sy - ey))
            TVI.append((cx, k + 1, round(dxy, 2), round(up, 1), round(off, 1)))
            if up > 15 + 1e-6 or off > 35 + 1e-6: bad['TV'].append((cx, f'소파 {k + 1}번 자리', round(up, 1), round(off, 1)))
info['천장 TV 소파 자리(거리·올려보는 각·비스듬한 각) 가장 나쁜 값'] = dict(거리=min(x[2] for x in TVI), 올려봄=max(x[3] for x in TVI), 비스듬=max(x[4] for x in TVI))
sw_d = math.hypot(1.3, 74.0 - 73.35); info['회전 의자(대화석) TV까지'] = dict(거리=round(sw_d, 2), 올려봄=round(math.degrees(math.atan2(0.55, sw_d)), 1), 비스듬=round(math.degrees(math.atan2(1.3, 0.65)), 1), 판정='TV 정면석 아님 — 대화석으로 표시')
wt = [o for o in O if o['kind'] == 'tv' and o['room'] == 'VIP 라운지']
info['벽걸이 65" ↔ 3인 소파 눈(m)'] = round(31.45 - 29.4, 2)
# (9) 소방
S = D['소방']['S']; DT = D['소방']['D']
HATCH = [box(*t['box']) for t in D['천장TV']]
for s in S:
    if min(h.distance(Point(*s['p'])) for h in HATCH) < 0.6 - 1e-6: bad['소방'].append(('S ↔ TV 해치 0.6 m 안', s['p']))
for s in DT:
    if min(h.distance(Point(*s['p'])) for h in HATCH) < 0.5 - 1e-6: bad['소방'].append(('D ↔ TV 해치 0.5 m 안', s['p']))
CAN = {k: Polygon(v) for k, v in D['칸'].items()}
covS = {}
for k, g in CAN.items():
    ss = [Point(*s['p']) for s in S if s['room'] == k]; dd = [s for s in DT if s['room'] == k]
    if not ss: bad['소방'].append((k, 'S 없음'))
    if not dd: bad['소방'].append((k, 'D 없음'))
    x0, y0, x1, y1 = g.bounds; worst = 0; nx = int((x1 - x0) / 0.25) + 1; ny = int((y1 - y0) / 0.25) + 1
    for i in range(nx):
        for j in range(ny):
            p = Point(x0 + i * 0.25, y0 + j * 0.25)
            if not g.buffer(-0.05).contains(p): continue
            d = min(q.distance(p) for q in ss) if ss else 99; worst = max(worst, d)
    covS[k] = round(worst, 2)
    if worst > 2.3 + 1e-6: bad['소방'].append((k, f'S에서 가장 먼 곳 {worst:.2f} m > 2.3'))
info['S 가장 먼 거리(칸별, 2.3 이하)'] = covS
FXO = [o for o in D['objs'] if o['kind'] in FIREK]
wall_all = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] != 'door'] + [Polygon(c[3]).exterior for c in F['cores']] + [Polygon(z[2][0]).exterior for z in F['zones']])
door_ln = [(w, LineString([w['a'], w['b']])) for w in D['walls'] if w['kind'] == 'door']
ext = []
for o in FXO:
    g = geo(o)
    if o['kind'] == 'exitsign':
        if not any(ln.distance(g) < 0.2 and w.get('exit') for w, ln in door_ln): bad['소방'].append(('피난구 유도등이 피난 문 위가 아님', o['label']))
        continue
    if o['kind'] == 'guide': continue
    if g.distance(wall_all) > 0.02: bad['소방'].append(('소방 설비가 벽에 안 붙음', o['label']))
    x0, y0, x1, y1 = o['box']; dx, dy = FD[o['face']]
    fr = box(x1, y0, x1 + 1, y1) if dx > 0 else box(x0 - 1, y0, x0, y1) if dx < 0 else box(x0, y1, x1, y1 + 1) if dy > 0 else box(x0, y0 - 1, x1, y0)
    for q in O:
        if q['kind'] in ('chair', 'staffchair', 'stool'): continue
        if geo(q).intersection(fr).area > 1e-4: bad['소방'].append(('소방 설비 앞 1 m에 가구', o['label'], q['label']))
    for w, sw in SWINGS:
        if sw.intersection(g).area > 1e-6: bad['소방'].append(('소방 설비가 문 열린 폭 + 0.3 m 안', o['label'], w['label']))
    ext.append(g.centroid)
far = 0
for k, g in CAN.items():
    x0, y0, x1, y1 = g.bounds
    for i in range(int((x1 - x0) / 0.5) + 1):
        for j in range(int((y1 - y0) / 0.5) + 1):
            p = Point(x0 + i * 0.5, y0 + j * 0.5)
            if g.contains(p): far = max(far, min(e.distance(p) for e in ext))
info['소화기·소화전까지 가장 먼 곳(직선 m, 20 이하)'] = round(far, 1)
if far > 20: bad['소방'].append(('소화기 20 m 넘는 곳', round(far, 1)))
info['소방 개수'] = dict(S=len(S), D=len(DT), 피난구유도등=sum(o['kind'] == 'exitsign' for o in FXO), 통로유도등=sum(o['kind'] == 'guide' for o in FXO), 소화기·소화전=len(ext))
# (10) 피난: 라운지 출구 2곳↑·0.9 m 길로 이어짐·자리마다 길 1 m 안(소파 1.6) / 양 끝 막다른 곳 표시
EX = [w for w in D['walls'] if w['kind'] == 'door' and w.get('exit')]
def room_free(k):
    g = CAN[k]; return g.difference(unary_union([geo(o) for o in O if geo(o).intersects(g)]))
def evac(k, exits, seats_room):
    free_ = room_free(k); path = free_.buffer(-0.45, join_style=2).buffer(0.45, join_style=2)
    comps = list(path.geoms) if hasattr(path, 'geoms') else [path]
    def comp_of(w):
        ln = LineString([w['a'], w['b']]).buffer(0.6)
        best = max(range(len(comps)), key=lambda i: comps[i].intersection(ln).area)
        return best if comps[best].intersection(ln).area > 0.05 else None
    ids = [comp_of(w) for w in exits]
    res = dict(출구=len(exits))
    if None in ids or len(set(ids)) != 1: bad['피난'].append((k, '출구끼리 0.9 m 길로 안 이어짐', ids)); return res
    P = comps[ids[0]]; worst = 0
    for o in O:
        if o['room'] in seats_room and o['seat'] > 0:
            dd = geo(o).distance(P); lim = 1.6 if o['kind'] in ('sofa', 'bench') else 1.0; worst = max(worst, dd)
            if dd > lim: bad['피난'].append((k, '자리가 피난 길에서 멂', o['label'], round(dd, 2)))
    res['자리 → 피난 길 가장 먼(m)'] = round(worst, 2)
    return res
LX = [w for w in EX if '라운지' in w['label']]
info['피난 라운지'] = evac('VIP 라운지', LX, ('VIP 라운지',))
if len(LX) < 2: bad['피난'].append(('라운지 출구 2곳 아님', len(LX)))
xs = sorted(set(round((w['a'][0] + w['b'][0]) / 2, 1) for w in LX)); info['라운지 출구 x'] = xs
# 막다른 곳 → v3d: 바·전실 출구 수, 가장 먼 자리 → 가까운 문, 두 문 사이
stairW, stairE = Point(21.2, 65.6), Point(58.8, 65.6)
bw = [o for o in O if o['room'] == '샴페인·티 바' and o['seat']]
ew = [o for o in O if o['room'] in ('프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)') and o['seat']]
def mid(w): return Point((w['a'][0] + w['b'][0]) / 2, (w['a'][1] + w['b'][1]) / 2)
WX = [mid(w) for w in EX if w['side'] == 'W' and abs(w['a'][0] - 9.05) < 1e-6]
EXE = [mid(w) for w in EX if w['side'] == 'E' and abs(w['a'][0] - 70.95) < 1e-6]
DEAD = dict(서쪽바=dict(출구=len(WX), 가장먼자리_가까운문=round(max(min(geo(o).centroid.distance(p) for p in WX) for o in bw), 1), 두문사이=round(WX[0].distance(WX[-1]), 2), 문_계단A=round(min(p.distance(stairW) for p in WX) + 0.9, 1)),
            동쪽룸=dict(전실출구=len(EXE), 가장먼자리_룸문_전실출구=round(max(geo(o).centroid.distance(Point(72.45, 65.35)) for o in ew) + min(Point(71.7, 65.35).distance(p) for p in EXE) + 0.75, 1), 두문사이=round(EXE[0].distance(EXE[-1]), 2), 문_계단B=round(min(p.distance(stairE) for p in EXE) + 0.9, 1)))
info['비상문 안 피난 바'] = evac('샴페인·티 바', [w for w in EX if w['side'] == 'W' and abs(w['a'][0] - 9.05) < 1e-6], ('샴페인·티 바',))
info['비상문 안 피난 전실'] = evac('룸 전실', [w for w in EX if w['side'] == 'E' and abs(w['a'][0] - 70.95) < 1e-6] + [w for w in EX if '룸 A 문' in w['label'] or '룸 B 문' in w['label']], ())
info['양 끝 출구(비상문 안 넣은 v3d)'] = DEAD
# 결과
cnt = {k: len(v) for k, v in bad.items()}
tot = sum(cnt.values())
line = (f"검사 v3d: 겹침 {cnt['겹침']} · 통로 {cnt['통로']}(통로 {na}곳, 복도 1.8/안 0.9) · 문 앞 {cnt['문앞']}({nd}곳) · 기둥 {cnt['기둥']} · 판 밖 {cnt['판밖']} · 벽 뚫음 {cnt['벽뚫음']} · "
        f"ㄱ자 {corner.split()[-1]} · 문 열림 {cnt['문열림']}({len(SW) + len(SWINGS)}곳) · 설비 줄 {cnt['설비줄']} · 길 {cnt['길']}({len(RT)}개) · 의자 뒤 {cnt['의자뒤']} · 스툴 {cnt['스툴']} · TV {cnt['TV']} · 소방 {cnt['소방']} · 피난 {cnt['피난']} → 문제 합계 {tot + int(corner.split()[-1])}")
print(line)
for k, v in bad.items():
    for x in v: print('  X', k, x)
for k, v in info.items(): print(' ', k, ':', v)
json.dump(dict(한줄=line, 문제=cnt, ㄱ자=corner, 자세히=bad, 값=info, 문열림=SW, 길=RT), open(DIR + '17F_v3d_검사결과.json', 'w'), ensure_ascii=False, indent=1, default=str)
