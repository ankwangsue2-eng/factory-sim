# 10층 v3 정식 도면 — 서쪽 서점·문구·취미악기 / 동쪽 반려동물(+여행 표기) 손님 매장 층
# 바탕 = a26 floor-10F.json(읽기만) — 방·큰 벽·매장 자리·이름 그대로, 가구·문·소방·화장실·EV 홀을 채움. 사람 0명
# 가구는 모듈(같은 모양) 몇 가지만 되풀이 → 3D에서 인스턴스로 가볍게. 좌표 = 평면(m) x, y(위 = 북), 게임 X = 260 + x, Z = 18 − y
# 흐름: 10F_지금.py(지금 모습·문제) → 10F_v3_안.py → 안.json·재질표·종류표 → 검사.py → 그림.py
import json, math, subprocess
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union, linemerge
REPO = '/home/claude/factory-sim/'; OUT = REPO + 'lab/gpt/in/10F/도면/'
A = json.load(open(REPO + 'lab/gpt/a26/src/layout20/floor-10F.json'))
def poly(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([poly(q) for q in p])
def rnd(g): return [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords]
def nohole(g):      # 구멍(에스컬레이터)은 세로선에서 나눠 구멍 없는 조각들로 적음 — 바깥 고리만 읽어도 구멍이 메워지지 않게
    if g.geom_type != 'Polygon': return [q for p in g.geoms for q in nohole(p)]
    if g.area < 0.02: return []
    if not g.interiors: return [g]
    cx = Polygon(max(g.interiors, key=lambda r: Polygon(r).area)).centroid.x
    return nohole(g.intersection(box(-9, 0, cx, 99))) + nohole(g.intersection(box(cx, 0, 99, 99)))
def rp(g):
    q = nohole(g); return rnd(q[0]) if len(q) == 1 else [rnd(p) for p in q]
Z = {}
for z, zid in zip(A['zones'], A['zoneIDs']):
    g = poly(z[2]).buffer(-0.01).buffer(0.01); Z[zid] = Z[zid].union(g) if zid in Z else g
PLATE = unary_union([poly(A['plate'])]); BR = poly(A['bridges'])
ROOMS = {}
def room(n, zid, kind, use, src='a26 그대로'):
    ROOMS[n] = dict(g=Z[zid], kind=kind, use=use, src=src, zid=zid)
room('페이지뜰(서점)', '10F-21', 'book', '서점 — 벽 책장·신간 평대·계산대, 읽는 자리 7석 + 휠체어 1')
room('아트박스(문구)', '10F-23', 'art', '문구·인형·생활 소품 — 벽 진열·낮은 섬·계산대')
room('율솔마루(취미·악기)', '10F-14', 'music', '취미·악기 — 악기 벽, 전자피아노 시연 2석, 계산대 뒤 줄 교체·수리 작업 자리')
room('보리꼬순(반려동물 용품)', '10F-02', 'pet', '반려동물 용품 — 사료·간식·이동장·산책 용품, 하네스 입어 보는 자리, 유리 자동문 + 배기')
room('꼬리구름 펫라운지(용품·미용)', '10F-04', 'pet', '반려동물 용품 + 미용·목욕(유리 칸막이로 나눔, 씻는 곳, 전용 배기)')
room('포옹정원(반려동물 카페)', '10F-11', 'cafe', '반려동물 동반 카페 — 5석 + 휠체어 1, 자리마다 목줄 고리, 주방 쪽 막는 낮은 문')
room('카페 주방', '10F-25', 'kitchen', '작은 주방(전기 전용) — 개수대·인덕션·후드·냉장, 뒷문')
room('직원 뒷방(서)', '10F-19', 'staff', '직원 EV W3 타는 곳 + 서점 재고 랙 + 포장 작업대')
room('직원 뒷방(동)', '10F-07', 'staff', '직원 EV E3 타는 곳 + 보리꼬순 재고 랙 + 작업대 + 배변 밀폐 수거함')
room('짧은 휴게(서)', '10F-17', 'rest', '직원 짧은 휴게 — 6인 탁자·2인 소파 2·정수기')
room('짧은 휴게(동)', '10F-08', 'rest', '직원 짧은 휴게 — 6인 탁자·2인 소파 2·정수기')
room('아트박스 창고', '10F-81', 'store', '매장 창고(문구) — 랙 3')
room('율솔마루 창고', '10F-83', 'store', '매장 창고(취미·악기) — 랙 2')
room('꼬리구름 창고', '10F-85', 'store', '매장 창고(반려동물 1) — 랙 3')
room('장애인·가족 화장실 1(서)', '10F-18', 'wc', '장애인·가족 화장실(미닫이)')
room('장애인·가족 화장실 2(동)', '10F-05', 'wc', '장애인·가족 화장실(미닫이)')
SK = {}
SIDE = lambda c: '서' if c in ('A',) or c.startswith('W') or c.endswith('-W') else '동'
for kind, cid, name, pp in A['cores']:
    s = SIDE(cid)
    key = {'stair': f'계단 {cid}', 'vest': f'{name} {cid}', 'hall': name, 'shaft': f'설비·배관 샤프트({s})', 'esc': f'에스컬레이터({s})'}.get(kind)
    if not key: key = f'{name}({s})' if kind == 'wc' or cid in 'AB' else f'{name} {cid}'
    SK[key] = dict(g=poly(pp).buffer(0.002).buffer(-0.002), kind=kind, id=cid)
for k, v in SK.items():
    v['use'] = {'stair': '피난 계단' + (' — 10층이 꼭대기(아래로만), 위 구멍 막음·난간 1.2 m' if v['id'] in ('W1', 'E1') else ''), 'vest': '부속실·승강장(방화문)', 'ev': '승강기' + (' — 10층이 꼭대기' if v['id'] in ('W1', 'E1') else ''),
                'wc': '화장실', 'shaft': '설비·배관 샤프트', 'esc': '에스컬레이터(교차형, 양 끝 3 m 비움)', 'hall': '고객 EV 홀 — 벤치·분리수거함·화분'}[v['kind']]
    if v['kind'] == 'stair': v['top'] = {'W1': 10, 'E1': 10, 'W2': 14, 'E2': 14}.get(v['id'], 17)
taken = unary_union(list(Z.values()) + [s['g'] for s in SK.values()])
cor = PLATE.difference(taken.buffer(0.006)).buffer(0.006).buffer(-0.02).buffer(0.02)
cor = unary_union([g for g in (cor.geoms if hasattr(cor, 'geoms') else [cor]) if g.area > 20])
CW, CE = cor.intersection(box(0, 0, 40, 90)), cor.intersection(box(40, 0, 80, 90))
CW = max(CW.geoms, key=lambda q: q.area) if hasattr(CW, 'geoms') else CW
CE = max(CE.geoms, key=lambda q: q.area) if hasattr(CE, 'geoms') else CE
ROOMS['손님 복도(서)'] = dict(g=CW, kind='corridor', use='손님 길 — 중정 유리 앞 벤치, 남쪽 끝 창가 라운지 12석 + 휠체어 1(a26 그대로)', src='a26 판에서 계산', zid=None)
ROOMS['손님 복도(동)'] = dict(g=CE, kind='corridor', use='손님 길 — 중정 유리 앞 벤치(목줄 고리), 남쪽 끝 창가 라운지 12석 + 휠체어 1(a26 그대로)', src='a26 판에서 계산', zid=None)
ROOMS['아치 다리'] = dict(g=BR, kind='bridge', use='동·서 잇는 다리 15 m — 걷는 폭 3.0 m, 유리 난간 1.2 m + 움직이는 덮개, 가구 0', src='다리·덮개 = 광수 확정, 폭·방화문 = 회의 결론(회의_평면 표 1~3번)', zid=None)

# ---------------- 바깥 선 ----------------
EXT = []
def ext(kind, pts, label):
    ls = LineString(pts).simplify(0.01); p = [[round(a, 3), round(b, 3)] for a, b in ls.coords]
    EXT.append(dict(kind=kind, a=p[0], b=p[-1], pts=p, len=round(ls.length, 2), label=label))
for isl in (A['plate'] if not isinstance(A['plate'][0][0], (int, float)) else [A['plate']]):
    ring = list(Polygon(isl).exterior.coords); cur = None
    def cls(a, b):
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; d = min(mx, 80 - mx)
        if abs(d - 32.5) < 0.02 and 62 - 1e-6 < my < 65.4 + 1e-6: return None
        if abs(d - 32.5) < 0.02: return ('wall_ext', '아치 쪽 막힌 벽')
        if 19.9 < d < 32.6 and my < 62: return ('glass_court', '중정 쪽 유리(a26 그대로)') if my > 25.4 else ('wall_ext', '막힌 끝(경사 지붕)')
        return 'wall_ext', '막힌 돌 외벽(광수 외피 — 10층은 유리 띠 층 아님)'
    pcs = []
    for a, b in zip(ring[:-1], ring[1:]):
        cut = [0, 1]
        L = math.dist(a, b)
        for lim in (62.0, 65.4, 25.4):
            if (a[1] - lim) * (b[1] - lim) < 0: cut.append((lim - a[1]) / (b[1] - a[1]))
        cut.sort()
        for t0, t1 in zip(cut[:-1], cut[1:]):
            P = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            if t1 - t0 > 1e-6: pcs.append((P(t0), P(t1), cls(P(t0), P(t1))))
    for a, b, k in pcs:
        if k is None: cur = None; continue
        if cur and cur[1] == k: cur[0].append(b)
        else:
            cur = [[a, b], k]; EXT.append(cur)
EXT_ = [e for e in EXT if isinstance(e, list)]; EXT = []
for pts, (k, l) in EXT_: ext(k, pts, l)
for y in (62.0, 65.4): ext('rail', [(32.5, y), (47.5, y)], '다리 유리 난간 1.2 m')

# ---------------- 문 ----------------
DOORS = []
def door(x, y, o, w, frm, to, swing=None, slide=False, label='', exit=False, double=False, new=None, typ='', hinge='a', **kw):
    DOORS.append(dict(kw, hinge=hinge, x=x, y=y, o=o, w=w, frm=frm, to=to, swing=swing, slide=slide, label=label, exit=exit, double=double, new=new, typ=typ))
CN = lambda x: '손님 복도(서)' if x < 40 else '손님 복도(동)'
ZN = {r['zid']: n for n, r in ROOMS.items() if r['zid']}
HG = {'10F-07': 'b', '10F-08': 'b'}
SW = {'10F-07': 'S', '10F-19': 'S', '10F-08': 'N', '10F-17': 'N', '10F-81': 'W', '10F-83': 'E', '10F-85': 'E', '10F-25': 'N'}
for X, Zg, a, w, t, own in A['doors']:
    x, y = round(X - 260, 3), round(18 - Zg, 3); o = 'h' if abs(math.sin(a)) < 0.5 else 'v'
    if own == 'core':
        if t == 'fire':
            sw = 'N' if o == 'h' else ('W' if x < 40 else 'E')
            door(x, y, o, w, '코어', '코어', sw, double=True, exit=True, typ='fire', label=f'방화문 {w} (피난 쪽 = 안쪽으로 열림, 저절로 닫힘)')
        elif t == 'wc': door(x, y, o, w, CN(x), '화장실', None, typ='open', label=f'화장실 입구 {w} (문 없음, 가림벽)')
        elif t == 'ev': door(x, y, o, w, '코어', '코어', None, slide=True, typ='ev', label=('직원 EV 문 ' if abs(y - 59.6) < .01 else 'EV 문 ') + str(w))
        else: door(x, y, o, w, '코어', '코어', None, slide=True, typ='shaft', label=f'샤프트 점검문 {w}')
        continue
    n = ZN[own]
    if t == 'open' and ROOMS[n]['kind'] in ('pet', 'cafe'):
        if own == '10F-04': y -= 0.45                      # D1: 장애인 화장실 벽 쪽 고정 유리 0.95 m 확보
        k = 2 if own == '10F-11' else 1                    # D1: 카페 앞면 3.2 m = 문짝이 두 겹으로 겹치는 자동문(한쪽 0.45×2)
        door(x, round(y, 3), o, w, CN(x), n, None, slide=True, exit=True, new=6, typ='auto', 겹침=k, 문짝=w / 2 / k, label=f'{n.split("(")[0]} 유리 자동문 {w} (' + ('네 짝 겹침' if k == 2 else '양') + '미닫이 — 털·냄새·뛰쳐나감 막음, 화재 때 열림 고정)')
    elif t == 'open': door(x, y, o, w, CN(x), n, None, exit=True, typ='open', label=f'{n.split("(")[0]} 트인 입구 {w} (영업 뒤 유리 접이문)')
    elif t == 'slide': door(x, 56.05 if x < 40 else 55.84, o, w, CN(x), n, None, slide=True, typ='slide', pocket='N', new=6, label=f'장애인 화장실 자동 미닫이 {w} (문짝은 북쪽 벽 속으로)')
    else:
        fr = {'10F-81': '직원 뒷방(서)', '10F-83': '직원 뒷방(서)', '10F-85': '직원 뒷방(동)', '10F-25': '포옹정원(반려동물 카페)'}.get(own, CN(x))
        door(x, y, o, w, fr, n, SW[own], hinge=HG.get(own, 'a'), typ='card', label=f'{n} 문 {w}' + ('' if own == '10F-25' else ' (카드)'))
door(50.7, 75.4, 'v', 0.9, '카페 주방', '동쪽 EV 홀', 'E', hinge='b', exit=True, new=8, typ='fire', label='주방 뒷문 방화문 0.9 (옛 평면에 있던 문, a26에 빠져 있어 되살림)')
for x, s, sw in ((32.42, '서', 'W'), (47.58, '동', 'E')):      # V1: 9·8·11층과 같은 실내 천장 셔터 + 셔터에 안 붙은 옆 방화문. 3.4 = 틀 0.10 + 문 0.90 + 기둥 0.12 + 셔터 2.20 + 레일 0.08
    door(x, 64.22, 'v', 2.2, f'손님 복도({s})', '아치 다리', None, slide=True, new=1, typ='bridge', label=f'다리 {s}쪽 끝 자동 방화셔터 2.2 (실내 천장 속, 두 번에 나눠 내려옴 + 다리 쪽 다시 여는 단추)')
    door(x, 62.55, 'v', 0.9, '아치 다리', f'손님 복도({s})', sw, hinge='a', new=1, typ='wicket', exit=True, label=f'다리 {s}쪽 옆 방화문 0.9 (평소 열려 남쪽에 붙음, 연기 때 닫힘, 다리에서 밀고 들어옴)')
for x0, s, sw in ((15.0, '서', 'W'), (61.0, '동', 'E')):      # V3: 셔터에 달린 문 금지 → 3 m 안 따로 선 방화 벽 + 방화문(손님 큰 길 쪽으로 열림)
    xw = x0 + 0.04 if s == '서' else x0 + 3.96
    for y, k, hg in ((31.6, '남', 'a'), (45.4, '북', 'b')): door(xw, y, 'v', 0.9, '에스컬레이터 안', f'손님 복도({s})', sw, hinge=hg, new=10, typ='wicket', label=f'에스컬({s}) {k}쪽 옆 방화문 0.9 (평소 닫힘, 안에서 밀면 열림)')
door(69.45, 55.6, 'h', 1.0, '꼬리구름 매장', '꼬리구름 미용', None, slide=True, new=5, typ='inner', pocket='E', 문짝쪽='N', label='미용실 유리 자동 미닫이 1.0 (저절로 닫힘, 문짝 = 미용실 쪽 동쪽으로)')
door(71.05, 59.6, 'h', 0.9, '직원 뒷방(동)', '꼬리구름 미용', 'N', hinge='b', new=5, typ='card', label='미용실 ↔ 뒷방 직원 문 0.9 (카드, 새로)')

# ---------------- 가구 모듈 ----------------
# 모듈 = (이름, 폭, 깊이, 높이, 색, 3D 목표 삼각형(추정), 상품은 어떻게)
MOD = {
 'shelf':  ('벽 진열장 0.9×0.4', 0.9, 0.40, 2.1, '#C9B496', 60, '선반 4줄마다 상품 그림판 1장'),
 'bookw':  ('벽 책장 0.9×0.35', 0.9, 0.35, 2.1, '#9A7B58', 60, '책등 그림판 5줄 1장'),
 'gui':    ('악기 벽 0.9×0.4', 0.9, 0.40, 2.1, '#7A5B42', 160, '기타 2대만 진짜 모양, 나머지 그림판'),
 'isle':   ('양면 낮은 섬 1.2×0.7', 1.2, 0.70, 1.2, '#DCC9A8', 80, '양면 그림판 2장(앞이 보이게 1.2 m)'),
 'flat':   ('평대 1.2×0.8', 1.2, 0.80, 0.85, '#E3CFA6', 80, '윗면 상품 그림판 + 낮은 상자 6'),
 'window': ('앞 유리 진열대 1.2×0.45', 1.2, 0.45, 0.6, '#EFE3CC', 120, '큰 모형 1'),
 'slim':   ('표지 보이는 얇은 책장 1.0×0.2', 1.0, 0.20, 2.0, '#9A7B58', 24, '표지 그림판 1장'),
 'count':  ('계산대 2.2×0.7', 2.2, 0.70, 0.95, '#B58D62', 200, '계산기·낮은 칸 0.75 포함'),
 'rack':   ('창고 랙 0.9×0.5', 0.9, 0.50, 2.2, '#AEB6BA', 72, '상자 그림판'),
 'bench3': ('벤치 3인 1.8×0.5', 1.8, 0.50, 0.45, '#DCD3C3', 60, ''),
 'bench2': ('벤치 2인 1.2×0.45', 1.2, 0.45, 0.45, '#DCD3C3', 60, ''),
 'recy':   ('분리수거함 3칸 0.9×0.45', 0.9, 0.45, 1.0, '#7E8B6A', 60, ''),
 'plant':  ('화분 Ø0.44', 0.44, 0.44, 1.2, '#7E9270', 150, ''),
 'chair':  ('의자 0.44', 0.44, 0.44, 0.85, '#8FA58C', 90, ''),
 'sofa2':  ('2인 소파 1.4×0.75', 1.4, 0.75, 0.75, '#8FA58C', 120, ''),
}
OBJ = []
def add(rm, label, kind, x0, y0, x1, y1, col, h=0.9, **kw):
    o = dict(room=rm, label=label, kind=kind, box=[round(v, 3) for v in (min(x0, x1), y0, max(x0, x1), y1)], h=h, col=col); o.update(kw); OBJ.append(o); return o
def M(rm, mod, x, y, face, what='', mirror=False, seat=0, **kw):
    """왼쪽 아래 (x, y)에 모듈 1개. face = 앞이 보는 쪽. 거울 = 80 − x"""
    n, w, d, h, col, tri, _ = MOD[mod]
    dx, dy = (w, d) if face in 'NS' else (d, w)
    x0, x1 = x, x + dx
    if mirror: x0, x1 = 80 - x1, 80 - x0; face = {'E': 'W', 'W': 'E'}.get(face, face)
    return add(rm, n + (f' — {what}' if what else ''), mod, x0, y, x1, y + dy, kw.pop('col', col), h=h, face=face, what=what, mod=mod, seat=seat, **kw)
def run(rm, mod, x, y, face, n, what, mirror=False, **kw):
    w = MOD[mod][1]
    ws = what if isinstance(what, list) else [what] * n
    for i in range(n):
        M(rm, mod, x + (i * w if face in 'NS' else 0), y + (i * w if face in 'EW' else 0), face, ws[i], mirror, **kw)

# ===== 페이지뜰(서점) =====
R = '페이지뜰(서점)'
run(R, 'bookw', 8.05, 49.1, 'E', 10, ['어린이', '어린이', '소설', '소설', '인문', '인문', '여행 책', '여행 책', '요리·취미', '잡지'])
M(R, 'bookw', 8.6, 59.2, 'S', '만화')
M(R, 'bookw', 11.6, 56.25, 'W', '예술')
run(R, 'bookw', 11.4, 49.05, 'N', 2, '주문 책(직원)', staffonly=True)
run(R, 'slim', 12.15, 55.1, 'S', 2, '신간 표지')
M(R, 'count', 11.3, 50.3, 'N', '계산', staff='S')
run(R, 'flat', 10.0, 52.25, 'N', 2, ['베스트셀러', '신간'], both=True)
run(R, 'isle', 9.61, 54.25, 'N', 2, ['문고', '엽서·선물'], both=True, new=3)
run(R, 'window', 13.95, 49.8, 'E', 2, '이달의 책')
M(R, 'isle', 9.6, 56.15, 'E', '화보·취미', both=True)
add(R, '휠체어 자리 0.90×1.30(옆 책상)', 'wheel', 9.65, 58.25, 10.55, 59.55, '#FFFFFF', h=0, seat=0, wheel=1, mark=True, new=3)
add(R, '작은 책상 0.45×0.45(휠체어·벤치 같이 씀)', 'table', 10.6, 59.1, 11.05, 59.55, '#D8C7A8', h=0.74, new=3)
M(R, 'bench2', 11.15, 59.1, 'S', '읽는 자리', seat=2, new=3)
M(R, 'bench3', 12.5, 59.05, 'S', '읽는 골방(뒤 = 벽, 위 = 책 선반)', seat=3, new=3)
add(R, '어린이 책 둥근 탁자 Ø0.8', 'table_r', 9.45, 49.95, 10.25, 50.75, '#D8C7A8', h=0.6, new=3)
for y in (49.47, 50.79): add(R, MOD['chair'][0] + ' — 어린이 책 자리', 'chair', 9.63, y, 10.07, y + 0.44, '#8FA58C', h=0.7, seat=1, mod='chair', new=3)

# ===== 아트박스(서) · 보리꼬순(동) = 같은 틀 거울 =====
def big(rm, mir, W, S, N, E, isl, cnt, pet):
    run(rm, 'shelf', 4.04, 35.5, 'E', 11, W, mir)
    run(rm, 'shelf', 4.95, 35.05, 'N', 3, S, mir)
    if pet: M(rm, 'bench2', 5.2, 45.53, 'S', '하네스 입어 보는 자리(거울·목줄 고리)', mir, seat=2, new=5)
    else: run(rm, 'shelf', 5.1, 45.6, 'S', 2, N, mir)
    run(rm, 'shelf', 7.55, 41.75, 'W', 4, E, mir)
    run(rm, 'shelf', 8.45, 32.35, 'N', 2, isl[5:7], mir)
    run(rm, 'shelf', 8.05, 33.1, 'E', 2, isl[7:9], mir)
    run(rm, 'isle', 5.645, 36.7, 'E', 2, isl[0:2], mir, both=True)
    run(rm, 'isle', 5.645, 40.5, 'E', 3, isl[2:4] + [isl[3]], mir, both=True)
    run(rm, 'flat', 8.3, 38.0, 'N', 2, isl[4], mir, both=True)
    M(rm, 'isle', 9.65, 33.95, 'N', isl[9], mir, both=True)
    run(rm, 'isle', 8.6, 35.85, 'N', 2, isl[11], mir, both=True, new=12)
    M(rm, 'window', 11.5, 32.0, 'E', isl[10], mir)
    M(rm, 'count', 8.75, 40.0, 'S', cnt, mir, staff='N')
big('아트박스(문구)', False, ['펜', '펜', '노트', '노트', '다이어리', '스티커', '스티커', '마스킹테이프', '카드', '포장', '포장'], ['키링·뽑기 피규어'] * 3, ['폰 케이스'] * 2,
    ['인형', '인형', '컵·그릇', '파티용품'], ['펜 시험대', '문구 세트', '생활 소품', '잠옷', '계절 상품', '인형', '인형', '키링', '키링', '선물', '큰 인형 모형', '이달의 문구'], '계산(복도에서 바로 보임)', False)
big('보리꼬순(반려동물 용품)', True, ['사료', '사료', '사료', '간식', '간식', '간식', '장난감', '장난감', '배변패드', '배변패드', '모래'], ['산책 줄·하네스'] * 3, [],
    ['이동장', '이동장', '방석·집', '방석·집'], ['간식', '장난감', '그릇', '옷', '할인 사료(낮은 단)', '고양이', '고양이', '고양이', '고양이', '여행용 이동장', '강아지 집 모형', '새로 나온 용품'], '계산(복도에서 바로 보임)', True)
add('아트박스(문구)', '포장·쇼핑백 선반(직원)', 'case', 10.55, 41.75, 10.95, 42.65, '#C9B496', h=2.1, face='E', mod='shelf', staffonly=True)
add('보리꼬순(반려동물 용품)', '포장·쇼핑백 선반(직원)', 'case', 69.05, 41.75, 69.45, 42.65, '#C9B496', h=2.1, face='W', mod='shelf', staffonly=True)
add('아트박스(문구)', '뽑기 통 2칸(남쪽 벽)', 'capsule', 10.55, 31.4, 11.4, 31.85, '#DD983E', h=1.4, face='N')
add('보리꼬순(반려동물 용품)', '손 소독 + 배변 봉투·밀폐 통(문 옆)', 'bin', 68.06, 34.6, 68.41, 34.95, '#4F6A5A', h=1.0, face='E', new=5)

# ===== 꼬리구름(용품 + 미용) =====
R = '꼬리구름 펫라운지(용품·미용)'
run(R, 'shelf', 71.55, 49.55, 'W', 5, ['샴푸', '빗·브러시', '간식', '간식', '영양제'])
run(R, 'shelf', 69.42, 49.05, 'N', 2, '산책 용품')
run(R, 'shelf', 66.3, 49.05, 'N', 2, '예약 물건(직원)', staffonly=True)
run(R, 'shelf', 66.0, 54.68, 'S', 2, '옷·목줄')
M(R, 'count', 66.5, 50.3, 'N', '계산·미용 접수', staff='S')
run(R, 'flat', 66.75, 52.2, 'N', 3, ['장난감', '그릇', '간식'], both=True)
M(R, 'bench2', 70.05, 55.1, 'S', '미용 기다리는 자리(목줄 고리 2)', seat=2, new=5)
for x0, x1 in ((68.05, 68.95), (69.95, 71.97)):
    add(R, '천장까지 막은 접합 유리 벽 3.2 m — 매장 ↔ 미용실(냄새·소리 막음)', 'gpart', x0, 55.57, x1, 55.63, '#9CC3D6', h=3.2, new=5)
add(R, '씻는 곳 — 반려견 목욕대(화장실 벽 배관, 털 거름망, 위 직배기)', 'tub', 68.08, 55.65, 68.73, 57.05, '#9FB3C0', h=0.9, face='E', new=5)
add(R, '바닥 배수 홈 + 미용실 전체 방수(문턱 높이 차 2 cm 이하 경사)', 'drain', 68.8, 55.75, 68.9, 57.05, '#5E7C8A', h=0, mark=True, new=5)
for y in (56.5, 58.3): add(R, '미용대 0.9×0.6(높낮이·안전 줄)', 'gtable', 69.85, y, 70.45, y + 0.9, '#D5D9DC', h=0.85, new=5)
run(R, 'shelf', 71.55, 55.9, 'W', 3, ['수건·세제', '드라이어', '미용 도구'], staffonly=True, new=5)
for i in range(3): add(R, '기다리는 칸(따로 하나씩, 2단)', 'cage', 65.6 + i * 0.75, 58.9, 66.3 + i * 0.75, 59.55, '#B9C4BE', h=1.5, face='S', new=5)

# ===== 율솔마루 =====
R = '율솔마루(취미·악기)'
run(R, 'gui', 29.35, 66.7, 'E', 6, ['통기타', '통기타', '전기기타', '우쿨렐레', '바이올린', '관악기'])
for y in (66.9, 69.0):
    add(R, '전자피아노 시연(이어폰)', 'piano', 32.0, y, 32.45, y + 1.4, '#3B302A', h=0.85, face='W', new=4)
    add(R, MOD['chair'][0] + ' — 시연 의자', 'chair', 31.48, y + 0.48, 31.92, y + 0.92, '#8FA58C', h=0.5, seat=1, mod='chair', new=4)
run(R, 'shelf', 32.05, 70.72, 'W', 2, ['악보', '줄·피크·액세서리'])
M(R, 'count', 30.25, 73.6, 'S', '계산·수리 접수', staff='N')
add(R, '낮은 막음 문(직원만)', 'gate', 29.35, 73.92, 30.2, 73.98, '#584335', h=1.0, new=4, passable=True)
run(R, 'rack', 29.35, 74.9, 'E', 2, '재고(직원)', staffonly=True)
add(R, '줄 교체·수리 작업대 1.2×0.6', 'work', 31.85, 75.2, 32.45, 76.4, '#A88B6A', h=0.9, face='W', new=4)
add(R, '악기 상자 보관(낮은 단)', 'case', 30.2, 77.0, 31.8, 77.45, '#7A5B42', h=0.8, face='S', staffonly=True)

# ===== 포옹정원 + 주방 =====
R = '포옹정원(반려동물 카페)'
add(R, '벽 붙박이 의자 2.8 m(3명 — 북쪽 끝 = 휠체어 손님 일행, 닦이는 천)', 'banq', 47.55, 66.25, 48.05, 69.05, '#8FA58C', h=0.8, seat=3, face='E', new=7)
for y in (66.3, 67.45):
    add(R, '탁자 0.6×0.6(목줄 고리)', 'table', 48.15, y, 48.75, y + 0.6, '#D8C7A8', h=0.74, new=7)
    add(R, MOD['chair'][0], 'chair', 48.8, y + 0.08, 49.24, y + 0.52, '#8FA58C', h=0.85, seat=1, mod='chair', new=7)
add(R, '탁자 0.8×0.95(가운데 기둥, 목줄 고리)', 'table', 48.15, 68.55, 48.95, 69.5, '#D8C7A8', h=0.74, new=7)
add(R, '휠체어 자리 0.90×1.30(무릎 0.45 탁자 밑, 일행은 붙박이 의자 북쪽 끝)', 'wheel', 48.1, 69.05, 49.0, 70.35, '#FFFFFF', h=0, seat=0, wheel=1, mark=True, new=7)
M(R, 'count', 47.55, 72.0, 'S', '주문·덮개 있는 진열(아래 막힘)', staff='N')
add(R, '반려동물 막는 문(직원만, 높이 1.2, 저절로 닫힘)', 'gate', 49.78, 72.32, 50.68, 72.38, '#53734F', h=1.2, new=7, passable=True)
add(R, '배변 밀폐 통 + 손 소독(문 옆 구석)', 'bin', 50.3, 65.8, 50.65, 66.15, '#4F6A5A', h=1.0, face='W', new=7)
add('손님 복도(동)', '안내 표지 — 개·고양이 같이 들어오는 가게 / 예방접종 안 한 반려동물은 못 들어와요', 'sign', 50.08, 65.34, 50.66, 65.4, '#53734F', h=1.5, wall=True, new=7, 표지='입구')
add(R, '안내 표지 — 목줄·이동장 꼭, 돌아다니기 금지 / 반려 그릇 따로', 'sign', 50.64, 69.3, 50.7, 70.1, '#53734F', h=1.5, wall=True, new=7, 표지='안')
K = '카페 주방'
add(K, '손 씻는 곳', 'sink', 47.55, 74.55, 48.0, 75.0, '#9FB3C0', face='E')
add(K, '개수대 2조(사람 그릇 / 반려 그릇 따로) + 아래 세척기', 'sink', 47.55, 75.3, 48.2, 76.7, '#9FB3C0', face='E')
add(K, '인덕션 2구 + 작업대', 'cook', 48.5, 76.75, 49.45, 77.35, '#8E9396', face='S', new=8)
add(K, '후드 1.1×0.75(자동소화)', 'hood', 48.42, 76.7, 49.52, 77.45, '#B9BBBD', h=0.5, ceil=True, z0=2.0, new=8)
add(K, '냉장·냉동고', 'cold', 50.05, 76.65, 50.65, 77.35, '#C9D6DC', h=1.9, face='S', new=8)

# ===== 뒷방·창고·휴게 =====
run('직원 뒷방(서)', 'rack', 8.62, 59.65, 'N', 3, '서점 재고', new=2, staffonly=True, 잠금='옆으로 미는 철망문')
run('직원 뒷방(서)', 'rack', 6.12, 62.08, 'S', 2, '서점 재고', new=2, staffonly=True, 잠금='옆으로 미는 철망문')
add('직원 뒷방(서)', '포장·검수 작업대', 'work', 7.95, 62.05, 8.95, 62.55, '#A88B6A', face='S')
run('직원 뒷방(동)', 'rack', 65.6, 59.65, 'N', 5, '보리꼬순 재고', new=2, staffonly=True, 잠금='옆으로 미는 철망문')
for rm_, xs_, y_, fc_ in (('직원 뒷방(동)', [65.6 + .9 * i for i in range(5)], 60.155, 'N'), ('직원 뒷방(서)', [8.62 + .9 * i for i in range(3)], 60.155, 'N'), ('직원 뒷방(서)', [6.12, 7.02], 62.035, 'S')):
    for x_ in xs_: add(rm_, '잠금 철망 미닫이문 0.9×2.2(랙 바로 앞)', 'meshdoor', x_, y_, x_ + .9, y_ + .04, '#6F7A80', h=2.2, face=fc_, new=2, passable=True)
add('직원 뒷방(동)', '포장·검수 작업대', 'work', 65.6, 62.0, 66.8, 62.55, '#A88B6A', face='S')
add('직원 뒷방(동)', '대차 자리', 'cart', 69.75, 61.95, 70.75, 62.55, '#FFFFFF', h=0, mark=True, new=2)
add('직원 뒷방(동)', '배변·털 쓰레기 밀폐 장(천장까지 막음, 안쪽 따로 배기, 하루 2번 비움)', 'binroom', 71.0, 61.95, 71.9, 62.55, '#4F6A5A', h=2.4, face='S', new=5)
run('아트박스 창고', 'rack', 4.1, 59.75, 'E', 3, '문구', staffonly=True)
run('꼬리구름 창고', 'rack', 4.1, 59.75, 'E', 3, '반려동물 용품', True, staffonly=True)
run('율솔마루 창고', 'rack', 13.95, 59.75, 'W', 2, '악기', staffonly=True)
for mir, R in ((False, '짧은 휴게(서)'), (True, '짧은 휴게(동)')):
    f = (lambda a, b: (80 - b, 80 - a)) if mir else (lambda a, b: (a, b))
    def ad(lb, kd, x0, y0, x1, y1, col, **kw):
        a, b = f(x0, x1); add(R, lb, kd, a, y0, b, y1, col, **kw)
    ad('6인 탁자 0.8×1.7', 'table', 6.15, 65.95, 6.95, 67.65, '#D8C7A8', h=0.74)
    for y in (66.0, 66.58, 67.16):
        ad(MOD['chair'][0], 'chair', 5.63, y, 6.07, y + 0.44, '#8FA58C', seat=1, mod='chair'); ad(MOD['chair'][0], 'chair', 7.03, y, 7.47, y + 0.44, '#8FA58C', seat=1, mod='chair')
    for y in (67.6, 69.1): M(R, 'sofa2', 8.2, y, 'W', '', mir, seat=2)
    ad('정수기·전자레인지·손 씻는 곳', 'sink', 8.35, 70.65, 8.95, 71.65, '#9FB3C0', face='E' if mir else 'W')

# ===== 고객 EV 홀 =====
for hall, xa, fc, ys in (('서쪽 EV 홀', 28.75, 'W', (68.25, 71.6, 73.45)), ('동쪽 EV 홀', 50.75, 'E', (68.25, 71.6))):
    for y in ys: M(hall, 'bench3', xa, y, fc, '기다리는 자리', seat=3, new=9, cushion='#6E7A86')
    xr = xa + 0.05 if fc == 'W' else xa
    M(hall, 'recy', xr, 65.75, fc, new=9); M(hall, 'recy', xr, 75.35 if fc == 'W' else 70.4, fc, new=9)
    M(hall, 'plant', xa + 0.06 if fc == 'W' else xa, 66.78, 'N', new=9)
add('서쪽 EV 홀', '층 안내판 "10F 서점·문구·취미 / 반려동물"', 'sign', 29.26, 71.7, 29.3, 73.3, '#5B7894', h=1.6, wall=True, new=9)
add('동쪽 EV 홀', '층 안내판 "10F 서점·문구·취미 / 반려동물"', 'sign', 50.7, 71.9, 50.74, 73.1, '#5B7894', h=1.6, wall=True, new=9)

# ===== 손님 복도 =====
for mir in (False, True):
    C = '손님 복도(동)' if mir else '손님 복도(서)'
    t = '쉬는 자리(등 = 중정 유리, 발치 목줄 고리)' if mir else '책 읽는 자리(등 = 중정 유리)'
    for y in (49.6, 51.9): M(C, 'bench3', 19.4, y, 'W', t, mir, seat=3, new=9, cushion='#6E7A86')
    M(C, 'plant', 19.45, 51.43, 'N', '', mir, new=9)
    M(C, 'bench3', 24.3, 60.97, 'N', t, mir, seat=3, new=9, cushion='#6E7A86'); M(C, 'plant', 23.7, 61.0, 'N', '', mir, new=9)
    f = (lambda a, b: (80 - b, 80 - a)) if mir else (lambda a, b: (a, b))
    a, b = f(8.0, 8.06); s = 'E1' if mir else 'W1'
    add(C, f'표지 "계단 {s} = 10층이 꼭대기, 위층은 A·B 계단"', 'sign', a, 25.85, b, 26.0, '#2E7D32', h=1.6, wall=True, new=10)
# ===== 간판·안내 =====
SIGN = [('페이지뜰(서점)', '페이지뜰', 14.5, 53.95, 'v', 3.0), ('아트박스(문구)', '아트박스', 12.0, 37.12, 'v', 3.0), ('율솔마루(취미·악기)', '율솔마루', 30.9, 65.4, 'h', 2.4), ('보리꼬순(반려동물 용품)', '보리꼬순', 68.0, 37.12, 'v', 3.0), ('꼬리구름 펫라운지(용품·미용)', '꼬리구름 펫라운지', 65.5, 53.29, 'v', 3.4), ('포옹정원(반려동물 카페)', '포옹정원', 49.1, 65.4, 'h', 2.4)]
for sh, nm_, x, y, o_, w_ in SIGN:
    b_ = (x - w_ / 2, y - 0.1, x + w_ / 2, y) if o_ == 'h' else ((x, y - w_ / 2, x + 0.1, y + w_ / 2) if x < 40 else (x - 0.1, y - w_ / 2, x, y + w_ / 2))
    add(CN(x), f'매장 간판 "{nm_}" (입구 위 2.5~3.0 m, 판 없는 글자)', 'shopsign', *b_, '#A88B5E', h=0.5, z0=2.5, ceil=True, shop=sh, new=12)
for x, s_ in ((17, '서'), (63, '동')):
    near = ('아트박스', '페이지뜰') if x < 40 else ('보리꼬순', '꼬리구름')
    for y, k_ in ((29.3, 0), (47.6, 1)): add(CN(x), f'천장 매단 안내판 — 10F, 화살표 + 바로 앞 매장 "{near[k_]}"', 'hangsign', x - 1.2, y - 0.06, x + 1.2, y + 0.06, '#2B2A28', h=0.45, z0=2.4, ceil=True, new=12)
    f = (lambda a, b: (a, b)) if x < 40 else (lambda a, b: (80 - b, 80 - a))
    a, b = f(25.0, 25.6); add(CN(x), '층 안내 화면(벽 앞)', 'kiosk', a, 65.2, b, 65.55, '#2B2A28', h=1.6, face='S', new=12)
    xc = 32.42 if x < 40 else 47.58
    for y0, y1, l_ in ((62.0, 62.1, '방화문 틀'), (63.0, 63.12, '방화문 틀 + 셔터 레일 기둥'), (65.32, 65.4, '셔터 레일')): add(CN(x), l_ + '(다리 끝)', 'fframe', xc - 0.06, y0, xc + 0.06, y1, '#A9A6A0', h=3.2, new=1)
    xe = 15.04 if x < 40 else 64.96
    for y0, y1 in ((30.95, 31.15), (32.05, 32.25), (44.75, 44.95), (45.85, 46.05)): add(CN(x), '에스컬 옆 고정 방화 유리벽(문 양옆)', 'fframe', xe - 0.04, y0, xe + 0.04, y1, '#A9A6A0', h=3.2, new=10, wall=True)
LK = {'C': ('lounge', '라운지 의자', 1, 0), 'S': ('stool', '바 의자', 1, 0), 'T': ('table_r', '원탁', 0, 0), 'WT': ('table_r', '휠체어용 탁자', 0, 0), 'K': ('konsole', '콘솔 겸 바 5.3 m(책·화분 단)', 0, 0), 'P': ('plant', '화분', 0, 0), 'W': ('wheel', '휠체어 자리', 0, 1), 'R': ('rug', '러그', 0, 0)}
for l in A['lounge24']:
    if l[0] == 'X': continue
    kd, lb, st, wh = LK[l[0]]
    add('손님 복도(서)' if l[5] == 'W' else '손님 복도(동)', lb + '(창가 라운지, a26 그대로)', kd, l[1], l[2], l[3], l[4], {'C': '#EDE6D8', 'S': '#4F6A5A', 'K': '#C9B496', 'P': '#7E9270', 'R': '#DDE3D6', 'W': '#FFFFFF'}.get(l[0], '#D9C7A7'), seat=st, wheel=wh, mark=l[0] in 'RW', face='S', src='lounge24')

# ===== 화장실 =====
def wc_acc(rm, mir, dx, dy):
    def bx(x0, y0, x1, y1): return (80 - x1 - dx, y0 + dy, 80 - x0 - dx, y1 + dy) if mir else (x0 + dx, y0 + dy, x1 + dx, y1 + dy)
    fc = 'W' if mir else 'E'
    add(rm, '변기(벽에서 가운데 0.45)', 'toilet', *bx(14.07, 55.285, 14.77, 55.735), '#F4F2EE', h=0.45, face=fc, fix='변기')
    add(rm, '안전손잡이(벽)', 'grab', *bx(14.17, 55.07, 15.07, 55.11), '#A88B5E', h=0.7, wall=True, fix='안전손잡이')
    add(rm, '안전손잡이(접이)', 'grab', *bx(14.27, 55.92, 14.97, 55.96), '#A88B5E', h=0.7, wall=True, fix='안전손잡이')
    add(rm, '세면대(무릎 빈칸)', 'sink', *bx(14.22, 56.9, 14.82, 57.44), '#F4F2EE', h=0.8, face='S', fix='세면대')
    add(rm, '휠체어 회전 Ø1.5(비움)', 'turn', *bx(14.8, 55.7, 16.3, 57.2), '#FFFFFF', h=0, mark=True, fix='휠체어 회전')
    add(rm, '비상 호출(변기 옆 + 바닥 0.3)', 'sign', *bx(14.06, 55.8, 14.09, 55.95), '#D32F2F', h=0.8, wall=True, fix='비상 호출')
    add(rm, '접이 기저귀대(벽)', 'grab', *bx(15.0, 57.36, 15.75, 57.44), '#E8E3DA', h=0.8, wall=True, fix='기저귀대')
wc_acc('장애인·가족 화장실 1(서)', False, -2.05, 0.29)
wc_acc('장애인·가족 화장실 2(동)', True, -2.05, 0.08)
_s = open(REPO + 'lab/gpt/a26/cinema/wc13.js', encoding='utf-8').read()
_c = _s[_s.index('const wc13Rooms'):_s.index('function wc13(')] + ';process.stdout.write(JSON.stringify(alignPrivacy1910(wc13Rooms.standard,"2F")))'
WCR = json.loads(subprocess.run(['node', '-e', _c], capture_output=True, text=True, check=True).stdout)
for r in WCR:      # 14층 v3와 같은 옮김(a20 고친 판: 문 y 65.6)
    r['entrance'][1] = 65.6
    for a in (r['privacy'], r['counter']):
        d = (67.132 - r['privacy'][1]) if a is r['privacy'] else (67.292 - a[1]); a[1] += d; a[3] += d
    if r['sex'] == 'F':
        for p in r['stalls']: p[1] += 0.72; p[3] += 0.72
    if r.get('clean'): r['clean'][1] = r['stalls'][-1][3]; r['clean'][3] = r['clean'][1] + 0.7
    rm = f"{'남자' if r['sex'] == 'M' else '여자'} 화장실({'서' if r['num'] == 'A' else '동'})"
    for i, (x0, y0, x1, y1, ex) in enumerate(r['stalls']): add(rm, f'대변기 칸 {i + 1}', 'stall', x0, y0, x1, y1, '#E8E3DA', h=2.0, face=ex, fix='대변기', src='wc13')
    for i, (ux, uy, f_, child) in enumerate(r['urinals']):
        x0, x1 = (ux - 0.25, ux + 0.1) if f_ == 'E' else (ux - 0.1, ux + 0.25)
        add(rm, '소변기' + ('(어린이)' if child else ''), 'urinal', x0, uy - 0.2, x1, uy + 0.2, '#F4F2EE', h=1.1, face=f_, fix='소변기', src='wc13')
    add(rm, '입구 가림벽(높이 2.1)', 'screen', *r['privacy'], '#E8E3DA', h=2.1, fix='가림벽', src='wc13')
    add(rm, f"세면대 {len(r['basins'])}(가림벽 뒷면 돌 상판)", 'sink', *r['counter'], '#E8E3DA', h=0.8, face='N', fix='세면대', basins=len(r['basins']), src='wc13')
    if r.get('clean'): add(rm, '청소 칸', 'case', *r['clean'], '#CFC8BC', h=2.0, fix='청소칸', src='wc13', staffonly=True)
PIPE = {}
for rm, xa, xb, yw, xd in (('남자 화장실(서)', 9.0, 12.4, 72.65, 10.37), ('여자 화장실(서)', 12.4, 15.2, 74.07, 13.0), ('남자 화장실(동)', 67.6, 71.0, 72.65, 69.63), ('여자 화장실(동)', 64.8, 67.6, 74.07, 67.0)):
    g = SK[rm]['g'].intersection(box(0 if xa < 40 else 60, yw, 20 if xa < 40 else 80, 80)); PIPE[rm] = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area)
    door(xd, yw, 'h', 0.7, rm, '배관 점검칸', None, typ='pipe', new=11, label='배관 점검 판 0.7 (떼어 내는 판, 문짝 안 돎)')

