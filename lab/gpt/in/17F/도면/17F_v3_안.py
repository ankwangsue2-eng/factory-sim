# 17층 v3 (가)·(나) 좌표 만들기 — v2(17F_v2_안.json) 위에 회의 결론(진행자_결과.md) 넣음
# 좌표 = floor-17F.json 평면(m), 동·서 거울 x' = 80 - x. 저장소 json은 안 고침.
import json, math, copy
from shapely.geometry import Polygon, LineString, Point, box
SRC = '/home/claude/review/광수지적_1220/'
OUT = '/home/claude/review/17F_완성/도면/'
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-17F.json'))
V2 = json.load(open(SRC + '17F_v2_안.json'))
MX = 80.0
plate = Polygon(F['plate'][0]); fac = LineString(F['plate'][0] + [F['plate'][0][0]])
def mx(x): return round(MX - x, 4)

def O(side, room, kind, label, mat, seat=0, face=None, win=False, rect=None, c=None, r=None, pts=None, new='v3'):
    o = dict(side=side, room=room, kind=kind, label=label, mat=mat, new=new, seat=seat, face=face, win=win)
    if rect: o.update(shape='rect', box=[round(v, 4) for v in rect])
    elif pts: o.update(shape='poly', pts=[[round(x, 4), round(y, 4)] for x, y in pts])
    else: o.update(shape='circ', c=[round(c[0], 4), round(c[1], 4)], r=r)
    return o
def mirror(o, side):
    m = copy.deepcopy(o); m['side'] = side
    m['face'] = {'E': 'W', 'W': 'E'}.get(o['face'], o['face'])
    if o['shape'] == 'rect': b = o['box']; m['box'] = [mx(b[2]), b[1], mx(b[0]), b[3]]
    elif o['shape'] == 'poly': m['pts'] = [[mx(x), y] for x, y in o['pts']]
    else: m['c'] = [mx(o['c'][0]), o['c'][1]]
    return m
def rot_sq(cx, cy, s, ang):
    c, si = math.cos(ang), math.sin(ang)
    return [(cx + c * u - si * v, cy + si * u + c * v) for u, v in ((-s/2, -s/2), (s/2, -s/2), (s/2, s/2), (-s/2, s/2))]

def common():
    objs = [copy.deepcopy(o) for o in V2['objs'] if o['room'] in ('복도', 'EV 홀')]
    walls = [copy.deepcopy(w) for w in V2['walls']]
    aisles = [copy.deepcopy(a) for a in V2['aisles'] if not a['name'].startswith('바 ')]
    # ---- 라운지: v2에서 소파 묶음(마주 보는 3인 2 + 1인 2 + 탁자)만 빼고 나머지 그대로 ----
    V = 'VIP 라운지'
    for o in V2['objs']:
        if o['room'] != V: continue
        if o['mat'].startswith(('sofa_g', 'arm_g')): continue
        if o['kind'] == 'table' and o['shape'] == 'rect' and abs(o['box'][1] - 72.5) < 0.01: continue
        objs.append(copy.deepcopy(o))
    TV = []
    for cx, g in ((35.0, 'gA'), (40.0, 'gB'), (45.0, 'gC')):
        # 남쪽 곡선 5인 소파: 중심 (cx, 73.05), 안쪽 반지름 1.05, 바깥 2.0, 양쪽 57° → 북쪽(TV·창) 봄
        C0 = (cx, 73.05); a0, a1 = math.radians(270 - 57), math.radians(270 + 57)
        arc = [a0 + (a1 - a0) * i / 24 for i in range(25)]
        pts = [(C0[0] + 2.0 * math.cos(a), C0[1] + 2.0 * math.sin(a)) for a in arc] + \
              [(C0[0] + 1.05 * math.cos(a), C0[1] + 1.05 * math.sin(a)) for a in arc[::-1]]
        objs.append(O('C', V, 'sofa', '곡선 5인 소파', 'curve_' + g, seat=5, face='N', pts=pts))
        objs.append(O('C', V, 'table', '둥근 낮은 탁자 Ø1.0', 'table', c=(cx, 72.9), r=0.5))
        for s, ang in ((-1, -30), (1, 30)):
            objs.append(O('C', V, 'arm', '회전 1인 의자', 'swivel', seat=1, face='N', pts=rot_sq(cx + s * 1.3, 73.35, 0.8, math.radians(ang))))
        TV.append(dict(c=[cx, 74.35], box=[cx - 0.8, 73.9, cx + 0.8, 74.8], label='천장 TV 65형(내려옴)',
                       screen=[cx - 0.72, 74.3, cx + 0.72, 74.4], eye=[cx, 71.5], dist=2.85, angle_deg=13))
        aisles.append(dict(side='C', name=f'TV 밑 비움({cx:g})', box=[cx - 0.72, 73.75, cx + 0.72, 74.95], minw=0.0))
    # 보조 출구 2(동·서 짝, 1.2 m) — 복도 쪽 유리 칸막이에
    for x0 in (32.4, 46.4):
        walls.append(dict(side='C', kind='door', a=[x0, 65.6], b=[x0 + 1.2, 65.6], label='라운지 보조 출구 1.2 m'))
        aisles.append(dict(side='C', name='보조 출구 앞', box=[x0, 65.65, x0 + 1.2, 66.55], minw=0.9))
    return objs, walls, aisles, TV

