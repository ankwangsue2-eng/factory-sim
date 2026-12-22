# 1층 v2.1 정식 도면(도안팀 v1 검토 1F-D1~D7 고침, 영화관 비상문 3). 바탕 = 1F_지금.json(게임 a26에서 그대로 뽑음, 1F_지금_뽑기.cjs). 방 쓰임·큰 벽·매장 이름·쇼룸·영화관 자리는 그대로, 사람 0명
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from 아래층_공통_틀 import *
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
J = json.load(open(HERE + '1F_지금.json')); A = J['data']; pi = math.pi; H = 0; V = pi / 2
P = Plan('1F', '1층 v2.1 — 정문·명품·화장품·자동차 쇼룸·영화관'); M = lambda x, y: (80 - x, y)
PER = Polygon([(x - 260, 18 - z) for x, z in A['perimeter199']]).buffer(0); PLATE = PER.union(box(35.05, -12, 44.95, 0)); P.plate = PLATE
NAME = {'B13': ('람보르기니 쇼룸', 'show', '차 5대 전시(그대로)'), 'B23': ('방재센터·보안실·청소창고', 'staff', '방재·보안 모니터, 청소 도구장'), 'B3': ('VALDREN(명품 가방 1)', 'lux', '명품 가방'), 'B5': ('paleyne(화장품 1)', 'cos', '화장품'), 'B7': ('ONYVÈRE(화장품 2)', 'cos', '화장품'), 'B9': ('QUIVELLE(화장품 2-2)', 'cos', '화장품'), 'B12': ('ESKAVÉ(정문 팝업)', 'pop', '바뀌는 팝업 매장'), 'B8': ('FERNOLÉ(화장품 3)', 'cos', '화장품'), 'B10': ('TALVÉO(화장품 3-2)', 'cos', '화장품'), 'B6': ('HALVIQUE(명품 잡화 2)', 'lux', '명품 잡화'), 'B4': ('ORLAVIN(명품 잡화 3)', 'lux', '명품 가방'), 'B24': ('전시 준비·반입 창고', 'store', '전시물·팝업 물건 창고'), 'B14': ('쇼룸 상담·계약 라운지', 'lounge', '차 상담 7석 + 접수대'), 'B15': ('팝업존 서', 'pop', '바뀌는 팝업 매장'), 'B16': ('팝업존 동', 'pop', '바뀌는 팝업 매장'), 'B1': ('정문 홀·컨시어지', 'lobby', '정문 자동문 두 겹 + 안내대'), 'S24W': ('직원 EV 홀(서)', 'staff', '직원 EV W3 타는 곳'), 'S24E': ('직원 EV 홀(동)', 'staff', '직원 EV E3 타는 곳')}
SHOPS = [n for n, k, u in NAME.values() if k in ('lux', 'cos', 'pop')]; BRAND = {'명품 잡화 1': 'B3', '명품 잡화 3': 'B4', '화장품 1': 'B5', '화장품 2': 'B7', '화장품 2-2': 'B9', '정문 팝업': 'B12', '팝업존 서': 'B15', '팝업존 동': 'B16', '명품 잡화 2': 'B6', '화장품 3': 'B8', '화장품 3-2': 'B10'}
z = {q[3]['bid']: unary_union([pg(p) for p in [q[2]]]) for q in A['zones']}
nur = box(19.5, -2, 22.4, 3.1).intersection(z['B11'])
for b, (n, k, u) in NAME.items(): P.room(n, z[b], k, u, b)
P.room('수유실', nur, 'care', '수유 의자·소파, 기저귀대, 세면대, 유모차 자리 2', 'B11'); P.room('고객센터·유모차 대여', z['B11'].difference(nur), 'care', '접수대, 유모차 3·휠체어 2 대여', 'B11')
# 코어
USE = dict(stair='피난 계단', vest='부속실(방화문 두 겹)', ev='승강기', wc='손님 화장실', shaft='설비·배관', esc='에스컬레이터(지하 1층 ↔ 2층)', hall='고객 EV 홀')
for kind, cid, nm, p in A['cores']:
    side = '서' if np.mean([q[0] for q in p]) < 40 else '동'
    key = {'stair': f'계단 {cid}', 'hall': nm, 'esc': f'에스컬레이터({side})', 'wc': f'{nm}({side})'}.get(kind, f'{nm} {cid}' + (f'({side})' if kind == 'shaft' else ''))
    P.core(key, pg(p).buffer(.002).buffer(-.002), kind, USE[kind] if nm != '피난 출구(공원 쪽)' else '계단에서 바로 밖(공원)으로 나가는 곳', cid)
# 영화관(1층에 보이는 것만). 북쪽 일반문은 닫힌 그대로
arc = [(40 - 20 * math.cos(i * pi / 80), 14 - 10 * math.sin(i * pi / 80)) for i in range(81)]; CIN = Polygon(arc + [(60, 58), (22.5, 58), (22.5, 62), (20, 62)]).buffer(0).difference(box(35.05, 0, 44.95, 4.4)).difference(box(59.36, 38.07, 60, 45.25))
c_ = lambda *b: box(*b).intersection(CIN)
CR = [('1관(IMAX, 119석+휠체어 2)', c_(22.5, 13, 46, 36.37), 'hall_c', '영화관 1관 — 자리 그대로'), ('2관(4D, 57석+휠체어 2)', c_(22.5, 41.6, 40, 58), 'hall_c', '영화관 2관 — 자리 그대로'), ('영화관 서쪽 나가는 길', c_(20, 13, 22.5, 52.3), 'plaza', '1·2관이 끝나고 나가는 길(비상 전용 문 2)'), ('영화관 안전용품 창고', c_(20, 52.3, 22.5, 62), 'store', '비상 손전등·담요·청소 도구(막다른 길이던 자리)'), ('1관 뒤 길', c_(22.5, 36.37, 46, 38.5), 'plaza', '로비 ↔ 서쪽 길(방화문 D12)'), ('영화관 비품 창고', c_(22.5, 38.5, 43.6, 41.6), 'store', '안경·담요·청소차'), ('가족 화장실(영화관)', c_(43.6, 38.5, 46, 41.6), 'wcf', '장애인·가족 화장실'),
      ('여자 화장실(영화관 북)', c_(50.35, 48.5, 55, 58), 'wc', '칸 14·세면 4'), ('남자 화장실(영화관 북)', c_(55, 48.5, 60, 58), 'wc', '칸 6·소변기 13·세면 5'), ('여자 화장실(영화관 남)', c_(55, 11.7, 60, 18), 'wc', '칸 5·세면 3'), ('남자 화장실(영화관 남)', c_(55, 18, 60, 23), 'wc', '칸 2·소변기 2·세면 2'), ('매점 안쪽', c_(55, 23, 60, 30.5), 'kitchen', '팝콘·음료 만드는 자리'), ('매점 창고', c_(50.35, 30.5, 60, 34), 'store', '팝콘·컵 재고 선반'), ('영화관 직원 사무', c_(50.35, 34, 60, 38.02), 'staff', '책상 3·보관장')]