# ===== 소방 =====
def fire(rm, t, x0, y0, x1, y1, face, mir=False):
    if mir: x0, x1 = 80 - x1, 80 - x0; face = {'E': 'W', 'W': 'E'}.get(face, face)
    add(rm, '옥내소화전함 + 소화기 + 비상벨(벽 매립)' if t == '소화전' else ('K급 소화기' if t == 'K' else 'ABC 소화기') + '(벽)', 'fire' if t == '소화전' else 'ext', x0, y0, x1, y1, '#F2C200' if t == 'K' else '#C8102E', h=1.1, wall=True, face=face, fire='소화전' if t == '소화전' else '소화기', tag=t)
for mir in (False, True):
    C = '손님 복도(동)' if mir else '손님 복도(서)'
    fire(C, '소화전', 10.8, 31.18, 11.7, 31.3, 'S', mir)
    fire(C, '소화전', 9.2, 48.88, 10.1, 49.0, 'S', mir)
    fire(C, '소화전', 14.5, 60.2, 14.62, 61.1, 'E', mir)
    fire(C, '소화전', 18.75, 65.48, 19.65, 65.6, 'S', mir)
    fire(C, 'A', 10.5, 28.77, 10.62, 29.01, 'E', mir)
    fire(C, 'A', 11.5, 65.48, 11.74, 65.6, 'S', mir)
    fire('직원 뒷방(동)' if mir else '직원 뒷방(서)', 'A', *((9.6, 61.6, 9.84, 61.72, 'S') if not mir else (12.45, 62.48, 12.69, 62.6, 'S')), mir)
    fire('짧은 휴게(동)' if mir else '짧은 휴게(서)', 'A', 8.88, 66.85, 9.0, 67.09, 'W', mir)