# ---------------- 서쪽 샴페인·티 바 (두 안 같음, 전문가 3 좌표) ----------------
def west_bar(room='샴페인·티 바', pantry='샴페인 바 팬트리', side='W', mats=('champ',)):
    m = mats[0]; o = []
    # 창가 카운터 = v2 서쪽 곡면 카운터 그대로
    led = [x for x in V2['objs'] if x['side'] == 'W' and x['kind'] == 'ledge'][0]
    lp = Polygon(led['pts']).intersection(box(0, 0, 20, 66.25))   # 2.8 m 카운터와 안 닿게 북쪽 끝 자름
    o.append(dict(copy.deepcopy(led), room=room, mat='ledge_oak', label='창가 카운터(곡면 따라 한 줄, 꿀색 오크)', new='v3',
                  pts=[[round(x, 4), round(y, 4)] for x, y in list(lp.exterior.coords)[:-1]]))
    # 창가 의자 12 → 10 (간격 0.7)
    inner = plate.buffer(-0.8).exterior.intersection(box(4.0, 62.6, 8.55, 66.0))
    ln = inner if inner.geom_type == 'LineString' else max(inner.geoms, key=lambda g: g.length)
    if ln.coords[0][1] > ln.coords[-1][1]: ln = LineString(list(ln.coords)[::-1])
    k = 0; d = 0.15
    while k < 10 and d < ln.length:
        p = ln.interpolate(d); q = fac.interpolate(fac.project(p)); dx, dy = q.x - p.x, q.y - p.y
        face = ('E' if dx > 0 else 'W') if abs(dx) > abs(dy) else ('N' if dy > 0 else 'S')
        o.append(O('W', room, 'stool', '창가 바 의자', 'stool_' + m, seat=1, face=face, win=True, c=(p.x, p.y), r=0.22)); k += 1; d += 0.67
    o.append(O('W', room, 'counter', '바 카운터 2.8 m(일자)', 'counter_' + m, rect=[5.30, 66.85, 8.10, 67.45]))
    o.append(O('W', room, 'zone', '바텐더 0.95 m', None, rect=[5.50, 67.45, 8.10, 68.40]))
    o.append(O('W', room, 'equip', ('백바(꿀색 오닉스·유리 선반)' if m == 'champ' else '백바(월넛 책장 벽)'), 'backbar_' + m, rect=[5.75, 68.40, 8.10, 68.98]))
    for x in (5.75, 6.40, 7.05, 7.70):
        o.append(O('W', room, 'stool', '카운터 바 의자', 'stool_' + m, seat=1, face='N', c=(x, 66.6), r=0.22))
    if m == 'champ':
        o.append(O('W', room, 'cart', '샴페인 트롤리(금색)', 'gold', rect=[8.45, 65.7, 8.95, 66.6]))
    else:
        o.append(O('W', room, 'cart', '시음 트롤리(놋쇠)', 'gold', rect=[8.45, 65.7, 8.95, 66.6]))
    for p in [x for x in V2['objs'] if x['side'] == 'W' and x['room'] == '전망 바 팬트리']:
        o.append(dict(copy.deepcopy(p), room=pantry, new='v2'))
    o = [x if side == 'W' else mirror(x, 'E') for x in o]
    A = [dict(side=side, name='카운터 앞 통로', box=[5.6, 65.4, 8.4, 66.37] if side == 'W' else [71.6, 65.4, 74.4, 66.37], minw=0.9),
         dict(side=side, name='바 입구 앞', box=[7.7, 64.0, 9.0, 65.6] if side == 'W' else [71.0, 64.0, 72.3, 65.6], minw=0.9),
         dict(side=side, name='바텐더 드나드는 틈', box=[8.1, 66.85, 9.05, 68.98] if side == 'W' else [70.95, 66.85, 71.9, 68.98], minw=0.9)]
    return o, A

