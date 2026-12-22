# 17층 v3g (나)안 검사 — v3f 검사 + 도안팀 v3f 재검토 F7 허점 4건 막음:
#  ① 장애인 화장실 휠체어 길 = 복도 → 문 → 회전 원 가운데까지(양쪽, 문 자리는 데이터에서) ② 문짝: 포켓 방향이 문과 나란한지·그쪽 벽 길이 ≥ 문 폭, 글씨(여닫이)↔데이터(sv) 맞는지, 피난 문 열림 방식 빠짐
#  ③ 서랍 끝 뒤 사람 서는 자리 0.45 m ④ 회전 의자 좌표 = 데이터(옛 74.0 고정값 없앰) + TV 화분 띠 여유(좌우 0.15·북 0.25)는 '보류(광수 결정 대기)'로 따로 셈
#  + 장애인 화장실 동·서 좌우 대칭, 룸 A 의자 사이 0.15 m·휠체어 때 의자, 트롤리 ↔ 곡면 유리 0.15 m
# v3h 검사기 = v3g 검사기 + 광수 결정 2가지 새 검사(24 서쪽 바 남쪽 뱅킷 6 + 탁자 3·진열 띠·13석 / 25 TV 장식장 크기·자리 / 26 손님 67석)
#  + (15) 천장 TV 화면 아래 막는 것 = 화분 띠 또는 허리 장식장(0.70 m↑) 둘 다 셈
# v3i 검사기 = v3h 검사기 + 도안팀 v3h 재검토 H1~H4·H6 새 검사(27 진열 띠 바닥판 안·머리 위·탁자 외기둥 / 28 러그 ↔ 장식장 / 29 냉장고 문 여는 쪽·열리는 각 / 30 글씨 겹침 / 31 뱅킷 끝 빈틈 / 32 보조 출구 정면)
#  + (24) 진열 띠 기준을 '벽 속 1.1~2.4' → '바닥판 안 얕은 진열, 아래끝 1.35↑'로 바꿈(H1)
# 쓰는 법: python3 17F_v3i_검사.py [안.json]  (없으면 v3i) — 결과 = 17F_v3i_검사결과.json, 다른 판은 _보관/<안 이름>_검사결과(v3i검사기).json
import json, math, subprocess, sys, os
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
DIR = os.path.dirname(os.path.abspath(__file__)) + '/'
ROOT = os.path.abspath(DIR + '../../../../..') + '/'
PATH = sys.argv[1] if len(sys.argv) > 1 else DIR + '17F_v3j_나_안.json'
TAG = os.path.basename(PATH).split('_')[1]
OUTJ = DIR + ('17F_v3j_검사결과.json' if TAG == 'v3j' else f'_보관/17F_{TAG}_검사결과(v3j검사기).json')
F = json.load(open(ROOT + 'lab/gpt/a26/src/layout20/floor-17F.json'))
PL = Polygon(F['plate'][0]); plate = PL.buffer(0.002)
cores = unary_union([Polygon(c[3]).buffer(0) for c in F['cores'] if c[0] != 'hall'])
D = json.load(open(PATH))
FIREK = ('exitsign', 'guide', 'fire')
FD = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
def geo(o):
    if o['shape'] == 'rect': return box(*o['box'])
    if o['shape'] == 'poly': return Polygon(o['pts'])
    return Point(*o['c']).buffer(o['r'], 32)
def sector(cx, cy, r, a0, a1, n=24):
    return Polygon([(cx, cy)] + [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)])
col = Point(*D['기둥']['c']).buffer(D['기둥']['r_new'], 32)
O = [o for o in D['objs'] if o['kind'] not in ('zone', 'rug', 'wallcase') + FIREK]   # 진열 띠 = 벽 속·머리 위(24에서 따로)
WL = [(w, LineString([w['a'], w['b']])) for w in D['walls'] if w['kind'] in ('wall', 'glass_int', 'glass_ext', 'fold')]
bad = {k: [] for k in ('겹침', '기둥', '통로', '문앞', '판밖', '코어', '벽뚫음', '문열림', '설비줄', '길', '의자뒤', '스툴', 'TV', '소방', '피난', '벽등', '상판', '앉은자리', '문짝', '대칭', '서랍뒤', '바남쪽', '장식장', '자리수', '진열띠', '러그', '냉장고문', '글씨', '끝빈틈', '출구정면')}
HOLD = []   # 보류(광수 결정 대기) — 문제 합계에 안 넣고 따로 보임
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
        sk = a.get('skip_label'); sk = sk if isinstance(sk, list) else [sk]
        if o['label'] in sk: continue
        if geo(o).intersection(ab).area > 1e-6: bad['문앞' if door else '통로'].append((a['name'], o['label']))
    if a.get('wheel_mode'):   # 휠체어 때 의자(1개 뺀 뒤 양옆 비킨 자리)가 휠체어 자리와 안 겹침
        for p in D.get('룸A_휠체어때', {}).get('의자', []):
            if Polygon(p).intersection(ab).area > 1e-6: bad['통로'].append((a['name'], '휠체어 때 의자 겹침', round(Polygon(p).intersection(ab).area, 4)))
    if a.get('skipcol') is None and ab.intersection(col).area > 1e-6: bad['통로'].append((a['name'], '기둥'))
info['통로수'], info['문앞수'] = na, nd
# 복도 기둥 옆 실제 폭
info['복도 본 통로 폭(m)'] = round(65.6 - max(o['box'][3] for o in O if o['room'] == '복도' and o['kind'] == 'bench'), 2)
info['복도 벤치 앞 유리까지 발 여유(m)'] = round(min(o['box'][1] for o in O if o['room'] == '복도' and o['kind'] == 'bench') - 62.6, 2)
if info['복도 벤치 앞 유리까지 발 여유(m)'] < 0.5 - 1e-6: bad['앉은자리'].append(('복도 벤치 앞 유리 발 여유 0.5 아래', info['복도 벤치 앞 유리까지 발 여유(m)']))
info['기둥 남쪽 비켜 가는 폭(m)'] = round(col.bounds[1] - 62.6, 2)
info['기둥 북쪽 폭(m, 출구 없음)'] = round(65.6 - col.bounds[3], 2)
# (3) ㄱ자
r = subprocess.run(['python3', ROOT + 'tools/모서리검사.py', PATH], capture_output=True, text=True)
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
BFR = [o for o in O if o['room'] == '프라이빗 룸 팬트리' and o['label'].startswith('직립 냉장')][0]
if BFR.get('door'):   # 데이터에 적힌 문(경첩·반지름·각)으로
    dd_ = BFR['door']; SW[f"버틀러 냉장고 문({BFR['face']}쪽으로 {dd_['r']})"] = free(sector(*dd_['hinge'], dd_['r'], dd_['a0'], dd_['a1']), skip=(BFR['label'],))
    SW['버틀러 냉장고 문 앞 서는 자리'] = free(box(*dd_['front']))