fire('서쪽 EV 홀', 'A', 29.18, 76.6, 29.3, 76.84, 'W'); fire('동쪽 EV 홀', 'A', 50.7, 74.2, 50.82, 74.44, 'E')
fire('페이지뜰(서점)', 'A', 10.4, 49.0, 10.64, 49.12, 'N')
fire('아트박스(문구)', 'A', 8.3, 41.48, 8.54, 41.6, 'S'); fire('보리꼬순(반려동물 용품)', 'A', 8.3, 41.48, 8.54, 41.6, 'S', True)
fire('꼬리구름 펫라운지(용품·미용)', 'A', 68.85, 49.0, 69.09, 49.12, 'N'); fire('꼬리구름 펫라운지(용품·미용)', 'A', 71.88, 58.95, 72.0, 59.19, 'W')
fire('율솔마루(취미·악기)', 'A', 29.3, 72.6, 29.42, 72.84, 'E'); fire('포옹정원(반려동물 카페)', 'A', 50.58, 71.0, 50.7, 71.24, 'W'); fire('카페 주방', 'K', 50.1, 74.46, 50.34, 74.58, 'N')
SHUT = []
for x0, s_ in ((15.0, '서'), (61.0, '동')):
    c_ = [(x0 - 0.05, 30.95), (x0 + 4.05, 30.95), (x0 + 4.05, 46.05), (x0 - 0.05, 46.05)]
    for i, nm_ in enumerate(('남', '동', '북', '서')): SHUT.append(dict(곳=f'에스컬레이터({s_}) {nm_}쪽', a=list(c_[i]), b=list(c_[(i + 1) % 4]), 종류='자동 방화셔터(천장 속, 두 번에 나눠 내려옴)', **({'문자리': [[31.15, 32.05], [44.95, 45.85]], '고정벽': [[30.95, 32.25], [44.75, 46.05]]} if nm_ == ('서' if s_ == '서' else '동') else {})))