# ---------------- (나) 동쪽 프라이빗 룸 2 + 전실 + 버틀러 팬트리 ----------------
def east_rooms():
    o, W, A = [], [], []
    R1, R2, RV, RP = '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(4인 상담)', '룸 전실', '프라이빗 룸 팬트리'
    # 벽: 전실|방 x 72.25 (유리 + 미닫이 스마트 유리 문 2)
    W += [dict(side='E', kind='wall', a=[72.25, 62.6], b=[72.25, 64.85], label='방 벽(불연 판)'),
          dict(side='E', kind='door', a=[72.25, 64.85], b=[72.25, 65.85], label='방 A 문 1.0 m(스마트 유리)'),
          dict(side='E', kind='wall', a=[72.25, 65.85], b=[72.25, 67.95], label='방 벽(불연 판)'),
          dict(side='E', kind='door', a=[72.25, 67.95], b=[72.25, 68.95], label='방 B 문 1.0 m(스마트 유리)'),
          dict(side='E', kind='wall', a=[72.25, 68.95], b=[72.25, 69.0], label='방 벽')]
    xr = Polygon(F['plate'][0]).intersection(LineString([(72.25, 65.95), (77, 65.95)])).bounds[2]
    W.append(dict(side='E', kind='fold', a=[72.25, 65.95], b=[round(xr, 3), 65.95], label='접이 방음 칸막이(열면 한 방)'))
    # 전실
    for y in (62.65, 63.3):
        o.append(O('E', RV, 'arm', '대기 의자', 'arm_cognac', seat=1, face='S', win=True, rect=[71.45, y, 72.05, y + 0.6]))
    A.append(dict(side='E', name='전실 통로(폭 1.3)', box=[70.95, 63.95, 72.25, 69.0], minw=1.2))
    A.append(dict(side='E', name='복도 문 앞', box=[70.95, 64.0, 71.85, 65.4], minw=0.9))
    # 방 A: 둥근 탁자 Ø1.4 + 의자 6(반지름 1.15)
    o.append(O('E', R1, 'rug', '둥근 러그', 'rug_room', c=(74.1, 64.25), r=1.3))
    o.append(O('E', R1, 'table', '둥근 탁자 Ø1.4(월넛)', 'walnut', c=(74.1, 64.25), r=0.7))
    for i in range(6):
        a = math.radians(i * 60); cx, cy = 74.1 + 1.15 * math.cos(a), 64.25 + 1.15 * math.sin(a)
        fx, fy = -math.cos(a), -math.sin(a)
        face = ('E' if fx > 0 else 'W') if abs(fx) > abs(fy) else ('N' if fy > 0 else 'S')
        o.append(O('E', R1, 'chair', '식사 의자', 'linen', seat=1, face=face, win=True, pts=rot_sq(cx, cy, 0.54, a)))
    A.append(dict(side='E', name='방 A 문 앞', box=[72.25, 64.85, 73.15, 65.85], minw=0.9))
    # 방 B: 둥근 탁자 Ø0.8 + 라운지 의자 4
    o.append(O('E', R2, 'table', '둥근 탁자 Ø0.8', 'walnut', c=(73.75, 67.55), r=0.4))
    for dx, dy, f in ((-0.75, 0, 'E'), (0.75, 0, 'W'), (0, 0.75, 'S'), (0, -0.75, 'N')):
        cx, cy = 73.75 + dx, 67.55 + dy
        o.append(O('E', R2, 'chair', '상담 의자', 'linen', seat=1, face=f, win=True, rect=[cx - 0.275, cy - 0.275, cx + 0.275, cy + 0.275]))
    A.append(dict(side='E', name='방 B 문 앞', box=[72.25, 67.95, 73.15, 68.95], minw=0.9))
    tvB = dict(c=[73.75, 68.7], box=[73.2, 68.5, 74.3, 68.9], label='천장 TV 55형(내려옴)', dist=2.0, angle_deg=13)
    # 소방: 방마다 감지기·스프링클러(+비상 스피커)
    fire = [dict(room=R1, sp=[72.75, 63.3], det=[74.9, 65.3]), dict(room=R2, sp=[72.9, 66.5], det=[74.3, 66.5]),
            dict(room=RV, sp=[71.6, 66.5], det=[71.6, 68.0])]
    # 팬트리: v2 그대로 + 와인 셀러 1 (+작업대에 개수대·데우는 서랍)
    for p in [x for x in V2['objs'] if x['side'] == 'E' and x['room'] == '전망 바 팬트리']:
        q = dict(copy.deepcopy(p), room=RP, new='v2')
        if q['label'] == '작업대': q['label'] = '작업대(작은 개수대·데우는 서랍 내장)'; q['new'] = 'v3'
        o.append(q)
    o.append(O('E', RP, 'equip', '와인 셀러', 'steel', rect=[71.8, 70.6, 72.4, 71.2]))
    return o, W, A, tvB, fire

def build(var):
    objs, walls, aisles, TV = common()
    wo, wa = west_bar(); objs += wo; aisles += wa
    fire = []; tvB = None
    if var == '가':
        eo, ea = west_bar(room='서재 바', pantry='서재 바 팬트리', side='E', mats=('study',))
        objs += eo; aisles += ea
    else:
        eo, ew, ea, tvB, fire = east_rooms(); objs += eo; walls += ew; aisles += ea
    seats = {}
    for o in objs: seats[o['room']] = seats.get(o['room'], 0) + o['seat']
    D = dict(설명=f'17층 v3 ({var})안 — 도면 제안(저장소 json 안 고침). 좌표 = floor-17F.json 평면(m). 동·서 거울 x\'=80-x',
             안=var, 기둥=V2['기둥'], objs=objs, walls=walls, aisles=aisles, 천장TV=TV + ([tvB] if tvB else []), 소방=fire, 자리=seats)
    json.dump(D, open(OUT + f'17F_v3_{var}_안.json', 'w'), ensure_ascii=False, indent=0)
    print(var, '물건', len(objs), '자리', seats, '합', sum(seats.values()))

for v in ('가', '나'): build(v)