else:
    SW['버틀러 냉장고 문(남쪽으로 0.7, 경첩 서쪽)'] = free(sector(71.0, 70.15, 0.7, 270, 360), skip=(BFR['label'],))
    SW['버틀러 냉장고 앞 0.9 m 비움'] = free(box(71.0, 69.25, 71.7, 70.15))
CEL = [o for o in O if '와인 셀러' in o['label']][0]; cb = CEL['box']
dr = CEL.get('drawer', 0.6)
SW['버틀러 서랍형 와인 셀러 서랍(동쪽으로 %.2f)' % dr] = free(box(cb[2], cb[1], cb[2] + dr, cb[3]))
# F7-③ 서랍 끝 뒤 사람 서는 자리 0.45 m(서랍 폭 전체)
for q in [o for o in O if o.get('drawer')]:
    x0, y0, x1, y1 = q['box']; e = x1 + q['drawer']; h = free(box(e, y0, e + 0.45, y1))
    yy = [y0 + 0.01, (y0 + y1) / 2, y1 - 0.01]
    room = [round(PL.intersection(LineString([(e, y), (e + 3, y)])).length, 3) if PL.contains(Point(e, y)) else 0 for y in yy]   # 서랍 끝 → 곡면 유리
    info[f"{q['label']} 서랍 끝 뒤 여유(남·가운데·북 m)"] = room
    if h or min(room) < 0.45 - 1e-6: bad['서랍뒤'].append((q['label'], '서랍 끝 뒤 0.45 m 모자람', room, h))
SW['셀러 위 커피·티 머신 앞 서는 자리(0.6×0.6)'] = free(box(cb[2], cb[1], cb[2] + 0.6, cb[3]))
x0, x1 = item_x('버틀러_상판', '담는 자리(아래 데우는 서랍 2단)'); SW['데우는 서랍 빼는 자리(0.55)'] = free(box(x0, 69.65, x1, 70.20))
x0, x1 = item_x('버틀러_상판', '개수대 1조(아래 온수기)'); SW['버틀러 개수대 앞 서는 자리(폭 0.3, 깊이 0.5)'] = free(box(x0 + 0.1, 69.65, x1 - 0.1, 70.15))
yb = PL.intersection(LineString([((x0 + x1) / 2, 69.65), ((x0 + x1) / 2, 75)])).bounds[3]; SW[f'버틀러 개수대 가운데 앞 깊이 {yb - 69.65:.2f} m(0.6↑)'] = [] if yb - 69.65 >= 0.6 else ['모자람']
for q in [o for o in O if o['kind'] == 'locker']:   # V11-1: 실제 코트장 자리로(옛 v3d 북쪽 좌표 아님)
    x0, y0, x1, y1 = q['box']; dx, dy = FD[q['face']]; dd = 0.45 if q.get('open') else 0.55
    if not q.get('open') and q.get('slide') and (x1 - x0) < 0.9 - 1e-6:   # 미닫이 2짝이면 순개구 = 폭/2 − 문틀 → 옷걸이 0.45 못 들어감
        bad['문열림'].append((q['label'], f'미닫이 순개구 약 {(x1 - x0) / 2 - 0.04:.2f} m < 옷걸이 0.45'))
    fr = box(x0, y1, x1, y1 + dd) if dy > 0 else box(x0, y0 - dd, x1, y0) if dy < 0 else box(x1, y0, x1 + dd, y1) if dx > 0 else box(x0 - dd, y0, x0, y1)
    SW[q['label'] + ' 앞 서는 자리·문(' + ('문 없음' if q.get('open') else '미닫이' if q.get('slide') else '여닫이') + f' {dd})'] = free(fr, skip=(q['label'],))
    lg_ = [a for a in D['aisles'] if '다리 자리' in a['name'] and a['side'] == q['side']]
    for a in lg_:
        gp = box(*a['box']).distance(fr); info[f"{q['label'][:8]} 앞 ↔ 벤치 다리 자리 틈(m)"] = round(gp, 3)
        if gp < 0.05 - 1e-6: bad['앉은자리'].append((q['label'], '앞 서는 자리 ↔ 벤치 다리 자리', round(gp, 3)))
for q in [o for o in O if o['label'].startswith('보조장')]:
    x0, y0, x1, y1 = q['box']
    SW[q['label'] + (' 앞 서는 자리(미닫이 0.40)' if q.get('slide') else ' 문(0.45)')] = free(box(x1, y0, x1 + (0.40 if q.get('slide') else 0.45), y1), skip=tuple(o['label'] for o in O if o['kind'] == 'chair') if q.get('slide') else ())
for q in [o for o in O if o['kind'] == 'bin' and o['room'] == '프라이빗 룸 팬트리']:   # V11-3: 실제 0.4 m
    x0, y0, x1, y1 = q['box']; SW['쓰레기통 꺼내는 자리(동쪽 0.4)'] = free(box(x1, y0, x1 + 0.4, y1))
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
    '휠체어(0.9): 복도 → 라운지 정문 → 러그 통로 → 묶음 사이 → 창가 통로 → 창가 휠체어 자리(서)': route([(40.0, 64.5), (40.0, 66.4), (37.5, 66.4), (37.5, 70.4), (37.5, 75.45), (33.5, 75.45), (33.5, 76.8)], 0.9),
    '휠체어(0.9): 복도 → 라운지 정문 → 러그 통로 → 묶음 사이 → 창가 통로 → 창가 휠체어 자리(동)': route([(40.0, 64.5), (40.0, 66.4), (42.5, 66.4), (42.5, 70.4), (42.5, 75.45), (46.5, 75.45), (46.5, 76.8)], 0.9),
    '휠체어(0.9): 전실 문 → 룸 A 문(90° 꺾임)': route([(70.5, 64.7), (71.7, 64.7), (71.7, 65.35), (72.5, 65.35)], 0.9),
}
# F7-① 장애인 화장실: 복도 → 문 가운데 → 문 안 곧게 → 회전 원 가운데 높이 → 원 가운데(문 자리·원 자리는 데이터에서, 0.9 m 휠체어)
for k in ('장애인 화장실(서)', '장애인 화장실(동)'):
    dw = [w for w in D['walls'] if w['kind'] == 'door' and w['label'].startswith('장애인 화장실 문') and w['side'] == ('W' if '서' in k else 'E')][0]
    dc = (dw['a'][0] + dw['b'][0]) / 2; cz = [o for o in D['objs'] if o['room'] == k and o['kind'] == 'zone'][0]['c']
    RT[f'휠체어(0.9): 복도 → {k} 문 → 안 회전 원 가운데'] = route([(dc, 64.4), (dc, cz[1]), (cz[0], cz[1])] if abs(dc - cz[0]) > 0.05 else [(dc, 64.4), (dc, cz[1])], 0.9)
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
# F7-④ 회전 의자(대화석) ↔ TV 화면: 좌표 = 데이터(옛 74.0 고정값 없앰)
SWV = []
for t in D['천장TV']:
    cx, sy, hc = t['c'][0], t['screen'][1], t['center_h']
    for o in O:
        if o['room'] != 'VIP 라운지' or o.get('mat') != 'swivel' or abs(geo(o).centroid.x - cx) > 2.0: continue
        c_ = geo(o).centroid; d_ = math.hypot(cx - c_.x, sy - c_.y)
        SWV.append(dict(거리=round(d_, 2), 올려봄=round(math.degrees(math.atan2(hc - 1.1, d_)), 1), 비스듬=round(math.degrees(math.atan2(abs(cx - c_.x), max(sy - c_.y, 1e-6))), 1)))