def room_at(x, y):
    q = Point(x, y)
    return next((n for n, r in ROOMS.items() if r['g'].buffer(0.02).contains(q)), None) or next(n for n, s in SK.items() if s['g'].buffer(0.02).contains(q))
for d in DOORS:      # 피난구 유도등 = 피난 문 안쪽(나가는 사람이 보는 쪽)
    if not d['exit'] or d['typ'] == 'wicket': continue
    x, y = d['x'], d['y']
    if d['typ'] == 'fire' and d['to'] == '코어': dx, dy = (0, -0.06) if d['o'] == 'h' else ((0.06, 0) if x < 40 else (-0.06, 0))       # 부속실·계단 앞
    elif d['typ'] == 'fire': dx, dy = -0.06, 0                                                                       # 주방 뒷문
    else: dx, dy = (0, 0.06) if d['o'] == 'h' else ((-0.06, 0) if x < 40 else (0.06, 0))                               # 매장 입구 안쪽
    w, h = (0.3, 0.05) if d['o'] == 'h' else (0.05, 0.3)
    add(room_at(x + dx, y + dy), '피난구 유도등(문 위)', 'exitsign', x + dx - w, y + dy - h, x + dx + w, y + dy + h, '#1E9E55', h=0.2, wall=True, door=d['label'], fire='유도등')
