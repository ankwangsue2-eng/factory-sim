# 9층(가전·테크)·8층(리빙) v2.1 정식 도면 — 두 층이 같이 쓰는 코드 한 벌. 부르는 곳: 9F_v2.1_안.py · 8F_v2.1_안.py → make('9F') / make('8F')
# 바탕 = a26 floor-NNF.json(읽기만). 방·큰 벽·매장 자리·이름은 그대로. 좌표 = 평면(m) x, y(위 = 북), 게임 X = 260 + x, Z = 18 − y. 사람 0명
# 가구마다 poly = [뒤왼, 뒤오, 앞오, 앞왼], fv = 앞이 보는 쪽(단위 벡터). 동쪽 매장 = 서쪽 틀의 거울(x → 80 − x)
import json, math, subprocess
import numpy as np
from shapely.geometry import Polygon, box, LineString, Point
from shapely.ops import unary_union
from shapely import contains_xy
REPO = '/home/claude/factory-sim/'
FV = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}
MOD = {   # 이름, 폭, 깊이, 높이, 색, 1개 목표 삼각형(추정)
 'fridge': ('큰 가전 칸 0.92×0.75', .92, .75, 1.85, '#C9D6DC', 40), 'wash': ('세탁·건조 탑 0.7×0.8', .7, .8, 1.9, '#B8C7D1', 60), 'tv': ('벽 TV 칸 2.0×0.15', 2., .15, 2.2, '#2F3A44', 24),
 'gond': ('벽 진열장 0.9×0.4', .9, .4, 2.1, '#C9B496', 60), 'shelfb': ('벽 선반 1.2×0.4', 1.2, .4, 2.4, '#CDBCA0', 60), 'ward': ('옷장 0.9×0.6', .9, .6, 2.1, '#B99468', 50), 'side': ('낮은 장 1.5×0.45', 1.5, .45, .8, '#8A6243', 50),
 'isle': ('양면 낮은 섬 1.2×0.6', 1.2, .6, 1.2, '#DCC9A8', 80), 'flat': ('평대 1.5×0.9', 1.5, .9, .8, '#E3CFA6', 80), 'flat2': ('평대 1.2×0.8', 1.2, .8, .8, '#E3CFA6', 80), 'dgon': ('양면 낮은 진열장 0.9×0.75', .9, .75, 1.2, '#D3C09C', 80),
 'demo': ('체험대 2.4×0.8', 2.4, .8, .9, '#D9B98A', 120), 'dbar': ('벽 쪽 체험대 2.4×0.6', 2.4, .6, .9, '#D9B98A', 120), 'window': ('앞 유리 낮은 진열 1.2×0.45', 1.2, .45, .6, '#EFE3CC', 120), 'podium': ('큰 모형 받침 1.8×0.9', 1.8, .9, .3, '#EFE3CC', 200),
 'count': ('계산대 2.0×0.7', 2., .7, .95, '#B58D62', 200), 'rack': ('창고 랙 0.9×0.5', .9, .5, 2.2, '#AEB6BA', 72), 'work': ('작업대 1.0×0.5', 1., .5, .9, '#A88B6A', 60),
 'bed': ('침대 1.6×2.1', 1.6, 2.1, .6, '#E9E2D6', 220), 'bed1': ('작은 침대 1.1×2.0', 1.1, 2., .6, '#E9E2D6', 200), 'night': ('침대 옆 탁자 0.4×0.4', .4, .4, .5, '#B99468', 40), 'sofa3': ('3인 소파 2.2×0.95', 2.2, .95, .8, '#C8BBA6', 200), 'arm': ('1인 의자 0.8×0.8', .8, .8, .8, '#A9835F', 150),
 'ctable': ('낮은 탁자 1.0×0.5', 1., .5, .4, '#C49F70', 60), 'tvst': ('TV + 낮은 장 1.6×0.4', 1.6, .4, 1.3, '#2F3A44', 60), 'dine': ('식탁 1.6×0.8', 1.6, .8, .74, '#C49F70', 80), 'talk': ('상담 탁자 1.4×0.8', 1.4, .8, .74, '#D8C7A8', 70), 'talk3': ('상담 탁자 2.0×0.8', 2., .8, .74, '#D8C7A8', 80), 'desk': ('책상 1.4×0.7', 1.4, .7, .74, '#C49F70', 80),
 'talkw': ('벽 쪽 상담 탁자 1.4×0.6', 1.4, .6, .74, '#D8C7A8', 60), 'bench2': ('벤치 2인 1.2×0.45', 1.2, .45, .45, '#DCD3C3', 50), 'count2': ('계산대 2자리 2.6×0.7', 2.6, .7, .95, '#B58D62', 260), 'kwall': ('싱크·인덕션 낮은 장 2.4×0.6', 2.4, .6, .9, '#C9D6DC', 120),
 'chair': ('의자 0.44', .44, .44, .85, '#8FA58C', 90), 'stool': ('높은 의자 0.36', .36, .36, .65, '#A9835F', 60), 'bench3': ('벤치 3인 1.8×0.5', 1.8, .5, .45, '#DCD3C3', 60), 'recy': ('분리수거함 3칸 0.9×0.45', .9, .45, 1., '#7E8B6A', 60), 'plant': ('화분 0.44', .44, .44, 1.2, '#7E9270', 150), 'sofa2': ('2인 소파 1.4×0.75', 1.4, .75, .75, '#8FA58C', 120)}
def poly(p): return Polygon(p).buffer(0) if isinstance(p[0][0], (int, float)) else unary_union([poly(q) for q in p])
def rnd(g): return [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords]
def nohole(g):
    if g.geom_type != 'Polygon': return [q for p in g.geoms for q in nohole(p)]
    if g.area < .02: return []
    if not g.interiors: return [g]
    cx = Polygon(max(g.interiors, key=lambda r: Polygon(r).area)).centroid.x
    return nohole(g.intersection(box(-9, 0, cx, 99))) + nohole(g.intersection(box(cx, 0, 99, 99)))
def rp(g):
    q = nohole(g); return rnd(q[0]) if len(q) == 1 else [rnd(p) for p in q]
def big(g): return max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g

