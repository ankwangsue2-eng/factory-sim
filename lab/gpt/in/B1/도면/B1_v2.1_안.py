# 지하 1층 v2.1 정식 도면(도안팀 v1 검토 B1-D1~D7 고침). 바탕 = 게임 a26 B1/r1910/layout.json(packs/market.js가 이걸로 만들어짐) + 승강기 자리 src/lift18.js. 방 쓰임·큰 벽·매장 이름·계산대 17·팝업 16 그대로, 사람 0명
import os, sys, re, collections
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, HERE + '../../1F/도면'); sys.path.insert(0, HERE)
from 아래층_공통_틀 import *
L = json.load(open(REPO + 'lab/gpt/a26/B1/r1910/layout.json')); FX = [list(f) for f in L['fixtures']]; pi = math.pi; H, V = 0, pi / 2
P = Plan('B1', '지하 1층 v2.1 — 식품관(푸른장 마켓·푸드홀·먹거리 팝업)과 직원 구역'); xy = lambda p: (p[0] - 260, 18 - p[1]); PX = lambda p: unary_union([Polygon([xy(q) for q in r]).buffer(0) for g in p for r in g[:1]])
RR = L['rooms']; KM = dict(lobby='vest', pipe='shaft', stall='stall', walk='corridor', shaft='shaft', vest='vest')
SH = {'B1-05': '한결(발효식품)', 'B1-13': '다온(차·건강식품)', 'B1-07': '물비늘(수산)', 'B1-09': '오늘찬(델리)', 'B1-12': '푸른장 마켓(신선·식료품)', 'B1-14': '무쇠솥 곰탕(푸드홀 1)', 'B1-15': '면가락 칼국수(푸드홀 2)', 'B1-16': '도롱 분식(푸드홀 3)', 'B1-17': '유즈나미 라멘(푸드홀 4)', 'B1-18': '붉은등 반점(푸드홀 5)', 'B1-19': '사테라 쌀국수(푸드홀 6)', 'B1-20': 'BUN & BRICK(푸드홀 7)', 'B1-21': 'CAVELIAN(와인)', 'B1-22': '밀결(베이커리·커피)', 'B1-23': '보드레(과자)', 'B1-24': 'CRÉMOLLE(디저트)'}
SHORT = {'B1-01': '청소·미화 창고', 'B1-02': '방재 분실', 'B1-03': '손님 화장실 A', 'B1-04': '손님 화장실 B', 'B1-06': '수산 손질실', 'B1-08': '반찬 조리실', 'B1-10': '고객 물품 보관함', 'B1-11': '수유실·유모차 대여', 'B1-30': '직원 탈의·휴게(서)', 'B1-31': '사무·보안', 'B1-32': '검수장(하역)', 'B1-33': '냉장·냉동실', 'B1-34': '상온 창고', 'B1-35': '든든 직원식당·주방', 'B1-36': '직원 주차장', 'B1-30a': '직원 화장실(여, 서)', 'B1-30b': '직원 화장실(남, 서)', 'B1-37': '쓰레기·분리수거', 'B1-38': '직원 탈의실(여)', 'B1-39': '직원 휴게실', 'B1-40': '직원 탈의실(남)', 'B1-41': '직원 화장실(여)', 'B1-42': '직원 화장실(남)', 'B1-43': '샤워·세탁(여)', 'B1-44': '온라인 주문 담기·포장', 'B1-45': '샤워실(남)', 'B1-46': '세면·세탁실(남)', 'B1-47': '온라인 출고 대기', 'B1-48': '마켓 보충 창고', 'B1-49': '보드레 창고', 'B1-50': 'CRÉMOLLE 창고', 'S서.장애인WC': '장애인·가족 화장실(서)', 'S동.장애인WC': '장애인·가족 화장실(동)'}
NM = {}
USE = dict(shop='매장', stall='푸드홀 주방 겸 매장(손님 자리는 마당)', staff='직원 방', store='창고', kitchen='조리실', service='손님 시설', dock='하역·쓰레기', fnb='직원 식당', park='직원 차 91칸', wc='화장실', ev='승강기', stair='특별피난계단', vest='부속실(방화문 두 겹)', shaft='설비·배관', hall='고객 EV 홀')
for i, r in RR.items():
    if i in ('C', 'R', 'EC'): continue
    k = KM.get(r['k'], r['k']); g = PX(r['p']); k = 'market' if i == 'B1-12' else 'wcf' if '장애인' in i else k; n = SH.get(i) or SHORT.get(i) or ('외곽 ' + i[2:] if i.startswith('외곽') else i.replace('.', ' ')); NM[i] = n
    if (r.get('core') or i.startswith('외곽')) and k != 'wcf': P.core(n, g, k, USE.get(k, r['n']) + (' — ' + r['n'] if i not in ('A.DSPS',) else ''), i)
    else: P.room(n, g, k, r['n'], i)
WCS = {}      # 손님 화장실: 가운데 칸막이로 남·여를 갈라 입구도 따로(v1은 1.8 m 입구 하나)
for i, m in (('B1-03', 0), ('B1-04', 1)):
    k = P.R.pop(NM[i]) if NM[i] in P.R else P.K.pop(NM[i]); nm = '손님 화장실 A' if not m else '손님 화장실 B'
    for sx, bx in (('남', (0, 12.1) if not m else (67.9, 80)), ('여', (12.1, 40) if not m else (40, 67.9))): n = f'{sx}자 화장실({nm[-1]})'; P.room(n, big(k['g'].intersection(box(bx[0], 60, bx[1], 90))), 'wc', '손님 화장실(' + sx + ')', i); WCS[(i, sx)] = n
for i in ('B1-03', 'B1-04'): NM[i] = WCS[(i, '남')]
ESC = {}
for s_, x0 in (('서', 275), ('동', 321)): P.core(f'에스컬레이터({s_})', box(x0 - 260, 31, x0 - 256, 46), 'esc', '에스컬레이터(지하 1층 ↔ 1층)', 'ESC')
P.core('영화관 EV C1', box(23, 9.1, 25.6, 11.7), 'ev', '유리 승강기(지하 1층 ↔ 영화관)', 'EV-C1'); P.core('영화관 EV C2', box(54.4, 9.1, 57, 11.7), 'ev', '유리 승강기(지하 1층 ↔ 영화관)', 'EV-C2')
for n, r in P.R.items():
    if n == '직원 주차장': r['g'] = big(r['g'].difference(unary_union([k['g'] for k in P.K.values()])))