for d in DOORS:
    if d['typ'] != 'wicket': continue
    br = '다리' in d['label']; west = d['x'] < 40; x0_ = (32.5 if west else 47.4) if br else (d['x'] + .04 if west else d['x'] - .14)
    add('아치 다리' if br else ('에스컬레이터(서)' if west else '에스컬레이터(동)'), '피난구 유도등(문 위, 갇힌 쪽에서 보임)', 'exitsign', x0_, d['y'] - .3, x0_ + .1, d['y'] + .3, '#1E9E55', h=0.2, wall=True, door=d['label'], fire='유도등')
for mir in (False, True):
    C = '손님 복도(동)' if mir else '손님 복도(서)'
    for x, y, dr in ((19.95, 28.0, 'S'), (19.95, 34.0, 'S'), (19.95, 42.0, 'N'), (14.55, 51.5, 'S'), (14.55, 58.5, 'N'), (15.9, 65.55, 'E'), (24.5, 65.55, 'W')):
        if mir: x = 80 - x; dr = {'E': 'W', 'W': 'E'}.get(dr, dr)
        w, h = (0.04, 0.15) if dr in 'NS' else (0.15, 0.04)
        add(C, '통로 유도등(→ 가까운 계단)', 'guide', x - w, y - h, x + w, y + h, '#1E9E55', h=0.2, wall=True, mark=True, dir=dr, fire='유도등')