info['회전 의자(대화석) TV까지(가장 가까운)'] = dict(min(SWV, key=lambda x: x['거리']), 판정='TV 정면석 아님 — 대화석') if SWV else '없음'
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

# ===== v3f 새 검사 (도안팀 v3e V1~V4·V9·V11) =====
WALLU = unary_union([ln for w, ln in WL] + [PL.exterior] + [Polygon(c[3]).exterior for c in F['cores']])
# (11) V1 벽에 등: 벤치(복도 창 보는 벤치 빼고)·코트장·장·변기·세면대 — 등 쪽 변이 벽·유리에서 0.06 m 안
WB = []
for o in O:
    if o['shape'] != 'rect' or not o.get('face') or o['face'] not in FD: continue
    if not (o['kind'] in ('bench', 'locker') and o['room'] != '복도' or (o['kind'] == 'equip' and o['room'].startswith('장애인')) or o['label'].startswith('보조장')): continue
    x0, y0, x1, y1 = o['box']; dx, dy = FD[o['face']]
    back = LineString([(x1, y0), (x1, y1)]) if dx < 0 else LineString([(x0, y0), (x0, y1)]) if dx > 0 else LineString([(x0, y0), (x1, y0)]) if dy > 0 else LineString([(x0, y1), (x1, y1)])
    g = back.hausdorff_distance(back) if False else max(WALLU.distance(back.interpolate(t, normalized=True)) for t in (0, 0.5, 1))
    WB.append((o['label'], round(g, 3)))
    if g > 0.06 + 1e-6: bad['벽등'].append((o['room'], o['label'], f'등이 벽에서 {g:.2f} m 뜸'))
info['벽에 등 붙인 것(가장 먼 틈 m)'] = max(x[1] for x in WB)
# (12) 앉은 자리 다리 0.45: 벤치·소파·1인 소파(앞) ↔ 다른 가구·문 열림
def legs(o):
    if o['shape'] != 'rect' or o.get('face') not in FD: return None
    x0, y0, x1, y1 = o['box']; dx, dy = FD[o['face']]; d = 0.45
    return box(x1, y0, x1 + d, y1) if dx > 0 else box(x0 - d, y0, x0, y1) if dx < 0 else box(x0, y1, x1, y1 + d) if dy > 0 else box(x0, y0 - d, x1, y0)
SEATK = ('bench', 'sofa', 'arm')
for o in O:
    if o['kind'] not in SEATK or o['seat'] == 0 or o['room'] == '복도': continue
    lg = legs(o)
    if lg is None: continue
    for q in O:
        if q is o or q['kind'] in ('table', 'side', 'zone'): continue   # 앞 탁자는 다리 위
        if geo(q).intersection(lg).area > 1e-4: bad['앉은자리'].append((o['room'], o['label'], '다리 자리에', q['label']))
# (13) V3 피난 문: 여닫이면 열리는 자리 ↔ EV 문 앞 2.2 m 비움 · 앉은 자리 / 양쪽 문 앞 0.9 m ↔ 앉은 자리(몸·다리)
EVZ = [box(*a['box']) for a in D['aisles'] if a['name'].startswith('EV 문 앞')]
seatg = unary_union([geo(o) for o in O if o['kind'] in SEATK and o['seat']] + [g for g in (legs(o) for o in O if o['kind'] in SEATK and o['seat'] and o['room'] != '복도') if g is not None])
ND = 0
for w in EX:
    a, b = w['a'], w['b']; vert = abs(a[0] - b[0]) < 1e-6; ND += 1
    lo, hi = (min(a[1], b[1]), max(a[1], b[1])) if vert else (min(a[0], b[0]), max(a[0], b[0]))
    for sgn in (-1, 1):
        z = box(a[0] + sgn * 0.9 if sgn < 0 else a[0], lo, a[0] if sgn < 0 else a[0] + 0.9, hi) if vert else box(lo, a[1] + sgn * 0.9 if sgn < 0 else a[1], hi, a[1] if sgn < 0 else a[1] + 0.9)
        z = z.intersection(PL)
        if z.intersection(seatg).area > 1e-4: bad['피난'].append((w['label'][:20], '문 앞 0.9 m에 앉은 자리·다리'))
    for ww, sg in SWINGS:
        if ww is w:
            for e in EVZ:
                if sg.buffer(-0.3).intersection(e).area > 1e-6: bad['피난'].append((w['label'][:20], '문 열리는 자리가 EV 앞 2.2 m 비움 침범'))
            if sg.intersection(seatg).area > 1e-6: bad['피난'].append((w['label'][:20], '문 열리는 자리 0.3 m 안에 앉은 자리·다리'))
info['피난 문 앞 검사 문 수'] = ND
info['라운지 EV 홀 출구'] = [('미닫이' if w.get('slide') else '여닫이') for w in LX if abs(w['a'][0] - 29.3) < 1e-6 or abs(w['a'][0] - 50.7) < 1e-6]
# (14) V2 상판 위 물건 ↔ 아래 물을 쓰는 칸(개수대·손 씻는 곳·얼음통) 안 겹침 + 상판 안 + 앞 서는 깊이 0.6
OPEN = ('개수대', '손 씻는', '얼음통')
TOPD = {}
for k, v in D['설비'].items():
    x = v['host'][0] + v.get('pad', 0); spans = []
    for nm, w, _ in v['items']: spans.append((nm, x, x + w)); x += w
    for nm, a, b in v.get('top', []):
        if a < v['host'][0] - 1e-6 or b > v['host'][1] + 1e-6: bad['상판'].append((k, nm, '상판 밖'))
        for nm2, c, d in spans:
            if any(t in nm2 for t in OPEN) and min(b, d) - max(a, c) > 1e-6: bad['상판'].append((k, nm, '↔', nm2, f'{min(b, d) - max(a, c):.2f} m 겹침'))
        # 앞 서는 깊이(가운데에서 face 쪽으로 첫 벽·가구까지)
        dy = 1 if v['face'] == 'N' else -1; xm = (a + b) / 2; y0 = v['y'][1] if dy > 0 else v['y'][0]
        ray = LineString([(xm, y0 + dy * 0.001), (xm, y0 + dy * 3)])
        hits = [ray.intersection(WALLU)] + [ray.intersection(geo(q)) for q in O if q['kind'] not in ('zone',) and geo(q).intersects(ray)]
        dist = min([Point(xm, y0).distance(h) for h in hits if not h.is_empty] + [3])
        TOPD[f'{k}:{nm}'] = round(dist, 2)
        if dist < 0.6 - 1e-6: bad['상판'].append((k, nm, f'앞 서는 깊이 {dist:.2f} m'))