NICHE = box(58.85, 45.9, 60.0, 48.1); CIN = CIN.difference(NICHE); used = unary_union([g for _, g, _, _ in CR])      # 동쪽 비상문을 1.05 m 안으로 들임
P.core('영화관 계단 C-ST', c_(47.6, 48.5, 50.35, 52), 'stair', '위 3·4관으로 가는 계단', 'C-ST')
for i, (y0, y1) in enumerate(((52, 55.35), (55.35, 58)), 1): P.core(f'영화관 EV R{i}', box(47.6, y0, 50.35, y1), 'ev', '영화관 위층 승강기', f'EV-R{i}')
P.core('영화관 EV C1', box(23, 9.1, 25.6, 11.7), 'ev', '유리 승강기(지하 1층 ↔ 영화관)', 'EV-C1'); P.core('영화관 EV C2', box(54.4, 9.1, 57, 11.7), 'ev', '유리 승강기(지하 1층 ↔ 영화관)', 'EV-C2')
used = unary_union([used] + [k['g'] for n, k in P.K.items() if n.startswith('영화관')]); lob = CIN.difference(used)
CR += [('영화관 로비·매표·카페', big(lob.intersection(box(0, 0, 80, 34))), 'plaza', '무인 매표 6, 기다리는 자리, 카페 14석'), ('2관 앞 홀', big(lob.intersection(box(0, 34, 80, 99))), 'plaza', '2관 입구·화장실 앞')]
for n, g, k, u in CR: P.room(n, g, k, u, '영화관')
# 손님 길 = 남는 바닥
rest = PLATE.difference(unary_union([r['g'] for r in P.all().values()] + [CIN]).buffer(.006)).buffer(-.12).buffer(.12)
for n, b, u in (('북쪽 손님 길', box(0, 62, 80, 66), '쇼룸·EV 홀·화장실 앞 큰 길 3.6 m'), ('서쪽 손님 길', box(0, 1, 26, 62).difference(box(20.84, -1, 40, 7)), '명품·화장품 앞 큰 길, 에스컬레이터'), ('동쪽 손님 길', box(54, 1, 80, 62).difference(box(40, -1, 59.16, 7)).union(NICHE), '명품·화장품 앞 큰 길, 에스컬레이터'), ('정문 서쪽 길', box(20.84, -1, 35.05, 7), '정문 홀 ↔ 서쪽 매장, 남쪽 EV·계단'), ('정문 동쪽 길', box(44.95, -1, 59.16, 7), '정문 홀 ↔ 동쪽 매장, 남쪽 EV·계단')): P.room(n, big(rest.intersection(b)), 'corridor', u)
# ---- 벽 ----
def fixe(q):
    x, y0, a, L, t = q[:5]; e = abs(abs(x - 300) - 8.45) < 1e-3 and abs(a + pi / 2) < 1e-2
    if e and abs(y0 - 21.35) < .01: y0, L = 19.725, 3.05
    if e and abs(y0 - 26.15) < .01: y0, L = 24.525, 3.75
    return x, y0, a, L, t
for q in A['edges']:
    x, y0, a, L, t = fixe(q); x -= 260; y = 18 - y0; P.wall((x - math.cos(a) * L / 2, y - math.sin(a) * L / 2), (x + math.cos(a) * L / 2, y + math.sin(a) * L / 2), 'wall', max(.1, min(t, .2)))