BND = Polygon([xy(p) for p in L['bound'][0][0]]).buffer(0); core_ = unary_union([k['g'] for k in P.K.values()]); rooms_ = unary_union([r['g'] for r in P.R.values()])
C = PX(RR['C']['p']).buffer(.01).difference(unary_union([core_, rooms_]).buffer(.005)).buffer(-.15).buffer(.15); yd = box(20, 4, 60, 29.7).intersection(C)
YW = unary_union([box(20, 4, 38.5, 22), box(20, 22, 40, 30)])
P.room('노을 마당(좌석 서)', big(yd.intersection(YW)), 'plaza', '먹거리 팝업 8칸 + 식탁', 'B1-25'); P.room('해돋이 마당(좌석 동)', big(yd.difference(YW)), 'plaza', '먹거리 팝업 8칸 + 식탁', 'B1-26'); rest = C.difference(yd)
for n, b in (('북쪽 손님 길', box(0, 62, 80, 66)), ('서쪽 손님 길', box(0, -2, 20, 62)), ('동쪽 손님 길', box(60, -2, 80, 62)), ('마켓 앞 손님 길', box(20, 29.7, 60, 34.4)), ('남쪽 손님 길', box(20, -2, 60, 4))): P.room(n, big(rest.intersection(b)), 'corridor', '손님 큰 길')
P.room('직원 둘레 복도', big(PX(RR['R']['p']).difference(BND.buffer(.02)).difference(core_.union(rooms_).buffer(.004)).buffer(-.1).buffer(.1)), 'ring', '직원·대차 길(1.8 + 대차)', 'R'); P.room('직원 복도(동)', big(PX(RR['EC']['p']).difference(core_.union(rooms_).buffer(.004)).buffer(-.1).buffer(.1)), 'ring', '직원 길 3.0 m', 'EC')
PLATE = unary_union([r['g'] for r in P.all().values()] + [BND]).buffer(.6, join_style=2).buffer(-.6, join_style=2); print('판 조각', [round(g.area) for g in parts(PLATE)]); PLATE = Polygon(big(PLATE).exterior); P.plate = PLATE.buffer(.02)
HOLE = PLATE.difference(unary_union([r['g'] for r in P.all().values()]).buffer(.06)).buffer(-.2).buffer(.2)
# 벽 — 게임 벽 선 그대로(두께 0.17). 방 둘이 같이 쓰는 벽은 한 번만
seen = set()
for x, z, dx, dz, ln, rm in L['walls']:
    a = (x - 260, 18 - z); b = (x + dx * ln - 260, 18 - z - dz * ln); k = tuple(sorted([(round(a[0], 1), round(a[1], 1)), (round(b[0], 1), round(b[1], 1))]))
    if ln < .05 or k in seen: continue
    seen.add(k); P.wall(a, b, 'wall', .17)
for rm, t, x, z, dx, dz, w, _ in L['glass']: P.wall((x - 260 - dx * w / 2, 18 - z + dz * w / 2), (x - 260 + dx * w / 2, 18 - z - dz * w / 2), 'glass_shop', .1, '매장 앞 유리')
for x0, x1 in ((23, 25.6), (54.4, 57)): P.wall((x0, 9.1), (x1, 9.1), 'glass_shop', .1, 'EV 유리'); P.wall((x0, 11.7), (x1, 11.7), 'glass_shop', .1, 'EV 유리')
P.wall((23, 9.1), (23, 11.7), 'glass_shop', .1, 'EV 유리'); P.wall((57, 9.1), (57, 11.7), 'glass_shop', .1, 'EV 유리')
# 문
NMX = {'C': '손님 길', 'R': '직원 둘레 복도', 'EC': '직원 복도(동)'}; tn = lambda i: NM.get(i, NMX.get(i, i)); doors = []
PATCH = [((25.52, -.2), (25.76, -.2)), ((54.24, -.2), (54.48, -.2))]
for a, b, x, z, dx, dz, w, t in L['doors']:
    if a in ('B1-06', 'B1-08') and w == 1.2: PATCH.append(((x - 260, 60.79), (x - 260, 61.42))); z, w = 18 - 60.33, .9
    if a in ('B1-03', 'B1-04') and t == 'wc':
        X, Y = xy((x, z))
        for dx_ in (-.72, .72): P.door(X + dx_, Y, 0, 1.2, 'wc', '화장실 입구(문 없음) 1.2', None, frm=WCS[(a, '남' if (dx_ < 0) == (X < 40) else '여')], to='북쪽 손님 길', new=1)
        continue
    X, Y = xy((x, z)); ang = math.atan2(-dz, dx); n = np.array((-math.sin(ang), math.cos(ang))); ga = P.all()[NM[a]]['g'] if a in NM else None; into = n if ga is not None and ga.contains(Point(X + n[0] * .35, Y + n[1] * .35)) else -n; sv = None; typ = t; lab = {'ev': '승강기 문', 'wc': '화장실 입구(문 없음)', 'open': '트인 입구', 'slide': '자동 미닫이문', 'fire': '방화문', 'staff': '직원 카드문'}[t]; ex = False
    if t == 'fire':
        ex = True; kb = P.K.get(NM.get(b, ''), {}).get('kind'); sv = into; lab = ('계단 방화문' if '계단' in a else '부속실 방화문')
        if a.startswith('외곽') and '부속실' in a: sv = into
    elif t == 'staff':
        typ = 'shaft' if 'DSPS' in a else 'card'; k = P.all()[NM[a]]['kind'] if a in NM else ''
        big_ = k in ('store', 'dock') and w >= 1.8; sv = into
        if k in ('staff', 'fnb', 'park') or a in ('B1-38', 'B1-40', 'B1-44', 'B1-47', 'B1-33', 'B1-34', 'B1-32', 'B1-37'): sv = -into       # 사람이 많거나 큰 방은 나가는 쪽으로 열림
        if b == 'B1-36' : sv = -into
    elif t == 'slide': typ = 'auto'; w = 1.0; X = 26.25 if X < 40 else 53.75
    d = P.door(X, Y, ang, w, typ, f'{lab} {w}', tuple(sv) if sv is not None else None, exit=ex, frm=tn(a), to=tn(b)); d['ab'] = [a, b]
    if typ == 'auto': d['pocket'] = [[(X - .5, Y), (X - 1.55, Y)]] if X < 40 else [[(X + .5, Y), (X + 1.55, Y)]]; d['new'] = 1
P.door(25.6, 10.4, V, 1.1, 'ev', '승강기 문 1.1', frm='영화관 EV C1', to='노을 마당(좌석 서)'); P.door(54.4, 10.4, V, 1.1, 'ev', '승강기 문 1.1', frm='영화관 EV C2', to='해돋이 마당(좌석 동)')
def cut(w):      # 벽에서 문 자리를 뺌
    g = seg(w)
    for d in P.W:
        if d['kind'] == 'door' and seg(d).distance(g) < .06 and abs(dn(d) @ dn(w)) > .99: g = g.difference(seg(d).buffer(.03, cap_style=2))
    return [dict(w, a=[round(v, 3) for v in q.coords[0]], b=[round(v, 3) for v in q.coords[-1]]) for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.length > .04]
for a, b in PATCH: P.wall(a, b, 'wall', .17)
for x in (12.1, 67.9): P.wall((x - .12, 65.6), (x + .12, 65.6), 'wall', .17); P.wall((x, 65.6), (x, 74.35), 'wall', .09, '남·여 가름벽')
P.W[:] = [q for w in P.W for q in ([w] if w['kind'] == 'door' else cut(w))]
# 에스컬 셔터 + 옆 방화문, 마켓 남쪽 방화구획 셔터
for x, s_, d_ in ((14.97, '서', -1), (65.03, '동', 1)):
    for y, k in ((31.6, '남'), (45.4, '북')):
        P.door(x, y, V, .9, 'wicket', f'에스컬({s_}) {k}쪽 옆 방화문 0.9 (평소 닫힘, 안에서 밀면 열림)', (d_, 0), exit=True, new=1, frm='에스컬레이터 안', to=f'{s_}쪽 손님 길')
        for a, b in ((y - .65, y - .45), (y + .45, y + .65)): P.wall((x, a), (x, b), 'wall', .12, '셔터 옆 방화 기둥')