info['상판 위 물건 앞 서는 깊이(m)'] = TOPD
# (15) V4 천장 TV: 화면 하단 2.0 m↑, 아니면 화면 아래(±0.1)를 낮은 화분 띠가 다 막고 하단 1.35 m↑·띠보다 0.6 m↑
TVH = []
for t in D['천장TV']:
    lo = t['screen_h'][0]; s_ = t['screen']; foot = box(s_[0], s_[1] - 0.1, s_[2], s_[3] + 0.1)
    gd = [o for o in O if o['kind'] == 'planter' and geo(o).contains(foot)]
    cs = [o for o in O if o['kind'] == 'console' and geo(o).contains(foot) and o.get('h', 0) >= 0.70 - 1e-6]   # v3h: 허리 장식장(0.70↑)은 위로 몸을 못 넣음
    ok = lo >= 2.0 - 1e-6 or (gd and lo >= 1.35 - 1e-6 and lo - max(g.get('h', 0.45) for g in gd) >= 0.6 - 1e-6) or (cs and lo >= 1.35 - 1e-6)
    TVH.append((t['c'][0], lo, '화분 띠' if gd else '허리 장식장' if cs else '없음'))
    if not ok: bad['TV'].append((t['c'], f'화면 하단 {lo:.3f} m — 2.0 m 아래인데 화면 아래 막는 띠 없음/낮음'))
    if abs(t['center_h'] - (t['screen_h'][0] + t['screen_h'][1]) / 2) > 0.01: bad['TV'].append((t['c'], '화면 가운데 높이 숫자 안 맞음'))
info['천장 TV 화면 하단(m)·화면 아래'] = TVH
# (16) V9 소화기 벽 속 매립: 통로 쪽 돌출 0.06 m 이하
for o in FXO:
    if o['kind'] != 'fire' or '소화전' in o['label']: continue
    x0, y0, x1, y1 = o['box']; dep = (x1 - x0) if o['face'] in ('E', 'W') else (y1 - y0)
    if dep > 0.06 + 1e-6: bad['소방'].append(('소화기 통로 돌출', o['label'][:12], round(dep, 2)))
# (17) V10 장애인 화장실 안 기구
for k in ('장애인 화장실(서)', '장애인 화장실(동)'):
    ks = [o['label'] for o in D['objs'] if o['room'] == k]
    for need in ('변기', '세면대', '안전손잡이', '휠체어 회전'):
        if not any(need in x for x in ks): bad['겹침'].append((k, need + ' 없음'))
    circ = [o for o in D['objs'] if o['room'] == k and o['kind'] == 'zone']
    if not circ: continue
    cg = geo(circ[0])
    if not Polygon(D['칸'][k]).buffer(0.001).contains(cg): bad['겹침'].append((k, '회전 Ø1.5가 칸 밖'))
    for o in O:
        if o['room'] == k and not o.get('knee') and geo(o).intersection(cg).area > 1e-4: bad['겹침'].append((k, '회전 원 안에', o['label']))
# ===== v3g 새 검사 (도안팀 v3f F7 허점) =====
# (18) F7-② 문짝: 포켓 방향 = 문과 나란함 · 그쪽 벽(벽·코어·칸 경계) 길이 ≥ 문 폭 / 글씨 ↔ 데이터 / 피난 문 열림 방식
WALLP = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] == 'wall'] + [Polygon(c[3]).exterior for c in F['cores']] + [Polygon(z[2][0]).exterior for z in F['zones']]).buffer(0.02)
NDOOR = 0
for w in D['walls']:
    if w['kind'] != 'door' or w.get('core'): continue
    NDOOR += 1; a, b = w['a'], w['b']; lb = w['label']; vert = abs(a[0] - b[0]) < 1e-6; Lw = math.hypot(b[0] - a[0], b[1] - a[1])
    if w.get('pocket'):
        p = w['pocket']
        if (vert and p not in ('N', 'S')) or (not vert and p not in ('E', 'W')): bad['문짝'].append((lb[:24], f'포켓 {p} 가 문 선과 안 나란함(허공)'))
        else:
            if vert: y_ = max(a[1], b[1]) if p == 'N' else min(a[1], b[1]); seg = LineString([(a[0], y_), (a[0], y_ + (Lw if p == 'N' else -Lw))])
            else: x_ = max(a[0], b[0]) if p == 'E' else min(a[0], b[0]); seg = LineString([(x_, a[1]), (x_ + (Lw if p == 'E' else -Lw), a[1])])
            cov = seg.intersection(WALLP).length
            if cov < Lw * 0.95: bad['문짝'].append((lb[:24], f'포켓 넣을 벽 {cov:.2f} m < 문 폭 {Lw:.2f} m'))
    if '여닫이' in lb and not w.get('sv'): bad['문짝'].append((lb[:24], '글씨 = 여닫이인데 열리는 방향(sv) 없음'))
    if '여닫이' in lb and '미닫이' in lb: bad['문짝'].append((lb[:24], '글씨에 여닫이·미닫이가 같이 있음'))
    if lb.count(' m(') >= 2: bad['문짝'].append((lb[:24], '글씨에 문 폭이 두 번(덮어씀)'))
    if w.get('exit') and not w.get('sv') and not w.get('slide'): bad['문짝'].append((lb[:24], '피난 문인데 여닫이·미닫이 정보 없음'))
    if w.get('exit') and w.get('slide') and w.get('pocket') and '라운지' in lb and not w.get('failsafe'): bad['문짝'].append((lb[:24], '피난 포켓 미닫이인데 화재·정전 자동 열림·손 비상 열림 표시 없음'))