ring = list(PER.exterior.coords); OUT = A['outerDoors199']; pl = LineString(ring)
for o in OUT: a, b = [(p[0] - 260, 18 - p[1]) for p in o['endpoints']]; pl = pl.difference(LineString([a, b]).buffer(.22))
pl = pl.difference(box(35, -13, 45, 0))
for g in pl.geoms: P.line(list(g.coords), 'wall_ext', .5, '바깥벽(안쪽 마감선 = 바닥판 끝에서 0.25)')
for x in (29.3, 50.7): P.line([(x, 65.6), (x, 77.3)], 'glass_shop', .1, 'EV 홀 ↔ 쇼룸 유리')
P.wall((35.05, -12), (35.05, -8), 'wall', .16); P.wall((44.95, -12), (44.95, -8), 'wall', .16)
for x0, x1 in ((35.05, 35.7), (37.5, 37.9), (42.1, 42.5), (44.3, 44.95)): P.wall((x0, -12), (x1, -12), 'wall', .12, '정문 바깥 틀')
WALLI = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15] + [149, 150, 151, 152, 153, 165, 166, 167, 168, 177, 178, 179, 180, 181, 190, 191] + list(range(193, 205)) + [209, 331, 332] + list(range(339, 349)) + [353, 413, 414] + list(range(425, 430)) + list(range(469, 474)) + list(range(485, 490)) + list(range(491, 501)); OB = J['obstacles']
def rb(i): x, y, w, d = OB[i][:4]; return x - w / 2, y - d / 2, x + w / 2, y + d / 2
for i in WALLI:
    x0, y0, x1, y1 = rb(i); w, d = x1 - x0, y1 - y0
    P.wall(*(((x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)) if w > d else (((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1))), 'wall', min(w, d), '영화관 벽', **(dict(설비안됨=True) if i in (209, 331, 332, 353, 413, 414) else {}))
P.line([p for p in arc if p[0] <= 35.05], 'wall', .16, '영화관 둥근 벽'); P.line([p for p in arc if p[0] >= 44.95], 'wall', .16, '영화관 둥근 벽')
# ---- 문 ----
LAB = {'wc': '화장실 입구(문 없음)', 'ev': '승강기 문', 'open': '트인 입구', 'auto': '유리 자동문', 'slide': '자동 미닫이문'}
FIRE_SV = {(21.2, 67.8): 'S', (17.2, 65.6): 'S', (21.2, 65.6): 'S', (6, 49): 'S', (8, 47.5): 'W', (6, 27): 'S', (8, 25): 'W', (29.65, -.2): 'S', (29.65, -2.6): 'S', (31.55, -3.95): 'E', (26.3, 74.8): 'E', (8.5, 65.6): 'N', (58.75, 62): 'N', (8.5, 62.6): 'S'}
for q in A['doors']:
    x, y, a, w, t = q[0] - 260, 18 - q[1], q[2], q[3], q[4]
    if t == 'fire' and abs(abs(x - 40) - 8.45) < .01: y = -3.95
    m = x > 40 and not (58 < x < 59 and y == 62); k = (round(80 - x if m else x, 2), round(y, 2)); sv = next((v for (p, r), v in FIRE_SV.items() if abs(p - k[0]) < .06 and abs(r - k[1]) < .06), None); f = None
    if sv: f = FV[sv]; f = (-f[0], f[1]) if m else f
    if t == 'open' and abs(x - 21.1) < .1: lab, typ_ = '수유실 자동 미닫이문 1.0(안에서 잠금)', 'auto'
    else: typ_ = None
    if typ_: pass
    elif t == 'fire': lab = ('계단 방화문' if abs(y - 67.8) < .1 or y in (49, 27) or abs(y + 2.6) < .1 else '피난 출구 방화문' if y == -3.95 else '부속실 방화문') + f' {w}'
    elif t == 'card': lab = '직원 카드문 0.9' if y != 74.8 else '배관 점검문 0.9'
    else: lab = f'{LAB[t]} {w}'
    typ = {'wc': 'wc', 'ev': 'ev', 'open': 'open', 'auto': 'auto', 'slide': 'auto', 'fire': 'fire', 'card': 'shaft' if y == 74.8 or abs(x - 58.75) < .1 else 'card'}[t]; typ = typ_ or typ; pk = [[(20.6, 3.1), (19.6, 3.1)]] if typ_ else None
    if typ == 'auto' and w == 3: pk = [[(x, y - 3), (x, y - 1.5)], [(x, y + 1.5), (x, y + 3)]]
    if t == 'slide': pk = [[(x - .52, y), (x - 1.56, y)]] if x < 40 else [[(x + .52, y), (x + 1.56, y)]]
    d = P.door(x, y, a, w, typ, lab, f, exit=t == 'fire' or typ == 'auto' and w == 3)
    if pk: d['pocket'] = pk
KO = {1: ('방재센터 바깥문', 0), 6: ('창고 반입문', 0), 7: ('남쪽 피난 출구', 1), 14: ('남쪽 피난 출구', 1), 8: ('W1 피난 출구', 1), 9: ('E1 피난 출구', 1), 10: ('W2 피난 출구', 1), 11: ('E2 피난 출구', 1), 12: ('서문(손님)', 1), 13: ('동문(손님)', 1)}
EXITS = {}
for o in OUT:
    (x0, z0), (x1, z1) = o['endpoints']; x0, x1, y0, y1 = x0 - 260, x1 - 260, 18 - z0, 18 - z1; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; a = math.atan2(y1 - y0, x1 - x0); n = np.array((-math.sin(a), math.cos(a))); n = n if not PER.contains(Point(cx + n[0], cy + n[1])) else -n; nm, ex = KO[o['id']]; g = o['k'] == 'g'; w = o['w']
    d = P.door(cx, cy, a, w if not g else 2.4, 'out' if not g else 'auto', f'{nm} {w}', None if g else tuple(n), exit=bool(ex), 밖=True)
    if g:      # 두 짝 1.5씩 → 옆 유리 고정창 0.6 안에 다 못 들어가 접어 여닫는 자동문으로
        d.update(typ='out', sv=[round(float(v), 4) for v in n], label=f'{nm} 2.4 (자동 여닫이 두 짝 1.2, 밖으로 열림)', new=1)
        c, q = math.cos(a), math.sin(a); L = math.hypot(x1 - x0, y1 - y0)
        for s_ in (1, -1): P.wall((cx + c * 1.2 * s_, cy + q * 1.2 * s_), (cx + c * (L / 2 + .22) * s_, cy + q * (L / 2 + .22) * s_), 'glass_shop', .1, '문 옆 고정 유리')
    if o['id'] in (12, 13): EXITS.setdefault(nm, []).append([round(float(cx - n[0] * .4), 2), round(float(cy - n[1] * .4), 2)])
for nm, x, y in (('W1 부속실', 8.3, 25), ('E1 부속실', 71.7, 25), ('W2 부속실', 8.3, 47.5), ('E2 부속실', 71.7, 47.5), ('남쪽 계단 부속실(서)', 29.65, .1), ('남쪽 계단 부속실(동)', 50.35, .1)): EXITS[nm] = [[x, y]]
SAFE = {'A 계단 부속실': [[21.2, 65.3], [17.2, 65.3]], 'B 계단 부속실': [[58.8, 65.3], [62.8, 65.3]]}
for x, s_ in ((36.6, '서'), (43.4, '동')): P.door(x, -12, H, 1.8, 'out', f'정문 바깥문({s_}) 1.8 (자동 여닫이 두 짝, 밖으로 열림)', (0, -1), exit=True, 밖=True, new=1); EXITS.setdefault('정문', []).append([x, -11.6])
for x in (37.1, 40, 42.9): P.door(x, -8, H, 1.8, 'out', '정문 안쪽문 1.8 (자동 여닫이 두 짝 0.9, 밖으로 열림)', (0, -1), exit=True, new=1)
for a, b in ((35.05, 36.2), (38.0, 39.1), (40.9, 42.0), (43.8, 44.95)): P.wall((a, -8), (b, -8), 'glass_shop', .12, '정문 안쪽 유리')
CD = {'D12': ('방화문 D12 2.0', (1, 0), 'fire'), 'C15': ('매점 창고문 1.0', (0, 1), 'card'), 'C14': ('사무 직원문 1.13', (1, 0), 'card'), 'D18': ('비품 창고문 1.0', (0, 1), 'card'), 'C-ST': ('영화관 계단 방화문 1.0', (-1, 0), 'fire'), 'H1-IN': ('1관 들어가는 문 1.8', (1, 0), 'fire'), 'H1-OUT': ('1관 나가는 문 1.8', (-1, 0), 'fire'), 'D10': ('2관 들어가는 문 1.8', (1, 0), 'fire'), 'H2-OUT': ('2관 나가는 문 1.8', (-1, 0), 'fire')}
for q in J['doors']:
    if q['id'] in CD: l, sv, t = CD[q['id']]; P.door(q['x'], q['y'], H if q['face'] in 'NS' else V, q['w'], t, l, sv, exit=q['id'] != 'C-ST' and t == 'fire', double=q['w'] > 1.5)
    if q['id'] == 'WC-cinema-4-A1': d = P.door(44.8, 38.5, H, 1.04, 'auto', '자동 미닫이문 1.04 — 가족 화장실'); d['pocket'] = [[(44.28, 38.5), (43.24, 38.5)]]
for x0, y, w, t in ((51.3, 48.5, 1.4, 'a'), (55.8, 48.5, 1.4, 'a')): P.door(x0, y, H, w, 'wc', '화장실 입구(문 없음) 1.4')
for y in (15.1, 20.9): P.door(55, y, V, 1.8, 'wc', '화장실 입구(문 없음) 1.8')
for i, y in enumerate((53.67, 56.67)): P.door(47.6, y, V, .9, 'ev', '승강기 문 0.9')
P.wall((47.6, 52), (47.6, 53.22)); P.wall((47.6, 54.12), (47.6, 56.22)); P.wall((47.6, 57.12), (47.6, 58))
P.door(25.6, 10.4, V, 1.1, 'ev', '승강기 문 1.1'); P.door(54.4, 10.4, V, 1.25, 'ev', '승강기 문 1.25')
for x0, x1, s_ in ((23, 25.6, 1), (54.4, 57, -1)): P.wall((x0, 9.1), (x1, 9.1), 'glass_shop', .1, 'EV 유리'); P.wall((x0, 11.7), (x1, 11.7), 'glass_shop', .1, 'EV 유리')
# 에스컬레이터 셔터 + 옆 방화문(10·9층과 같은 방식)
POST = []
for x, s_, d_ in ((14.97, '서', -1), (65.03, '동', 1)):
    for y, k in ((31.6, '남'), (45.4, '북')):
        P.door(x, y, V, .9, 'wicket', f'에스컬({s_}) {k}쪽 옆 방화문 0.9 (평소 닫힘, 안에서 밀면 열림)', (d_, 0), exit=True, new=1, frm='에스컬레이터 안', to=f'{s_}쪽 손님 길')
        for a, b in ((y - .65, y - .45), (y + .45, y + .65)): P.wall((x, a), (x, b), 'wall', .12, '셔터 옆 방화 기둥')
P.FIRE['셔터'] = [dict(이름=f'에스컬 방화셔터({s_})', line=[[a, 30.85], [b, 30.85], [b, 46.15], [a, 46.15], [a, 30.85]], 옆문='큰 길 쪽 남·북 0.9 두 곳(따로 선 방화 벽)') for s_, a, b in (('서', 14.97, 19.03), ('동', 60.97, 65.03))]
P.FIRE['셔터'].append(dict(이름='영화관 에스컬 구멍 방화셔터(지하 1층 ↔ 1층)', line=[[31.3, 7.95], [39.85, 7.95], [39.85, 11.2], [31.3, 11.2], [31.3, 7.95]], 옆문='구멍 둘레만 막음 — 1층 로비 바닥은 그대로 걸음(갇히는 자리 0)'))
# 매장 앞 유리 = 구역 선에서 벽·문·코어·바깥벽을 뺀 나머지
WU = unary_union([seg(w).buffer(.16) for w in P.W]); COR = unary_union([k['g'] for k in P.K.values()]).buffer(.02)
def glass(n, kind='glass_shop'):
    g = LineString(P.R[n]['g'].exterior.coords).difference(WU).difference(PER.exterior.buffer(.3)).difference(COR)
    for q in (g.geoms if hasattr(g, 'geoms') else [g]):
        if q.length > .2: P.line(list(q.coords), kind, .1, '매장 앞 유리')
for n in SHOPS + ['쇼룸 상담·계약 라운지', '람보르기니 쇼룸', '고객센터·유모차 대여']: glass(n); WU = unary_union([WU] + [seg(w).buffer(.16) for w in P.W[-6:]])
# ---- 가구: 매장 진열(게임 그대로 + 고친 곳) ----
STY = {'wall': ('벽 진열장', 'wallc', '#C9B496'), 'side': ('낮은 벽 진열장', 'wallc', '#CDBCA0'), 'low': ('낮은 전시대', 'flat', '#E3CFA6'), 'island': ('화장품 섬 진열대', 'island', '#DCC9A8'), 'bag': ('가방 진열 테이블', 'flat', '#E3CFA6'), 'leatherTall': ('가죽 소품 진열대', 'island', '#DCC9A8'), 'figure': ('마네킹 받침', 'figure', '#EFE3CC'), 'art': ('그림 칸막이', 'part', '#D8CDBA'), 'desk': ('계산대', 'count', '#B58D62'), 'chair': ('직원 의자', 'chair', '#8FA58C')}
for b in J['navBlocks']:
    if not b.get('shop') or b['style'] == 'staff': continue
    n = NAME[BRAND[b['shop']]][0]; x, y, a, w, d, st = b['x'], b['y'], b['a'], b['w'], b['d'], b['style']; m = x > 40; mx = 80 - x if m else x; near = lambda p, q: abs(mx - p) < .03 and abs(y - q) < .03; new = None
    if 'VALDREN' in n or 'ORLAVIN' in n:
        if st == 'bag' and y > 56 and (y < 58.6): y, w = 57.2, .96                # 계산대 옆 테이블 짧게(사이 0.06 → 1.07)
        elif st == 'bag': y += 0
        if st == 'figure' and y > 56: y += 1.36                                # 큰 입구에서 계산대가 보이게
        if near(11.19, 59.43): continue                                  # 계산대 자리
        if near(9.56, 62.19): mx, w, new = 9.66, .99, 1                  # 직원 EV 벽에 0.11 파고들던 것
        if st == 'bag' and w > 1: y += .25                                          # 남쪽 벽 진열장 앞 0.94 → 1.19
    if ('paleyne' in n or 'HALVIQUE' in n) and st in ('desk', 'chair'): mx -= .08
    if ('ONYVÈRE' in n or 'FERNOLÉ' in n):
        if near(7.56, 23.62) or near(8.37, 23.62) or near(15.35, 11.65): continue              # 소화기 자리 / 상담 자리
        if abs(y - 23.62) < .004 and 8 < mx < 11: mx += .115
        if near(15.98, 23.61): st, b['h'] = 'side', 1.25                  # 유리 앞 높은 장 → 낮은 장
        if st == 'wall' and y < 18: q = .06 if 1 else 0; mx += q * abs(math.sin(a)); y -= q * math.cos(a)
    if ('QUIVELLE' in n or 'TALVÉO' in n) and near(19.12, 1.39): continue   # 소화전 자리
    if st in ('desk', 'chair') and '팝업존' in n: y -= .25; new = 1 if st == 'desk' else None
    if st in ('desk', 'chair') and 'ESKAVÉ' in n: mx, y = mx + (.085 if m else -.085), y + .1
    x = 80 - mx if m else mx; l, k, c = STY[st]; l = {'island': '명품 잡화 유리 진열대'}.get(st, l) if 'HALVIQUE' in n else l; rtxt = '(아래 서랍 = 재고)' if k in ('island', 'wallc') and P.R[n]['kind'] in ('cos', 'pop') else ''
    P.rot(n, f'{l}{rtxt} {w:.2f}×{d:.2f}', k, x, y, w, d, a, c, b['h'], seat=1 if st == 'chair' else None, new=new, staff=.9 if k == 'count' else None, staffonly=True if st == 'chair' else None, src='게임')
VAL, ORL, PAL, HAL, ONY, FER, QUI, TAL = [NAME[b][0] for b in ('B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10')]
def consult(rm, x, y, mir, ang=0, n=1, name='상담 탁자(거울) 1.0×0.55'):      # 화장 상담 한 자리: 거울 달린 탁자 1.0×0.55, 마주 앉는 의자 2
    cx = 80 - x if mir else x; an = -ang if mir else ang; f = np.array((math.sin(an), -math.cos(an)))
    P.rot(rm, name, 'talk', cx, y, 1., .55, an, '#D8C7A8', .74, new=1)
    for s_ in (1, -1): q = np.array((cx, y)) + f * s_ * .56; P.chair(rm, q[0], q[1], an + (pi if s_ > 0 else 0), '상담 의자 0.44', new=1)
for mir, rm in ((0, VAL), (1, ORL)):
    P.B(rm, '계산대 1.8×0.7', 'count', 10.95, 58.75, 11.65, 60.55, '#B58D62', 'E', .95, mir, new=1, staff=.9); q = (10.45, 59.65); P.chair(rm, 80 - q[0] if mir else q[0], q[1], pi / 2 if not mir else -pi / 2, '직원 의자', staffonly=True, new=1)
    for y in (57.12, 58.32): P.B(rm, '잠금 재고장 1.2×0.45', 'stock', 8.12, y, 8.57, y + 1.18, '#AEB6BA', 'E', 2.1, mir, new=1, staffonly=True)
    x, y = 15.95, 50.75; cx = 80 - x if mir else x; P.put(rm, '둥근 상담 탁자 Ø0.6', 'table_r', list(Point(cx, y).buffer(.3, 16).exterior.coords)[:-1], (0, 1), '#8A6243', .5, new=1)
    for s_ in (1, -1): P.chair(rm, cx, y + s_ * .56, 0 if s_ > 0 else pi, '상담 의자 0.44', new=1)
for mir, rm in ((0, PAL), (1, HAL)):
    consult(rm, 6.5, 39.75, mir, 0, name='상담 탁자(거울) 1.0×0.55' if rm == PAL else '상담 탁자(가죽 깔개) 1.0×0.55')
    P.B(rm, '낮은 잠금 재고장 0.9×0.45', 'stock', 10.9, 41.02, 11.8, 41.47, '#AEB6BA', 'S', 1.2, mir, new=1, staffonly=True)
for mir, rm in ((0, ONY), (1, FER)):
    consult(rm, 10.78, 8.15, mir, -.61 + pi / 2); consult(rm, 15.55, 12.6, mir, 0)
for mir, rm in ((0, QUI), (1, TAL)):
    for x, y in ((17.2, -.17), (23.12, -4.42)): consult(rm, x, y, mir, 0)
for mir, rm in ((0, '팝업존 서'), (1, '팝업존 동')): P.B(rm, '낮은 전시대 0.8×1.2', 'flat', 24.55, 59.85, 25.35, 61.05, '#E3CFA6', 'E', .9, mir, new=1)
for w in J['bays']:      # 바깥 쇼윈도(잠금) = 뒤판 ~ 바깥벽
    L = LineString(w['wall']); pts = [PER.exterior.interpolate(PER.exterior.project(Point(p))).coords[0] for p in w['wall']]; g = Polygon(w['wall'] + pts[::-1]).buffer(0); g = big(g); c = g.representative_point(); n = next((n for n, r in P.R.items() if r['g'].contains(c)), None); g = big(g.intersection(P.R[n]['g'].buffer(-.02)).intersection(PLATE.buffer(-.27)).simplify(.02)); a, b = np.array(w['wall'][0]), np.array(w['wall'][-1]); v = np.array((-(b - a)[1], (b - a)[0])); v = v / np.linalg.norm(v); v = v if v @ (np.array((40, 20)) - a) > 0 else -v
    P.put(n, '바깥 쇼윈도(잠금, 매장 대표 연출)', 'stage', list(g.exterior.coords)[:-1], v, '#D9D2BF', 5.2, src='게임')
# 고객센터·수유실
g = '고객센터·유모차 대여'
P.B(g, '접수대 1.05×0.6(낮은 자리 0.5 포함)', 'count', 23.36, 2.15, 24.4, 2.75, '#B58D62', 'N', .95, new=1, staff=.8, t='접수대'); P.chair(g, 23.95, 1.71, pi, '직원 의자', new=1, staffonly=True)
for i in range(3): P.B(g, '빌려 주는 유모차 0.55×0.9', 'pram', 23.5, -1.86 + i * .58, 24.4, -1.31 + i * .58, '#6E7A86', 'W', 1.0, src='게임')
for i in range(2): P.B(g, '빌려 주는 휠체어(접음) 0.35×0.9', 'pram', 23.5, -.12 + i * .38, 24.4, .23 + i * .38, '#6E7A86', 'W', .95, new=1)
g = '수유실'
P.B(g, '수유 소파 0.8×0.58', 'sofa', 19.88, -.3, 20.45, .52, '#C8BBA6', 'E', .8, seat=1, src='게임'); P.B(g, '수유 의자 0.84×0.6', 'sofa', 19.88, -1.48, 20.52, -.64, '#C8BBA6', 'E', .97, seat=1, src='게임'); P.B(g, '세면대 0.75×0.46', 'sink', 19.9, 1.15, 20.36, 1.9, '#F4F2EE', 'E', .85, src='게임'); P.B(g, '기저귀 가는 대 1.3×0.6', 'sink', 21.0, -1.66, 22.3, -1.06, '#E8E3DA', 'N', .9, src='게임')
P.B(g, '불투명 가림벽 1.25(높이 2.0)', 'part', 19.87, .72, 21.12, .8, '#D8CDBA', 'S', 2.0, new=1)
P.B(g, '유모차 세우는 자리 0.95×0.6', 'park', 19.88, 2.4, 20.5, 3.02, '#DDE7EF', 'E', 0, mark=True, new=1); P.B(g, '유모차 세우는 자리 0.6×0.95', 'park', 21.72, 2.02, 22.32, 2.97, '#DDE7EF', 'W', 0, mark=True, new=1)
# 정문 홀
g = '정문 홀·컨시어지'; r = 1.2; ringp = [(40 + r * math.sin(t), 2.73 - r * math.cos(t)) for t in np.linspace(-2.5, 2.5, 26)] + [(40 + .8 * math.sin(t), 2.73 - .8 * math.cos(t)) for t in np.linspace(2.5, -2.5, 26)]
P.put(g, '컨시어지 둥근 안내대 Ø2.4(북쪽으로 드나듦)', 'desk', ringp, (0, -1), '#B58D62', 1.0, src='게임')
for x in (39.7, 40.3): P.chair(g, x, 3.0, 0, '직원 의자', staffonly=True, src='게임')
P.B(g, '세움 안내판 0.94×0.3', 'part', 41.75, 2.58, 42.69, 2.88, '#5B7894', 'S', 1.6, src='게임')
for x in (35.9, 44.1): P.put(g, '큰 화분 Ø0.75', 'plant', list(Point(x, -5.4).buffer(.375, 12).exterior.coords)[:-1], (0, 1), '#7E9270', 1.6, src='게임')
P.B(g, '안내 기다리는 줄 1.0×1.8(바닥 표시, 3명)', 'queue', 39.5, -.75, 40.5, 1.05, '#BFD8EA', 'N', 0, mark=True, new=1); P.put(g, '회전문 Ø4.2', 'drum', list(Point(40, -12).buffer(2.1, 24).exterior.coords)[:-1], (0, 1), '#C9D6DC', 2.6, src='게임')
# 쇼룸 — 차 5대 그대로
g = '람보르기니 쇼룸'
for nm, X, Z, L, W_, h, yaw, c in (('Revuelto', 300, -53.6, 4.95, 2.08, 1.16, 0, '#78b729'), ('Urus', 293.1, -56.7, 5.11, 2.02, 1.638, 0, '#f7c41a'), ('Aventador SVJ', 307, -56.9, 4.94, 2.1, 1.136, 180, '#19a8e1'), ('Huracán EVO', 293.5, -51, 4.52, 1.93, 1.165, 25, '#fa6313'), ('Centenario', 306.5, -51, 4.92, 2.06, 1.143, 155, '#373a3c')): P.rot(g, f'전시차 {nm} {L}×{W_}', 'car', X - 260, 18 - Z, L, W_, math.radians(yaw), c, h, src='게임')
g = '쇼룸 상담·계약 라운지'; P.B(g, '접수대 3.4×0.74', 'count', 33.0, 60.62, 36.38, 61.36, '#B58D62', 'N', .86, src='게임', staff=.9, 그대로=True, t='접수대'); P.chair(g, 34.7, 60.2, pi, '직원 의자', src='게임', staffonly=True)
for x in (39.6, 44.2):
    P.put(g, '둥근 탁자 Ø1.0', 'table_r', list(Point(x, 60).buffer(.5, 16).exterior.coords)[:-1], (0, 1), '#8A6243', .77, src='게임')
    for k in range(4):
        if x < 40 and k == 2: continue
        a = k * pi / 2; P.rot(g, '가죽 의자 0.54', 'chair', x + .939 * math.sin(a), 60 - .939 * math.cos(a), .5, .5, a + pi, '#815539', .9, seat=1, src='게임')
# 직원방·창고
g = '방재센터·보안실·청소창고'; P.B(g, '방재·보안 모니터 책상 2.1×0.8', 'desk', 8.02, 67.47, 8.81, 69.62, '#C49F70', 'W', .84, src='게임'); P.chair(g, 7.63, 68.33, pi / 2, '직원 의자', src='게임', staffonly=True); P.B(g, '보관장 0.9×0.6', 'stock', 8.14, 70.3, 8.8, 71.24, '#AEB6BA', 'W', 2., src='게임'); P.B(g, '청소 도구장 1.2×0.45', 'stock', 5.2, 65.75, 6.4, 66.2, '#AEB6BA', 'N', 2., new=1); P.B(g, '걸레 빠는 싱크 0.6×0.5', 'sink', 6.5, 65.75, 7.1, 66.25, '#9FB3C0', 'N', .85, new=1)
g = '전시 준비·반입 창고'
for y in (67.2, 68.45, 69.7): P.B(g, '창고 랙 1.2×0.55', 'rack', 71.12, y, 71.67, y + 1.22, '#AEB6BA', 'E', 2., src='게임' if y < 69 else None, new=None if y < 69 else 1, staffonly=True)
P.B(g, '손수레 자리 0.7×1.2', 'park', 73.0, 66.0, 74.2, 66.7, '#DDE7EF', 'N', 0, mark=True, new=1)
# 영화관
def obj(i, rm, label, kind, face, col, h=.9, **k): x0, y0, x1, y1 = rb(i); return P.B(rm, label, kind, x0, y0, x1, y1, col, face, h, src=k.pop('src', '게임'), **k)
LO, H1, H2 = '영화관 로비·매표·카페', '1관(IMAX, 119석+휠체어 2)', '2관(4D, 57석+휠체어 2)'
for q in J['seats']:
    if q[0] in (1, 2): x, y = q[1], q[2]; o = next(o for o in OB if abs(o[0] - x) < .02 and abs(o[1] - y) < .02); P.B((H1, H2)[q[0] - 1], '객석', 'seatc', x - o[2] / 2, y - o[3] / 2, x + o[2] / 2, y + o[3] / 2, '#8C3B4A' if q[0] == 1 else '#4A4F57', 'W', 1.1, seat=1, src='게임')
for i in (224, 225): obj(i, H1, '동반자 접이 의자', 'seatc', 'W', '#8C3B4A')
for i in (361, 362): obj(i, H2, '동반자 접이 의자', 'seatc', 'W', '#4A4F57')
for q in J['wheelchairSeats']:
    if q[0] in (1, 2): x, y = q[1], q[2]; P.B((H1, H2)[q[0] - 1], '휠체어 자리 0.90×1.40(평평한 바닥)', 'park', x - .7, y - .45, x + .7, y + .45, '#BFD8EA', 'W', 0, mark=True, wheel=True, src='게임')
obj(206, H1, '스크린·스피커 무대', 'stage', 'E', '#6E6E6E', 6); obj(350, H2, '스크린·스피커 무대', 'stage', 'E', '#6E6E6E', 6)
for i in (207, 208): x0, y0, x1, y1 = rb(i); P.B(H1, '저음 스피커', 'stage', 24.83, y0, x1, y1, '#6E6E6E', 'E', 1., src='게임')
for i in (351, 352): x0, y0, x1, y1 = rb(i); P.B(H2, '저음 스피커', 'stage', 24.73, y0, x1, y1, '#6E6E6E', 'E', 1., src='게임')
for i in (205, 349): x0, y0, x1, y1 = rb(i); P.B('영화관 서쪽 나가는 길', '안경 돌려주는 대 0.45×1.7', 'counterw', x0 + .14, y0, x1, y1, '#A9835F', 'E', 1.1, src='게임')
for k, (x0, y0, x1, y1) in enumerate(((45.22, 9.12, 49.3, 10.32), (50.61, 10.05, 52.14, 11.25))): nn = 14 if k == 0 else 6; P.B(LO, f'등 맞댄 기다리는 의자 {nn}석', 'bank', x0, y0, x1, y1, '#8FA58C', 'S', .8, seat=nn, src='게임' if k == 0 else None, new=None if k == 0 else 1)
for i in (142, 144, 146): obj(i, LO, '등 맞댄 의자 2석', 'bank', 'W', '#8FA58C', .8, seat=2)
for i in (143, 145, 147): obj(i, LO, '작은 탁자 0.44', 'table_r', 'E', '#8A6243', .7)
P.B(LO, '화분 0.5', 'plant', 49.7, 13.35, 50.25, 13.9, '#7E9270', 'N', 1.4, src='게임'); x0, y0, x1, y1 = rb(154); P.B(LO, '벽 붙박이 의자 8석', 'bank', x0 + .1, y0, 53.01, y1, '#A9835F', 'W', .85, seat=8, src='게임'); P.B(LO, '벽 붙박이 의자 6석', 'bank', 50.43, 24.79, 50.9, 30.0, '#A9835F', 'E', .85, seat=6, src='게임')
for i in range(156, 163): obj(i, LO, '카페 탁자 0.5', 'table_r', 'E', '#8A6243', .72)
for t in J['cine199']['tills']: P.rot(LO, '무인 매표·주문 기계 0.65×0.35', 'kiosk', t['x'] - .04 * math.sin(t['a']), t['y'] + .05 * math.cos(t['a']), .65, .35, t['a'] + pi, '#2F3A44', 1.7, src='게임')
P.B(LO, '에스컬레이터 구멍(지하 1층 ↔ 1층, 난간 1.2)', 'escv', 31.41, 8.05, 39.75, 11.11, '#8FA3B0', 'S', 1.2, src='게임'); P.B(LO, '위로 가는 에스컬레이터 밑(막음)', 'escv', 31.41, 11.12, 37., 12.65, '#8FA3B0', 'S', 2.1, src='게임')
g = '매점 안쪽'; x0, y0, x1, y1 = rb(163); P.B(g, '매점 주문대 5.9×0.7', 'count', 55.02, y0, x1, y1, '#B58D62', 'W', 1., src='게임', staff=.9); x0, y0, x1, y1 = rb(164); P.B(g, '팝콘·음료 만드는 대 5.8×0.8', 'work', x0, 23.87, x1, 29.63, '#C9D6DC', 'W', 1., new=1)
for i in range(3): P.B(g, '재고 선반 1.6×0.46', 'rack', 59.38, 25.0 + i * 1.65, 59.84, 26.6 + i * 1.65, '#AEB6BA', 'W', 2.1, new=1, staffonly=True)
for i in (169, 170): obj(i, '매점 창고', '재고 선반 5.6×0.46', 'rack', 'S' if i == 169 else 'N', '#AEB6BA', 2.1, staffonly=True)
for i in (171, 173, 175): obj(i, '영화관 직원 사무', '사무 책상 1.9×0.7', 'desk', 'N', '#C49F70', .74)
for i in (172, 174, 176): x0, y0, x1, y1 = rb(i); P.B('영화관 직원 사무', '사무 의자', 'chair', x0 + .02, 35.05, x1 - .02, 35.48, '#8FA58C', 'S', .85, seat=1, src='게임', staffonly=True)
for i in range(4): P.B('영화관 직원 사무', '보관장 0.8×0.6', 'stock', 59.12, 34.35 + i * .82, 59.72, 35.15 + i * .82, '#AEB6BA', 'W', 2., src='게임')
for i in (182, 183, 184): obj(i, '영화관 비품 창고', '청소차·카트 자리 1.5×1.1', 'cartb', 'S', '#7E8B6A', 1.2)
for i in (185, 186, 187, 188, 189): obj(i, '영화관 비품 창고', '비품 선반 깊이 0.46', 'rack', 'S' if i < 188 else 'N', '#AEB6BA', 2.1, staffonly=True)
P.B('2관 앞 홀', '벽 쪽 기다리는 의자 4석', 'bench4', 40.12, 46.4, 40.62, 48.8, '#A9835F', 'E', .8, seat=4, new=1)
# 손님 길 벤치·EV 홀(9층과 같은 자리)
for mir, C, hl in ((0, '서쪽 손님 길', '서쪽 EV 홀'), (1, '동쪽 손님 길', '동쪽 EV 홀')):
    f = (lambda p: (80 - p[0], p[1])) if mir else (lambda p: p); sd = -1 if mir else 1
    curved(P, C, [f(p) for p in ((19.6, 52.5), (19.6, 58.3))], .45, sd)      # 영화관 벽을 따라 이어짐
    P.B(C, '분리수거함 3칸 0.9×0.42', 'recy', 19.42, 58.55, 19.84, 59.45, '#7E8B6A', 'W', 1., mir, new=1)
    for y, r_ in ((52.31, .15), (59.8, .22)): P.put(C, f'화분 {r_ * 2:.2g}', 'plant', list(Point(f((19.6, y))).buffer(r_, 10).exterior.coords)[:-1], (0, 1), '#7E9270', 1.2, new=1)
    curved(P, hl, [f(p) for p in ((28.8, 68.2), (28.8, 70.1))], .45, sd)      # EV 홀: 유리에서 0.2 떨어진 긴 의자가 북쪽 끝에서 둥글게 꺾임
    R_ = .9; arcp = [(28.8 - R_ + R_ * math.cos(t), 76.45 - R_ + R_ * math.sin(t)) for t in np.linspace(0, pi / 2, 14)]
    curved(P, hl, [f(p) for p in [(28.8, 71.85)] + arcp + [(27.78, 76.45)]], .45, sd)
    P.B(hl, '분리수거함 3칸 0.9×0.42', 'recy', 26.55, 76.3, 27.45, 76.72, '#7E8B6A', 'S', 1., mir, new=1)
    for y in (67.85, 70.95): P.put(hl, '화분 0.4', 'plant', list(Point(f((28.86, y))).buffer(.2, 10).exterior.coords)[:-1], (0, 1), '#7E9270', 1.2, new=1)
    P.B(hl, '층 안내판 "1F 정문·명품·화장품"', 'sign', 26.41, 68.45, 26.46, 69.85, '#5B7894', 'E', 1.6, mir, wall=True, mark=True, new=1)      # 승강기 사이 단단한 벽
W_ = ('VALDREN', 'paleyne', 'ONYVÈRE', 'QUIVELLE'); E_ = ('ORLAVIN', 'HALVIQUE', 'FERNOLÉ', 'TALVÉO')
EL = lambda t, k: (40 - (20 + k) * math.cos(t), 14 - (10 + k) * math.sin(t))
for mir, C in ((0, '정문 서쪽 길'), (1, '정문 동쪽 길')):      # 영화관 둥근 벽을 따라 휘는 긴 의자
    f = (lambda p: (80 - p[0], p[1])) if mir else (lambda p: p); sd = -1 if mir else 1
    for a, b in ((.80, 1.0), (1.09, 1.27)): curved(P, C, [f(EL(t, .42)) for t in np.linspace(a, b, 16)], .45, -sd)
    P.put(C, '화분 0.44', 'plant', list(Point(f(EL(1.045, .42))).buffer(.22, 10).exterior.coords)[:-1], (0, 1), '#7E9270', 1.2, new=1)
for C, cx, q in (('서쪽 손님 길', 17, W_), ('동쪽 손님 길', 63, E_)):
    for y in (30., 47.):
        up = [q[0]] + ([q[1]] if y < 31 else []); dn_ = list(q[2:]) + ([q[1]] if y > 40 else []); P.put(C, f'천장 매단 안내판 2.6×0.45(아래 높이 2.6) "1층 · {" · ".join(dn_)} · 정문 ↓ / {" · ".join(up)} · 쇼룸 ↑"', 'hang', [(cx - 1.3, y - .06), (cx + 1.3, y - .06), (cx + 1.3, y + .06), (cx - 1.3, y + .06)], (0, 1), '#6A1B9A', .45, mark=True, down=dn_, up=up, new=1)
for d in list(P.W):
    if d['kind'] == 'door' and d['typ'] == 'open' and d['w'] >= 2.7:
        n = next((n for n in (d['frm'], d['to']) if n in SHOPS), None)
        if n: u = np.array(d['b']) - np.array(d['a']); u = u / np.linalg.norm(u); m = np.array((-u[1], u[0])); p = np.array((d['x'], d['y'])); P.put(n, f'매장 간판 "{n.split("(")[0]}"', 'shopsign', [tuple(p - u * .9 - m * .05), tuple(p + u * .9 - m * .05), tuple(p + u * .9 + m * .05), tuple(p - u * .9 + m * .05)], m, '#C2185B', .4, wall=True, mark=True)
# 화장실 기구(게임 wc13 그대로)
WCN = {('A', 'M'): '남자 화장실(서)', ('A', 'F'): '여자 화장실(서)', ('B', 'M'): '남자 화장실(동)', ('B', 'F'): '여자 화장실(동)', (1, 'M'): '남자 화장실(영화관 북)', (1, 'F'): '여자 화장실(영화관 북)', (2, 'M'): '남자 화장실(영화관 남)', (2, 'F'): '여자 화장실(영화관 남)'}
for k in J['wc13']:
    for r in k['rooms']:
        rm = WCN[(r['num'], r['sex'])]; fit = lambda b: (max(b[0], 0), b[1], b[2], b[3])
        for i, q in enumerate(r['stalls']): P.B(rm, f'대변기 칸 {i + 1}', 'stall', *q[:4], '#E8E3DA', q[4], 2., fix='대변기', src='게임')
        for ux, uy, f, kid in r['urinals']: P.B(rm, '소변기' + ('(어린이)' if kid else ''), 'urinal', *{'E': (ux - .13, uy - .2, ux + .22, uy + .2), 'W': (ux - .22, uy - .2, ux + .13, uy + .2), 'N': (ux - .2, uy - .13, ux + .2, uy + .22), 'S': (ux - .2, uy - .22, ux + .2, uy + .13)}[f], '#F4F2EE', f, 1.1, fix='소변기', src='게임')
        for q in r['islands']: P.B(rm, '소변기 사이 낮은 벽', 'screen', *q, '#E8E3DA', 'N', 1.3, fix='가림벽', src='게임')
        P.B(rm, '입구 가림벽(높이 2.1)', 'screen', *r['privacy'], '#E8E3DA', 'N', 2.1, fix='가림벽', src='게임'); q = r['counter']; nb = len(r['basins']); hz = q[2] - q[0] > q[3] - q[1]; fc = 'N' if hz else 'E'; e = (q[2] - q[0] if hz else q[3] - q[1]) / nb; k_ = nb - 1
        P.B(rm, f"세면대 {k_}(가림벽 뒷면 돌 상판)", 'sink', q[0], q[1], *((q[2] - e, q[3]) if hz else (q[2], q[3] - e)), '#E8E3DA', fc, .8, fix='세면대', basins=k_, src='게임'); P.B(rm, '낮은 세면대(어린이, 높이 0.6)', 'sink', *((q[2] - e, q[1]) if hz else (q[0], q[3] - e)), q[2], q[3], '#DDE7EF', fc, .6, fix='세면대', basins=1, new=1)
        if r.get('clean'): P.B(rm, '청소 칸', 'stall', *r['clean'], '#CFC8BC', 'W' if r['num'] != 'B' else 'E', 2., fix='청소칸', src='게임')
def fam(rm, x0, y0, x1, y1, tx, ty, tf, sx, sy, turn, hx):      # 장애인·가족 화장실
    q = {'N': (tx - .2, ty - .3, tx + .2, ty + .4), 'S': (tx - .2, ty - .4, tx + .2, ty + .3)}[tf]; P.B(rm, '변기', 'toilet', *q, '#F4F2EE', tf, .45, fix='변기', src='게임'); w = -1 if tx < (x0 + x1) / 2 else 1; ex = x0 if w < 0 else x1
    P.B(rm, '안전손잡이(벽)', 'grab', *sorted((ex - w * .1, ex - w * .06))[:1], q[1], sorted((ex - w * .1, ex - w * .06))[1], q[3], '#A88B5E', 'E', .7, wall=True, mark=True, fix='안전손잡이', src='게임'); P.B(rm, '안전손잡이(접이)', 'grab', *sorted((tx - w * .42, tx - w * .38))[:1], q[1], sorted((tx - w * .42, tx - w * .38))[1], q[3], '#A88B5E', 'E', .7, wall=True, mark=True, fix='안전손잡이', src='게임')
    P.B(rm, '세면대(무릎 빈칸)', 'sink', sx - .27, sy - .22, sx + .27, sy + .22, '#F4F2EE', tf, .8, fix='세면대', src='게임'); P.put(rm, '휠체어 회전 Ø1.5(비움)', 'turn', list(Point(*turn).buffer(.75, 16).exterior.coords)[:-1], (0, 1), '#FFFFFF', 0, mark=True, fix='휠체어 회전'); P.B(rm, '비상 호출', 'grab', ex - w * .1 - .01, q[3] + .1 if tf == 'N' else q[1] - .25, ex - w * .1 + .01, q[3] + .25 if tf == 'N' else q[1] - .1, '#D32F2F', 'E', .8, wall=True, mark=True, fix='비상 호출'); P.B(rm, '접이 기저귀대(벽)', 'grab', hx - .04, turn[1] - .45, hx + .04, turn[1] + .3, '#E8E3DA', 'E', .8, wall=True, mark=True, fix='기저귀대')
S1 = next(n for n in P.K if '장애인' in n and '(서)' in n); S2 = next(n for n in P.K if '장애인' in n and '(동)' in n)
fam(S1, 24.5, -3.4, 27.75, -.2, 24.955, -3.014, 'N', 27.32, -3.13, (26.125, -1.244), 27.65); fam(S2, 52.25, -3.4, 55.5, -.2, 55.045, -3.014, 'N', 52.68, -3.13, (53.875, -1.244), 52.35); fam('가족 화장실(영화관)', 43.6, 38.5, 46, 41.6, 45.545, 41.2, 'S', 44.03, 41.32, (44.8, 39.56), 43.7)
# ---- 영화관 비상 전용 문 3 · 안전용품 창고 ----
for x, y, a_, b_ in ((20.11, 24.2, 23.2, 25.2), (20.11, 50.6, 49.6, 51.6)): pass
def cutwall(x, y0, y1):      # 벽 토막에서 문·칸 자리를 뺌
    for w in [w for w in P.W if w['kind'] == 'wall' and axis(w) == 'V' and abs(w['a'][0] - x) < .06]:
        lo, hi = sorted((w['a'][1], w['b'][1]))
        if hi <= y0 or lo >= y1: continue
        P.W.remove(w); c = w['a'][0]
        for a, b in ((lo, y0), (y1, hi)):
            if b - a > .05: P.W.append(dict(w, a=[c, round(a, 3)], b=[c, round(b, 3)]))
cutwall(59.93, 45.9, 48.1); P.wall((58.85, 45.9), (59.93, 45.9), 'wall', .14, '비상문 들인 칸'); P.wall((58.85, 48.1), (59.93, 48.1), 'wall', .14, '비상문 들인 칸')
P.wall((20.22, 52.3), (20.75, 52.3), 'wall', .14, '창고 칸막이'); P.wall((21.75, 52.3), (22.45, 52.3), 'wall', .14, '창고 칸막이'); P.door(21.25, 52.3, H, 1., 'card', '창고 직원문 1.0', (0, 1), new=1)
for i in range(5): P.B('영화관 안전용품 창고', '안전용품 선반 1.4×0.45', 'rack', 20.25, 53.6 + i * 1.5, 20.7, 55.0 + i * 1.5, '#AEB6BA', 'E', 2.1, staffonly=True, new=1)
DOOR = ((20.11, 24.2, -1, '서쪽 남(1관 나가는 문 앞)', '영화관 서쪽 나가는 길', '서쪽 손님 길'), (20.11, 50.6, -1, '서쪽 북(2관 나가는 문 앞)', '영화관 서쪽 나가는 길', '서쪽 손님 길'), (58.85, 47.0, 1, '동쪽(2관 앞 홀, 1.05 m 안으로 들임)', '2관 앞 홀', '동쪽 손님 길'))
for x, y, s, l, a, b in DOOR:
    P.door(x, y, V, 2., 'fire', f'영화관 비상 전용 문 2.0 — {l}', (s, 0), exit=True, new=1, frm=a, to=b, 비상전용=True, 여는법='평소 닫힘, 안에서 손잡이를 밀면 열림(경보 울림), 바깥에서는 안 열림')
    for n, d, k in (('안쪽', 2., -s), ('바깥', 1.5, s)): x0, x1 = sorted((x + k * .13, x + k * d)); P.keep(f'비상문 {n} 앞 {d} m — {l}', (x0, y - 1, x1, y + 1), d - .15)
    for e in (-1, 1): x0, x1 = sorted((x - s * .12, x - s * .2)); P.put(a, '밀고 나가는 손잡이(문짝마다, 바닥에서 1.0)', 'panic', [(x0, y + e * .5 - .4), (x1, y + e * .5 - .4), (x1, y + e * .5 + .4), (x0, y + e * .5 + .4)], (-s, 0), '#C62828', .12, wall=True, mark=True, new=1, 높이=1.0)
    x0, x1 = sorted((x + s * .12, x + s * .16)); P.put(b, '비상문 표지 "비상문 · 앞에 물건을 두지 마세요"(문 위 바깥)', 'sign', [(x0, y - .5), (x1, y - .5), (x1, y + .5), (x0, y + .5)], (s, 0), '#1E9E55', .3, wall=True, mark=True, new=1, 높이=2.2)
# ---- 비움 ----
for s_, x0, x1 in (('서', 15, 19), ('동', 61, 65)): P.keep(f'에스컬 남쪽 앞 3 m({s_})', (x0, 27.85, x1, 30.85), 3); P.keep(f'에스컬 북쪽 앞 3 m({s_})', (x0, 46.15, x1, 49.15), 3)
P.keep('매장 앞 큰 길(서)', (12.15, 31, 14.9, 46), 2.7); P.keep('매장 앞 큰 길(동)', (65.1, 31, 67.85, 46), 2.7); P.keep('명품 앞 큰 길(서)', (17.1, 49.2, 19.3, 61.9), 2.2); P.keep('명품 앞 큰 길(동)', (60.7, 49.2, 62.9, 61.9), 2.2); P.keep('북쪽 큰 길 3 m', (8.2, 62.75, 71.8, 65.45), 2.7)
P.keep('영화관 에스컬 서쪽 앞 3 m', (26, 8.05, 29, 12.65), 3); P.keep('영화관 에스컬 동쪽 앞 3 m', (42.2, 9.6, 45.2, 11.1), 1.5); P.keep('정문 홀 서쪽 길', (35.2, -7.8, 38.7, 4.3), 0); P.keep('정문 홀 큰 길(서)', (36.3, -7.8, 38.75, 4.3), 2.4); P.keep('정문 홀 큰 길(동)', (42.75, -7.8, 43.7, 4.3), .9); P.KEEP = [k for k in P.KEEP if k['name'] != '정문 홀 서쪽 길']
for d in P.W:
    if d['kind'] == 'door' and d['typ'] == 'ev':
        n = dn(d); v = next((v for v in (n, -n) if (P.at(d['x'] + v[0] * .5, d['y'] + v[1] * .5) or '') not in P.K or P.all()[P.at(d['x'] + v[0] * .5, d['y'] + v[1] * .5)]['kind'] in ('hall', 'vest')), n); R_ = P.at(d['x'] + v[0] * .5, d['y'] + v[1] * .5); dep = 2.2 if R_ and ('EV 홀' in R_ or '길' in R_ or '로비' in R_) and '직원' not in R_ else 1.8 if R_ and '승강장' not in R_ else 1.6
        if d['x'] in (8, 72): dep = 2.2
        b = dfront(d, v, dep).bounds; P.keep(f"EV 앞 {dep} m({round(d['x'])},{round(d['y'])})", b, 0)
# ---- 소방 ----
fx = []
for f in J['fireSchedule12']:
    if f['z'] == 0 and f['type'] in ('ABC', 'cabinet'):
        v = FV[f['f']]; x, y = f['x'], f['y']; x, y = (x - v[0] * -.0, y); rm = H1 if y < 37 else H2
        if v[0]: x = {-1: 45.93 if rm == H1 else 39.93, 1: 22.57}[v[0]] + v[0] * .01
        else: y = {-1: 36.3, 1: 13.07}[v[1]] + v[1] * .01
        fx.append((rm, '소화전' if f['type'] == 'cabinet' else '소화기', x, y, v[0], v[1], .9 if f['type'] == 'cabinet' else .3))
fx.append((H1, '소화기', 40.1, 32.95, -1, 0, .3)); fx.append(('정문 홀·컨시어지', '소화전', 35.14, -10.1, 1, 0, .9))
P.R['영화관 서쪽 나가는 길']['짧은'] = '나가는 길'; P.R['영화관 안전용품 창고']['짧은'] = '안전용품\n창고'; P.R['가족 화장실(영화관)']['짧은'] = '가족\n화장실'
for o in P.O:
    if '안내대' in o['label']: o['t'] = '안내대'
WCR = [n for n, r in P.all().items() if r['kind'] in ('wc', 'wcf')]
print('벽 줄 맞춤', snap(P.W), '마감선 안으로 민 것', finish(P, PLATE.exterior)); wcsigns(P, WCR)
if __name__ == '__main__':
    import 아래층_상품 as 상품
    상품.apply(P, '1F')
    B = PLATE.bounds; G = Grid((B[0], B[1] - 2, B[2], B[3]))
    P.fire(G, must=SHOPS + [n for n, r in P.R.items() if r['kind'] in ('staff', 'store', 'show', 'kitchen', 'lobby')], notroom=WCR + ['수유실'], fixed=fx, wlk=.35); P.alarms(); P.signs()
    for o in P.O:      # 비상문 유도등은 문 위 안쪽 면에
        for x, y, s, l, a, b in DOOR:
            if o['kind'] == 'exitsign' and abs(o['box'][0] - x) < .1 and abs((o['box'][1] + o['box'][3]) / 2 - y) < .1: x0, x1 = sorted((x - s * .12, x - s * .2)); o.update(poly=[[round(p, 3), round(q, 3)] for p, q in ((x0, y - .2), (x1, y - .2), (x1, y + .2), (x0, y + .2))], box=[round(x0, 3), y - .2, round(x1, 3), y + .2], fv=[-s, 0], room=a, label='피난구 유도등(비상문 위 안쪽)', new=1)
    import importlib; importlib.import_module('1F_v21_글').fill(P, J, A)
    D = P.data(설명='1층 v2.1 정식 도면 — 바탕 게임 a26(1F_지금.json). 평면(m), 게임 X = 260 + x, Z = 18 − y. 사람 0명', 판=[rnd(PLATE)], 나가는곳=EXITS, 안전한계단=SAFE, 옵션={}); json.dump(D, open(HERE + '1F_v2.1_안.json', 'w'), ensure_ascii=False, indent=0); 상품.table(D, '1F', HERE + '1F_v2.1_종류표.md', HERE + '1F_v2.1_상품.json')
    print('자리', sum(D['자리'].values()), {k: sum(o['kind'] == k for o in P.O) for k in ('fire', 'ext', 'exitsign', 'guide', 'cbench', 'wcsign')})