P.FIRE['셔터'] = [dict(이름=f'에스컬 방화셔터({s_})', line=[[a, 30.85], [b, 30.85], [b, 46.15], [a, 46.15], [a, 30.85]], 옆문='큰 길 쪽 남·북 0.9 두 곳(따로 선 방화 벽)') for s_, a, b in (('서', 14.97, 19.03), ('동', 60.97, 65.03))]
P.FIRE['셔터'].append(dict(이름='영화관 에스컬 방화셔터(지하 1층 ↔ 1층 구멍 아래)', line=[[28.4, 7.95], [42.7, 7.95], [42.7, 11.2], [28.4, 11.2], [28.4, 7.95]], 옆문='양 끝 옆문 0.9'))
for x, y, s_, to_ in ((28.4, 8.7, -1, '노을 마당(좌석 서)'), (42.7, 10.45, 1, '해돋이 마당(좌석 동)')): P.door(x, y, V, .9, 'wicket', '영화관 에스컬 옆 방화문 0.9 (평소 열림 — 불나면 닫히고 밀면 열림)', (s_, 0), exit=True, new=1, frm='에스컬레이터 안', to=to_)
SL = 34.3; Q = []      # 서·동 길 셔터를 마켓 남쪽 벽 줄(34.3)에 맞춤. 유리 앞 셔터(34.0)와는 방화 벽 0.3으로 이어 붙임
for m in (0, 1):
    f = (lambda x: 80 - x) if m else (lambda x: x); s_ = '동' if m else '서'
    P.FIRE['셔터'].append(dict(이름=f'마켓 남쪽 방화구획 셔터({s_} 길)', 구획=True, line=[[round(f(12.4), 2), SL], [round(f(14.97), 2), SL]], 옆문='서·동 길마다 0.9 옆 방화문')); P.FIRE['셔터'].append(dict(이름=f'마켓 남쪽 방화구획 셔터({s_} 에스컬 ↔ 마켓)', 구획=True, line=[[round(f(19.03), 2), SL], [round(f(20.02), 2), SL]], 옆문='마켓 셔터의 옆문'))
    P.door(f(11.5), SL, H, .9, 'wicket', f'방화구획 옆 방화문 0.9({s_}) (평소 열림)', (0, 1), exit=True, new=1, frm=f'{s_}쪽 손님 길', to=f'{s_}쪽 손님 길')
    for a, b in ((10.5, 11.05), (11.95, 12.4)): P.wall((f(a), SL), (f(b), SL), 'wall', .12, '방화 벽(구획)')
P.FIRE['셔터'].append(dict(이름='마켓 남쪽 유리 앞 방화구획 셔터 36 m', 구획=True, line=[[21.85, 34.0], [58.15, 34.0]], 옆문='옆 방화문 2(마켓 남쪽 양 끝)'))
GW = [w for w in P.W if w['kind'] == 'glass_shop' and abs(w['a'][1] - 34.3) < .02 and abs(w['b'][1] - 34.3) < .02]
for w in GW: P.W.remove(w)
for f in (lambda x: x, lambda x: 80 - x):
    P.door(f(21.3), 34.3, H, .9, 'fire', '마켓 남쪽 비상 방화문 0.9(평소 닫힘·경보)', (0, -1), exit=True, new=1, frm=SH['B1-12'], to='마켓 앞 손님 길')
    for a, b in ((20.0, 20.85), (21.75, 21.9)): P.wall((f(a), 34.3), (f(b), 34.3), 'wall', .17, '방화 벽(구획)')
    P.wall((f(21.87), 34.38), (f(21.87), 33.97), 'wall', .1, '방화 벽(셔터 이음 0.3)', 단차=True)
    P.wall((f(21.9), 34.3), (f(38.0), 34.3), 'glass_shop', .1, '매장 앞 유리')
# ---- 가구 ----
KN = {'ice': '얼음 진열대', 'weigh': '저울·포장대', 'tank': '활어 수조', 'shopPOS': '계산대', 'handwash': '손 씻는 대', 'deli': '반찬 냉장 쇼케이스', 'service': '주문·배식 카운터', 'dry': '건식 선반', 'broth': '육수 솥', 'burner': '화구', 'rice': '밥솥', 'allium': '파·마늘 손질대', 'kimchi': '김치 냉장대', 'cups': '컵 선반', 'toryeom': '토렴대', 'bowls': '그릇 선반', 'sink': '싱크', 'washer': '식기세척기', 'prep': '작업대', 'cold': '냉장고', 'freezer': '냉동고', 'flour': '밀가루대', 'dough': '반죽대', 'roller': '제면기', 'noodles': '면 삶는 대', 'fryer': '튀김기', 'snack': '떡볶이판', 'stock': '어묵 솥', 'spicy': '양념대', 'rollprep': '김밥대', 'grill': '구이대', 'ramen': '라멘 조합대', 'wok': '웍 화구', 'veg': '채소 작업대', 'pho': '쌀국수대', 'toast': '번 굽는 기계', 'griddle': '철판', 'warmer': '보온대', 'tilt': '회전솥', 'steamRice': '큰 밥솥', 'proof': '발효기', 'conveyor': '세척 컨베이어', 'uv': '살균장', 'walkin': '방 냉장고', 'spinner': '채소 물 빼는 기계', 'trayCart': '식판 카트', 'return': '식판 반납대', 'front': '팝업 앞 판매대', 'popup': '팝업 조리대', 'iceMachine': '제빙기', 'sheeter': '반죽 펴는 기계', 'mixer': '반죽기', 'deck': '빵 오븐', 'rack': '빵 식힘 랙', 'cake': '케이크 쇼케이스', 'coffee': '커피 기계대', 'bread': '빵 진열대', 'breadWall': '벽 빵 진열장', 'trays': '쟁반·집게대', 'wrap': '선물 포장대', 'cookie': '과자 벽 진열장', 'gelato': '젤라토 쇼케이스'}
COLD = '#C9D6DC'; WOOD = '#C9B496'; STEEL = '#B9C4CA'
SKIP = ('person', 'walker', 'staff', 'staffzone', 'menu', 'poster', 'toilet', 'queue')
twin = collections.defaultdict(list)
for f in FX:
    if f[1] in ('produce', 'chest', 'gondola'): twin[round(f[4], 2)].append(f[3])
wallg = unary_union([seg(w) for w in P.W if w['kind'] == 'wall']); ORD = [i for i in range(len(FX))]
def world(f):
    x, z, w, d, a = f[3:8]; q = a / (pi / 2); al = abs(q - round(q)) < .01; return x - 260, 18 - z, w, d, a, al
def add(f, label, kind, col, h=.9, face=None, **k):
    x, y, w, d, a, al = world(f); rm = NM.get(f[0]) or {'B1-25': '노을 마당(좌석 서)', 'B1-26': '해돋이 마당(좌석 동)'}[f[0]]
    if al:
        fv = (round(-math.sin(a)), round(-math.cos(a))); fc = face or {(0, 1): 'N', (0, -1): 'S', (1, 0): 'E', (-1, 0): 'W'}[fv]; return P.B(rm, label, kind, x - w / 2, y - d / 2, x + w / 2, y + d / 2, col, fc, h, src='게임', **k)
    if f[1] == 'food1911': w, d = f[10], f[11]
    return P.rot(rm, label, kind, x, y, w, d, -a, col, h, src='게임', **k)