import numpy as np
from shapely import contains_xy
def cover(g, r=2.3, step=3.0):
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda q: q.area)
    x0, y0, x1, y1 = g.bounds; inner = g.buffer(-0.3); inner = g.buffer(-0.05) if inner.is_empty else inner
    pts = [(x0 + step / 2 + i * step, y0 + step / 2 + j * step) for i in range(int((x1 - x0) / step) + 1) for j in range(int((y1 - y0) / step) + 1)]
    pts = [p for p in pts if contains_xy(inner, *p)]
    xx, yy = [v.ravel() for v in np.meshgrid(np.arange(x0, x1 + .01, .2), np.arange(y0, y1 + .01, .2))]
    m = contains_xy(g.buffer(-0.05), xx, yy); xx, yy = xx[m], yy[m]; ok = contains_xy(inner, xx, yy); ix, iy = xx[ok], yy[ok]
    d = np.full(len(xx), 99.0)
    for p in pts: d = np.minimum(d, np.hypot(xx - p[0], yy - p[1]))
    for _ in range(400):
        k = int(d.argmax())
        if d[k] <= r - 0.15: break
        c = (xx[k], yy[k])
        if not ok[k]: j = int(np.hypot(ix - c[0], iy - c[1]).argmin()); c = (ix[j], iy[j]) if not any(math.dist((ix[j], iy[j]), p) < .05 for p in pts) else c
        pts.append(c); d = np.minimum(d, np.hypot(xx - c[0], yy - c[1]))
    return [[round(float(x), 2), round(float(y), 2)] for x, y in pts]
FA = {n: r['g'] for n, r in ROOMS.items() if n != '아치 다리'}
MID = {'꼬리구름 매장 쪽': ('꼬리구름 펫라운지(용품·미용)', FA['꼬리구름 펫라운지(용품·미용)'].intersection(box(60, 40, 80, 55.6))), '꼬리구름 미용실 쪽': ('꼬리구름 펫라운지(용품·미용)', FA['꼬리구름 펫라운지(용품·미용)'].intersection(box(60, 55.6, 80, 60))) }
MID = {k: (n, max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g) for k, (n, g) in MID.items()}
del FA['꼬리구름 펫라운지(용품·미용)']
FA.update({k: g for k, (n, g) in MID.items()})
FA.update({n: s['g'].difference(PIPE[n]) if n in PIPE else s['g'] for n, s in SK.items() if s['kind'] in ('wc', 'hall', 'vest')})
S_, D_ = [], []
L_, V_ = [], []
for kk, g in FA.items():
    n = MID[kk][0] if kk in MID else kk
    L_ += [dict(room=n, p=p) for p in cover(g, 5.0, 7.0)]; V_ += [dict(room=n, p=p) for p in cover(g, 14.0, 18.0)]
    S_ += [dict(room=n, p=p) for p in cover(g)]; D_ += [dict(room=n, p=p, 종류='정온식 열감지기' if n == '카페 주방' else '연기감지기') for p in cover(g, 6.0, 9.0)]
VENT = [dict(room='꼬리구름 펫라운지(용품·미용)', p=p, 종류='배기(목욕·미용 전용, 옥상으로 따로)') for p in ((68.4, 56.85), (70.15, 57.85), (68.3, 58.55))] + [dict(room='직원 뒷방(동)', p=(71.74, 62.4), 종류='배기(배변 장 안)')] + \
       [dict(room='꼬리구름 펫라운지(용품·미용)', p=(66.8, 53.9), 종류='배기')] + [dict(room='보리꼬순(반려동물 용품)', p=p, 종류='배기') for p in ((73.0, 39.5), (73.05, 43.9), (70.2, 34.9))] + \
       [dict(room='포옹정원(반려동물 카페)', p=(50.0, 69.0), 종류='배기'), dict(room='카페 주방', p=(49.4, 77.2), 종류='후드 배기')]
FIRE = dict(S=S_, D=D_, 비상조명=L_, 시각경보기=V_, 셔터=SHUT, 기준=dict(
    S='습식 스프링클러 — 어디서든 2.3 m 안(헤드 하나 반지름)', D='방마다 1개 이상·6 m 안, 주방 = 열감지기', 소화기='걸어서 20 m 안, 앞 1.0 m 비움, 매장·주방·뒷방마다 1개', 소화전='8곳(호스 25 m) + 비상벨',
    유도등='피난 문마다 + 복도 14곳', 비상조명='방·복도·화장실·부속실 천장(60분)', 시각경보기='방마다 1(화장실 포함)', 방화문='부속실·계단·주방 뒷문 + 다리 양 끝 셔터 + 옆 방화문(동·서 섬을 따로 막음)',
    방화셔터='에스컬레이터 네 면 + 다리 양 끝 자동 셔터(좌표 = 소방.셔터 · 다리는 walls typ bridge). 연기 = 바닥 위 2.0 m까지 내려와 멈춤 → 열 = 끝까지. 에스컬레이터 같이 멈춤, 안쪽에 다시 여는 단추. 셔터에 달린 문은 안 씀 → 3 m 안에 따로 선 방화문(에스컬 4 · 다리 2). 내려오는 줄 양쪽 0.3 m 가구 0. 법·인증은 소방 전문가 확인', 제연='부속실·비상 승강장 급기 가압', 피난='섬마다 계단 3개(서 W1·W2·A / 동 E1·E2·B) — 다리는 피난 길로 안 셈'))

# ---------------- 안쪽 벽 ----------------
EXL = unary_union([LineString(w['pts']) for w in EXT])
base = [r['g'] for n, r in ROOMS.items() if n[:2] != '손님' and n != '아치 다리'] + [s['g'] for s in SK.values() if s['kind'] not in ('esc',)]
lines = unary_union([g.boundary for g in base]).difference(EXL.buffer(0.03)).difference(unary_union([LineString([(26.35, 65.6), (29.25, 65.6)]), LineString([(50.75, 65.6), (53.65, 65.6)])]).buffer(0.03))
dl = lambda d: LineString([(d['x'] - d['w'] / 2, d['y']), (d['x'] + d['w'] / 2, d['y'])]) if d['o'] == 'h' else LineString([(d['x'], d['y'] - d['w'] / 2), (d['x'], d['y'] + d['w'] / 2)])
lines = lines.difference(unary_union([dl(d).buffer(0.03, cap_style=2) for d in DOORS if d['typ'] not in ('bridge', 'inner', 'wicket')]))
FRONT = unary_union([LineString(p) for p in ([(14.5, 49), (14.5, 55.3)], [(14.5, 57.8), (14.5, 59.6)], [(12, 31.3), (12, 42.95)], [(65.5, 49), (65.5, 55.1)], [(65.5, 57.6), (65.5, 59.6)], [(68, 31.3), (68, 42.95)], [(29.3, 65.4), (32.5, 65.4)], [(47.5, 65.4), (50.7, 65.4)])]).buffer(0.04)
INNER = []
def put(g, kind, label):
    for ln in (g.geoms if hasattr(g, 'geoms') else [g]):
        if ln.is_empty or ln.length < 0.05: continue
        c = list(ln.simplify(0.01).coords)
        for a, b in zip(c[:-1], c[1:]):
            if math.dist(a, b) > 0.03: INNER.append(dict(kind=kind, a=[round(v, 3) for v in a], b=[round(v, 3) for v in b], label=label))