info['문짝 검사 문 수'] = NDOOR
# (19) 장애인 화장실 동·서 좌우 대칭(x = 40 축, 기구·문·회전 원)
def msig(o, east):
    if o['shape'] == 'circ': x, y = o['c']; return ('c', round(80 - x if east else x, 2), round(y, 2))
    x0, y0, x1, y1 = o['box']; return ('r', o['kind'], round(80 - x1 if east else x0, 2), round(y0, 2), round(80 - x0 if east else x1, 2), round(y1, 2))
SWC = sorted(msig(o, False) for o in D['objs'] if o['room'] == '장애인 화장실(서)'); SEC = sorted(msig(o, True) for o in D['objs'] if o['room'] == '장애인 화장실(동)')
if SWC != SEC: bad['대칭'].append(('장애인 화장실 동·서 기구 좌우 대칭 아님', len(set(SWC) ^ set(SEC))))
dws = {w['side']: w for w in D['walls'] if w['kind'] == 'door' and w['label'].startswith('장애인 화장실 문')}
if 'W' in dws and 'E' in dws and abs((80 - (dws['W']['a'][0] + dws['W']['b'][0]) / 2) - (dws['E']['a'][0] + dws['E']['b'][0]) / 2) > 0.01: bad['대칭'].append(('장애인 화장실 문 자리 좌우 대칭 아님', dws['W']['a'][0], dws['E']['a'][0]))
# (20) 룸 A 식사 의자 사이 0.15 m↑(평소·휠체어 때) · 휠체어 자리 ↔ 보조장
CHR = [geo(o) for o in O if o['room'] == '프라이빗 룸 A(6인 식사)' and o['kind'] == 'chair']
gmn = min(CHR[i].distance(CHR[j]) for i in range(len(CHR)) for j in range(i + 1, len(CHR)))
info['룸 A 식사 의자 사이 가장 좁은(m)'] = round(gmn, 3)
if gmn < 0.15 - 1e-6: bad['앉은자리'].append(('룸 A 식사 의자 사이', round(gmn, 3), '0.15 아래'))
WM = [Polygon(p) for p in D.get('룸A_휠체어때', {}).get('의자', [])]
if WM:
    g2 = min(WM[i].distance(WM[j]) for i in range(len(WM)) for j in range(i + 1, len(WM))); info['룸 A 휠체어 때 의자 사이 가장 좁은(m)'] = round(g2, 3)
    if g2 < 0.15 - 1e-6: bad['앉은자리'].append(('룸 A 휠체어 때 의자 사이', round(g2, 3)))
    RAg = Polygon(D['칸']['프라이빗 룸 A(6인 식사)'])
    for pg in WM:
        if not RAg.buffer(0.001).contains(pg): bad['앉은자리'].append(('룸 A 휠체어 때 의자가 방 밖', [round(v, 2) for v in pg.bounds]))
        for o in O:
            if o['room'] == '프라이빗 룸 A(6인 식사)' and o['kind'] not in ('chair', 'table') and geo(o).intersection(pg).area > 1e-4: bad['앉은자리'].append(('룸 A 휠체어 때 의자 ↔', o['label']))
wz = [a for a in D['aisles'] if a['name'].startswith('룸 A 휠체어')]
if wz:
    eq = [geo(o) for o in O if o['room'] == '프라이빗 룸 A(6인 식사)' and o['label'].startswith('보조장')]
    gq = min(box(*wz[0]['box']).distance(e) for e in eq) if eq else 9; info['룸 A 휠체어 자리 ↔ 보조장(m)'] = round(gq, 3)
    if gq < 0.05 - 1e-6: bad['앉은자리'].append(('룸 A 휠체어 자리 ↔ 보조장 딱 붙음', round(gq, 3)))
# (21) 트롤리 ↔ 곡면 바깥 유리 0.15 m↑
for o in O:
    if o['kind'] == 'cart':
        gq = geo(o).distance(PL.exterior); info[f"{o['label']} ↔ 곡면 유리(m)"] = round(gq, 3)
        if gq < 0.15 - 1e-6: bad['문열림'].append((o['label'], f'곡면 유리와 {gq:.3f} m — 꺼낼 때 부딪힘'))
# (22) 유리 원칙(12/21): 남쪽 양 끝 16.5 m(x 4.0~20.5 · 59.5~76.0) = 막힌 벽, 가운데 39 m = 유리 / 창 보는 벤치는 유리 앞에만
if D.get('유리원칙'):
    SOL = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] == 'wall' and '돌' in w['label']])
    for x0, x1 in D['유리원칙']['막힘']:
        cov = LineString([(x0, 62.6), (x1, 62.6)]).intersection(SOL.buffer(0.01)).length
        if cov < (x1 - x0) - 0.02: bad['벽등'].append(('남쪽 끝 막힌 벽 모자람', x0, x1, round(cov, 2)))
    for w in D['walls']:
        if w['kind'] == 'glass_ext' and abs(w['a'][1] - 62.6) < 1e-6 and abs(w['b'][1] - 62.6) < 1e-6:
            for x0, x1 in D['유리원칙']['막힘']:
                if min(max(w['a'][0], w['b'][0]), x1) - max(min(w['a'][0], w['b'][0]), x0) > 0.01: bad['벽등'].append(('막힐 곳에 유리 남음', w['label']))
    for o in O:
        if o['room'] == '복도' and o['kind'] == 'bench':
            x0, _, x1, _ = o['box']
            if any(min(x1, b) - max(x0, a) > 0 for a, b in D['유리원칙']['막힘']): bad['앉은자리'].append(('창 보는 벤치가 막힌 벽 앞', o['box'][:1]))
    info['복도 창 보는 벤치 수'] = sum(1 for o in O if o['room'] == '복도' and o['kind'] == 'bench')
# (23) F7-④ TV 화분 띠 여유(좌우 0.15·북 0.25·높이) — 광수 결정 대기라 '보류'로 따로 셈(합계 밖)
for t in D['천장TV']:
    s_ = t['screen']
    for g in [o for o in O if o['kind'] == 'planter' and abs(geo(o).centroid.x - t['c'][0]) < 1.0]:
        x0, y0, x1, y1 = g['box']; side = min(s_[0] - x0, x1 - s_[2]); north = y1 - s_[3]
        if side < 0.15 - 1e-6: HOLD.append((t['c'][0], f'화분 띠 좌우 여유 {side:.2f} m < 0.15'))
        if north < 0.25 - 1e-6: HOLD.append((t['c'][0], f'화분 띠 북쪽 여유 {north:.2f} m < 0.25'))
        if g.get('h', 0.45) < 0.70: HOLD.append((t['c'][0], f"화분 띠 높이 {g.get('h', 0.45)} m — 정강이 높이(발 걸림)"))