wh = lambda f: f'{f[5]:.2f}×{f[6]:.2f}'; IMP = []
for f in FX:
    i, k, t = f[:3]
    if i == 'B1-13' and k == 'island' and f[3] < 309 and -53.5 < f[4] < -48 and k == 'island': f[3] += .33
    if i == 'B1-08' and t == 'broth': f[4] += .03
    if i == 'B1-21' and k == 'wine' and '섬' in t and f[4] < -3.7 and f[3] > 331: continue      # 셀러장 문을 막던 섬
    if i == 'B1-21' and t == 'handwash': f[3], f[4] = 327.35, 8.7
    if i == 'B1-11' and k == 'bench': f[2:7] = ['기다리는 소파 1.4×0.8', 331.3, 18 - 41.07, 1.4, .8]
    if i == 'B1-11' and k == 'cartbay': f[3] += .57
    if i == 'B1-26' and k in ('table', 'chair') and 298 < f[3] < 302 and 4.5 < f[4] < 7.5: continue      # 에스컬레이터에 닿던 식탁 2개
    if i == 'B1-12' and k == 'partition': f[3], f[5] = (280.75, 1.3) if f[3] < 300 else (318.45, 2.9)
    if k == 'toilet' and '장애인' in i: add(f, t, 'toilet', '#F4F2EE', .45 if '유아' not in t else .3, fix='변기'); continue      # v1에서 잘못 지운 변기 3 + 3 되살림
    if k in SKIP: continue
    if i in ('B1-03', 'B1-04') and k == 'partition': continue
    if i in ('B1-03', 'B1-04'): x_ = f[3] - 260; NM[i] = WCS[(i, '남' if (x_ < 12.1 or x_ > 67.9) else '여')]
    if i == 'B1-12' and k == 'impulse': f[3] -= .95      # 계산대 줄(본체 앞)에 두고 손님 길을 비움
    if i == 'B1-12' and f[3] > 314.9 and f[4] > -21.6 and f[4] < -18.5 and (k in ('counter', 'chair') or t == 'gate') : f[3] += .2      # 17번 = 넓은 계산대
    if i == 'B1-12' and k == 'basket' and 18 - f[4] < 36: f[3] += -.52 if f[3] < 300 else .52
    if i in ('B1-05', 'B1-13') and (k in ('counter', 'chair') or t == 'gate'): f[4] -= .185      # 쇼케이스와 0.2 틈 없앰
    if i == 'B1-18' and k == 'food1911':
        if t in ('sink', 'washer', 'cold', 'bowls'): f[4] -= .085      # 카운터와 붙임(0.10 틈 없앰)
        if t == 'veg': f[4] += 1.86                                     # 벽 쪽으로
        if t == 'roller': f[3], f[4] = 273.61, 18 - 4.35; f[7] = f[7]
    if i == 'B1-19' and k == 'food1911' and t in ('pho', 'sink', 'cold'): f[4] += .67
    if i == 'B1-20' and k == 'food1911' and t in ('griddle', 'fryer', 'warmer', 'sink', 'washer', 'freezer'): f[4] += .42
    if i == 'B1-20' and k == 'food1911' and (t in ('veg', 'toast') or t == 'cold'): f[4] += .22
    if k == 'food1911':
        L_, D_ = f[10], f[11]; n = KN.get(t, t)
        if t == 'gate' and i == 'B1-12' and abs(f[3] - 300) < .8 and f[4] < -25: continue      # 시식대 옆 막이(시식대를 돌려 안 씀)
        if t == 'gate': add(f, '직원 여닫이 막이(낮음)', 'gate', '#5B4636', 1., mark=True); continue
        if t in ('service', 'shopPOS'): add(f, f'{n} {L_:.1f}×{D_:.1f}', 'count', '#B58D62', .95, staff=.8); continue
        if t == 'front': add(f, f'{n} 2.0×0.55', 'count', '#B58D62', .95, 노의자=True); continue
        kd = 'case' if t in ('ice', 'deli', 'cake', 'gelato', 'weigh', 'bread', 'cookie', 'breadWall', 'tank') else 'equip'; hh = 1.9 if t in ('cold', 'freezer', 'dry', 'walkin', 'proof', 'rack', 'uv', 'deck', 'bowls', 'cups', 'cookie', 'breadWall') else 1.25 if kd == 'case' else .95
        add(f, f'{n} {L_:.1f}×{D_:.1f}', kd, WOOD if t in ('bread', 'cookie', 'breadWall') else '#BFE0E8' if t in ('ice', 'tank') else COLD if t in ('deli', 'cake', 'gelato', 'cold', 'freezer', 'walkin') else STEEL, hh); continue
    if k in ('produce', 'chest', 'gondola'):
        o = [x for x in twin[round(f[4], 2)] if abs(abs(x - f[3]) - .9) < .02]; west = bool(o) and o[0] > f[3]; f[3] = f[3] + (.075 if west else -.075) if o else f[3]; f[5] = .75
        add(f, {'produce': '과일·채소 섬', 'chest': '낮은 냉장 섬', 'gondola': '식료품 진열대'}[k] + ' 1.2×0.75', 'isle', {'produce': '#A9C58A', 'chest': COLD, 'gondola': WOOD}[k], {'produce': 1.1, 'chest': 1., 'gondola': 1.6}[k], 'W' if west else 'E', new=None); continue
    if k == 'counter' and t.startswith('계산대 ') and i == 'B1-12': add(f, f"{t.split(' 2.0')[0]} 2.0×0.7", 'count', '#B58D62', .95, 'W', 노의자=True, lane=int(t.split()[1])); continue
    if k == 'counter' and '배식대' in t: add(f, t, 'counterw', '#B58D62', .95, 'W'); continue
    if k == 'counter': xr_ = [q[3] for q in FX if q[0] == i and q[1] == 'chair']; add(f, t.split('(')[0].strip() + ' ' + wh(f), 'count', '#B58D62', .95, 'W' if xr_ and xr_[0] > f[3] else 'E', staff=.7); continue
    if k == 'chair' and i == 'B1-12': x, y = xy(f[3:5]); P.B(NM[i], '직원 의자 0.34', 'chair', x - .06 - .17, y - .17, x - .06 + .17, y + .17, '#8FA58C', 'W', .6, seat=1, staffonly=True, new=None); continue
    if k in ('chair', 'seat'):
        x, y, w, d, a, al = world(f); tb = min((q for q in FX if q[0] == i and q[1] in ('table', 'counter', 'office', 'tasting', 'showcase', 'work')), key=lambda q: max(abs(q[3] - f[3]) - q[5] / 2, abs(q[4] - f[4]) - q[6] / 2, 0) + .01 * math.hypot(q[3] - f[3], q[4] - f[4]), default=None); v = (0, 1)
        if tb is not None: ex, ey = tb[3] - f[3], -(tb[4] - f[4]); v = ((1 if ex > 0 else -1), 0) if abs(ex) - tb[5] / 2 > abs(ey) - tb[6] / 2 else (0, 1 if ey > 0 else -1)
        so = P.R[NM[i]]['kind'] in ('staff', 'store', 'fnb') if i in NM and NM[i] in P.R else False; st = '직원' in t; P.rot(NM.get(i) or {'B1-25': '노을 마당(좌석 서)', 'B1-26': '해돋이 마당(좌석 동)'}[i], '직원 의자' if st else '의자 0.4', 'chair', x, y, min(w, .42), min(d, .42), math.atan2(v[0], -v[1]), '#8FA58C', .85, seat=1, staffonly=True if st else None, 혼자=True if 'S24' in t else None, 직원석=so or None, src='게임'); continue
    if k == 'table': add(f, '식탁 1.2×0.8(4인)' if f[5] > 1 else '디저트 탁자 0.7', 'table', '#D8C7A8', .74); continue
    if k == 'tasting': 
        if i == 'B1-12': f[5], f[6] = .6, 1.2; add(f, '시식대 0.6×1.2(세로로 돌림)', 'demo', '#D9B98A', .9, new=1)
        else: add(f, '시음 카운터 3.6×0.95', 'count', '#B58D62', 1., 'W', staff=.9)
        continue
    if k == 'impulse': IMP.append(f); add(f, '계산대 앞 낮은 진열대 2.0×0.38', 'low', WOOD, .9, 'W'); continue
    if k == 'locker': add(f, ('물품 보관함' if i == 'B1-10' else '사물함') + ' 0.9×0.5', 'locker', '#AEB6BA', 1.9, free=True, staffonly=True if i != 'B1-10' else None); continue
    if k == 'rack': add(f, '랙 — ' + t, 'rack', '#AEB6BA', 2.1, staffonly=True, free=True); continue
    if k == 'pallet': x_ = '출고 롤테이너' if '롤' in t else '팔레트 자리 1.2×1.0'; add(f, x_, 'pallet', '#B9A98C', 1.5); continue
    if k == 'bin':
        food = f[4] < -39.6 and f[3] > 348 or False; add(f, '음식물 쓰레기 통(냉장 칸)' if food else '분리수거 통 1.2×0.8', 'bin', '#7E8B6A', 1.1, food=food or None, new=1 if food else None); continue
    if k == 'machine' and i == 'B1-39': f[4] += .07
    if k == 'wcstall': add(f, '대변기 칸', 'stall', '#E8E3DA', 2., fix='대변기'); continue
    if k == 'shower': add(f, '샤워 부스', 'stall', '#D5E6EA', 2.); continue
    if k == 'urinal': add(f, '소변기', 'urinal', '#F4F2EE', 1.1, fix='소변기'); continue
    if k == 'basin': add(f, '세면대', 'sink', '#F4F2EE', .8, fix='세면대', basins=(f[-1].get('count', 2) if isinstance(f[-1], dict) else 1)); continue
    if k == 'turn': P.put(NM[i], '휠체어 회전 Ø1.5(비움)', 'turn', list(Point(*xy(f[3:5])).buffer(.75, 16).exterior.coords)[:-1], (0, 1), '#FFFFFF', 0, mark=True, fix='휠체어 회전'); continue
    if k == 'park': P.B(NM[i], f"직원 차 {t}", 'carpark', *(f[3] - 260 - f[5] / 2 + .03, 18 - f[4] - f[6] / 2 + .03, f[3] - 260 + f[5] / 2 - .03, 18 - f[4] + f[6] / 2 - .03), '#C7CCD1' if '일반' in t else '#BFD8EA' if '장애인' in t else '#CFE3C4', 'S', 1.5, t=t.split()[0] if '일반' in t else t.split()[1], src='게임'); continue
    if k == 'partition': add(f, '칸막이' if '난간' not in t else '낮은 난간', 'part', '#D8CDBA', 1.8 if '난간' not in t else 1.1); continue
    if k == 'cartbay': add(f, t.split(' (')[0], 'cartb', '#B9C4CA', 1., t='유모차' if i == 'B1-11' else '카트 반납' if '돌려' in t else '쇼핑 카트'); continue
    if k == 'basket': add(f, '장바구니 탑', 'cartb', '#B9C4CA', 1., t='바구니'); continue
    if k in ('fridge', 'freezer'): add(f, t.split('(')[0].split(' 1.')[0] + ' ' + wh(f), 'fridge', COLD, 2.); continue
    if k in ('wine', 'shelf', 'cellar', 'winewindow'): isl = '섬' in t; add(f, t.split('(')[0].split(' 1.')[0] + ' ' + wh(f), 'island' if isl else 'low' if k == 'winewindow' else 'wallc', '#8A4A55' if k != 'shelf' else WOOD, 1.4 if isl or k == 'winewindow' else 2.1, free=True); continue
    if k == 'island': add(f, t.split('(')[0] + ' 1.2×0.9', 'island', WOOD, 1.2); continue
    if k == 'showcase': add(f, t, 'case', COLD, 1.25, 'W' if i == 'B1-05' else 'E'); continue
    if k == 'station': add(f, t, 'station', '#C49F70', 1.2); continue
    if k == 'kiosk': add(f, '주문 기계 0.6×0.8', 'kiosk', '#2F3A44', 1.7, 'E', t='주문'); continue
    if k == 'office': add(f, t.split('(')[0].strip(), 'desk', '#C49F70', .74); continue
    if k == 'work': add(f, t.split('(')[0].strip() + ('' if '×' in t else ' ' + wh(f)), 'work2', '#A88B6A', .9); continue
    if k == 'bench': add(f, '기다리는 소파 1.4×0.8', 'bank', '#C8BBA6', .8, face='S', seat=2, new=1); continue
    if k == 'room': add(f, t.split(' (')[0], 'booth', '#F3E8EC', 2.3); continue
    if k == 'handtruck': add(f, '접는 손수레 0.64×1.0', 'cartb', '#B9C4CA', 1., t='손수레'); continue
    add(f, t.split('(')[0].strip() + ('' if '×' in t else ' ' + wh(f)), 'equip', STEEL, 1.6 if '세탁' in t or '자판' in t else 1.2)