put(lines.difference(FRONT), 'wall', '막힌 벽(그대로)'); put(lines.intersection(FRONT), 'glass_shop', '매장 앞 유리(a26 그대로)')
for rm, xa, xb, yw in (('m', 9.0, 12.4, 72.65), ('f', 12.4, 15.2, 74.07), ('m', 67.6, 71.0, 72.65), ('f', 64.8, 67.6, 74.07)): INNER.append(dict(kind='wall', a=[xa, yw], b=[xb, yw], label='배관 벽(14층과 같은 자리)'))
walls = EXT + INNER
for d in DOORS:
    c = list(dl(d).coords); w = dict(kind='door', a=[round(v, 3) for v in c[0]], b=[round(v, 3) for v in c[1]]); w.update(d); walls.append(w)

# ---------------- 비움 자리 ----------------
KEEP = []
def keep(name, b, minw=0): KEEP.append(dict(name=name, box=[round(v, 3) for v in b], minw=minw))
for x0, s in ((15.0, '서'), (61.0, '동')):
    keep(f'에스컬 남쪽 앞 3 m({s})', (x0, 28, x0 + 4, 31), 3); keep(f'에스컬 북쪽 앞 3 m({s})', (x0, 46, x0 + 4, 49), 3)
for x0, x1, s in ((12.0, 15.0, '서'), (65.0, 68.0, '동')): keep(f'손님 큰 길({s}, 매장 ↔ 에스컬)', (x0, 31.35, x1, 42.9), 3.0)
for x0, x1, s in ((14.65, 19.35, '서'), (60.65, 65.35, '동')): keep(f'서점·미용 앞 큰 길({s})', (x0, 49.2, x1, 58), 3.0)
keep('북쪽 복도(서)', (14.7, 61.75, 29.4, 65.15), 3.0); keep('북쪽 복도(동)', (50.6, 61.75, 65.3, 65.15), 3.0)
keep('다리 서쪽 끝 3 m', (29.36, 62.15, 32.36, 65.3), 3); keep('다리 동쪽 끝 3 m', (47.64, 62.15, 50.64, 65.3), 3); keep('다리 걷는 폭', (32.5, 62.2, 47.5, 65.2), 3)
for x0, x1, s in ((26.32, 28.6, '서'), (51.4, 53.68, '동')): keep(f'고객 EV 문 앞 2.2 m({s})', (x0, 65.7, x1, 76.5), 2.2)
for x0, x1, s in ((10.52, 12.74, '서'), (67.26, 69.48, '동')): keep(f'남쪽 EV 문 앞 2.2 m({s})', (x0, 26, x1, 31.1), 2.2)
for x0, x1, s in ((8.1, 12.6, '서'), (67.4, 71.9, '동')): keep(f'부속실(피난) 앞 마당({s})', (x0, 24.1, x1, 25.95), 1.8)
keep('직원 EV 앞(서)', (6.35, 59.65, 7.75, 61.8), 1.4); keep('직원 EV 앞(동)', (72.25, 59.65, 73.65, 61.8), 1.4)
# 매장 안 손님 길(1.2 m↑)
for n, b, w in (('서점: 입구 → 서쪽 책장', (8.45, 53.05, 14.4, 54.25), 1.2), ('서점: 서쪽 책장 앞', (8.4, 51.3, 9.6, 58.0), 1.2), ('서점: 계산대 앞', (10.4, 51.0, 13.85, 52.25), 1.2), ('서점: 섬 사이 가로 길', (8.45, 54.95, 11.6, 56.15), 1.2),
                ('문구: 입구 → 서쪽', (6.4, 36.55, 11.9, 37.95), 1.2), ('문구: 서쪽 벽 앞', (4.44, 35.5, 5.64, 45.5), 1.2), ('문구: 계산대 앞', (6.5, 38.8, 11.9, 40.0), 1.2), ('문구: 북쪽 안쪽 길', (6.35, 41.7, 7.55, 45.5), 1.2),
                ('용품: 입구 → 동쪽', (68.1, 36.55, 73.6, 37.95), 1.2), ('용품: 동쪽 벽 앞', (74.36, 35.5, 75.56, 45.5), 1.2), ('용품: 계산대 앞', (68.1, 38.8, 73.5, 40.0), 1.2), ('용품: 북쪽 안쪽 길', (72.45, 41.7, 73.65, 45.5), 1.2),
                ('미용 매장: 입구 → 안쪽', (65.6, 53.0, 71.5, 54.65), 1.6), ('미용 매장: 계산대 앞', (66.5, 51.0, 71.5, 52.2), 1.2), ('미용실: 목욕대 ↔ 미용대', (68.73, 55.75, 69.85, 59.1), 1.1), ('미용실: 미용대 ↔ 선반', (70.45, 56.0, 71.55, 59.5), 1.1), ('미용실: 기다리는 칸 앞', (65.6, 57.65, 68.9, 58.85), 1.2),
                ('악기: 가운데 길', (29.8, 66.5, 31.45, 73.5), 1.5), ('카페: 가운데 길(의자 뺀 뒤)', (49.49, 66.2, 50.69, 71.9), 1.2), ('카페: 주문대 앞', (47.6, 70.7, 50.5, 71.95), 1.2),
                ('뒷방(동): 랙 앞 길', (65.6, 60.2, 72.2, 61.95), 1.7), ('뒷방(서): 랙 앞 길', (6.4, 60.2, 11.2, 61.6), 1.2), ('주방: 가운데', (48.65, 74.6, 49.95, 76.6), 1.2)): keep(n, b, w)
LINE = [dict(이름='포옹정원 주문 줄(계산대 앞 가로 3명)', box=[47.6, 71.05, 49.6, 71.95])]

# ---------------- 표·저장 ----------------
CH = [((40, 61.0), '다리 끝: 접이문 → 천장 속 방화셔터 2.2 m + 옆 방화문 0.9 m (다리에 갇히지 않게)'), ((13.4, 45.4), '에스컬레이터: 셔터 3 m 안에 따로 선 방화문 4곳'),
      ((46.4, 68.5), '카페: 휠체어 손님 일행 자리를 붙박이 의자 끝으로(의자 부딪침 0), 주문 줄과 0.7 m'), ((69.2, 58.0), '뒷방: 철망을 랙 바로 앞으로 → 길 0.88 → 1.75 m, 서쪽도 같은 철망문'), ((9.2, 57.9), '서점 휠체어·책장, 카페 배변 통, 미용실 문: 작은 여유 더')]
CH = [dict(n=i + 1, pos=list(p), t=t) for i, (p, t) in enumerate(CH)]
KT = {}
for o in OBJ:
    if o.get('fire') or o['kind'] in ('sign', 'turn', 'grab', 'rug', 'shopsign', 'hangsign', 'fframe') or o.get('mark') or o.get('src') == 'wc13' or o.get('fix'): continue
    k = o.get('mod') or o['kind']; q = KT.setdefault(k, dict(이름=MOD[k][0] if k in MOD else o['label'].split('(')[0].split(' — ')[0], 개수=0, 방={}, 삼각형=MOD[k][5] if k in MOD else {'lounge': 220, 'stool': 90, 'konsole': 400, 'piano': 150, 'tub': 150, 'cage': 60, 'banq': 80, 'cook': 100, 'cold': 24, 'hood': 24, 'sink': 80, 'table': 70, 'table_r': 90, 'gtable': 80, 'work': 60, 'capsule': 120}.get(k, 24)))
    q['개수'] += 1; q['방'][o['room']] = q['방'].get(o['room'], 0) + 1