info['보류(광수 결정 대기) — 천장 TV'] = len(HOLD)
# ===== v3h 새 검사 (광수 결정 2가지) =====
# (24) 서쪽 바 남쪽 = 뱅킷 6석 1개 + 둥근 탁자 Ø0.55 × 3 · 등 = 남쪽 막힌 벽 · 남향 바 의자 0 · 진열 띠 벽 속 1.1~2.4 m(뱅킷 위) · 서쪽 선반 남쪽 끝 y ≥ 63.85 · 바 13석
BAR = '샴페인·티 바'
BQ = [o for o in D['objs'] if o['room'] == BAR and o.get('banquette')]
TB = [o for o in D['objs'] if o['room'] == BAR and o['kind'] == 'table' and o['shape'] == 'circ']
WC_ = [o for o in D['objs'] if o['room'] == BAR and o['kind'] == 'wallcase']
if len(BQ) != 1: bad['바남쪽'].append(('뱅킷 개수', len(BQ), '1이어야 함'))
else:
    q = BQ[0]; x0, y0, x1, y1 = q['box']; gq = box(*q['box'])
    if q['seat'] != 6: bad['바남쪽'].append(('뱅킷 자리', q['seat'], '6이어야 함'))
    if q['face'] != 'N': bad['바남쪽'].append(('뱅킷이 북쪽(바 쪽)을 안 봄', q['face']))
    if abs(y0 - 62.6) > 0.01: bad['바남쪽'].append(('뱅킷 등이 남쪽 벽에 안 붙음', y0))
    if abs((x1 - x0) - 4.45) > 0.01 or abs((y1 - y0) - 0.6) > 0.01: bad['바남쪽'].append(('뱅킷 크기 4.45×0.6 아님', round(x1 - x0, 2), round(y1 - y0, 2)))
    sol = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w.get('solid')])
    if LineString([(x0, 62.6), (x1, 62.6)]).intersection(sol.buffer(0.01)).length < (x1 - x0) - 0.02 and PL.exterior.distance(LineString([(x0, 62.6), (x1, 62.6)])) > 0.02:
        bad['바남쪽'].append(('뱅킷 뒤가 막힌 벽(돌)이 아님',))
    pitch = (x1 - x0) / q['seat']; info['뱅킷 한 자리 폭(m)'] = round(pitch, 3)
    if pitch < 0.6 - 1e-6: bad['바남쪽'].append(('뱅킷 한 자리 폭 0.6 m 아래', round(pitch, 3)))
    if len(TB) != 3: bad['바남쪽'].append(('둥근 탁자 개수', len(TB), '3이어야 함'))
    for t in TB:
        if abs(t['r'] * 2 - 0.55) > 0.005: bad['바남쪽'].append(('탁자 지름 0.55 아님', t['c'], t['r'] * 2))
        if not (x0 <= t['c'][0] <= x1): bad['바남쪽'].append(('탁자가 뱅킷 앞이 아님', t['c']))
        g = Point(*t['c']).distance(gq) - t['r']
        if not (0.0 <= g <= 0.15): bad['바남쪽'].append(('탁자 ↔ 뱅킷 앞 틈 0~0.15 m 아님', t['c'], round(g, 3)))
    if TB:
        tg = min(Point(*TB[i]['c']).distance(Point(*TB[j]['c'])) - TB[i]['r'] - TB[j]['r'] for i in range(len(TB)) for j in range(i + 1, len(TB))) if len(TB) > 1 else 9
        info['바 탁자 사이 가장 좁은(m)'] = round(tg, 3)
        if tg < 0.9 - 1e-6: bad['바남쪽'].append(('탁자 사이 0.9 m 아래(서빙·휠체어 길)', round(tg, 3)))
        cst = [o for o in O if o['room'] == BAR and o['kind'] == 'stool' and o.get('face') == 'N']
        lane = min(o['c'][1] - o['r'] for o in cst) - max(t['c'][1] + t['r'] for t in TB) if cst else 9
        info['바 손님 길(탁자 앞 ↔ 카운터 의자 뒤, m)'] = round(lane, 2)
        if lane < 1.5 - 1e-6: bad['바남쪽'].append(('바 가운데 손님 길 1.5 m 아래', round(lane, 2)))
    if len(WC_) != 1: bad['바남쪽'].append(('진열 띠 개수', len(WC_), '1이어야 함'))
    for w in WC_:
        a, b = w['h']
        if a < q.get('h_back', 1.0) + 0.05: bad['바남쪽'].append(('진열 띠 아래끝이 소파 등받이와 0.05 m 안', a))
        wx0, wy0, wx1, wy1 = w['box']
        if wx0 < x0 - 1e-6 or wx1 > x1 + 1e-6: bad['바남쪽'].append(('진열 띠가 뱅킷 위를 벗어남', w['box']))
s_south = [o for o in D['objs'] if o['room'] == BAR and o['kind'] == 'stool' and o.get('face') == 'S']
if s_south: bad['바남쪽'].append(('남쪽 보는 바 의자 남음', len(s_south)))
for o in D['objs']:
    if o['room'] == BAR and o['kind'] == 'ledge':
        my = min(p[1] for p in o['pts']); info['서쪽 선반 남쪽 끝 y'] = my
        if my < 63.85 - 1e-6: bad['바남쪽'].append(('서쪽 선반 남쪽 끝이 63.85 아래(뱅킷 쪽 안 짧아짐)', my))
bs = sum(o.get('seat', 0) for o in D['objs'] if o['room'] == BAR); info['바 자리'] = bs
if bs != 13: bad['자리수'].append(('바 자리', bs, '13이어야 함'))
# (25) 천장 TV 장식장(안2): TV마다 1개 · 1.80×0.65×0.78 · 화면 아래를 다 막음 · 화면 ↔ 장식장 끝 좌우 0.15↑ · 남 0.25↑ · 북 0.25↑ · 창가 통로 안 막음 · 화분 띠 0
CS = [o for o in O if o['kind'] == 'console' and o['room'] == 'VIP 라운지']
CSV = []
for t in D['천장TV']:
    s_ = t['screen']; cc = [o for o in CS if abs(geo(o).centroid.x - t['c'][0]) < 0.5]
    if len(cc) != 1: bad['장식장'].append((t['c'][0], '장식장 개수', len(cc))); continue
    c_ = cc[0]; x0, y0, x1, y1 = c_['box']
    if abs((x1 - x0) - 1.80) > 0.005 or abs((y1 - y0) - 0.65) > 0.005 or abs(c_.get('h', 0) - 0.78) > 0.005: bad['장식장'].append((t['c'][0], '크기 1.80×0.65×0.78 아님', round(x1 - x0, 3), round(y1 - y0, 3), c_.get('h')))
    side = min(s_[0] - x0, x1 - s_[2]); south = s_[1] - y0; north = y1 - s_[3]
    CSV.append((t['c'][0], round(side, 2), round(south, 2), round(north, 2)))
    if side < 0.15 - 1e-6 or south < 0.25 - 1e-6 or north < 0.25 - 1e-6: bad['장식장'].append((t['c'][0], f'화면 ↔ 장식장 끝 좌우 {side:.2f} 남 {south:.2f} 북 {north:.2f} (0.15·0.25·0.25↑)'))
    if abs(geo(c_).centroid.x - t['c'][0]) > 0.01: bad['장식장'].append((t['c'][0], '장식장 가운데 ≠ TV 가운데'))
    if y1 > 74.86 - 0.1 + 1e-6: bad['장식장'].append((t['c'][0], f'장식장 북쪽 끝 {y1} — 창가 통로(74.86)와 0.1 m 안'))