# 새로 넣는 것
def drop(rm, x, y):      # 소화기 자리를 내려고 뺀 것 하나
    n = len(P.O); P.O[:] = [o for o in P.O if not (o['room'] == rm and solid(o) and not (rm.startswith('사테라') and '냉장고' in o['label']) and o['box'][0] <= x <= o['box'][2] and o['box'][1] <= y <= o['box'][3])]; print('  뺌', rm, n - len(P.O))
drop(SH['B1-05'], 29.8, 67.0); drop(SH['B1-13'], 50.2, 67.0); drop('마켓 보충 창고', 37.48, 67.2); drop(SH['B1-05'], 29.8, 76.9); drop(SH['B1-05'], 36.2, 77.35); drop(SH['B1-21'], 64.1, .2); drop(SH['B1-13'], 43.4, 77.2); drop(SH['B1-19'], 18.5, -3.9)
SV = [('노을 마당(좌석 서)', 21.26, 16.2, 21.5, 17.7, 'W'), ('해돋이 마당(좌석 동)', 58.5, 16.2, 58.74, 17.7, 'E'), ('노을 마당(좌석 서)', 37.57, 24.1, 37.69, 28.5, 'E'), ('해돋이 마당(좌석 동)', 42.31, 24.1, 42.43, 28.5, 'W')]      # 가운데 둘 = 팝업 끝 칸막이를 2.3 m로 올려 붙임(통로 한가운데 벽 없앰)
for rm, x0, y0, x1, y1, fc in SV: P.O[:] = [o for o in P.O if not (o['label'].startswith('칸막이') and o['box'][0] > x0 - .02 and o['box'][2] < x1 + .02 and '마당' in o['room'])] if x1 - x0 < .2 else P.O; P.B(rm, f'설비 벽 {y1 - y0:.1f}×{x1 - x0:.2f}(소화전 자리, 높이 2.3)', 'part', x0, y0, x1, y1, '#CFC2AA', fc, 2.3, new=1); P.wall(((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1), 'wall', x1 - x0 - .01, '설비 벽')
mk = SH['B1-12']
for o in [o for o in P.O if o.get('lane')]:      # 줄은 계산대 서쪽 손님 길과 일직선
    x = o['box'][0]; w_ = .47 if o['lane'] not in (1, 17) else .6; P.B(mk, f"계산대 {o['lane']} 줄 0.7×2.0(3명)", 'queue', x - w_ - .35, 39.8, x - w_ + .35, 41.8, '#BFD8EA', 'S', 0, mark=True, new=1, t='')
    if o['lane'] in (1, 17): o['label'] = o['label'].replace('2.0', '넓은 길(휠체어·유모차) 2.0'); o['넓은'] = True
for o in [o for o in P.O if '팝업 앞 판매대' in o['label']]:      # 먹거리 팝업 앞 줄
    x0, y0, x1, y1 = o['box']; up = o['fv'][1] > 0; P.B(o['room'], '팝업 줄 0.9×1.8(바닥 표시)', 'queue', (x0 + x1) / 2 - .9, y1 + .05 if up else y0 - .95, (x0 + x1) / 2 + .9, y1 + .95 if up else y0 - .05, '#BFD8EA', 'N', 0, mark=True, new=1, t='')
for f in (lambda x: x, lambda x: 80 - x):
    a, b = sorted((f(20.35), f(20.95))); P.B(mk, '들어가는 문(감지 기둥, 카트 길 1.2)', 'part', a, 58.35, b, 58.43, '#5B7894', 'S', 1.5, new=1, 문앞됨=True); P.B(mk, '들어가는 문(감지 기둥, 카트 길 1.2)', 'part', a, 59.65, b, 59.73, '#5B7894', 'S', 1.5, new=1, 문앞됨=True)
for s_, c, cx in (('서', '서쪽 손님 길', 17), ('동', '동쪽 손님 길', 63)):
    W1 = ['물비늘'] if s_ == '서' else ['오늘찬']; S1 = ['무쇠솥 곰탕', 'BUN & BRICK'] if s_ == '서' else ['CAVELIAN', '밀결']
    for y in (30., 47.): P.put(c, f'천장 매단 안내판 2.6×0.45(아래 높이 2.6) "지하 1층 · {" · ".join(S1)} · 마당 ↓ / 푸른장 · {" · ".join(W1)} ↑"', 'hang', [(cx - 1.3, y - .06), (cx + 1.3, y - .06), (cx + 1.3, y + .06), (cx - 1.3, y + .06)], (0, 1), '#6A1B9A', .45, mark=True, down=S1, up=W1 + (['푸른장'] if y < 31 else []), new=1)
for mir, hl in ((0, NM['A.EV홀']), (1, NM['B.EV홀'])):      # 긴 의자가 북쪽 끝에서 둥글게 꺾임
    f = (lambda p: (80 - p[0], p[1])) if mir else (lambda p: p); sd = -1 if mir else 1; g_ = P.all()[hl]['g']; top = lambda x: LineString([f((x, 60)), f((x, 90))]).intersection(g_).bounds[3]; yc = min(top(27.7), top(28.9)) - .1 - .225; R_ = .9; arcp = [(28.95 - R_ + R_ * math.cos(t), yc - R_ + R_ * math.sin(t)) for t in np.linspace(0, pi / 2, 14)]
    curved(P, hl, [f(p) for p in ((28.95, 68.2), (28.95, 70.1))], .45, sd); curved(P, hl, [f(p) for p in [(28.95, 71.85)] + arcp + [(27.85, yc)]], .45, sd)
    y_ = top(26.6) - .1; P.B(hl, '분리수거함 3칸 0.9×0.42', 'recy', 26.6, y_ - .42, 27.5, y_, '#7E8B6A', 'S', 1., mir, new=1)
    for y in (67.85, 70.95): P.put(hl, '화분 0.4', 'plant', list(Point(f((28.95, y))).buffer(.2, 10).exterior.coords)[:-1], (0, 1), '#7E9270', 1.2, new=1)
    P.B(hl, '층 안내판 "B1 식품관"', 'sign', 26.41, 68.55, 26.46, 69.75, '#5B7894', 'E', 1.6, mir, wall=True, mark=True, new=1)
# 손님 화장실: 남 = 어린이 소변기 1, 여 = 낮은 세면대 1 / 장애인·가족 화장실: 변기·손잡이·비상 호출
for i in ('B1-03', 'B1-04'):
    u = [o for o in P.O if o['room'] == WCS[(i, '남')] and o['kind'] == 'urinal']; u[-1]['label'] = '소변기(어린이)'; u[-1]['new'] = 1
    c = next(o for o in P.O if o['room'] == WCS[(i, '여')] and o['kind'] == 'sink'); b = c['box']; m = round((b[1] + b[3]) / 2, 3); P.O.remove(c); fc = 'E' if c['fv'][0] > 0 else 'W'
    P.B(c['room'], '세면대', 'sink', b[0], b[1], b[2], m, '#F4F2EE', fc, .8, fix='세면대', basins=1, src='게임'); P.B(c['room'], '낮은 세면대(어린이, 높이 0.6)', 'sink', b[0], m, b[2], b[3], '#DDE7EF', fc, .6, fix='세면대', basins=1, new=1)
    for sx, x0, x1 in (('남', 10.95, 12.05), ('여', 12.15, 13.25)): P.B(WCS[(i, sx)], '입구 가림벽(높이 2.1)', 'screen', x0, 67.37, x1, 67.45, '#E8E3DA', 'S', 2.1, i == 'B1-04', fix='가림벽', src='게임')
for rm, m in (('장애인·가족 화장실(서)', 0), ('장애인·가족 화장실(동)', 1)):
    for y in (-3.78, -2.98): P.B(rm, '안전손잡이(접이)', 'grab', 24.64, y - .02, 25.34, y + .02, '#A88B5E', 'N', .7, m, wall=True, mark=True, fix='안전손잡이', new=1)
    P.B(rm, '비상 호출', 'grab', 24.6, -4.1, 24.63, -3.95, '#D32F2F', 'E', .8, m, wall=True, mark=True, fix='비상 호출', new=1)
    for o in P.O:
        if o['room'] == rm and '교환대' in o['label']: o['fix'] = '기저귀대'
P.B(NM['B1-18'], '재료 작업대 1.6×0.7(가운데)', 'equip', 11.65, 4.0, 13.25, 4.7, STEEL, 'N', .95, new=1)
# 직원 주차장: 하늘색 보행로·횡단보도(게임 outdoors.json 그대로), 화살표, 직원 전용 곧은 램프와 차단기, 장애인 칸 승하차 자리
OD = json.load(open(REPO + 'lab/gpt/a26/B1/r1910/outdoors.json')); pk = '직원 주차장'; PK = P.R[pk]['g']; bd = unary_union([box(a - 260, 18 - d, c - 260, 18 - b) for a, b, c, d in OD['walk1911']['bands']]).intersection(PK).buffer(-.02)
for g in nohole(bd): P.put(pk, '하늘색 보행로', 'walk', list(g.exterior.coords)[:-1], (0, 1), '#9CCBE6', 0, mark=True, src='게임')
for a, b, c, w, nm, ax in OD['walk1911']['crossings']: q = box(a - 260 - w / 2, 18 - c, a - 260 + w / 2, 18 - b) if ax == 'z' else box(b - 260, 18 - a - w / 2, c - 260, 18 - a + w / 2); P.B(pk, f'횡단보도({nm})', 'xwalk', *q.bounds, '#FFFFFF', 'N', 0, mark=True, src='게임')
RP = box(70, -53 + .1, 114.8, -46.5); P.B(pk, '직원 전용 곧은 램프(땅 ↔ 지하 1층, 두 방향, 약 11 %)', 'ramp', *RP.bounds, '#A9A7A0', 'W', 0, mark=True, src='게임')
P.B(pk, '차단기 섬(카드) 0.4×1.2', 'part', 67.3, -50.35, 67.7, -49.15, '#E9BD4E', 'W', 1.1, src='게임'); P.put(pk, '매단 표지 S22 "직원 전용 · 카드를 대세요"', 'board', [(67.2, -51.2), (67.3, -51.2), (67.3, -48.3), (67.2, -48.3)], (-1, 0), '#6A1B9A', .5, mark=True, new=1)
for x, y, v in [(x, -32.0, 1) for x in (6, 24, 45, 60, 82, 104)] + [(x, -33.6, -1) for x in (15, 34, 52, 74, 93)] + [(66.2, -40, 0)]:
    t = [(x - .9 * v, y - .12), (x + .3 * v, y - .12), (x + .3 * v, y - .35), (x + .9 * v, y), (x + .3 * v, y + .35), (x + .3 * v, y + .12), (x - .9 * v, y + .12)] if v else [(x - .12, y + .9), (x - .12, y - .3), (x - .35, y - .3), (x, y - .9), (x + .35, y - .3), (x + .12, y - .3), (x + .12, y + .9)]; P.put(pk, '차로 화살표', 'arrow', t, (v, 0) if v else (0, -1), '#FFFFFF', 0, mark=True, src='게임')
for a, b in ((35.2, 36.4), (41.68, 42.87), (49.63, 50.83)): P.B(pk, '장애인 칸 승하차 자리 1.2(비움)', 'acc', a, -29.77, b, -24.53, '#BFD8EA', 'N', 0, mark=True, new=1)
for i, n in SH.items():
    ds = [d for d in P.W if d['kind'] == 'door' and d['typ'] == 'open' and d.get('ab', [''])[0] == i and d['ab'][1] == 'C']
    for d in ds[:2]: u = np.array(d['b']) - np.array(d['a']); u = u / np.linalg.norm(u); m = np.array((-u[1], u[0])); p = np.array((d['x'], d['y'])); P.put(n, f'매장 간판 "{n.split("(")[0]}"', 'shopsign', [tuple(p - u * .9 - m * .05), tuple(p + u * .9 - m * .05), tuple(p + u * .9 + m * .05), tuple(p - u * .9 + m * .05)], m, '#C2185B', .4, wall=True, mark=True)
for m in (0, 1):      # 영화관 에스컬 밑(막음) — 1층 도면과 같은 자리
    yn = '노을 마당(좌석 서)'
P.B('노을 마당(좌석 서)', '영화관 에스컬레이터(1층 ↔ 지하 1층)', 'escv', 31.04, 8.05, 38.5, 11.1, '#8FA3B0', 'S', 2.1, src='게임'); P.B('해돋이 마당(좌석 동)', '영화관 에스컬레이터 발판', 'escv', 38.5, 8.05, 40.12, 11.1, '#8FA3B0', 'S', 2.1, src='게임')
P.B(mk, '직원 문(계산대 줄 끝, 경보)', 'gate', 56.35, 38.2, 57.0, 38.3, '#5B4636', 'S', 1., mark=True, new=1)
for x in (45.2,): P.B(SH['B1-24'], '선물 상자 벽 진열장 1.2×0.4', 'wallc', x, -9.3, x + 1.2, -8.9, WOOD, 'N', 2.1, new=1)
for x in (32.55, 33.8): P.B(SH['B1-23'], '선물 상자 벽 진열장 1.2×0.4', 'wallc', x, -9.3, x + 1.2, -8.9, WOOD, 'N', 2.1, new=1)
PST = [(SH['B1-12'], 30.5, 44.37, 0, -1), (SH['B1-12'], 49.5, 44.37, 0, -1), ('직원 주차장', 37.4, -24.6, 0, 1), ('직원 주차장', 64.05, -38.0, 1, 0), ('직원 주차장', 88.0, -46.38, 0, 1)]
for rm, x, y, vx, vy in PST: a, b = (.2, .12) if vy else (.12, .2); P.B(rm, '소화기 기둥 받침 0.4×0.24(높이 1.6)', 'part', x - a, y - b, x + a, y + b, '#C8102E', 'S', 1.6, new=1); P.wall((x - a, y) if vy else (x, y - b), (x + a, y) if vy else (x, y + b), 'wall', .23, '소화기 받침')
def drain(rm, x0, y0, x1, y1): P.B(rm, '배수 도랑 0.2', 'drain', x0, y0, x1, y1, '#5B7894', 'S', 0, mark=True, new=1)
for i in ('B1-14', 'B1-15', 'B1-16', 'B1-17', 'B1-18'): g = P.R[NM[i]]['g']; b = g.bounds; y = (b[1] + b[3]) / 2 if i != 'B1-18' else 5.5; drain(NM[i], b[0] + 2.6, y - .1, b[2] - 2.2, y + .1)
drain(NM['B1-06'], 4.9, 60.35, 7.3, 60.55); drain(NM['B1-08'], 72.7, 60.35, 75.1, 60.55); drain(NM['B1-07'], 9.0, 49.5, 9.2, 60.5); drain(NM['B1-09'], 70.8, 49.5, 71., 60.5); drain(NM['B1-19'], 16.2, -2.6, 17.9, -2.4); drain(NM['B1-20'], 21.2, -5.2, 22.6, -5.0); drain(NM['B1-35'], 92.5, -9., 100.5, -8.8); drain(NM['B1-37'], 88.5, 55.5, 96., 55.7)
TP = ('locker', 'rack', 'fridge', 'wallc', 'low', 'isle')
WS = [seg(w) for w in P.W if w['kind'] != 'door']; from shapely.strtree import STRtree; WT = STRtree(WS); fl_ = 0; CO_ = [o for o in P.O if o['kind'] in TP]; BT = STRtree([Polygon(o['poly']) for o in CO_])
for o in CO_:      # 긴 변 둘 가운데 벽이나 등 맞댄 짝에 가까운 쪽 = 뒤
    if o['kind'] in ('low', 'isle') and '와인' not in o['label']: continue
    p = [np.array(q) for q in o['poly']]; e = []; dr = lambda P_: (np.array(P_[1]) - np.array(P_[0])) / math.dist(P_[0], P_[1]); k0 = 0 if math.dist(p[0], p[1]) >= math.dist(p[1], p[2]) - .02 else 1
    for k in (k0, k0 + 2):
        q = Point((p[k] + p[(k + 1) % 4]) / 2); d = min([WS[i].distance(q) for i in WT.query(q.buffer(1.2))] or [9]); d2 = min([9] + [Polygon(CO_[i]['poly']).distance(q) for i in BT.query(q.buffer(.1)) if CO_[i] is not o and Polygon(CO_[i]['poly']).distance(q) < .06 and max(math.dist(CO_[i]['poly'][q], CO_[i]['poly'][q + 1]) * abs(dr(CO_[i]['poly'][q:q + 2]) @ dr([p[k], p[(k + 1) % 4]])) for q in (0, 1)) > .7 * math.dist(p[k], p[(k + 1) % 4])]); e.append(min(d, d2))
    k = k0 + (2 if e[1] < e[0] - .02 or abs(e[1] - e[0]) <= .02 and k0 == 0 and False else 0)
    if k: n_ = [o['poly'][(k + q) % 4] for q in range(4)]; v = np.array(n_[2]) - np.array(n_[1]); v = v / np.linalg.norm(v); o['poly'] = n_; o['fv'] = [round(float(q), 4) for q in v]; fl_ += 1
for o in P.O:
    if o['room'] == SH['B1-21'] and o['kind'] == 'wallc' and o['box'][1] > 23.3 and o['box'][0] < 69.6: o['h'] = 1.3; o['label'] = o['label'].replace('벽장', '낮은 장')
print('앞뒤 바로잡음', fl_)
# ---- 비움 ----
for s_, x0, x1 in (('서', 15, 19), ('동', 61, 65)): P.keep(f'에스컬 남쪽 앞 3 m({s_})', (x0, 27.85, x1, 30.85), 3); P.keep(f'에스컬 북쪽 앞 2.8 m({s_})', (x0, 46.15, x1, 48.9), 2.75)
P.keep('영화관 에스컬 서쪽 앞', (25.7, 9.6, 28.3, 11.1), 1.5); P.keep('영화관 에스컬 동쪽 앞 3 m', (42.8, 8.05, 45.6, 9.6), 1.5)
P.keep('서쪽 큰 길', (17.1, 49.2, 19.9, 61.9), 2.7); P.keep('동쪽 큰 길', (60.1, 49.2, 62.9, 61.9), 2.7); P.keep('북쪽 큰 길', (9, 62.15, 71, 65.45), 3); P.keep('마켓 앞 큰 길', (20.1, 29.8, 59.9, 33.2), 2.9)
for d in P.W:
    if d['kind'] == 'door' and d['typ'] == 'ev':
        n = dn(d); s1 = P.at(d['x'] + n[0] * .5, d['y'] + n[1] * .5); v = -n if s1 in P.K and P.K[s1]['kind'] == 'ev' else n; R_ = P.at(d['x'] + v[0] * .5, d['y'] + v[1] * .5) or ''; dep = 1.6 if '승강장' in R_ else 2.2; P.keep(f"EV 앞 {dep} m({round(d['x'])},{round(d['y'])})", dfront(d, v, dep).bounds, 0)
import importlib, 아래층_상품 as 상품
rim_ = PLATE.exterior
for w in P.W:      # 흙에 닿는 바깥벽 = 두께 0.5(안쪽 마감선이 바닥판 끝에서 0.25)
    if w['kind'] == 'wall' and seg(w).length > .3 and max(Point(q).distance(rim_) for q in seg(w).coords) < .05: w['t'] = .5
print('벽 줄 맞춤', snap(P.W), '마감선 안으로 민 것', finish(P, rim_))
for o in P.O:      # 바깥벽에서 떼면서 옆 칸과 겹친 것
    if o['room'] == '직원 화장실(여, 서)' and o['kind'] == 'stall' and o['box'][0] > -4.3: o['poly'] = [[round(x + .13, 3), y] for x, y in o['poly']]; o['box'] = [round(q, 3) for q in Polygon(o['poly']).bounds]
wcsigns(P, [n for n, r in P.all().items() if r['kind'] in ('wc', 'wcf')])
if __name__ == '__main__':
    b = PLATE.bounds; G = Grid((b[0], b[1] - 1, b[2], b[3])); print('방', len(P.R), '코어', len(P.K), '가구', len(P.O), '벽·문', len(P.W), '빈 덩어리', [[round(v, 1) for v in g.bounds] for g in parts(HOLE) if g.area > 1])
    must = list(SH.values()) + [n for n, r in P.R.items() if r['kind'] in ('staff', 'store', 'kitchen', 'dock', 'fnb') and '샤워' not in n and '세면' not in n]
    OPD = [(4.0, 25.5, (1, 0), 'W1 부속실', V, 'W1'), (76.0, 25.5, (-1, 0), 'E1 부속실', V, 'E1'), (4.05, 47.5, (1, 0), 'W2 부속실', V, 'W2'), (75.97, 47.5, (-1, 0), 'E2 부속실', V, 'E2')]
    def optdoors():
        LK = '직원 통로 쪽 = 직원 카드 + 불나면 밀어서 열림, 부속실(손님) 쪽 = 손잡이 없음 → 손님이 직원 구역으로 못 들어감'
        for x, y, v, l, a, k in OPD: P.door(x, y, a, 1.2, 'fire', f'직원 통로 → {l} 방화문 1.2', v, exit=True, new=1, 여는법=LK)
        P.door(81.0, -24, H, 1.8, 'fire', '직원 주차장 → 직원식당 쪽 방화문 1.8(외곽 SE 계단 가는 길)', (0, 1), exit=True, new=1); P.door(87.0, -6, H, 1.2, 'fire', '직원 복도(동) → 직원식당 방화문 1.2(외곽 SE 계단 가는 길)', (0, -1), exit=True, new=1); P.door(100, 27.2, V, 1.2, 'fire', '온라인 방 남쪽 방화문 1.2', (-1, 0), exit=True, new=1)
    fx = [(rm, '소화전', x0 - .01 if fc == 'W' else x1 + .01, (y0 + y1) / 2, -1 if fc == 'W' else 1, 0, .9) for rm, x0, y0, x1, y1, fc in SV] + [(rm, '소화기', x + vx * .13, y + vy * .13, vx, vy, .3) for rm, x, y, vx, vy in PST]
    상품.apply(P, 'B1'); nd_ = len(P.W); optdoors(); [d.update(안냄=True) for d in P.W[nd_:]]      # 고를 것 2 문을 켜도 소화전과 안 부딪히게 미리 피함
    P.fire(G, fixed=fx, must=must, notroom=[n for n in P.all() if P.all()[n]['kind'] in ('wc', 'wcf')], wlk=.35); av = [seg(d) for d in P.W[nd_:]]; del P.W[nd_:]; P.alarms(); P.signs(step=11, avoid=av); importlib.import_module('B1_v21_글').fill(P, L)
    EX = {}
    for d in P.W:
        if d['kind'] == 'door' and d['typ'] == 'fire' and d['label'].startswith('부속실'): n = np.array(d['sv']); EX.setdefault(d['frm'].split()[0] if not d['frm'].startswith('외곽') else d['frm'].split('.')[0], []).append([round(d['x'] - n[0] * .3, 2), round(d['y'] - n[1] * .3, 2)])
    n0 = len(P.W); OPT = {'직원 통로 ↔ 계단 바로 가는 문': dict(켬=False, 설명='직원 둘레 복도에서 손님 계단 부속실로 바로 들어가는 방화문(평소 직원 카드, 불나면 밀어서 열림)', doors=[], 나가는곳={})}; O_ = OPT['직원 통로 ↔ 계단 바로 가는 문']
    optdoors()
    for x, y, v, l, a, k in OPD: O_['나가는곳'][k] = [[x - v[0] * .3, y]]
    O_['doors'] = P.W[n0:]; del P.W[n0:]
    D = P.data(설명='지하 1층 v2.1 정식 도면 — 바탕 게임 a26 B1/r1910/layout.json. 평면(m), 게임 X = 260 + x, Z = 18 − y. 사람 0명', 판=[rnd(PLATE)], 나가는곳=EX, 옵션=OPT, 빈덩어리=[rnd(g) for g in parts(HOLE) if g.area > .3]); json.dump(D, open(HERE + 'B1_v2.1_안.json', 'w'), ensure_ascii=False, indent=0); 상품.table(D, 'B1', HERE + 'B1_v2.1_종류표.md', HERE + 'B1_v2.1_상품.json')
    print('자리', sum(D['자리'].values()), '종류', len(D['종류표']), {k: len(v) for k, v in P.FIRE.items() if isinstance(v, list)}, {k: sum(o['kind'] == k for o in P.O) for k in ('fire', 'ext', 'exitsign', 'guide')}, EX)