SZ = {(o['kind'] if o['kind'] != 'case' or not o.get('mod') else o['mod'], *sorted((round(o['box'][2] - o['box'][0], 2), round(o['box'][3] - o['box'][1], 2))), o['h']) for o in OBJ if (o.get('mod') or o['kind']) in KT and o['kind'] != 'sign' and not (o.get('fire') or o.get('mark') or o.get('fix') or o.get('src') == 'wc13')}
KT['table_r']['이름'] = '둥근 탁자(라운지·어린이)'; KT['table']['이름'] = '네모 탁자(카페 3·휴게 2)'; KT['sink']['이름'] = '개수대·손 씻는 곳·정수기'; KT['work']['이름'] = '작업대'
TRI = sum(q['개수'] * q['삼각형'] for q in KT.values())
def m_(b, r, h, f, t, ro, me, p): return dict(부위=b, 재료=r, hex=h, 마감=f, 질감=t, roughness=ro, metalness=me, 폰=p)
FL = m_('바닥', '밝은 오크 마루(층 기준)', '#C9B496', '반무광', '나뭇결', 0.55, 0, '나뭇결 512 한 장 같이 씀'); WL = m_('벽', '흰 도장', '#EEEBE5', '무광', '민무늬', 0.85, 0, '색만'); CL = m_('천장', '흰 석고 + 매입등 3500K', '#F4F3EF', '무광', '민무늬', 0.95, 0, '색만')
TILE = m_('바닥', '그리지 돌 타일 600', '#CFC8BC', '무광', '돌무늬·줄눈 3 mm', 0.6, 0, '타일 256 한 장'); PF = m_('바닥', '긁힘·물에 강한 비닐 타일(이음새 녹여 붙임)', '#CFC3AE', '무광', '잔무늬', 0.7, 0, '색만')
MAT = {'페이지뜰(서점)': [FL, WL, m_('가구', '짙은 호두 책장', '#4A4038 / #9A7B58', '반무광', '나뭇결', 0.55, 0, '책등 그림판'), m_('벤치 천', '크림 모직', '#EFE7D8', '무광', '천 짜임', 0.95, 0, '색만'), CL],
       '아트박스(문구)': [FL, WL, m_('가구', '흰 철판 + 오크, 빨강 포인트', '#FFFEFA / #C83732', '무광', '민무늬', 0.6, 0.1, '색만'), CL],
       '율솔마루(취미·악기)': [FL, m_('벽', '흡음 나무 살', '#584335', '무광', '세로 살', 0.7, 0, '살 무늬 1장'), m_('가구', '짙은 나무', '#7A5B42', '반무광', '나뭇결', 0.5, 0, '나뭇결 같이 씀'), CL],
       '보리꼬순(반려동물 용품)': [PF, WL, m_('가구', '보리색 판 + 벽돌 포인트', '#E1D6C3 / #875349', '무광', '민무늬', 0.65, 0, '색만'), CL],
       '꼬리구름 펫라운지(용품·미용)': [PF, m_('벽', '미용 칸 = 물에 강한 타일 1.8 m', '#F2ECE2', '반광', '줄눈 2 mm', 0.35, 0, '타일 256'), m_('가구', '밤색 나무 + 스테인리스', '#8C7A66 / #A6A6A2', '헤어라인', '가는 결', 0.4, 0.8, '금속 재질 같이 씀'), m_('유리 벽', '접합 강화 유리, 천장까지 3.2 m', '#BCC6C4', '유광', '-', 0.1, 0, '불투명도 0.12 한 겹'), CL],
       '포옹정원(반려동물 카페)': [PF, WL, m_('가구', '초록 인조가죽 + 애쉬', '#53734F / #D8C7A8', '반광', '가죽 잔주름', 0.5, 0, '색만'), CL],
       '카페 주방': [m_('바닥', '미끄럼 방지 에폭시', '#9C9A95', '반무광', '잔모래', 0.85, 0, '색만'), m_('벽', '위생 패널', '#F2F0EB', '반광', '민무늬', 0.4, 0, '색만'), m_('설비', '스테인리스', '#A6A6A2', '헤어라인', '가는 결', 0.4, 0.85, '금속 같이 씀'), m_('천장', '위생 천장판', '#F4F1EA', '반광', '민무늬', 0.5, 0, '색만')],
       '손님 복도(서)': [TILE, WL, m_('벤치', '애쉬 + 회청 방석', '#DCD3C3 / #6E7A86', '무광', '나뭇결', 0.6, 0, '색만'), m_('유리', '중정 쪽 유리', '#BCC6C4', '유광', '-', 0.1, 0, '한 겹'), CL],
       '아치 다리': [m_('바닥', '미끄럼 방지 콘크리트', '#B9B3A8', '무광', '빗질', 0.9, 0, '색만'), m_('난간', '접합 유리 1.2 m + 샴페인 금속 손잡이', '#BCC6C4 / #A88B5E', '유광', '-', 0.15, 0.6, '한 겹')],
       '서쪽 EV 홀': [TILE, WL, m_('벤치', '애쉬 + 회청 방석', '#DCD3C3 / #6E7A86', '무광', '나뭇결', 0.6, 0, '색만'), CL],
       '직원 뒷방(서)': [m_('바닥', '비닐 타일', '#BDB8AE', '무광', '민무늬', 0.8, 0, '색만'), WL, m_('랙', '회색 철제', '#AEB6BA', '무광', '민무늬', 0.6, 0.4, '상자 그림판'), CL],
       '짧은 휴게(서)': [m_('바닥', '오크 무늬 비닐 바닥', '#B9976E', '반무광', '나뭇결', 0.6, 0, '나뭇결 같이 씀'), WL, m_('탁자·의자', '애쉬 상판 + 세이지 천', '#D8C7A8 / #8FA58C', '무광', '천 짜임', 0.8, 0, '색만'), m_('소파', '세이지 천', '#8FA58C', '무광', '천 짜임', 0.9, 0, '색만'), CL],
       '창가 라운지': [FL, m_('의자', '오크 틀 + 크림 부클레', '#C9B496 / #EDE6D8', '무광', '천 짜임', 0.95, 0, 'a26 lounge24 그대로'), m_('콘솔·바 의자', '오크 / 초록 가죽', '#C9B496 / #4F6A5A', '반광', '나뭇결·가죽', 0.5, 0, 'a26 그대로')],
       '계단 W1·E1 꼭대기': [TILE, WL, m_('난간·막음 판', '회색 분체도장 철', '#584D42', '무광', '민무늬', 0.6, 0.4, 'a26 stair1910 그대로')],
       '남·여 화장실 4실': [TILE, m_('벽', '밝은 대리석 무늬 타일', '#E8E3DA', '반광', '돌무늬', 0.25, 0, '화장실 같이 씀'), m_('칸막이·칸 문', '월넛(기준서 M5)', '#5B4636', '무광', '나뭇결', 0.55, 0, '한 장 같이 씀'), m_('가림벽·세면 상판', '밝은 대리석', '#E8E3DA', '유광', '돌무늬', 0.25, 0, '같이 씀'), m_('기구', '백색 도기 + 샴페인 금속', '#F4F2EE / #A88B5E', '유광', '-', 0.15, 0.9, '같이 씀')],
       '소방': [m_('방화셔터', '실리카 천 스크린 + 회색 상자', '#C9C6BF', '무광', '천 짜임', 0.9, 0, '상자만, 평소 안 보임'), m_('다리·에스컬 옆 방화문', '회색 분체도장 철 + 방화 유리', '#A9A6A0', '무광', '민무늬', 0.6, 0.4, '색만')],
       '장애인·가족 화장실 1(서)': [TILE, m_('벽', '밝은 대리석 무늬 타일', '#E8E3DA', '반광', '돌무늬', 0.25, 0, '화장실 같이 씀'), m_('기구', '백색 도기 + 샴페인 금속', '#F4F2EE / #A88B5E', '유광', '-', 0.15, 0.9, '같이 씀')]}
for a, b in (('손님 복도(동)', '손님 복도(서)'), ('동쪽 EV 홀', '서쪽 EV 홀'), ('직원 뒷방(동)', '직원 뒷방(서)'), ('짧은 휴게(동)', '짧은 휴게(서)'), ('아트박스 창고', '직원 뒷방(서)'), ('율솔마루 창고', '직원 뒷방(서)'), ('꼬리구름 창고', '직원 뒷방(서)'), ('장애인·가족 화장실 2(동)', '장애인·가족 화장실 1(서)')): MAT[a] = MAT[b]
L = ['# 10층 v3 재질표 (안.py가 만듦)', '', '| 칸 | 부위 | 재료 | 색 | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 |', '|---|---|---|---|---|---|---:|---:|---|']
for k, v in MAT.items():
    for m in v: L.append(f"| {k} | {m['부위']} | {m['재료']} | {m['hex']} | {m['마감']} | {m['질감']} | {m['roughness']} | {m['metalness']} | {m['폰']} |")
open(OUT + '10F_v3_재질표.md', 'w').write('\n'.join(L) + '\n')
NOW = json.load(open(OUT + '10F_지금.json'))
L = ['# 10층 v3 가구 종류·개수표 (안.py가 만듦)', '', f"지금 a26 = 가구 {NOW['가구수']}개, 크기가 다른 것 {NOW['크기가_다른_종류']}가지 → v3 = {sum(q['개수'] for q in KT.values())}개, 크기가 다른 것 {len(SZ)}가지(같은 셈법 — 철망·막음 문·포켓 같은 한두 개짜리까지 셈). 모양 종류는 {len(KT)}가지. 같은 모양은 3D에서 한 번 만들어 되풀이(인스턴스).",
     f'삼각형은 **목표값(추정)** — 3D로 만들어 재야 확정. 가구 합 약 {TRI:,}△(상품은 그림판, 화장실·소방·건물 몸체 빼고).', '', '| 종류 | 개수 | 1개 목표 △ | 합 △ | 상품 |', '|---|---:|---:|---:|---|']
for k, q in sorted(KT.items(), key=lambda t: -t[1]['개수']): L.append(f"| {q['이름']} | {q['개수']} | {q['삼각형']} | {q['개수'] * q['삼각형']:,} | {MOD[k][6] if k in MOD else ''} |")
open(OUT + '10F_v3_종류표.md', 'w').write('\n'.join(L) + '\n')
seat, wh = {}, {}
for o in OBJ:
    seat[o['room']] = seat.get(o['room'], 0) + o.get('seat', 0); wh[o['room']] = wh.get(o['room'], 0) + o.get('wheel', 0)
D = dict(설명='10층 v3 정식 도면 — 바탕 a26 floor-10F.json. 좌표 = 평면(m), 게임 X = 260 + x, Z = 18 − y. 사람 0명', 바탕='lab/gpt/a26/src/layout20/floor-10F.json', 판=rp(PLATE), 다리=rnd(BR),
         칸={n: dict(kind=r['kind'], 쓰임=r['use'], 출처=r['src'], zone=r['zid'], 면적=round(r['g'].area, 1), poly=rp(r['g'])) for n, r in ROOMS.items()},
         코어={n: dict(kind=s['kind'], id=s['id'], 쓰임=s['use'], **({'꼭대기층': s['top']} if 'top' in s else {}), poly=rp(s['g'])) for n, s in SK.items()},
         objs=OBJ, walls=walls, 비움=KEEP, 줄서기=LINE, 미용실=rp(MID['꼬리구름 미용실 쪽'][1]), 나눈칸={k: dict(room=n, poly=rp(g)) for k, (n, g) in MID.items()}, 자리={k: v for k, v in seat.items() if v}, 휠체어={k: v for k, v in wh.items() if v}, 종류표=KT, 크기가_다른_종류=len(SZ), 가구삼각형_목표=TRI, 바뀐곳=CH, 소방=FIRE, 환기=VENT, 재질표=MAT, 사람=0,
         배관칸={n: dict(poly=rnd(g), 면적=round(g.area, 1), 쓰임='배관 점검(떼는 점검 판 0.7)') for n, g in PIPE.items()},
         바깥='10층 바깥 = 막힌 돌 외벽(광수 12/13 외피: 유리 띠는 7·11·16·17층, 12/21 14·15층 더함). 중정 쪽 = 유리(a26 그대로). 매장 앞 = 유리',
         운영=['반려동물 매장·카페 = 늘 빨아내는 배기, 재순환 안 함. 미용실은 천장까지 막은 칸이라 매장보다 공기를 낮게 유지', '반려동물은 목줄·이동장, 카페 자리마다 고리 — 팀 제안', '주방·식재료 쪽 = 반려동물 못 들어가게 낮은 문 + 문', '다리 = 가구 0, 평소 셔터는 천장 속, 옆 방화문은 열려 남쪽 난간 쪽 실내에 붙음'])
json.dump(D, open(OUT + '10F_v3_안.json', 'w'), ensure_ascii=False, indent=0)
print('가구', len(OBJ), '종류', len(KT), '△', TRI, '자리', D['자리'], '휠', D['휠체어'], 'S', len(S_), 'D', len(D_))