info['TV 장식장 여유(가운데 x, 좌우·남·북 m)'] = CSV
if any(o['kind'] == 'planter' for o in D['objs']): bad['장식장'].append(('화분 띠가 남음',))
# (26) 손님 67석(라운지 45 · 바 13 · 룸 A 6 · 룸 B 3)
SEATN = {}
for o in D['objs']: SEATN[o['room']] = SEATN.get(o['room'], 0) + o.get('seat', 0)
for k, n in (('VIP 라운지', 45), (BAR, 13), ('프라이빗 룸 A(6인 식사)', 6), ('프라이빗 룸 B(3인 상담·피팅)', 3)):
    if SEATN.get(k, 0) != n: bad['자리수'].append((k, SEATN.get(k, 0), f'{n}이어야 함'))
info['손님 자리(라운지·바·룸 A·룸 B)'] = sum(SEATN.get(k, 0) for k in ('VIP 라운지', BAR, '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)'))
# ===== v3i 새 검사 (도안팀 v3h 재검토 H1~H4·H6) =====
# (27) H1 진열 띠: 바닥판 안 · 아래끝 1.35↑(앉은 머리 1.20~1.35) · 앞면이 등받이 앞면보다 안 나옴 · 스프링클러 머리에서 0.6 m↑ / 탁자 0.72~0.75·외기둥·무릎 0.65↑
for w in WC_:
    g = box(*w['box']); out = g.difference(plate).area
    info['진열 띠: 바닥판 밖 넓이(m²)·깊이(m)·아래끝(m)'] = (round(out, 3), round(w['box'][3] - w['box'][1], 3), w['h'][0])
    if out > 1e-4: bad['진열띠'].append(('진열 띠가 건물 바닥판 밖', round(out, 3), 'm²'))
    if w['h'][0] < 1.35 - 1e-6: bad['진열띠'].append(('진열 띠 아래끝이 앉은 머리(1.20~1.35 m)와 겹침', w['h'][0]))
    if BQ and w['box'][3] > BQ[0]['box'][1] + BQ[0].get('back_d', 0.15) + 1e-6: bad['진열띠'].append(('진열 띠가 등받이보다 앞으로 나옴', w['box'][3]))
    ds = min(Point(*s_['p']).distance(g) for s_ in S); info['진열 띠 ↔ 스프링클러(m)'] = round(ds, 2)
    if ds < 0.6 - 1e-6: bad['진열띠'].append(('스프링클러 0.6 m 안', round(ds, 2)))
for t in TB:
    if not (0.72 - 1e-6 <= t.get('h', 0.70) <= 0.75 + 1e-6): bad['진열띠'].append(('바 탁자 높이 0.72~0.75 아님', t['c'], t.get('h', '0.70(글씨)')))
    if t.get('leg') != '외기둥': bad['진열띠'].append(('바 탁자 외기둥 표시 없음', t['c']))
# (28) H2 러그 ↔ 장식장 안 걸침(0.03 m↑) · 낮은 탁자 전부, 소파·회전 의자는 앞부분이 러그 위(넓이 40 %↑)
RGV = []
for r_ in [o for o in D['objs'] if o['kind'] == 'rug' and o['room'] == 'VIP 라운지']:
    rg = Point(*r_['c']).buffer(r_['r'], 128)
    for c_ in CS:
        if abs(geo(c_).centroid.x - r_['c'][0]) > 1: continue
        ov_ = rg.intersection(geo(c_)).area / geo(c_).area
        if ov_ > 1e-4: bad['러그'].append((r_['c'][0], f'장식장이 러그에 {ov_ * 100:.1f} % 걸침'))
        elif rg.distance(geo(c_)) < 0.03 - 1e-6: bad['러그'].append((r_['c'][0], '장식장과 0.03 m 안'))
    for o in O:
        if o['room'] != 'VIP 라운지' or not (o.get('mat', '') or '').startswith(('curve', 'swivel')) and not o['label'].startswith('둥근 낮은 탁자'): continue
        g = geo(o)
        if abs(g.centroid.x - r_['c'][0]) > 2: continue
        f_ = g.intersection(rg).area / g.area; RGV.append((o['label'][:9], round(f_, 2)))
        if f_ < (0.999 if o['kind'] == 'table' else 0.4): bad['러그'].append((r_['c'][0], o['label'], f'러그 위 {f_ * 100:.0f} %'))
info['러그 위에 올라간 비율(가장 작은)'] = {k: min(v for n_, v in RGV if n_ == k) for k in {x[0] for x in RGV}}
# (29) H3 버틀러 냉장고: 열린 문짝이 남쪽(상판·셀러 쪽)을 안 막음 · 90° 다 열림(곡면벽) · 문 앞 0.5×0.5가 남쪽에서 이어짐
hx, hy = BFR['door']['hinge']; ry = (BFR['box'][1] + BFR['box'][3]) / 2
if hy < ry: bad['냉장고문'].append(('경첩이 남쪽 — 열린 문짝이 남쪽 작업 자리를 막음', BFR['door']['hinge']))
tip = Point(hx + BFR['door']['r'], hy)   # 90° 열렸을 때 문 끝
info['버틀러 냉장고: 90° 열린 문 끝 ↔ 곡면벽(m)'] = round(PL.exterior.distance(tip), 3) if PL.contains(tip) else '벽에 닿음'
if not PL.contains(tip) or PL.exterior.distance(tip) < 0.02: bad['냉장고문'].append(('90° 다 못 열림(곡면벽)',))
if hy >= ry:
    h_ = free(box(hx, BFR['door']['front'][1] - 0.45, hx + 0.5, hy - 0.05), skip=(BFR['label'],))
    if h_: bad['냉장고문'].append(('남쪽에서 냉장고 앞으로 오는 길 0.5 m 막힘', h_))