ROOMDEF = {'9F': [
 ('KELVARA(대형 가전 1)', '9F-23', 'app', '대형 가전 — 냉장고·붙박이 부엌 가전·세탁 건조, 상담 3석'), ('VOTRIXEN(대형 가전 2)', '9F-26', 'app', '대형 가전 — 냉장고·의류 관리·오븐, 상담 4석'),
 ('삼성스토어(가전·IT 체험관)', '9F-28', 'real', '가전·IT 체험관 — 거실 장면 2, 체험대 2, 상담 6석'), ('NESTRIVA(스마트홈)', '9F-16', 'it', '스마트홈 기기 — 집 장면 체험대, 계산대 뒤 자기 재고 칸'),
 ('LUMITREN(컴퓨터·IT 2)', '9F-04', 'it', '컴퓨터·모니터·입력 기기, 상담 4석'), ('HUMMIO(소형 가전)', '9F-06', 'app', '커피 기기·청소기·생활 소형 가전'), ('LG베스트샵(IT 1)', '9F-02', 'real', '가전 — 부엌 장면·거실 장면, 체험대 2, 상담 6석'), ('ORBYNEX(모바일·카메라)', '9F-13', 'it', '휴대폰·카메라 — 앉는 체험대 2, 계산대 뒤 자기 재고 칸'),
 ('직원 뒷방(서)', '9F-21', 'staff', '직원 EV W3 타는 곳 + KELVARA 재고 랙 + 포장대'), ('직원 뒷방(동)', '9F-09', 'staff', '직원 EV E3 타는 곳 + LG베스트샵 재고 랙 + 포장대'), ('짧은 휴게(서)', '9F-19', 'rest', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기'), ('짧은 휴게(동)', '9F-10', 'rest', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기'),
 ('VOTRIXEN 창고', '9F-81', 'store', '매장 창고 — 랙 3'), ('삼성스토어 창고', '9F-83', 'store', '매장 창고 — 랙 2'), ('LUMITREN 창고', '9F-86', 'store', '매장 창고 — 랙 3'), ('HUMMIO 창고', '9F-87', 'store', '매장 창고 — 랙 2'), ('ORBYNEX 창고', '9F-88', 'store', '매장 창고 — 랙 2'),
 ('장애인·가족 화장실 1(서)', '9F-20', 'wc', '장애인·가족 화장실(미닫이)'), ('장애인·가족 화장실 2(동)', '9F-07', 'wc', '장애인·가족 화장실(미닫이)')],
 '8F': [
 ('NUAGEL(침구 1)', '8F-25', 'bed', '이불·베개 — 누워 보는 침대 2, 접은 이불 벽'), ('BRYNKELD(가구 1)', '8F-28', 'furn', '짙은 나무 가구 — 거실 장면, 둥근 식탁 2, 상담 4석'), ('OAKSTEDT(가구 3)', '8F-30', 'furn', '밝은 나무 가구 — 침실 3·거실 3·식탁 5·책상·상담 2, 중정 쪽 쉼 벤치'), ('SOMNÉREL(침구 2)', '8F-18', 'bed', '베개·이불 — 누워 보는 침대 1, 계산대 뒤 재고 칸'),
 ('TAVIRUM(주방 2)', '8F-06', 'kit', '냄비·칼·조리 도구'), ('자주(인테리어 소품)', '8F-08', 'real', '부엌·욕실·잠옷·이불, 옷 입어 보는 칸 1'), ('KILNMERE(그릇 1)', '8F-03', 'kit', '그릇·찻잔·냄비 — 줄 진열 + 전시 단 위 상차림 식탁 3'), ('HERVINOX(주방 가전)', '8F-15', 'kit', '작은 주방 가전(토스터·주전자·밥솥·커피) — 세탁기·TV 아님'),
 ('직원 뒷방(서)', '8F-23', 'staff', '직원 EV W3 타는 곳 + NUAGEL 재고 랙 + 포장대'), ('직원 뒷방(동)', '8F-11', 'staff', '직원 EV E3 타는 곳 + TAVIRUM 재고 랙 + 포장대'), ('짧은 휴게(서)', '8F-21', 'rest', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기'), ('짧은 휴게(동)', '8F-12', 'rest', '직원 짧은 휴게 — 4인 탁자·2인 소파·정수기'),
 ('BRYNKELD 창고', '8F-81', 'store', '매장 창고 — 랙 3'), ('SOMNÉREL 창고', '8F-83', 'store', '매장 창고 — 랙 2'), ('자주 창고', '8F-85', 'store', '매장 창고 — 랙 3'), ('HERVINOX 창고', '8F-86', 'store', '매장 창고 — 랙 2'), ('KILNMERE 창고', '8F-04', 'store', '매장 안 창고 — 랙 2'), ('OAKSTEDT 창고', '8F-31', 'store', '매장 안 창고 — 랙 2'),
 ('장애인·가족 화장실 1(서)', '8F-22', 'wc', '장애인·가족 화장실(미닫이)'), ('장애인·가족 화장실 2(동)', '8F-09', 'wc', '장애인·가족 화장실(미닫이)')]}
TITLE = {'9F': '9층 v2.1 — 가전·테크관 (서쪽 대형 가전 / 동쪽 IT·소형 가전)', '8F': '8층 v2.1 — 리빙 (서쪽 가구·침구 / 동쪽 주방·그릇)'}

def make(F):
    OUT = f'{REPO}lab/gpt/in/{F}/도면/'; A = json.load(open(f'{REPO}lab/gpt/a26/src/layout20/floor-{F}.json')); N9 = F == '9F'
    Z = {}
    for z, i in zip(A['zones'], A['zoneIDs']):
        g = poly(z[2]).buffer(-.01).buffer(.01); Z[i] = Z[i].union(g) if i in Z else g
    PLATE = unary_union([poly(p) for p in A['plate']]); BRS = [poly(b) for b in A['bridges']]
    ROOMS = {n: dict(g=big(Z[i]), kind=k, use=u, zid=i) for n, i, k, u in ROOMDEF[F]}
    for n, r in ROOMS.items():      # 창고의 4~5 cm 꼬리(직원 EV가 들어오며 남은 것) 자름
        if r['kind'] == 'store': r['g'] = big(r['g'].buffer(-.06).buffer(.06, join_style=2))
    SK = {}
    for kind, cid, name, pp in A['cores']:
        s = '서' if cid == 'A' or cid[0] == 'W' or cid.endswith('-W') else '동'
        key = {'stair': f'계단 {cid}', 'vest': f'{name} {cid}', 'hall': name, 'shaft': f'설비·배관 샤프트({s})', 'esc': f'에스컬레이터({s})'}.get(kind) or (f'{name}({s})' if kind == 'wc' or cid in 'AB' else f'{name} {cid}')
        SK[key] = dict(g=poly(pp).buffer(.002).buffer(-.002), kind=kind, id=cid, use={'stair': '피난 계단', 'vest': '부속실·승강장(방화문)', 'ev': '승강기', 'wc': '화장실', 'shaft': '설비·배관 샤프트', 'esc': '에스컬레이터(교차형, 양 끝 3 m 비움)', 'hall': '고객 EV 홀 — 벤치·분리수거함·화분'}[kind])
    taken = unary_union(list(Z.values()) + [s['g'] for s in SK.values()])
    cor = PLATE.difference(taken.buffer(.006)).buffer(.006).buffer(-.02).buffer(.02)
    cor = unary_union([g for g in (cor.geoms if hasattr(cor, 'geoms') else [cor]) if g.area > 20])
    for s, b in (('서', box(0, 0, 40, 90)), ('동', box(40, 0, 80, 90))): ROOMS[f'손님 복도({s})'] = dict(g=big(cor.intersection(b)), kind='corridor', use='손님 길 — 중정 쪽 벤치·화분, 에스컬 옆 1 m 띠는 길에 합침(광수 12/18 09:06)', zid=None)
    ROOMS['아치 다리'] = dict(g=BRS[0], kind='bridge', use='동·서 잇는 바깥 다리 15 m — 걷는 폭 3.0 m, 유리 난간 1.2 m, 가구 0', zid=None)
    if N9: ROOMS['중정 다리'] = dict(g=BRS[1], kind='bridge', use='동·서 잇는 실내 다리 40 m — 걷는 폭 3.0 + 서서 보는 띠 1.0씩, 가운데 전망 발코니 벤치 4석', zid=None)
    # ---- 바깥 선(유리는 a26 그대로, 바꾸지 않음) ----
    ylow = 15.45 if N9 else 6.1; EXT = []
    def cls(a, b):
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; d = min(mx, 80 - mx)
        if abs(d - 32.5) < .02: return None if 62 < my < 65.4 else ('wall_ext', '아치 쪽 막힌 벽')
        if N9 and abs(d - 20) < .02 and 23.5 < my < 28.5: return None
        if abs(my - ylow) < .02: return ('edge_south', '앞 끝 — 경사 지붕 밑(a26은 유리 난간으로 그림, 벽 진열이 등짐)')
        if 19.9 < d < 32.6 and my < 62: return ('glass_court', '중정 쪽 유리 난간(a26 그대로)') if my > 24.6 else ('glass_leg', '말발굽 비스듬한 다리 안쪽(a26 유리 난간 그대로 — 유리를 새로 두지 않음)')
        return ('wall_ext', '막힌 돌 외벽(8·9층은 바깥 유리 띠 층 아님)')
    for isl in A['plate']:
        ring = list(Polygon(isl).exterior.coords); cur = None
        for a, b in zip(ring[:-1], ring[1:]):
            L = math.dist(a, b); cut = [0, 1] + [(lim - a[1]) / (b[1] - a[1]) for lim in (62., 65.4, 24.6, 23.5, 28.5) if (a[1] - lim) * (b[1] - lim) < 0]; cut.sort()
            for t0, t1 in zip(cut[:-1], cut[1:]):
                P = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
                if t1 - t0 < 1e-6: continue
                k = cls(P(t0), P(t1))
                if k is None: cur = None; continue
                if cur and cur[1] == k: cur[0].append(P(t1))
                else: cur = [[P(t0), P(t1)], k]; EXT.append(cur)
    def ew(pts, k, l):
        p = [[round(a, 3), round(b, 3)] for a, b in LineString(pts).simplify(.01).coords]; return dict(kind=k, a=p[0], b=p[-1], pts=p, len=round(LineString(p).length, 2), label=l)
    EXT = [ew(p, *k) for p, k in EXT] + [ew([(32.5, y), (47.5, y)], 'rail', '다리 유리 난간 1.2 m') for y in (62., 65.4)]
    if N9:
        c = list(BRS[1].exterior.coords); EXT.append(ew([(20, 23.5), (60, 23.5)], 'rail', '중정 다리 난간')); up = sorted({(round(x, 3), round(y, 3)) for x, y in c if y > 28.4}); EXT.append(ew(up, 'rail', '중정 다리 난간·전망 발코니'))
    # ---- 문 ----
    DOORS = []
    def door(x, y, u, w, frm, to, sv=None, typ='', label='', exit=False, double=False, new=None, slide=False, pocket=None, swap=False):
        n = math.hypot(*u); u = (u[0] / n, u[1] / n); a, b = [[round(x + s * u[0] * w / 2, 3), round(y + s * u[1] * w / 2, 3)] for s in ((1, -1) if swap else (-1, 1))]
        DOORS.append(dict(kind='door', a=a, b=b, x=round(x, 3), y=round(y, 3), w=w, frm=frm, to=to, sv=sv, typ=typ, label=label, exit=exit, double=double, new=new, slide=slide, pocket=pocket))
    CN = lambda x: '손님 복도(서)' if x < 40 else '손님 복도(동)'
    ZN = {r['zid']: n for n, r in ROOMS.items() if r['zid']}
    H, V = (1, 0), (0, 1)
    for X, Zg, a, w, t, own in A['doors']:
        x, y = round(X - 260, 3), round(18 - Zg, 3); u = H if abs(math.sin(a)) < .5 else V
        if own == 'core':
            if t == 'fire': door(x, y, u, w, '코어', '코어', (0, 1) if u == H else ((-1, 0) if x < 40 else (1, 0)), 'fire', f'방화문 {w} (피난 쪽 = 안쪽으로 열림)', True, True)
            elif t == 'wc': door(x, y, u, w, CN(x), '화장실', None, 'wc', f'화장실 입구 {w} (문 없음, 가림벽)')
            elif t == 'ev': door(x, y, u, w, '코어', '코어', None, 'ev', ('직원 EV 문 ' if abs(y - 59.6) < .01 else 'EV 문 ') + str(w), slide=True)
            else: door(x, y, u, w, '코어', '코어', None, 'shaft', f'샤프트 점검문 {w}', slide=True)
            continue
        n = ZN[own]
        if t == 'open':
            nw = None
            if N9 and own in ('9F-28', '9F-02'): x = 15.65 if own == '9F-28' else 64.35; nw = 2     # 중정 다리 끝 3 m 비움에서 벗어나게
            door(x, y, u, w, CN(x), n, None, 'open', f'{n.split("(")[0]} 트인 입구 {w} (영업 뒤 위에서 내려오는 셔터, a26 그대로)', True, new=nw)
        elif t == 'slide':      # 문을 북쪽으로 치우쳐 남쪽에 문짝 들어갈 막힌 벽 1.0↑ 남김
            y0, y1 = ROOMS[n]['g'].bounds[1], ROOMS[n]['g'].bounds[3]; y = round(y1 - .2 - w / 2, 3); door(x, y, u, w, CN(x), n, None, 'slide', f'장애인 화장실 자동 미닫이 {w} (문짝은 남쪽 벽 안으로)', slide=True, pocket=[[x, round(y - w * 1.5 - .04, 3)], [x, round(y - w / 2, 3)]], new=9)
        elif own == '8F-04':
            P = lambda t: [round(73.15 + .2035 * t, 3), round(15.64 + .979 * t, 3)]; door(*P(1.95), (.2035, .979), 1.0, 'KILNMERE(그릇 1)', n, None, 'card', f'{n} 미닫이 1.0 (카드)', slide=True, pocket=[P(.42), P(1.45)], new=6)
        elif own == '8F-31': door(13.0, y, u, 1.0, 'OAKSTEDT(가구 3)', n, None, 'card', f'{n} 미닫이 1.0 (카드)', slide=True, pocket=[[11.49, y], [12.5, y]], new=6)
        elif own in ('9F-87', '9F-88', '8F-86'):
            x = 70.35 if own == '9F-88' else 68.15; door(x, y, u, w, '직원 뒷방(동)', n, None, 'card', f'{n} 미닫이 {w} (카드)', slide=True, pocket=[[x + .45, y], [x + 1.39, y]], new=4)
        else:
            k = ROOMS[n]['kind']; s = '서' if x < 40 else '동'; fr = f'직원 뒷방({s})' if k == 'store' else CN(x)
            if own in ('9F-83', '8F-83'): y = 60.2; slide = True      # 뒷방 바깥문과 안 부딪히게 미닫이
            else: slide = False
            sv = None if slide else {'rest': (0, 1), 'staff': (0, -1)}.get(k) or ((0, -1) if u == H else ((-1, 0) if x < 40 else (1, 0)))
            door(x, y, u, w, fr, n, sv, 'card', f'{n} {"미닫이" if slide else "문"} {w} (카드)', slide=slide, new=4 if slide else None, pocket=[[x, 60.65], [x, 61.57]] if slide else None)
    if not N9:
        for x, n in ((11.6, 'OAKSTEDT(가구 3)'), (68.4, 'KILNMERE(그릇 1)')): door(x, 24., H, 1.8, CN(x), n, None, 'open', f'{n.split("(")[0]} 둘째 입구 겸 피난 1.8 (계단 {"W1" if x < 40 else "E1"} 바로 앞)', True, new=2)
    # 다리 끝: 바깥 유리 난간 쪽으로 여는 문 대신 실내 천장 속 셔터(도안팀 10층 검토 D4)
    # 다리 끝 = 셔터 + 기둥 0.2 + 옆 방화문 0.9(다리에서 섬 안쪽으로 열림, 평소 자석으로 열어 둠)
    POST = []
    for x, s, d in ((32.42, '서', -1), (47.58, '동', 1)):
        door(x, 64.22, V, 2.2, f'손님 복도({s})', '아치 다리', None, 'bridge', f'아치 다리 {s}쪽 자동 방화셔터 2.2 (실내 천장 속)', new=1); door(x, 62.55, V, .9, '아치 다리', f'손님 복도({s})', (d, 0), 'wicket', f'아치 다리 {s}쪽 옆 방화문 0.9 (평소 열림, 손으로도 열림)', True, new=1); POST += [(x, 62., 62.1, '방화문 문틀 0.10'), (x, 63., 63.12, '방화 기둥 0.12(문틀 + 셔터 레일)'), (x, 65.32, 65.4, '셔터 레일 0.08')]
    if N9:
        for x, s, d in ((20., '서', -1), (60., '동', 1)):
            door(x, 25.85, V, 2.7, f'손님 복도({s})', '중정 다리', None, 'bridge', f'중정 다리 {s}쪽 자동 방화셔터 2.7', new=1); door(x, 27.85, V, .9, '중정 다리', f'손님 복도({s})', (d, 0), 'wicket', f'중정 다리 {s}쪽 옆 방화문 0.9 (평소 열림, 손으로도 열림)', True, new=1, swap=True); POST += [(x, a, a + .2, '방화 기둥 0.2(셔터 줄·문틀)') for a in (24.3, 27.2, 28.3)]
    # 에스컬 셔터 안에 남은 사람이 나가는 옆 방화문(10층 v3와 같은 방식: 셔터에 달린 문이 아니라 따로 선 방화 벽 + 문)
    for x, s, d in ((14.97, '서', -1), (65.03, '동', 1)):
        for y, k in ((31.6, '남'), (45.4, '북')):
            door(x, y, V, .9, '에스컬레이터 안', f'손님 복도({s})', (d, 0), 'wicket', f'에스컬({s}) {k}쪽 옆 방화문 0.9 (평소 닫힘, 안에서 밀면 열림)', True, new=1, swap=k == '북'); POST += [(x, y - (.75 if k == '남' else .65), y - .45, f'방화 기둥 {.3 if k == "남" else .2}(에스컬 셔터 {"모서리" if k == "남" else "줄"})'), (x, y + .45, y + (.75 if k == '북' else .65), f'방화 기둥 {.3 if k == "북" else .2}(에스컬 셔터 {"모서리" if k == "북" else "줄"})')]
    # ---- 가구 ----
    OBJ = []
    def put(rm, label, kind, pts, fv, col, h=.9, **kw):
        g = Polygon(pts); b = g.bounds; o = dict(room=rm, label=label, kind=kind, poly=[[round(x, 3), round(y, 3)] for x, y in pts], box=[round(v, 3) for v in b], fv=[round(v, 4) for v in fv], h=h, col=col); o.update(kw); o.update(z0=.3) if o.get('on') and 'z0' not in o else None; OBJ.append(o); return o
    def M(rm, mod, x, y, face, what='', mir=False, **kw):
        """왼쪽 아래 (x, y)에 하나. face = 앞이 보는 쪽"""
        n, w, d, h, col, _ = MOD[mod]; dx, dy = (w, d) if face in 'NS' else (d, w); x0, x1 = x, x + dx; y0, y1 = y, y + dy
        if mir: x0, x1 = 80 - x1, 80 - x0; face = {'E': 'W', 'W': 'E'}.get(face, face)
        P = {'N': [(x1, y0), (x0, y0), (x0, y1), (x1, y1)], 'S': [(x0, y1), (x1, y1), (x1, y0), (x0, y0)], 'E': [(x0, y0), (x0, y1), (x1, y1), (x1, y0)], 'W': [(x1, y1), (x1, y0), (x0, y0), (x0, y1)]}[face]
        return put(rm, n + (f' — {what}' if what else ''), mod, P, FV[face], kw.pop('col', col), kw.pop('h', h), mod=mod, what=what, **kw)
    def R(rm, mod, x, y, face, whats, mir=False, n=None, **kw):
        ws = whats if isinstance(whats, list) else [whats] * n; w = MOD[mod][1]
        for i, s in enumerate(ws): M(rm, mod, x + (i * w if face in 'NS' else 0), y + (i * w if face in 'EW' else 0), face, s, mir, **kw)
    def B(rm, label, kind, x0, y0, x1, y1, col, mir=False, face='S', **kw):
        if mir: x0, x1 = 80 - x1, 80 - x0; face = {'E': 'W', 'W': 'E'}.get(face, face)
        P = {'N': [(x1, y0), (x0, y0), (x0, y1), (x1, y1)], 'S': [(x0, y1), (x1, y1), (x1, y0), (x0, y0)], 'E': [(x0, y0), (x0, y1), (x1, y1), (x1, y0)], 'W': [(x1, y1), (x1, y0), (x0, y0), (x0, y1)]}[face]
        return put(rm, label, kind, P, FV[face], col, **kw)
    def chairs(rm, mod, x0, x1, n, y, face, mir=False, **kw):
        w = MOD[mod][1]; g = (x1 - x0) / n
        for i in range(n): M(rm, mod, x0 + g * (i + .5) - w / 2, y, face, '', mir, seat=1, **kw)
    def arc(rm, wall, items, mir=False, gap=.03, **kw):
        """곡벽 따라 접선 방향. wall = 서쪽 틀에서 잰 점 줄(진행 방향 왼쪽 = 방 안이 되게), items = [(모듈, 무엇)]"""
        L = LineString(wall); s = 0; prev = None
        for mod, what in items:
            n, w, d, h, col, _ = MOD[mod]
            for _ in range(60):
                p = L.interpolate(s); t = s + w
                while math.dist((p.x, p.y), L.interpolate(t).coords[0]) < w and t < L.length: t += .005
                q = L.interpolate(t); u = ((q.x - p.x), (q.y - p.y)); m = math.hypot(*u); u = (u[0] / m, u[1] / m); nn = (-u[1], u[0]); o = .08
                a = (p.x + nn[0] * o, p.y + nn[1] * o); b = (a[0] + u[0] * w, a[1] + u[1] * w); pts = [a, b, (b[0] + nn[0] * d, b[1] + nn[1] * d), (a[0] + nn[0] * d, a[1] + nn[1] * d)]
                if prev is None or Polygon(pts).distance(prev) > .004: break
                s += .01
            if t >= L.length: break
            prev = Polygon(pts); fv = nn
            if mir: pts = [(80 - x, y) for x, y in (pts[1], pts[0], pts[3], pts[2])]; fv = (-nn[0], nn[1])
            put(rm, n + f' — {what}', mod, pts, fv, col, h, mod=mod, what=what, **kw); s = t + gap
    def curve(isl, side, y0, y1):    # 서쪽 틀 곡벽: side 'W' = 바깥, 'E' = 중정 쪽
        ring = LineString(Polygon(A['plate'][1]).exterior.coords); g = ring.intersection(box(0, y0, 18, y1) if side == 'W' else box(19.5, y0, 33, y1)); g = big_line(g); c = list(g.coords)
        if (c[0][1] < c[-1][1]) == (side == 'W'): c = c[::-1]
        return c
    def big_line(g):
        from shapely.ops import linemerge
        if hasattr(g, 'geoms'): g = linemerge([x for x in g.geoms if x.geom_type == 'LineString'])
        return max(g.geoms, key=lambda q: q.length) if hasattr(g, 'geoms') else g
    # -- 북쪽 좁은 매장(3.2 m) --
    def shopN(rm, mir, wall, whats, right, new=None):
        R(rm, wall, 29.38, 67.2, 'E', whats, mir)
        if right == 'bed':
            M(rm, 'bed1', 31.32, 68.1, 'S', '누워 보는 침대', mir, new=new); B(rm, '침대 머리판 벽(높이 1.2)', 'part', 31.32, 70.1, 32.42, 70.2, '#D8CDBA', mir, h=1.2, new=5); M(rm, 'flat2', 31.62, 71.4, 'W', '만져 보는 이불', mir, new=new)
        else:
            for y, w in zip((67.2, 70.15), right[:2]):
                M(rm, 'dbar', 31.82, y, 'W', w, mir, new=new)
                if right[2]:
                    for k in range(3): M(rm, 'stool', 31.4, y + .25 + k * .77, 'E', '', mir, seat=1, new=new)
        M(rm, 'count', 30.42, 74.0, 'S', '계산(입구에서 바로 보임)', mir, staff=.9)
        B(rm, '직원 쪽 낮은 여닫이 막이(높이 1.0)', 'gate', 29.38, 74.3, 30.42, 74.36, '#5B4636', mir, h=1., mark=True, new=3)
        R(rm, 'rack', 29.38, 75.6, 'E', '재고(직원)', mir, n=2, staffonly=True, new=4); M(rm, 'work', 31.92, 75.9, 'W', '검수·충전', mir, staffonly=True)
    # -- 가운데 매장(6.5 × 10.6) --
    def shopM(rm, mir, west, north, mid, isl, sx=10.05, midm='demo', cx=11.0):
        y = 49.6
        for m, w in west: M(rm, m, 8.08, y, 'E', w, mir); y += MOD[m][1]
        x, m = north[0], north[1]; R(rm, m, x, 59.52 - MOD[m][2], 'S', north[2], mir)
        M(rm, 'count', cx, 50.0, 'N', '계산(입구에서 바로 보임)', mir, staff=.9)
        M(rm, 'window', 13.97, 51.35, 'E', '앞 유리 모형', mir)
        if midm == 'demo': M(rm, 'demo', sx, 52.0, 'N', mid, mir, both=True)
        else: R(rm, 'flat', sx, 52.0, 'N', mid, mir, both=True)
        if isl: R(rm, 'isle', sx, 55.1, 'E', isl, mir, both=True)
    def talk(rm, mir, x, y, new=None, m='talk', wall=False):
        w = MOD[m][1]; n = 3 if m == 'talk3' else 2; M(rm, m, x, y, 'S', '상담', mir, new=new)
        chairs(rm, 'chair', x, x + w, n, y - .5, 'N', mir, new=new)
        if not wall: chairs(rm, 'chair', x, x + w, n, y + .86, 'S', mir, new=new)
    # -- 큰길 옆 매장(8 × 14.7) --
    def shopL(rm, mir, W, S, N, E, isl, demo, pocket, wmod='gond', emod='gond', smod='gond'):
        ds = MOD[smod][2]; R(rm, smod, 5.1 if smod != 'fridge' else 5.0, 35.08, 'N', S, mir)
        if W: R(rm, wmod, 4.08, 35.08 + ds + .34, 'E', W, mir)
        if N: R(rm, N[0], 5.2 if N[0] == 'gond' else 5.4, 45.92 - MOD[N[0]][2], 'S', N[1], mir)
        if E: R(rm, emod, 7.92 - MOD[emod][2], 41.75, 'W', E, mir)
        x = 5.7 if MOD[wmod][2] < .5 else 6.05
        for y, ws in isl: R(rm, 'isle', x, y, 'E', ws, mir, both=True)
        if demo: M(rm, 'demo', 8.1, 37.7, 'N', demo, mir, both=True)
        M(rm, 'count', 8.6, 39.9, 'S', '계산(복도에서 바로 보임)', mir, staff=.9)
        R(rm, 'gond', 8.5, 32.38, 'N', pocket[0], mir); R(rm, 'gond', 8.08, 33.08, 'E', pocket[1], mir)
        if pocket[2] == 'talk': talk(rm, mir, 9.7, 34.62, 5)
        else: M(rm, 'isle', 9.72, 34.02, 'N', pocket[2], mir, both=True)
        if pocket[2] != 'talk': M(rm, 'window', 11.47, 34.95, 'E', '앞 유리 모형', mir)
        M(rm, 'window', 10.65, 31.38, 'S', '앞 유리 모형', mir)
        M(rm, 'gond', 10.58, 41.8, 'E', '포장·쇼핑백(직원)', mir, staffonly=True)
    def deskscene(rm, mir, x, y, new):
        B(rm, '서재·게임 방 장면 3.0×2.9', 'rug', x, y, x + 3, y + 2.9, '#D9DEE4', mir, h=0, mark=True, scene=True)
        for dx in (.05, 1.55): M(rm, 'desk', x + dx, y + 1.2, 'N', '컴퓨터·모니터', mir, new=new); M(rm, 'chair', x + dx + .48, y + 1.96, 'S', '', mir, seat=1, new=new)
        M(rm, 'tvst', x + .7, y + .05, 'N', '게임 화면', mir)
    def scene(rm, mir, x, y, kind, new=None):
        """3.0 × 2.9 방 꾸민 자리(러그 = 진열 자리). 소파 등 = 북쪽"""
        if kind == 'desk': return deskscene(rm, mir, x, y, new)
        B(rm, {'live': '거실 장면', 'kitchen': '부엌 장면'}[kind] + ' 3.0×2.9', 'rug', x, y, x + 3, y + 2.9, '#E4DCCB', mir, h=0, mark=True, scene=True)
        if kind == 'live':
            M(rm, 'sofa3', x + .4, y + 1.9, 'S', '앉아 보는 소파', mir, seat=3, new=new); M(rm, 'ctable', x + 1., y + .94, 'S', '', mir); M(rm, 'tvst', x + .7, y + .05, 'N', 'TV·스피커', mir)
        else:
            M(rm, 'kwall', x + .3, y + 2.2, 'S', '싱크·인덕션', mir, new=new); B(rm, '부엌 뒷벽(높이 1.5, 선반·수전)', 'part', x + .3, y + 2.8, x + 2.7, y + 2.9, '#D8CDBA', mir, h=1.5, new=new)
            M(rm, 'demo', x + .3, y + .42, 'S', '부엌 섬(식기세척기)', mir, new=new); chairs(rm, 'stool', x + .3, x + 2.7, 4, y + .02, 'N', mir, new=new)
    if N9:
        shopN('NESTRIVA(스마트홈)', False, 'gond', ['스피커', '집 허브', '온도 조절기', '문 열쇠', '조명', '감지기'], ['거실 켜고 끄기', '공기·물 기기', False], 5)
        shopN('ORBYNEX(모바일·카메라)', True, 'gond', ['휴대폰', '시계', '이어폰', '카메라', '렌즈', '케이스'], ['휴대폰 체험', '카메라 체험', True], 5)
        k = 'KELVARA(대형 가전 1)'
        shopM(k, False, [('fridge', w) for w in ['냉장고'] * 5 + ['오븐', '오븐', '식기세척기', '식기세척기']], (8.9, 'wash', ['세탁·건조'] * 3), '부엌 섬(인덕션)', ['세탁기 여닫기', '스피커·TV'])
        M(k, 'talkw', 12.3, 58.92, 'S', '배송·설치 상담', new=5); chairs(k, 'chair', 12.3, 13.7, 2, 58.4, 'N', new=5)
        h = 'HUMMIO(소형 가전)'
        shopM(h, True, [('gond', w) for w in ['커피', '커피', '분쇄기', '칫솔', '드라이어', '다리미', '충전대', '청소기', '청소기', '보관대']], (9.0, 'gond', ['로봇청소기'] * 3), ['커피 기기', '욕실 기기'], None, 9.7, 'flat', 11.0); R(h, 'flat2', 9.7, 55.1, 'E', ['청소기 밀어 보기', '생활 소품'], True, both=True); M(h, 'window', 13.97, 49.3, 'E', '앞 유리 모형', True)
        R(h, 'gond', 11.7, 59.12, 'S', ['청소기', '필터', '부품'], True)
        shopL('VOTRIXEN(대형 가전 2)', False, ['냉장고'] * 4 + ['김치냉장고'] * 3 + ['냉동고', '와인 냉장'], ['오븐 레인지', '오븐 레인지', '식기세척기'], ('tv', ['가전 소개 화면']), ['세탁기', '세탁기', '의류 관리', '의류 관리'], [(37.1, ['작은 부엌 가전', '문 색 견본'])], '부엌 섬', (['필터·부품'] * 2, ['조리 도구'] * 2, 'talk'), 'fridge', 'wash', 'fridge')
        shopL('LUMITREN(컴퓨터·IT 2)', True, ['모니터'] * 3 + ['노트북'] * 2 + ['키보드', '키보드', '마우스', '헤드셋', '스피커'], ['저장 장치', '선·충전', '선·충전'], ('gond', ['프린터', '웹캠']), ['가방', '받침대', '그림 판', '그림 판'], [(36.8, ['노트북 체험', '노트북 체험']), (40.4, ['모니터 체험', '게임 체험', '그림 판 체험'])], '컴퓨터 체험', (['의자·책상 소품'] * 2, ['공유기'] * 2, 'talk'))
        for rm, mir, S, W, sc in (('삼성스토어(가전·IT 체험관)', False, [('fridge', '냉장고')] * 5 + [('tv', '큰 TV')] * 3 + [('wash', '세탁·건조')] * 3, [('wash', '세탁·건조')] * 2 + [('fridge', '식기세척기')] * 2 + [('fridge', '김치냉장고')] * 2, ('live', 'desk')),
                                  ('LG베스트샵(IT 1)', True, [('fridge', '냉장고')] * 6 + [('fridge', '오븐·식세기')] * 2 + [('tv', '큰 TV')] * 2 + [('wash', '세탁·건조')] * 3, [('wash', '의류 관리')] * 3 + [('tv', '큰 TV')] + [('fridge', '정수기·공기')], ('kitchen', 'live'))):
            x = 6.4; last = None
            for m, w in S:
                if last and m != last: x += .35
                M(rm, m, x, 15.53, 'N', w, mir); x += MOD[m][1]; last = m
            arc(rm, curve(1, 'W', 17.0, 23.2), W, mir)
            M(rm, 'count', 8.2, 20.7, 'E', '계산·접수(입구에서 보임)', mir, staff=.9); talk(rm, mir, 6.9, 18.0, 5, 'talk3')
            scene(rm, mir, 10.7, 17.5, sc[0], 5); scene(rm, mir, 15.0, 17.5, sc[1], 5)
            M(rm, 'demo', 10.4, 21.55, 'N', '휴대폰·노트북 체험', mir, both=True); R(rm, 'window', 9.3, 23.47, 'N', ['앞 유리 모형'] * 4, mir); B(rm, '설비 벽 1.0×0.28(높이 2.35, 소화기·경보기 자리)', 'part', 20.72, 15.46, 21.72, 15.74, '#CFC2AA', mir, h=2.35, new=11); R(rm, 'isle', 17.4, 22.35, 'N', ['생활 기기', '새 상품'], mir, both=True, new=7); R(rm, 'isle', 19.35, 17.6, 'E', ['새 상품', '작은 가전'], mir, both=True)
    else:
        shopN('SOMNÉREL(침구 2)', False, 'shelfb', ['베개', '베개', '이불', '이불'], 'bed', 5)
        shopN('HERVINOX(주방 가전)', True, 'gond', ['토스터', '주전자', '밥솥', '에어프라이어', '전자레인지', '믹서'], ['커피·토스터 써 보기', '밥솥·인덕션 써 보기', False], 3)
        n = 'NUAGEL(침구 1)'
        shopM(n, False, [('shelfb', w) for w in ('이불', '이불', '베개', '베개')], (10.85, 'shelfb', ['시트']), ['이불 만져 보기', '담요'], None, 9.7, 'flat')
        M(n, 'bed', 8.08, 55.3, 'E', '누워 보는 침대', new=5); M(n, 'bed1', 8.08, 58.0, 'E', '토퍼 누워 보기', new=5); R(n, 'shelfb', 12.05, 59.12, 'S', ['방석·쿠션', '보관 가방'])
        j = '자주(인테리어 소품)'
        shopM(j, True, [('gond', w) for w in ['그릇', '수저·도마', '조리 도구', '정리대', '수건', '바구니', '수납함']] + [('shelfb', '이불·커버')], (11.45, 'shelfb', ['디퓨저·담요', '잠옷']), ['부엌 새 상품', '잠옷'], None, 9.7, 'flat'); R(j, 'isle', 9.7, 55.1, 'N', ['부엌', '욕실'][:1], True, both=True)
        B(j, '옷 입어 보는 칸 1.8×1.75(휠체어 됨, 커튼 문 1.0)', 'fit', 8.0, 57.84, 9.85, 59.6, '#E6D9C6', True, face='E', h=2.3, new=7)
        for lb, b_ in (('회전 자리 Ø1.5', (8.25, 57.95, 9.75, 59.45)), ('접이 의자 0.45×0.4', (8.05, 58.45, 8.45, 58.9)), ('안전손잡이', (8.05, 57.86, 8.75, 57.9)), ('전신 거울', (8.6, 59.5, 9.2, 59.55)), ('커튼 문 1.0', (9.8, 58.2, 9.85, 59.2))): B(j, '옷 입어 보는 칸 안 — ' + lb, 'fitin', *b_, '#A88B5E', True, face='E', h=.5, mark=True)
        b = 'BRYNKELD(가구 1)'
        shopL(b, False, [], [], None, [], [], None, (['소품'] * 2, ['등·쿠션'] * 2, 'talk'))
        R(b, 'side', 4.6, 35.08, 'N', ['낮은 장', '낮은 장']); B(b, '거실 장면 3.3×2.5', 'rug', 4.1, 36.65, 7.4, 39.15, '#E4DCCB', h=0, mark=True, scene=True)
        M(b, 'sofa3', 4.08, 36.78, 'E', '가죽 소파', seat=3, new=5); B(b, '둥근 낮은 탁자 Ø0.7', 'table_r', 5.5, 37.53, 6.2, 38.23, '#8A6243', h=.4, new=5); M(b, 'arm', 6.45, 37.48, 'W', '라운지 의자', seat=1, new=5)
        for cy in (41.0, 44.17):
            B(b, '둥근 식탁 Ø1.1', 'table_r', 5.25, cy - .55, 6.35, cy + .55, '#8A6243', h=.74, new=5)
            for dx, dy, f in ((0, .775, 'S'), (0, -.775, 'N'), (.775, 0, 'W'), (-.775, 0, 'E')): M(b, 'chair', 5.8 + dx - .22, cy + dy - .22, f, '', seat=1, new=5)
        B(b, '의자 전시 단 1.8×1.0(높이 0.30, 짙은 테두리)', 'podium', 8.47, 37.5, 10.27, 38.5, '#EFE3CC', h=.3, new=5)
        R(b, 'window', 11.47, 38.75, 'E', ['앞 유리 모형'] * 2)
        for x in (8.52, 9.42): M(b, 'arm', x, 37.65, 'N', '흔들의자·라운지 의자', on=True)
        shopL('TAVIRUM(주방 2)', True, ['프라이팬', '프라이팬', '냄비', '냄비', '냄비', '칼', '칼', '도마', '수저', '수저'], ['그릴팬', '소스팬', '소스팬'], ('gond', ['후추 갈이', '조리 도구']), ['조리 도구'] * 4, [(36.8, ['팬 들어 보기', '냄비']), (40.4, ['칼(잠금 유리)', '수저 세트', '도마'])], '조리 도구 만져 보기', (['선물 세트'] * 2, ['앞치마·장갑'] * 2, '계절 상품'))
        o = 'OAKSTEDT(가구 3)'; q = 'KILNMERE(그릇 1)'
        arc(o, curve(1, 'W', 8.6, 23.2), [('gond', '책장')] * 7 + [('ward', '옷장')] * 8)
        [M(o, k, x, 6.22, 'N', w, on=True) for k, x, w in (('ward', 14.15, '옷장'), ('ward', 15.05, '옷장'), ('desk', 16.15, '책상'), ('night', 17.7, ''), ('sofa3', 18.2, '소파'), ('side', 20.55, '낮은 장'))]
        B(o, '침대 머리 낮은 칸막이(높이 1.2)', 'part', 5.8, 22.35, 13.3, 22.45, '#D8CDBA', h=1.2)
        for x in (5.95, 8.65, 11.35): M(o, 'bed', x, 20.25, 'S', '침실 장면'); M(o, 'night', x + 1.65, 21.93, 'S')
        B(o, '이달의 가구 단 1.3×0.9(높이 0.30, 짙은 테두리)', 'podium', 14.66, 20.6, 15.96, 21.5, '#EFE3CC', h=.3); M(o, 'count2', 17.2, 19.9, 'N', '계산·배송 접수 2자리(입구에서 바로 보임)', staff=.9)
        for x in (6.6, 11.0, 15.4):
            B(o, '거실 장면 3.0×2.9', 'rug', x, 16., x + 3, 18.9, '#E4DCCB', h=0, mark=True, scene=True); B(o, '낮은 칸막이(높이 1.2)', 'part', x, 18.8, x + 3, 18.9, '#D8CDBA', h=1.2)
            M(o, 'sofa3', x + .1, 17.82, 'S', '소파', seat=3); M(o, 'ctable', x + .7, 16.85, 'S'); M(o, 'arm', x + 2.15, 16.1, 'W', '의자', seat=1)
        for x in (8.0, 10.85, 13.7, 16.55, 19.4): M(o, 'dine', x, 12.85, 'S', '식탁'); chairs(o, 'chair', x, x + 1.6, 2, 12.35, 'N'); chairs(o, 'chair', x, x + 1.6, 2, 13.71, 'S')
        for x in (15.1, 17.9): talk(o, False, x, 9.65)
        M(o, 'isle', 20.6, 9.7, 'N', '작은 가구', both=True)
        M(o, 'desk', 9.0, 9.4, 'S', '책상'); M(o, 'chair', 9.48, 8.9, 'N', '', seat=1); M(o, 'desk', 11.7, 9.6, 'S', '책상'); M(o, 'chair', 12.18, 10.36, 'S', '', seat=1)
        rows = [(20.35, 'flat', [(6.2, ['그릇', '그릇', '볼']), (12.5, ['찻잔', '새 상품'])]), (17.95, 'flat2', [(8.1, ['화병', '화병']), (11.95, ['접시', '접시', '볼'])]), (15.75, 'flat2', [(8.1, ['찻주전자', '찻잔']), (11.95, ['냄비', '냄비', '접시']), (16.9, ['볼', '접시'])]),
                (13.6, 'dgon', [(7.7, ['머그', '머그', '컵']), (12.0, ['접시'] * 4), (16.95, ['볼'] * 4)]), (11.35, 'dgon', [(8.1, ['냄비', '냄비', '드리퍼']), (12.1, ['컵'] * 4), (17.0, ['접시'] * 5)])]
        for y, m, segs in rows:
            for x, ws in segs: R(q, m, x, y, 'N', ws, True, both=True)
        for x in (14.7, 17.1, 19.5): M(q, 'dine', x, 6.74, 'N', '상차림 식탁', True, new=5, on=True); [M(q, 'stool', x + dx, 6.32, 'N', '전시용(안 앉음)', True, on=True) for dx in (.27, .97)]
        for x, ws in ((8.9, ['선물 상자'] * 2), (12.1, ['유리컵'] * 4), (16.95, ['접시'] * 3)): R(q, 'dgon', x, 9.15, 'N', ws, True, both=True)
        M(q, 'count2', 17.2, 19.9, 'N', '계산·선물 포장 2자리(입구에서 바로 보임)', True, staff=.9)
        arc(q, curve(1, 'W', 18.75, 23.2), [('gond', '접시·볼')] * 4, True); arc(q, curve(1, 'W', 8.6, 14.75), [('gond', '컵·찻잔')] * 6, True)
        ec = curve(1, 'E', 6.0, 23.4); TIP = 23.5
        for rm, mir in ((o, False), (q, True)):
            g = big(ROOMS[rm]['g'].intersection(box(*((TIP, 0, 40, 13) if not mir else (40, 0, 80 - TIP, 13)))).buffer(-.004, join_style=2))
            put(rm, '뾰족한 끝 전시 단(화분·큰 모형, 높이 0.4 — 사람이 안 들어감)', 'stage', list(g.exterior.coords)[:-1], (0, 1), '#CBD3BE', .4, new=2)
            SX = 14.085 if not mir else 14.3; B(rm, '앞 끝 전시 단(높이 0.30, 짙은 테두리 + 밑 간접등, 방 꾸민 장면 — 손님은 앞에서 봄)', 'stage', SX, 6.11, TIP, 7.66, '#D9D2BF', mir, h=.3, new=2); B(rm, '앞 끝 전시 단의 앞쪽(위 단과 한 덩어리, 소화전 옆 0.5 m는 비움)', 'stage', SX, 7.66, 21.6, 7.9, '#D9D2BF', mir, h=.3, new=2)
            for px, py in ((23.75, 6.5), (24.75, 6.5), (25.75, 6.5)): M(rm, 'plant', px, py, 'N', '큰 화분', mir, on=True, z0=.4)
            for px, m2, w2 in (((9.0, 'plant', '큰 화분'), (9.75, 'arm', '라운지 의자'), (10.75, 'plant', '큰 화분')) if not mir else ((9.0, 'plant', '큰 화분'), (10.0, 'side', '큰 접시·화병 모형'), (12.0, 'plant', '큰 화분'), (12.8, 'side', '큰 접시·화병 모형'))): M(rm, m2, px, 6.2 if m2 == 'side' else 6.5, 'N', w2, mir, on=True)
            g = big(ROOMS[rm]['g'].intersection(box(*((8, 6, 11.485, 7.66) if not mir else (65.7, 6, 72, 7.66)))).buffer(-.004, join_style=2))
            put(rm, '구석 전시 단(높이 0.30, 짙은 테두리, 천장이 낮은 모서리)', 'stage', list(g.exterior.coords)[:-1], (0, 1), '#D9D2BF', .3, new=2)
            B(rm, '설비 벽 1.4×0.24(높이 2.35, 급수관·소화전 붙이는 자리)', 'part', 22.1, 7.66, TIP, 7.9, '#CFC2AA', mir, h=2.35, new=2)
            for a, b_ in ((16.6, 19.4),): arc(rm, [p for p in ec if a - .9 <= p[1] <= b_ + .9], [('bench3', '쉬는 자리(등 = 중정 쪽)')], mir, seat=3, new=8)
        B('OAKSTEDT 창고', MOD['rack'][0] + ' — 가구 소품', 'rack', 11.56, 6.18, 12.06, 7.08, '#AEB6BA', h=2.2, face='E', mod='rack', staffonly=True, what='가구 소품')
        B('OAKSTEDT 창고', MOD['rack'][0] + ' — 가구 소품', 'rack', 13.5, 6.18, 14.0, 7.08, '#AEB6BA', h=2.2, face='W', mod='rack', staffonly=True, what='가구 소품')
        c04 = [(75.38, 17.52), (74.98, 15.62)]; ux, uy = c04[1][0] - c04[0][0], c04[1][1] - c04[0][1]; m = math.hypot(ux, uy); ux /= m; uy /= m; nx, ny = uy, -ux
        for i in range(2):
            a = (c04[0][0] + nx * .02 + ux * i * .93, c04[0][1] + ny * .02 + uy * i * .93); b_ = (a[0] + ux * .9, a[1] + uy * .9)
            put('KILNMERE 창고', MOD['rack'][0] + ' — 그릇 상자', 'rack', [a, b_, (b_[0] + nx * .5, b_[1] + ny * .5), (a[0] + nx * .5, a[1] + ny * .5)], (nx, ny), '#AEB6BA', 2.2, mod='rack', staffonly=True, what='그릇 상자')
    # -- 뒷방·창고·휴게 --
    RK = {'9F': ('KELVARA', 'LG베스트샵'), '8F': ('NUAGEL', 'TAVIRUM')}[F]
    R('직원 뒷방(서)', 'rack', 8.2, 59.68, 'N', f'{RK[0]} 재고(앞 철망 미닫이, 잠금)', n=3, new=4, staffonly=True); M('직원 뒷방(서)', 'work', 7.95, 62.05, 'S', '포장·검수', staffonly=True)
    R('직원 뒷방(동)', 'rack', 65.58, 59.75, 'E', f'{RK[1]} 재고(앞 철망 미닫이, 잠금)', n=3, new=4, staffonly=True)
    if not N9: R('직원 뒷방(동)', 'rack', 69.98, 59.68, 'N', f'{RK[1]} 재고(앞 철망 미닫이, 잠금)', n=2, new=4, staffonly=True)
    M('직원 뒷방(동)', 'work', 71.45, 62.05, 'S', '포장·검수', staffonly=True)
    for n, r in ROOMS.items():
        if r['kind'] != 'store' or r['zid'] in ('8F-04', '8F-31'): continue
        x0, y0, x1, y1 = r['g'].bounds; w = n.split(' 창고')[0]
        if r['zid'].endswith('-83'): R(n, 'rack', x1 - .56, y0 + .1, 'W', w, n=2, staffonly=True)
        elif r['zid'] in ('9F-81', '8F-81'): R(n, 'rack', x0 + .08, y0 + .15, 'E', w, n=3, staffonly=True)
        elif r['zid'] in ('9F-86', '8F-85'): R(n, 'rack', x1 - .6, y0 + .15, 'W', w, n=3, staffonly=True)
        else: R(n, 'rack', x0 + .1, y0 + .06, 'N', w, n=2, staffonly=True)
    for mir, rm in ((False, '짧은 휴게(서)'), (True, '짧은 휴게(동)')):
        B(rm, '4인 탁자 1.2×0.8', 'table', 6.05, 66.95, 7.25, 67.75, '#D8C7A8', mir, h=.74); chairs(rm, 'chair', 6.05, 7.25, 2, 66.43, 'N', mir); chairs(rm, 'chair', 6.05, 7.25, 2, 67.83, 'S', mir)
        M(rm, 'sofa2', 8.17, 69.05, 'W', '', mir, seat=2); B(rm, '정수기·전자레인지·손 씻는 곳', 'sink', 8.35, 70.85, 8.92, 71.65, '#9FB3C0', mir, face='W')
    # -- EV 홀·복도·다리 --
    for hall, mir in (('서쪽 EV 홀', False), ('동쪽 EV 홀', True)):
        for y in (68.25, 71.9): M(hall, 'bench3', 28.72, y, 'W', '기다리는 자리', mir, seat=3, new=8)
        for y in (65.75,): M(hall, 'recy', 28.77, y, 'W', '', mir, new=8)
        M(hall, 'plant', 28.78, 73.9, 'W', '', mir, new=8); B(hall, '층 안내판 "' + {'9F': '9F 가전·테크', '8F': '8F 리빙'}[F] + '"', 'sign', 29.24, 75.5, 29.3, 77.0, '#5B7894', mir, face='W', h=1.6, wall=True, new=8)
    for mir in (False, True):
        C = '손님 복도(동)' if mir else '손님 복도(서)'
        for y in (49.6, 51.9): M(C, 'bench3', 19.42, y, 'W', '쉬는 자리(등 = 중정 쪽)', mir, seat=3, new=8)
        M(C, 'plant', 19.45, 51.43, 'W', '', mir, new=8); M(C, 'bench3', 24.3, 60.97, 'N', '쉬는 자리(등 = 중정 쪽)', mir, seat=3, new=8); M(C, 'plant', 23.7, 61.0, 'N', '', mir, new=8)
        if not N9: M(C, 'bench3', 19.42, 25.6, 'W', '쉬는 자리(등 = 중정 쪽)', mir, seat=3, new=8)
    if N9:
        for x in (37.85, 40.95): M('중정 다리', 'bench2', x, 28.5, 'N', '전망 벤치(등받이 없음)', seat=2, new=8)
        B('중정 다리', '짧은 돌벽 1.3×0.24(높이 2.35, 바닥판 밑 급수관 + 보온)', 'part', 39.35, 28.58, 40.65, 28.82, '#CFC2AA', h=2.35, new=10)
    NMS = {'9F': (('삼성스토어', 'VOTRIXEN', 'KELVARA', 'NESTRIVA'), ('LG베스트샵', 'LUMITREN', 'HUMMIO', 'ORBYNEX')), '8F': (('OAKSTEDT', 'BRYNKELD', 'NUAGEL', 'SOMNÉREL'), ('KILNMERE', 'TAVIRUM', '자주', 'HERVINOX'))}[F]
    for i, C in enumerate(('손님 복도(서)', '손님 복도(동)')):
        for y, k in ((30.0, 1), (47.0, 2)):
            cx = (17, 63)[i]; q = NMS[i]; dn, up = list(q[:k]), list(q[k:]); put(C, f'천장 매단 안내판 2.6×0.45(아래 높이 2.6) "{F[:-1]}층 · {" · ".join(dn)} ↓ / {" · ".join(up)} ↑"', 'hang', list(box(cx - 1.3, y - .06, cx + 1.3, y + .06).exterior.coords)[:4], (0, 1), '#6A1B9A', .45, mark=True, new=8, down=dn, up=up)
    # -- 간판·포스터(실제 상표 포함 a26 이름 그대로) --
    LOGO = {r['id']: r.get('logo') for r in A['retail20']}
    for d in DOORS:
        if d['typ'] == 'open' and '둘째' not in d['label']:
            n = d['to']; u = (abs(d['b'][0] - d['a'][0]) > .1); x, y = d['x'], d['y']; lg = LOGO.get(ROOMS[n]['zid'])
            put(n, f'매장 간판 "{n.split("(")[0]}" — ' + (f'a26 그림 {lg}' if lg else 'a26은 글자판(그림 없음) → 있는 로고 그림 연결'), 'shopsign', list(box(x - .9, y - .05, x + .9, y + .05).exterior.coords)[:4] if u else list(box(x - .05, y - .9, x + .05, y + .9).exterior.coords)[:4], (0, 1), '#C2185B', .5, wall=True, mark=True, new=None if lg else 7)
    # -- 화장실 --
    def wc_acc(rm, mir, dx, dy):
        def bx(x0, y0, x1, y1): return (x0 + dx, y0 + dy, x1 + dx, y1 + dy)
        def a(l, k, b, c, **kw): B(rm, l, k, *bx(*b), c, mir, **kw)
        a('변기(벽에서 가운데 0.45)', 'toilet', (14.07, 55.285, 14.77, 55.735), '#F4F2EE', h=.45, face='E', fix='변기'); a('안전손잡이(벽)', 'grab', (14.17, 55.07, 15.07, 55.11), '#A88B5E', h=.7, wall=True, fix='안전손잡이'); a('안전손잡이(접이)', 'grab', (14.27, 55.92, 14.97, 55.96), '#A88B5E', h=.7, wall=True, fix='안전손잡이')
        a('세면대(무릎 빈칸)', 'sink', (14.22, 56.9, 14.82, 57.44), '#F4F2EE', h=.8, face='S', fix='세면대'); a('휠체어 회전 Ø1.5(비움)', 'turn', (14.8, 55.7, 16.3, 57.2), '#FFFFFF', h=0, mark=True, fix='휠체어 회전'); a('비상 호출(변기 옆 + 바닥 0.3)', 'sign', (14.06, 55.8, 14.09, 55.95), '#D32F2F', h=.8, wall=True, fix='비상 호출'); a('접이 기저귀대(벽)', 'grab', (15., 57.36, 15.75, 57.44), '#E8E3DA', h=.8, wall=True, fix='기저귀대')
    wc_acc('장애인·가족 화장실 1(서)', False, -2.05, .29); wc_acc('장애인·가족 화장실 2(동)', True, -2.05, .08)
    s_ = open(REPO + 'lab/gpt/a26/cinema/wc13.js', encoding='utf-8').read(); c_ = s_[s_.index('const wc13Rooms'):s_.index('function wc13(')] + ';process.stdout.write(JSON.stringify(alignPrivacy1910(wc13Rooms.standard,"2F")))'
    for r in json.loads(subprocess.run(['node', '-e', c_], capture_output=True, text=True, check=True).stdout):
        r['entrance'][1] = 65.6
        for a in (r['privacy'], r['counter']): d = (67.132 - r['privacy'][1]) if a is r['privacy'] else (67.292 - a[1]); a[1] += d; a[3] += d
        if r['sex'] == 'F':
            for p in r['stalls']: p[1] += .72; p[3] += .72
        if r.get('clean'): r['clean'][1] = r['stalls'][-1][3]; r['clean'][3] = r['clean'][1] + .7
        rm = f"{'남자' if r['sex'] == 'M' else '여자'} 화장실({'서' if r['num'] == 'A' else '동'})"
        for i, (x0, y0, x1, y1, ex) in enumerate(r['stalls']): B(rm, f'대변기 칸 {i + 1}', 'stall', x0, y0, x1, y1, '#E8E3DA', h=2., face=ex, fix='대변기', src='wc13')
        for ux, uy, f_, child in r['urinals']: B(rm, '소변기' + ('(어린이)' if child else ''), 'urinal', *((ux - .25, uy - .2, ux + .1, uy + .2) if f_ == 'E' else (ux - .1, uy - .2, ux + .25, uy + .2)), '#F4F2EE', h=1.1, face=f_, fix='소변기', src='wc13')
        B(rm, '입구 가림벽(높이 2.1)', 'screen', *r['privacy'], '#E8E3DA', h=2.1, fix='가림벽', src='wc13'); B(rm, f"세면대 {len(r['basins'])}(가림벽 뒷면 돌 상판)", 'sink', *r['counter'], '#E8E3DA', h=.8, face='N', fix='세면대', basins=len(r['basins']), src='wc13')
        if r.get('clean'): B(rm, '청소 칸', 'case', *r['clean'], '#CFC8BC', h=2., fix='청소칸', src='wc13', staffonly=True)
    PIPE = {}; pw = (('남자 화장실(서)', 9., 12.4, 72.65, 10.37), ('여자 화장실(서)', 12.4, 15.2, 74.07, 13.), ('남자 화장실(동)', 67.6, 71., 72.65, 69.63), ('여자 화장실(동)', 64.8, 67.6, 74.07, 67.))
    for rm, xa, xb, yw, xd in pw:
        PIPE[rm] = big(SK[rm]['g'].intersection(box(0, yw, 80, 80))); door(xd, yw, H, .7, rm, '배관 점검칸', None, 'pipe', '배관 점검판 0.7(떼어 냄, 잠금)', new=9)
    # -- 소방 --
    OUTW = '벽 밖으로 0.2 나온 꼴 — EV 벽에 구멍 안 냄'
    def fire(rm, t, x0, y0, x1, y1, face, mir=False, lab='벽 매립'): B(rm, f'옥내소화전함 + 소화기 + 비상벨({lab})' if t == '소화전' else 'ABC 소화기(벽)', 'fire' if t == '소화전' else 'ext', x0, y0, x1, y1, '#C8102E', mir, face=face, h=1.1, wall=True, fire='소화전' if t == '소화전' else '소화기')
    NM = {r['zid']: n for n, r in ROOMS.items() if r['zid']}
    sh = {'9F': dict(N=('9F-16', '9F-13'), M=('9F-23', '9F-06'), L=('9F-26', '9F-04'), S=('9F-28', '9F-02')), '8F': dict(N=('8F-18', '8F-15'), M=('8F-25', '8F-08'), L=('8F-28', '8F-06'), S=('8F-30', '8F-03'))}[F]
    for mir in (False, True):
        C = '손님 복도(동)' if mir else '손님 복도(서)'; g = lambda k: NM[sh[k][mir]]
        fire(C, '소화전', 9.35, 25.8, 10.25, 26., 'S', mir, OUTW); fire(C, '소화전', 8.95, 46., 9.85, 46.2, 'N', mir, OUTW); fire(C, '소화전', 14.5, 60.2, 14.62, 61.1, 'E', mir); fire(C, '소화전', 23.55, 65.4, 24.45, 65.6, 'S', mir, OUTW); fire(g('S'), '소화전', 6.0, 23.88, 6.9, 24., 'S', mir)
        fire(C, 'A', 11.83, 65.48, 12.07, 65.6, 'S', mir); fire('직원 뒷방(동)' if mir else '직원 뒷방(서)', 'A', *((70.5, 62.48, 70.74, 62.6, 'S') if mir else (9.6, 61.6, 9.84, 61.72, 'S'))); fire('짧은 휴게(동)' if mir else '짧은 휴게(서)', 'A', 8.88, 66.85, 9., 67.09, 'W', mir)
        fire('동쪽 EV 홀' if mir else '서쪽 EV 홀', 'A', 29.18, 74.8, 29.3, 75.04, 'W', mir); fire(g('N'), 'A', 29.3, 73.1, 29.42, 73.34, 'E', mir); fire(g('M'), 'A', 11.85, 56.2, 11.97, 56.44, 'W', mir); fire(g('L'), 'A', 8.2, 41.47, 8.44, 41.59, 'S', mir)
        if N9: fire(g('S'), 'A', 21.1, 15.74, 21.34, 15.86, 'N', mir)
        else: fire(g('S'), '소화전', 22.1, 7.9, 23., 8.02, 'N', mir, '설비 벽에 붙임')
    if N9: fire('중정 다리', '소화전', 39.55, 28.46, 40.45, 28.58, 'S')
    def room_at(x, y):
        q = Point(x, y); return next((n for n, r in ROOMS.items() if r['g'].buffer(.02).contains(q)), None) or next(n for n, s in SK.items() if s['g'].buffer(.02).contains(q))
    for d in DOORS:
        if not d['exit']: continue
        hz = abs(d['b'][0] - d['a'][0]) > .1; x, y = d['x'], d['y']
        if d['typ'] == 'fire': dx, dy = (0, -.06) if hz else ((.06, 0) if x < 40 else (-.06, 0))
        elif d['typ'] == 'wicket': dx, dy = -d['sv'][0] * (.12 if '아치' in d['label'] else .06), 0      # 갇힌 쪽에서 보이게(아치 다리는 다리 안쪽에)
        else: rg = ROOMS[d['to']]['g']; dx, dy = next(v for v in ((0, .06), (0, -.06), (.06, 0), (-.06, 0)) if (v[0] == 0) == hz and rg.contains(Point(x + v[0], y + v[1])))
        w, h = (.3, .05) if hz else (.05, .3); put(room_at(x + dx, y + dy), '피난구 유도등(문 위)', 'exitsign', list(box(x + dx - w, y + dy - h, x + dx + w, y + dy + h).exterior.coords)[:4], (0, 1), '#1E9E55', .2, wall=True, mark=True, door=d['label'], fire='유도등')
    for mir in (False, True):
        C = '손님 복도(동)' if mir else '손님 복도(서)'
        for x, y, dr in ((19.95, 29.6, 'S'), (19.95, 35., 'S'), (19.95, 42., 'N'), (14.55, 51.5, 'S'), (14.55, 58.5, 'N'), (15.9, 65.55, 'E'), (25.6, 65.55, 'W')):
            w, h = (.04, .15) if dr in 'NS' else (.15, .04); B(C, '통로 유도등(→ 가까운 계단)', 'guide', x - w, y - h, x + w, y + h, '#1E9E55', mir, h=.2, wall=True, mark=True, dir=dr if not mir else {'E': 'W', 'W': 'E'}.get(dr, dr), fire='유도등')
    def cover(g, r=2.3, step=3.):
        g = big(g); x0, y0, x1, y1 = g.bounds; inn = g.buffer(-.3); inn = g.buffer(-.05) if inn.is_empty else inn
        X, Y = np.meshgrid(np.arange(x0 + step / 2, x1 + step, step), np.arange(y0 + step / 2, y1 + step, step)); m = contains_xy(inn, X.ravel(), Y.ravel()); P = list(zip(X.ravel()[m], Y.ravel()[m]))
        X, Y = np.meshgrid(np.arange(x0, x1, .25), np.arange(y0, y1, .25)); m = contains_xy(g.buffer(-.05), X.ravel(), Y.ravel()); sx, sy = X.ravel()[m], Y.ravel()[m]; d = np.full(len(sx), 99.)
        for p in P: d = np.minimum(d, np.hypot(sx - p[0], sy - p[1]))
        mi = contains_xy(inn, sx, sy)
        for _ in range(300):
            i = int(d.argmax())
            if d[i] <= r - .15: break
            j = i
            if not mi[i] and mi.any(): j = int(np.where(mi, np.hypot(sx - sx[i], sy - sy[i]), 99).argmin())
            if any(math.hypot(sx[j] - p[0], sy[j] - p[1]) < .05 for p in P): j = i
            P.append((sx[j], sy[j])); d = np.minimum(d, np.hypot(sx - sx[j], sy - sy[j]))
        return [[round(float(x), 2), round(float(y), 2)] for x, y in P]
    FA = {n: r['g'] for n, r in ROOMS.items() if n != '아치 다리'}; FA.update({n: s['g'].difference(PIPE[n]) if n in PIPE else s['g'] for n, s in SK.items() if s['kind'] in ('wc', 'hall', 'vest')})
    SP, DT = [], []
    for n, g in FA.items(): SP += [dict(room=n, p=p) for p in cover(g)]; DT += [dict(room=n, p=p, 종류='연기감지기') for p in cover(g, 6., 9.)]
    EL = [dict(room=n, p=p) for n, g in FA.items() for p in cover(g, 5., 6.)]
    VA = []
    SHUT = [dict(이름=f'에스컬 방화셔터({s})', line=[[x, 30.85], [x + 4.06, 30.85], [x + 4.06, 46.15], [x, 46.15], [x, 30.85]], 옆문='큰 길 쪽 남·북 0.9 두 곳(따로 선 방화 벽)', 문자리=[[31.15, 32.05], [44.95, 45.85]], 고정벽=[[30.85, 32.25], [44.75, 46.15]], 난간시작=[32.1, 44.9]) for x, s in ((14.97, '서'), (60.97, '동'))]
    FIRE = dict(셔터=SHUT, 비상조명=EL, 시각경보기=VA, S=SP, D=DT, 기준=dict(S='습식 스프링클러 — 어디서든 2.3 m 안', D='방마다 1개 이상·6 m 안', 소화기='걸어서 20 m 안, 앞 1.0 m 비움', 소화전='' + ('복도 8 + 남쪽 매장 안 2 + 중정 다리 1' if N9 else '복도 8 + 남쪽 매장 안 4') + '(호스 25 m) + 비상벨, 유리가 아닌 단단한 벽에만', 유도등='피난 문마다 + 복도 14곳', 비상조명='방·복도·화장실·부속실 천장(60분)', 시각경보기='방마다 1(화장실 포함)',
        방화문='부속실·계단' + ' + 다리 끝마다 옆 방화문' + ' + 다리 끝 자동 방화셔터(실내 천장 속)', 방화셔터='에스컬레이터 둘레 자동 셔터 2곳 — 내려오는 줄 밑 가구 0', 제연='부속실·비상 승강장 급기 가압', 피난='섬마다 계단 3개(서 W1·W2·A / 동 E1·E2·B) — 다리는 피난 길로 안 셈(회의_평면 5번)'))
    # ---- 안쪽 벽 ----
    EXL = unary_union([LineString(w['pts']) for w in EXT]); INNER = []
    base = [r['g'] for n, r in ROOMS.items() if r['kind'] not in ('corridor', 'bridge')] + [s['g'] for s in SK.values() if s['kind'] != 'esc']
    lines = unary_union([g.boundary for g in base]).difference(EXL.buffer(.06)).difference(unary_union([LineString([(26.35, 65.6), (29.25, 65.6)]), LineString([(50.75, 65.6), (53.65, 65.6)])]).buffer(.03))
    lines = lines.difference(unary_union([LineString([d['a'], d['b']]).buffer(.03, cap_style=2) for d in DOORS if d['typ'] != 'bridge']))
    FR = []
    for X, Zg, a, L, d, k, *_ in A['edges']:
        if k == 'shop' and d < 0:
            x, y = X - 260, 18 - Zg; c, s = math.cos(a) * L / 2, math.sin(a) * L / 2; FR.append(LineString([(x - c, y - s), (x + c, y + s)]).buffer(.06, cap_style=2))
    for d in DOORS:
        if d['typ'] == 'open': FR.append(LineString([d['a'], d['b']]).buffer(.06))
    if N9: FR += [box(14.45, 23.44, 20.05, 23.56), box(59.95, 23.44, 65.55, 23.56), box(14.4, 23.44, 14.6, 24.06), box(65.4, 23.44, 65.6, 24.06)]
    FR = unary_union(FR)
    def seg(g, kind, label):
        for ln in (g.geoms if hasattr(g, 'geoms') else [g]):
            if ln.is_empty or ln.length < .05: continue
            c = list(ln.simplify(.01).coords)
            for a, b in zip(c[:-1], c[1:]):
                if math.dist(a, b) > .03: INNER.append(dict(kind=kind, a=[round(v, 3) for v in a], b=[round(v, 3) for v in b], label=label))
    seg(lines.difference(FR), 'wall', '막힌 벽(그대로)'); seg(lines.intersection(FR), 'glass_shop', '매장 앞 유리(a26 그대로)')
    for rm, xa, xb, yw, xd in pw:
        for a, b in ((xa, xd - .35), (xd + .35, xb)): INNER.append(dict(kind='wall', a=[xa if a == xa else round(a, 3), yw], b=[round(b, 3), yw], label='배관 벽(10·14층과 같은 자리)'))
    if N9:
        for x in (20., 60.):
            INNER.append(dict(kind='glass_fire', a=[x, 23.5], b=[x, 24.3], label='고정 방화 유리 0.8'))
    for x, a, b, l in POST: INNER.append(dict(kind='wall', a=[x, round(a, 3)], b=[x, round(b, 3)], label=l, post=True))
    walls = EXT + INNER + DOORS
    # 시각경보기: 문·유리 아닌 단단한 벽에, 어디서든 14 m 안을 목표로(팀 기준, 벽선 점 중에서 골라 채움)
    SOL = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in walls if w['kind'] in ('wall', 'wall_ext')]).buffer(.07); DR = unary_union([LineString([d['a'], d['b']]) for d in DOORS]).buffer(.4)
    TALL = {}; EDG = unary_union([LineString(w['pts']) for w in EXT if w['kind'] == 'edge_south'])
    for o in OBJ:
        if o['h'] + o.get('z0', 0) >= 1.8 and not o.get('mark') and not o.get('wall') and o['kind'] != 'part': TALL.setdefault(o['room'], []).append(Polygon(o['poly']))
    for n, g in FA.items():
        g = big(g); tl = unary_union(TALL.get(n, [])); ln = g.buffer(-.06).exterior; C_ = [ln.interpolate(t) for t in np.arange(0, ln.length, .25)]; C_ = [q for q in C_ if SOL.contains(q) and not DR.contains(q) and q.distance(FR) > .12 and not (n in TALL and q.distance(tl) < .32) and q.distance(EDG) > .3]
        x0, y0, x1, y1 = g.bounds; X, Y = np.meshgrid(np.arange(x0, x1, .5), np.arange(y0, y1, .5)); k = contains_xy(g, X.ravel(), Y.ravel()); X, Y = X.ravel()[k], Y.ravel()[k]; left = np.ones(len(X), bool)
        if n == '중정 다리': C_ = [Point(40, 28.52), Point(20.06, 28.4), Point(59.94, 28.4)]      # 양 끝 = 옆 방화문 바깥 기둥(셔터 레일 없음)
        if not N9 and n[:4] in ('OAKS', 'KILN'): C_ += [Point(22.75 if n[0] == 'O' else 57.25, 7.96)]
        if N9 and n[:2] in ('삼성', 'LG'): C_ += [Point(20.9 if n[0] == '삼' else 59.1, 15.8)]
        got = 0
        while C_ and left.any() and got < 8:
            cv = [(np.hypot(X - q.x, Y - q.y) <= 12) & left for q in C_]; b = max(range(len(C_)), key=lambda t: cv[t].sum())
            if not cv[b].any(): break
            if any(q['room'] == n and math.dist(q['p'], (C_[b].x, C_[b].y)) < 3 for q in VA): C_.pop(b); continue
            VA.append(dict(room=n, p=[round(C_[b].x, 2), round(C_[b].y, 2)], 높이=2.2)); left &= ~cv[b]; got += 1
    # ---- 비움 ----
    KEEP = []
    def keep(name, x0, y0, x1, y1, w=0, mir=None):
        for m, s in ((False, '서'), (True, '동')) if mir is None else ((mir, ''),):
            a, b = (80 - x1, 80 - x0) if m else (x0, x1); KEEP.append(dict(name=name + (f'({s})' if s else ''), box=[round(v, 3) for v in (a, y0, b, y1)], minw=w))
    keep('에스컬 남쪽 앞 3 m', 15, 28, 19, 31, 3); keep('에스컬 북쪽 앞 3 m', 15, 46, 19, 49, 3); keep('손님 큰 길(매장 ↔ 에스컬)', 12.05, 31, 14.95, 46, 2.9); keep('매장 앞 큰 길', 14.65, 49.2, 19.35, 58, 3); keep('북쪽 복도', 14.7, 61.75, 29.4, 65.4, 3); keep('아치 다리 끝 3 m', 29.5, 62, 32.5, 65.35, 3)
    KEEP.append(dict(name='아치 다리 걷는 폭', box=[32.5, 62.2, 47.5, 65.2], minw=3))
    if N9: keep('중정 다리 끝 3 m', 17, 23.6, 20, 28.4, 3); KEEP.append(dict(name='중정 다리 걷는 폭', box=[20, 24.5, 60, 27.5], minw=3))
    keep('고객 EV 1 문 앞 2.2 m(앉은 무릎 빼고)', 26.35, 66.7, 28.56, 68.05, 1.35); keep('고객 EV 2 문 앞 2.2 m(앉은 무릎 빼고)', 26.35, 70.25, 28.56, 71.6, 1.35); keep('EV 홀 걷는 폭(앉은 무릎 빼고)', 26.35, 65.7, 28.26, 76.5, 1.8); keep('남쪽 EV 문 앞 2 m', 10.65, 26, 12.7, 31.1, 2); keep('부속실 앞 마당', 8.1, 24.1, 12.6, 25.95, 1.8); keep('화물 EV 문 앞', 8.05, 62.7, 9.6, 65.5, 1.5); keep('직원 EV 앞', 6.35, 59.65, 7.75, 61.8, 1.4)
    keep('북쪽 매장 가운데 길', 29.82, 65.5, 31.3 if not N9 else 31.36, 73.9, 1.45); keep('가운데 매장 입구 → 안쪽', 10.4, 53.05, 14.4, 54.9, 1.8); keep('큰길 매장 입구 → 안쪽', 6.7, 36.05, 11.4, 37.45, 1.4, False); keep('큰길 매장 입구 → 안쪽', 6.35, 36.05, 11.4, 37.65, 1.5, True)
    if N9: keep('남쪽 매장 입구 앞 1.5 m', 14.75, 22.0, 16.55, 23.5, 1.5); keep('남쪽 매장 가운데 길', 13.74, 16.95, 14.96, 21.6, 1.2)
    else: keep('남쪽 매장 입구 앞 1.5 m', 17.71, 22.4, 19.51, 23.95, 1.5); keep('남쪽 매장 둘째 입구 길', 8, 22.65, 17.5, 23.9, 1.2); keep('남쪽 매장 가운데 길', 13.45, 19.0, 14.66, 23.9, 1.2, False); keep('남쪽 매장 가운데 길', 15.6, 19.0, 17.1, 23.9, 1.5, True)
    # ---- 표·저장 ----
    CHG = {'9F': [((32.4, 61.2), '아치 다리 양 끝의 5 cm 틈을 문틀·레일로 막음(10층과 같은 치수)'), ((13.6, 30.6), '에스컬레이터 셔터 모서리 10 cm 틈 → 기둥을 모서리까지'), ((16.5, 21.0), '삼성스토어 서재·게임 방: 앉으면 큰 화면이 보이게 책상을 돌림'), ((9.8, 24.6), '엘리베이터 벽의 소화전 6개 = 벽 밖으로 나온 꼴(벽을 안 뚫음)'), ((60.9, 29.2), '중정 다리 불빛 경보기를 셔터 레일 없는 기둥으로')],
        '8F': [((32.4, 61.2), '아치 다리 양 끝의 5 cm 틈을 문틀·레일로 막음(10층과 같은 치수)'), ((13.6, 30.6), '에스컬레이터 셔터 모서리 10 cm 틈 → 기둥을 모서리까지'), ((19.0, 8.7), '앞 끝 전시 단 높이 15 → 30 cm + 짙은 테두리(발 걸림 막기), 앞선을 곧게'), ((11.5, 8.6), '창고 양옆 13·22 cm 틈 없앰, 빈 단 위에 화분·의자'), ((22.6, 9.2), '소화전 옆 0.5 m를 평평하게, 벽에 가리던 낮은 장 옮김'), ((62.0, 8.7), 'KILNMERE 상차림 식탁에 전시용 의자 6'), ((10.7, 39.0), '매장 안 낮은 단 2개도 30 cm로'), ((9.8, 24.6), '엘리베이터 벽의 소화전 6개 = 벽 밖으로 나온 꼴(벽을 안 뚫음)')]}[F]
    old = {q['room']: [] for q in VA}; [old.setdefault(q['room'], []).append(q['p']) for q in json.load(open(f'{OUT}_보관/{F}_v2_안.json'))['소방']['시각경보기']]
    for n, g in FA.items():      # v2에서 높은 가구에 가렸던 방 = 번호로 표시
        for p in old.get(n, []):
            if n in TALL and Point(p).distance(unary_union(TALL[n])) < .3 or not N9 and n == 'OAKSTEDT 창고': CHG.append(((round(p[0] + (.9 if p[0] < 40 else -.9), 2), p[1] + (1.6 if n == 'OAKSTEDT 창고' else .5)), f'{n.split("(")[0]}: 가구에 가리던 불빛 경보기를 트인 벽으로')); break
    HL = [o for o in OBJ if (o['kind'] in ('stage', 'podium') or o.get('on') or o['room'][:3] == '삼성스' and o['kind'] in ('desk',) or '벽 밖으로' in o['label'] or '설비 벽에' in o['label'])]
    for o in OBJ: o.pop('new', None)
    for o in HL: o['new'] = 1
    KT = {}
    for o in OBJ:
        if o.get('fire') or o.get('mark') or o.get('fix') or o.get('src') or o['kind'] in ('sign', 'grab'): continue
        k = o.get('mod') or o['kind']; t = MOD[k][5] if k in MOD else {'stage': 300, 'fit': 80, 'part': 12}.get(k, 80); q = KT.setdefault(k, dict(이름=MOD[k][0] if k in MOD else o['label'].split('(')[0], 개수=0, 방={}, 삼각형=t)); q['개수'] += 1; q['방'][o['room']] = q['방'].get(o['room'], 0) + 1
    TRI = sum(q['개수'] * q['삼각형'] for q in KT.values())
    m_ = lambda *v: dict(zip(('부위', '재료', 'hex', '마감', '질감', 'roughness', 'metalness', '폰'), v))
    FL = m_('바닥', '크림 석회암 타일 600×1200' if N9 else '크림 석회암 + 밝은 오크 마루(방 장면)', '#D9CFBE', '반무광', '돌무늬·줄눈 2 mm', .55, 0, '타일 512 한 장 같이 씀'); WL = m_('벽', '따뜻한 흰 도장 + 오크 판', '#EEE8DD / #A9835F', '무광', '나뭇결', .75, 0, '색 + 나뭇결 1장'); CL = m_('천장', '흰 석고, 안쪽 간접등 3400K', '#F4F1EA', '무광', '민무늬', .95, 0, '색만 + 등 띠')
    TL = m_('바닥', '그리지 돌 타일 600', '#CFC8BC', '무광', '돌무늬·줄눈 3 mm', .6, 0, '타일 256 한 장'); GL = m_('유리', '접합 유리', '#BCC6C4', '유광', '-', .1, 0, '불투명도 0.12 한 겹')
    FU = {'app': m_('진열', '오크 틀 + 가전(흰·회색·흑유리)', '#A9835F / #C9D6DC / #2F3A44', '반무광', '나뭇결', .5, .1, '가전 앞면 그림판'), 'it': m_('진열', '오크 체험대 + 무광 금속 다리', '#A9835F / #8E8A84', '반무광', '나뭇결', .5, .3, '기기는 상자 + 화면 그림판'), 'real': m_('진열', '흰 판 + 밝은 나무', '#F4F5F6 / #CDB38B', '무광', '민무늬', .6, 0, '상품 그림판'), 'furn': m_('가구', '참나무 / 호두 + 천·가죽', '#C49F70 / #684A35 / #C8BBA6', '반무광', '나뭇결·천 짜임', .6, 0, '나뭇결 2장 + 천 1장'), 'bed': m_('침구', '면·리넨 + 오크', '#F2F0EC / #D9B7A5 / #A9835F', '무광', '천 짜임', .95, 0, '천 512 한 장'), 'kit': m_('진열', '호두 선반 + 도자기·무쇠·스테인리스', '#684A35 / #EEE8DE / #3B3F42', '반무광', '나뭇결', .5, .2, '상품 그림판 + 앞줄만 모형')}
    ST = [m_('바닥', '비닐 타일', '#BDB8AE', '무광', '민무늬', .8, 0, '색만'), m_('벽', '흰 도장', '#EEEBE5', '무광', '민무늬', .85, 0, '색만'), m_('랙', '회색 철제', '#AEB6BA', '무광', '민무늬', .6, .4, '상자 그림판')]
    RS = ST[:2] + [m_('가구', '오크 탁자·의자 + 회녹 천 소파', '#D8C7A8 / #8FA58C', '무광', '천 짜임', .8, 0, '색만'), CL]
    WC = [TL, m_('칸막이·가림벽', '월넛 판(기준서 M5)', '#5B4636', '반무광', '나뭇결', .55, 0, '나뭇결 같이 씀'), m_('세면대 상판', '밝은 돌', '#E8E3DA', '반광', '돌무늬', .3, 0, '색만'), m_('벽', '밝은 대리석 무늬 타일', '#E8E3DA', '반광', '돌무늬', .25, 0, '화장실 같이 씀'), m_('기구', '백색 도기 + 샴페인 금속', '#F4F2EE / #A88B5E', '유광', '-', .15, .9, '같이 씀')]; BN = m_('벤치', '오크 + 회청 방석', '#A9835F / #6E7A86', '무광', '나뭇결', .6, 0, '색만')
    MAT = {n: [FL, WL, FU[r['kind']], CL] if r['kind'] in FU else RS if r['kind'] == 'rest' else ST if r['kind'] in ('staff', 'store') else WC if r['kind'] == 'wc' else [TL, m_('벽', '흰 도장', '#EEEBE5', '무광', '민무늬', .85, 0, '색만'), BN, GL, CL] if r['kind'] == 'corridor' else [m_('바닥', '미끄럼 방지 콘크리트' if n == '아치 다리' else '크림 석회암 타일', '#B9B3A8' if n == '아치 다리' else '#D9CFBE', '무광', '빗질' if n == '아치 다리' else '돌무늬', .85, 0, '색만'), m_('난간', '접합 유리 1.2 m + 샴페인 금속', '#BCC6C4 / #A88B5E', '유광', '-', .15, .6, '한 겹')] for n, r in ROOMS.items()}
    FC = {'9F': ('#4F6F8F', '슬레이트 블루'), '8F': ('#9C7E5C', '웜 토프')}[F]
    MAT['층색(안내판·EV 홀 띠)'] = [m_('층 표시', '도장 띠·안내판 바탕', FC[0], '무광', FC[1], .7, 0, '색만')]
    CR = {'stair': [m_('바닥·디딤판', '회색 테라초 + 미끄럼 막이', '#A9A49A', '무광', '잔돌', .8, 0, '색만'), m_('벽', '흰 도장', '#EEEBE5', '무광', '민무늬', .85, 0, '색만'), m_('손잡이', '샴페인 금속(양쪽)', '#A88B5E', '반광', '-', .35, .8, '같이 씀')], 'vest': [m_('바닥', '회색 테라초', '#A9A49A', '무광', '잔돌', .8, 0, '색만'), m_('문', '회색 분체도장 방화문', '#8F8C86', '무광', '민무늬', .6, .4, '색만')], 'ev': [m_('문·카', '샴페인 스테인리스', '#B8A98C', '헤어라인', '가는 결', .35, .85, '금속 같이 씀')], 'esc': [m_('디딤판', '알루미늄 홈', '#9A9A98', '무광', '세로 홈', .5, .8, '무늬 1장'), m_('옆판', '투명 유리 + 검은 손잡이', '#DDE6E8 / #2B2D30', '유광', '-', .1, 0, '한 겹')], 'hall': [TL, BN, m_('벽', '층색 띠 + 흰 도장', FC[0] + ' / #EEEBE5', '무광', '민무늬', .8, 0, '색만')], 'wc': WC, 'shaft': [m_('점검문', '흰 철판', '#E4E1DA', '무광', '민무늬', .7, .2, '색만')]}
    MAT['설비 벽'] = [m_('벽', '방화 석고판 + 도장(바깥 돌벽에 딱 붙임)', '#CFC2AA', '무광', '민무늬', .85, 0, '색만')]
    MAT['방화 기둥'] = [m_('기둥·문틀', '강판 도장', '#8F8C86', '무광', '민무늬', .6, .4, '색만')]
    MAT['방화셔터'] = [m_('천장 상자·레일', '강판', '#9A9A98', '무광', '가로 골', .5, .6, '상자만(내려온 모습 없음)')]
    if not N9: MAT['전시 단'] = [m_('윗면', '밝은 오크', '#D9D2BF', '무광', '나뭇결', .6, 0, '나뭇결 같이 씀'), m_('앞 테두리 0.08·옆면', '짙은 월넛(바닥과 다른 색 — 발 걸림 막기)', '#5B4636', '무광', '나뭇결', .6, 0, '색만'), m_('단 밑 띠', '간접등 3000K', '#FFD9A0', '빛남', '-', 1, 0, '빛나는 재질 띠 1줄')]
    for n, k in SK.items(): MAT[n] = CR[k['kind']]
    L = [f'# {F} v2.1 재질표 (안.py가 만듦, 분위기 그림 `재질글씨그림/` 참고)', '', '| 칸 | 부위 | 재료 | 색 | 마감 | 질감 | roughness | metalness | 폰에서 가볍게 |', '|---|---|---|---|---|---|---:|---:|---|'] + [f"| {k} | " + ' | '.join(str(m[c]) for c in ('부위', '재료', 'hex', '마감', '질감', 'roughness', 'metalness', '폰')) + ' |' for k, v in MAT.items() for m in v]
    L += ['', f'## 가구 종류·개수(목표 삼각형은 추정, 합 약 {TRI:,})', '', '| 종류 | 개수 | 1개 목표 △ |', '|---|---:|---:|'] + [f"| {q['이름']} | {q['개수']} | {q['삼각형']} |" for q in sorted(KT.values(), key=lambda t: -t['개수'])]
    open(f'{OUT}{F}_v2.1_재질표.md', 'w').write('\n'.join(L) + '\n')
    seat = {}
    for o in OBJ: seat[o['room']] = seat.get(o['room'], 0) + o.get('seat', 0)
    D = dict(설명=f'{F} v2.1 정식 도면 — 바탕 a26 floor-{F}.json. 평면(m), 게임 X = 260 + x, Z = 18 − y. 사람 0명', 층=F, 제목=TITLE[F], 판=[rnd(poly(p)) for p in A['plate']], 다리=[rnd(b) for b in BRS],
             칸={n: dict(kind=r['kind'], 쓰임=r['use'], zone=r['zid'], 면적=round(r['g'].area, 1), poly=rp(r['g'])) for n, r in ROOMS.items()}, 코어={n: dict(kind=s['kind'], id=s['id'], 쓰임=s['use'], poly=rp(s['g'])) for n, s in SK.items()},
             objs=OBJ, walls=walls, 비움=KEEP, 자리={k: v for k, v in seat.items() if v}, 종류표=KT, 가구삼각형_목표=TRI, 바뀐곳=[dict(n=i + 1, pos=list(p), t=t) for i, (p, t) in enumerate(CHG)], 소방=FIRE, 재질표=MAT, 사람=0, staff={}, 배관칸={n: dict(poly=rnd(g), 면적=round(g.area, 1)) for n, g in PIPE.items()})
    json.dump(D, open(f'{OUT}{F}_v2.1_안.json', 'w'), ensure_ascii=False, indent=0)
    print(F, '가구', sum(q['개수'] for q in KT.values()), '종류', len(KT), '△', TRI, '자리', sum(seat.values()), 'S', len(SP), 'D', len(DT)); return D