# (30) H4 장식장 글씨 ↔ TV 화면 막대 안 겹침(글씨 높이 0.08 m로 봄)
for c_ in CS:
    x0, y0, x1, y1 = c_['box']; lx, ly = c_.get('lab_xy', [(x0 + x1) / 2, (y0 + y1) / 2])
    for t in D['천장TV']:
        s_ = t['screen']
        if s_[0] < lx < s_[2] and s_[1] - 0.04 < ly < s_[3] + 0.04: bad['글씨'].append((t['c'][0], '장식장 글씨가 TV 화면 막대와 겹침'))
# (31) H6 뱅킷 양 끝 ↔ 옆 벽·유리 빈틈 0.05 m↑면 마감 판이 있어야 함
if len(BQ) == 1:
    x0, y0, x1, y1 = BQ[0]['box']; side_ = unary_union([LineString([w['a'], w['b']]) for w in D['walls'] if w['kind'] in ('glass_ext', 'glass_int', 'wall') and abs(w['a'][1] - w['b'][1]) > 0.05])
    for nm, xa, xb in (('서쪽', x0 - 0.6, x0), ('동쪽', x1, x1 + 0.6)):
        ray = LineString([(xb, y0 + 0.3), (xa, y0 + 0.3)]) if nm == '서쪽' else LineString([(xa, y0 + 0.3), (xb, y0 + 0.3)])
        hit = ray.intersection(side_)
        if hit.is_empty: continue
        gap = Point(ray.coords[0]).distance(hit); fill = sum(ray.intersection(geo(o)).length for o in O if o['kind'] == 'filler')
        info[f'뱅킷 {nm} 끝 빈틈 → 남는 틈(m)'] = (round(gap, 2), round(gap - fill, 3))
        if gap - fill > 0.05: bad['끝빈틈'].append((nm, f'빈틈 {gap - fill:.2f} m — 마감 판 없음'))
# (32) H6 보조 출구 정면: 문 폭 그대로 복도 끝(벤치 뒤 y 63.55)까지 가구 0
for w in D['walls']:
    if w['kind'] == 'door' and w['label'].startswith('라운지 보조 출구'):
        z = box(w['a'][0], 63.1, w['b'][0], 65.6)
        for o in O:
            if geo(o).intersection(z).area > 1e-4: bad['출구정면'].append((w['a'][0], o['label'], f"{(min(o['box'][2], w['b'][0]) - max(o['box'][0], w['a'][0])):.2f} m 겹침"))
mw = [w for w in D['walls'] if w['label'].startswith('라운지 정문')][0]
bn = [geo(o) for o in O if o['room'] == '복도' and o['kind'] == 'bench']
info['(알림) 정문 문짝 90° 끝 ↔ 맞은편 벤치(m) — v3c부터 그대로'] = round(min(Point(x, 65.6 - 0.9).distance(g) for g in bn for x in (mw['a'][0], mw['b'][0])), 2)
# 결과
# (31) v3j: 고객 승강기 4대가 섬 — 문 4 · 문 앞 1.5 m 비움 · 문과 마주 보는 의자까지 · 유도 화살표가 승강기 문을 안 가리킴(계단으로) · 꼭대기 높이
bad['고객승강기'] = []
LF = [w for w in D['walls'] if w.get('lift')]
if len(LF) != 4: bad['고객승강기'].append(('고객 승강기 문 4개 아님', len(LF)))
mn = 9
for w in LF:
    x, y = w['a'][0], (w['a'][1] + w['b'][1]) / 2; fr = box(x, y - 0.75, x + 1.5, y + 0.75) if x < 40 else box(x - 1.5, y - 0.75, x, y + 0.75)
    for o in O:
        if o['kind'] in ('zone',): continue
        g_ = geo(o)
        if g_.intersection(fr).area > 1e-4: bad['고객승강기'].append(('문 앞 1.5 m에', o['label'][:16]))
        if o['room'] == 'EV 홀': mn = min(mn, g_.distance(LineString([w['a'], w['b']])))
info['고객 승강기 문 ↔ 가장 가까운 홀 가구(m)'] = round(mn, 2)
for o in O:
    if o['kind'] == 'guide' and 60 < o['box'][1] < 65.6:
        cx_ = (o['box'][0] + o['box'][2]) / 2; tg = [20.5 <= 21.2 <= 21.9 and 21.2, 58.8]; near_ = min(tg, key=lambda t: abs(t - cx_)); want = 'W' if near_ < cx_ else 'E'
        if o.get('dir') != want: bad['고객승강기'].append(('복도 유도 화살표가 가까운 계단 쪽이 아님', o['box'], o.get('dir')))
cnt = {k: len(v) for k, v in bad.items()}
tot = sum(cnt.values())
line = (f"검사 {TAG}(v3j 검사기): 겹침 {cnt['겹침']} · 통로 {cnt['통로']}(통로 {na}곳, 복도 1.8/안 0.9) · 문 앞 {cnt['문앞']}({nd}곳) · 기둥 {cnt['기둥']} · 판 밖 {cnt['판밖']} · 벽 뚫음 {cnt['벽뚫음']} · "
        f"ㄱ자 {corner.split()[-1]} · 문 열림 {cnt['문열림']}({len(SW) + len(SWINGS)}곳) · 설비 줄 {cnt['설비줄']} · 길 {cnt['길']}({len(RT)}개) · 의자 뒤 {cnt['의자뒤']} · 스툴 {cnt['스툴']} · TV {cnt['TV']} · 소방 {cnt['소방']} · 피난 {cnt['피난']} · 벽에 등 {cnt['벽등']} · 상판 {cnt['상판']} · 앉은 자리 {cnt['앉은자리']} · "
        f"문짝 {cnt['문짝']}({NDOOR}곳) · 대칭 {cnt['대칭']} · 서랍 뒤 {cnt['서랍뒤']} · [새] 바 남쪽 뱅킷 6+탁자 3 {cnt['바남쪽']} · TV 장식장 {cnt['장식장']} · 자리 수(바 13·67석) {cnt['자리수']} · [H] 진열 띠·탁자 {cnt['진열띠']} · 러그 {cnt['러그']} · 냉장고 문 {cnt['냉장고문']} · 글씨 {cnt['글씨']} · 끝 빈틈 {cnt['끝빈틈']} · 보조 출구 정면 {cnt['출구정면']} · [새] 고객 승강기 문 {cnt['고객승강기']} → 문제 합계 {tot + int(corner.split()[-1])}" + (f" (보류 {len(HOLD)}건)" if HOLD else ''))
print(line)
for k, v in bad.items():
    for x in v: print('  X', k, x)
for x in HOLD: print('  보류', x)
for k, v in info.items(): print(' ', k, ':', v)
json.dump(dict(한줄=line, 문제=cnt, 보류_광수결정대기=HOLD, ㄱ자=corner, 자세히=bad, 값=info, 문열림=SW, 길=RT), open(OUTJ, 'w'), ensure_ascii=False, indent=1, default=str)
