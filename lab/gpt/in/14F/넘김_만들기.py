#!/usr/bin/env python3
"""14층 ChatGPT 넘김 꾸러미 만들기 — 도면 v3 json의 모든 가구·벽·방을 재질 그림에 대응(17층 넘김_만들기.py와 같은 꼴).
그림 = 15F·17F 재질글씨그림을 그대로/색 곱해 씀 + 새로 필요한 것(재질글씨그림/필요목록.md). 색 곱함 값은 그림 평균색에서 계산(못 밝히는 색이면 걸림).
대응 못 한 가구·벽, 없는 파일·경로, 벽에서 뜬 표지 자리, 필요목록과 다른 번호가 있으면 1로 끝남.
쓰는 법: python3 lab/gpt/in/14F/넘김_만들기.py → lab/gpt/in/14F/ChatGPT_넘김.md"""
import json, os, re, sys, collections
from PIL import Image
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../../../..'); IN = 'lab/gpt/in/14F/'; G = 'lab/gpt/a26/'
J = json.load(open(H + '/도면/14F_v3_안.json')); F = json.load(open(f'{ROOT}/{G}src/layout20/floor-14F.json')); CK = json.load(open(H + '/도면/14F_v3_검사결과.json'))
NEED_T = open(H + '/재질글씨그림/필요목록.md').read(); NEED = set(re.findall(r'^\| ([SDR]\d\d) \|', NEED_T, re.M))
O = J['objs']; miss, used15, used17, usedN = [], set(), set(), set()
ALLIN = all(os.path.exists(f'{H}/재질글씨그림/{n}.jpg') for n in NEED)
def P_(f, n): return f'{ROOT}/lab/gpt/in/{f}/재질글씨그림/{n}.jpg'
_avg = {}
def use(f, n):
    (used15 if f == '15F' else used17).add(n)
    if not os.path.exists(P_(f, n)): miss.append(f'파일 없음 {f}/{n}')
    return f'**{f}/{n}**'
def mul(f, n, hx):
    """그림 평균색 × 곱함색 = 목표색. 목표가 그림보다 12% 넘게 밝으면 곱해서 못 만듦"""
    s = use(f, n)
    if (f, n) not in _avg: _avg[f, n] = Image.open(P_(f, n)).convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0))
    t = [int(hx[i:i + 2], 16) for i in (1, 3, 5)]; q = [a / b for a, b in zip(t, _avg[f, n])]
    if max(q) > 1.12: miss.append(f'{f}/{n}로 {hx} 못 만듦({max(q):.2f})')
    if all(abs(v - 1) <= 0.09 for v in q): return f'{s} 그대로'
    return f'{s} × #' + ''.join(f'{min(255, round(v * 255)):02X}' for v in q) + f'(→ {hx})'
def new(n):
    usedN.add(n)
    if n not in NEED: miss.append(f'필요목록에 없음 {n}')
    return f'**새 {n}**'
ASH, FABRIC = ('15F', 'M11'), ('17F', 'M21')
def omap(o):
    k, L, R, c = o['kind'], o['label'], o['room'], o['col']
    if k in ('turn', 'wheel'): return '만들지 않음 — 비워 둘 자리 표시'
    if k == 'exitsign': return '초록 피난구 유도등(a26 것 재사용, 문 위)'
    if k == 'guide': return '통로 유도등(a26 것 재사용), 화살 방향 = json `dir`'
    if k == 'fire': return '소화전 함 벽 매립(a26 것 재사용)' if '소화전' in L else '빨간 소화기, 벽 속 매립(a26 것 재사용)'
    if k == 'ext': return ('노랑 띠 K급' if o['tag'] == 'K' else '빨간 ABC') + ' 소화기, 벽 걸이(a26 소화기 모양 재사용)'
    if o.get('src') == 'wc13': return f'a26 화장실 것 그대로(`{G}cinema/wc13.js`가 그림, 새로 만들지 않음)'
    if k in ('toilet', 'grab') or (k == 'sink' and R.startswith('장애인')): return 'a26 장애인 화장실 기구 모양 재사용, 자리만 json대로'
    if k == 'sign':
        if '메뉴' in L: return new('S02') + ' 빛나는 화면 · 틀 #111111'
        if '안내판' in L: return new('S01')
        if '비상 호출' in L: return '빨간 버튼 단색 #D32F2F(그림 없음)'
        if R.startswith('계단'): return new('S13')
        return new('S11' if 'W2' in L else 'S12')
    if k == 'plant': return '화분 모형(a26 것 재사용, 그림 없음)'
    if k == 'table': return f'상판 {mul(*ASH, c)} · 가운데 기둥 2·납작 발판 #2B2D30(json `leg` 자리, **모서리 다리 금지**)'
    if k in ('table_r', 'counter'): return f'상판 {mul(*ASH, c)} · ' + ('외기둥 #2B2D30' if k == 'table_r' else '아래 받침 #2B2D30')
    if k == 'chair': return f'좌판·등 단색 {c} · 다리 #2B2D30(그림 없음)'
    if k == 'stool': return '앉는 판 ' + use('15F', 'M14') + ' 그대로 · 다리 #2B2D30'
    if k == 'bench': return f'나무 {mul(*ASH, "#DCD3C3")} · 방석 {mul("15F", "M15", "#6E7A86")}'
    if k == 'benchL': return f'나무 {mul(*ASH, c)}'
    if k == 'sofa': return f'천 {mul(*FABRIC, c)} · 밑판 #2B2D30'
    if k == 'recliner': return f'천 {mul(*FABRIC, c)} · 밑판 #2B2D30 (펼친 모습으로 둠)'
    if k == 'massage': return f'{mul("15F", "M23", c)}(인조가죽 느낌, 반광) — 눕힘 1.85 상자 안'
    if k == 'locker': return f'앞면 {new("D01")}(3열 = 0.90 m 반복, 앞면 {o["faces"]}쪽) · 옆·위 {mul("15F", "M17", c)}'
    if k == 'vanity': return f'상판 {mul(*ASH, c)} · 뒤 거울 = 밝은 회색 판(진짜 반사 금지) · 위 띠등(빛나는 재질)'
    if k == 'screen': return f'단색 {c}(그림 없음)' + (' · 안쪽 면 전신 거울 = 밝은 회색 판' if '거울' in L else '')
    if k == 'booth': return f'커튼 단색 {c}(주름 3D) · 봉 #94979B' + (' · 안에 1인 소파·작은 냉장고' if '수유' in L else ' · 칸막이 ' + mul('15F', 'M17', '#E8E7E3'))
    if k == 'rail': return f'막대 단색 {c}(그림 없음)'
    if k == 'equip': return (f'몸통 단색 {c} · 앞 띠 ' + use('15F', 'S20')) if '분리수거' in L else f'단색 {c}, 앞면 글자 "유니폼 반납" = 게임 글자 함수(그림 없음)'
    if '담요장' in L: return mul('15F', 'M17', c)
    if '정수기' in L and R != '휴게실 1(서) 커피': return '앞면 ' + use('15F', 'D13') + (' 2대 나란히' if '2' in L else '') + ' · 옆 #EDEDED'
    if '탕비' in L: return f'상판 {use("15F", "M18")} · 아래 장 {use("15F", "M17")} · 정수기 앞 {use("15F", "D13")} · 뒤 벽 {use("15F", "M19")}'
    if '옛 샤워 자리' in L: return f'상판 {use("15F", "M18")} · 세면기 흰 도기 #F4F2EE · 뒤 거울 = 밝은 회색 판'
    if k == 'serve': return f'상판·앞판 {use("15F", "M24")} · 손님 쪽 앞판 {mul(*ASH, c)} · 유리 가림막 1장(얇은 판) · 음식 칸 8(단색 덩어리)'
    if '퇴식대' in L: return f'상판 {use("15F", "M24")} · 앞판 {mul(*ASH, "#D8C7A8")} · 아래 카트 2 · 위 벽 {new("S14")}'
    if k == 'hood': return use('15F', 'M24') + ' · 아랫면 필터 줄 · 노즐 점'
    if k in ('cook', 'steel', 'sink', 'cold'): return use('15F', 'M24') + ' 금속(roughness 0.4·metalness 0.85) · ' + {'cook': '기계 모양 3D(솥 = 둥근 뚜껑, 오븐 = 검은 유리문)', 'cold': '문 2×2 + 손잡이(a26 `cold` 모양 참고)', 'sink': '볼 파임·수전(a26 `sink` 모양 참고)', 'steel': '상판·다리 또는 선반'}[k]
    return None
def height(o):
    k, L = o['kind'], o['label']
    if k in ('turn', 'wheel', 'exitsign', 'guide', 'fire'): return '-', '-'
    T = [(k == 'hood', '2.0~2.6', 'json'), ('오븐' in L, '1.85', '정'), (k == 'ext', '바닥에서 0.10~0.70', '정'), (k == 'cook', '0.90', 'json'), (k == 'cold', '1.90', 'json'), ('소독고' in L, '1.85', '정'), ('세척기' in L, '1.45', '정'),
         ('정수기' in L and '탕비' not in L, '1.30', '정'), ('탕비' in L, '0.90(냉장고 1.70)', '정'), ('담요장' in L, '1.60', '정'), (k == 'sofa', '앉는 0.45 / 등 0.80', 'json'), (k == 'bench', '앉는 0.45', 'json'), (k == 'benchL', '앉는 0.45', 'json'),
         (k == 'chair', '앉는 0.45 / 등 0.85', 'json'), (k == 'stool' and o['room'] == '직원 식당', '앉는 0.75', 'json'), (k == 'stool', '앉는 0.45', '정'), (k == 'recliner', '앉는 0.45 / 등 1.0', 'json'), (k == 'massage', '1.20', 'json'),
         (k == 'grab', '0.85' if '벽' in L else '0.70', '정'), (k == 'toilet', '0.42', '정'), (k == 'sink' and o['room'].startswith('장애인'), '0.80(아래 무릎 빈칸 0.65)', '정'), (o.get('src') == 'wc13', 'a26 그대로', '-'),
         (k == 'sign', '가운데 1.60(메뉴 화면 2.10, 호출 버튼 0.90)', '정'), ('분리수거' in L or '반납함' in L, '0.90', 'json')]
    for c, v, s in T:
        if c: return v, s
    return f"{o['h']:.2f}", 'json'
TILE = use('15F', 'M05') + ' 그대로'; WALL = mul('15F', 'M08', '#EDE8DF'); CEIL = use('15F', 'M10') + ' 그대로'; OAK = mul(*ASH, '#B9976E')
CARPET = mul('15F', 'M03', '#3E4A56'); FELT = mul('15F', 'M16', '#4A4F55'); BLIND = mul('15F', 'M22', '#4A4F55')
WC = 'a26 장애인 화장실 그대로'
ROOMS = collections.OrderedDict([
    ('직원 식당', (OAK, WALL + ' · 배식대 뒷벽(동쪽 벽 y 68.6~75.4) ' + mul('15F', 'M19', '#C9765A'), '3.20 ' + CEIL + ' · 3000~3500K', 'S02·S03·S14', new('R01'))),
    ('주방', (mul('15F', 'M18', '#9C9A95'), mul('15F', 'M17', '#F2F0EB'), '3.20 단색 #F4F1EA', 'S04', '')),
    ('여직원 탈의실', (TILE, WALL, '3.20 ' + CEIL + ' · 4000K', 'S05', new('R02'))),
    ('남직원 탈의실', (TILE, WALL, '3.20 ' + CEIL + ' · 4000K', 'S06', new('R02'))),
    ('휴게실 1(서) 커피', (OAK, WALL, '3.20 ' + CEIL, 'S07', use('15F', 'R05'))),
    ('휴게실 1(동) 안마', (OAK, WALL, '3.20 ' + CEIL, 'S08', '')),
    ('휴게실 2(서) 여성 수면·수유', (CARPET, FELT, '3.20 ' + CEIL + ' · 2200K 어둡게', 'S09', new('R03'))),
    ('휴게실 2(동) 남성 수면', (CARPET, FELT, '3.20 ' + CEIL + ' · 2200K 어둡게', 'S10', new('R03'))),
    ('장애인·가족 화장실 1(서)', (WC, WC, WC, '15F/S26', '')), ('장애인·가족 화장실 2(동)', (WC, WC, WC, '15F/S26', '')),
    ('직원 EV 홀(서)', (TILE, WALL, '3.20 ' + CEIL, '15F/S21', '')), ('직원 EV 홀(동)', (TILE, WALL, '3.20 ' + CEIL, '15F/S21', '')),
    ('직원 복도', (TILE, WALL, '3.20 ' + CEIL, 'S11·S12·15F/S22·S23', use('15F', 'R07')))])
# ---- 표지 자리: 그림, 곳, 벽 점, 보는 쪽, 가운데 높이, 폭×높이 ('위' = 문 위라 문과 겹쳐도 됨) ----
N_ = lambda n: new(n); K_ = lambda n: use('15F', n)
ART = [(N_('S01'), '서쪽 고객 EV 홀 벽', 29.3, 70.4, 'W', 1.75, 1.6, .8, 0), (N_('S02'), '배식대 위 벽', 43.7, 72.0, 'W', 2.10, 1.2, .675, 0), (N_('S03'), '식당 D5 동쪽 벽, 복도 쪽', 41.35, 65.6, 'S', 1.60, .4, .2, 0),
       (N_('S04'), '주방 문 D10 위, 식당 쪽', 43.7, 67.9, 'W', 2.25, .4, .2, 1), (N_('S04'), '주방 뒷문 남쪽 벽, EV 홀 쪽', 50.7, 68.25, 'E', 1.60, .4, .2, 0),
       (N_('S05'), '여 탈의실 문 모퉁이, 복도 다리 쪽', 16.6, 59.75, 'E', 1.60, .4, .2, 0), (N_('S06'), '남 탈의실 D1 북쪽 벽', 63.4, 53.75, 'W', 1.60, .4, .2, 0),
       (N_('S07'), '휴게 1(서) 문 동쪽 벽', 11.35, 62.6, 'N', 1.60, .4, .2, 0), (N_('S08'), '휴게 1(동) 문 서쪽 벽', 68.65, 62.6, 'N', 1.60, .4, .2, 0),
       (N_('S09'), '휴게 2(서) 문 동쪽 벽', 9.25, 65.6, 'S', 1.60, .4, .2, 0), (N_('S10'), '휴게 2(동) 문 서쪽 벽', 70.75, 65.6, 'S', 1.60, .4, .2, 0),
       (N_('S11'), 'W2 부속실 문 북쪽 벽, 복도 쪽', 8.0, 49.225, 'E', 1.60, .5, .5, 0), (N_('S12'), 'E2 부속실 문 북쪽 벽, 복도 쪽', 72.0, 49.225, 'W', 1.60, .5, .5, 0),
       (N_('S13'), '계단 W2 안 남쪽 벽', 4.7, 49.0, 'N', 1.60, 1.0, .5, 0), (N_('S13'), '계단 E2 안 남쪽 벽', 75.3, 49.0, 'N', 1.60, 1.0, .5, 0), (N_('S14'), '손님 퇴식대 위 벽', 37.8, 65.6, 'N', 1.65, 1.0, .5, 0),
       (K_('S26'), '장애인 화장실 1 문 남쪽 벽', 16.6, 55.45, 'E', 1.60, .4, .2, 0), (K_('S26'), '장애인 화장실 2 문 남쪽 벽', 63.4, 55.2, 'W', 1.60, .4, .2, 0),
       (K_('S21'), '직원 EV W3 문 동쪽 벽', 7.85, 59.6, 'N', 1.60, .4, .2, 0), (K_('S21'), '직원 EV E3 문 서쪽 벽', 72.15, 59.6, 'N', 1.60, .4, .2, 0),
       (K_('S22'), '계단 A 부속실 문 동쪽 벽', 22.25, 65.6, 'S', 1.60, .4, .2, 0), (K_('S23'), '계단 B 부속실 문 서쪽 벽', 57.75, 65.6, 'S', 1.60, .4, .2, 0)]
WALLK = {'wall': ('안쪽 벽(방 재질은 3장). 유리 아님. `배관 벽`이라 적힌 줄 4곳 = 코어 화장실 북쪽 끝(8장)', 1), 'glass_ext': ('바깥 진짜 유리 — **a26 것 그대로, 손대지 않음**', 1), 'skin_ext': ('겉 유리 띠 + 안 막힌 벽 — **a26 것 그대로**', 1),
         'wall_ext': ('막힌 바깥벽 — **a26 것 그대로**(안쪽 면 색만 방 벽색)', 1), 'glass_court': ('중정 쪽 유리 — **a26 것 그대로**', 1), 'wall_court': ('중정 쪽 막힌 벽 — **a26 것 그대로**', 1), 'door': ('5장', 1), 'hatch': ('벽 구멍 1.4 m, 높이 0.85~1.8 — 직원이 퇴식 카트 그릇을 넘기는 창', 1)}
rows = []
for i, o in enumerate(O):
    m = omap(o); h, s = height(o)
    if not m: miss.append(f'재질 objs[{i}] {o["label"]}'); continue
    rows.append((o['room'], o['kind'], o['label'], m, h, s, i))
for k in J['칸']:
    if k not in ROOMS: miss.append('방 ' + k)
wk = collections.Counter(w['kind'] for w in J['walls']); miss += ['벽 종류 ' + k for k in wk if k not in WALLK]
W = unary_union([LineString(w.get('pts') or [w['a'], w['b']]) for w in J['walls'] if w['kind'] in ('wall', 'wall_ext')]); DR = [LineString([w['a'], w['b']]) for w in J['walls'] if w['kind'] in ('door', 'hatch')]
for n, where, x, y, f, hc, w, h, over in ART:
    seg = LineString([(x, y - w / 2), (x, y + w / 2)] if f in 'EW' else [(x - w / 2, y), (x + w / 2, y)])
    if not over and seg.difference(W.buffer(.011)).length > .01: miss.append(f'{n} 자리가 벽 위 아님 {where}')
    if not over and any(seg.buffer(.01).intersects(d) for d in DR): miss.append(f'{n} 자리가 문과 겹침 {where}')
    for o in O:
        if o['kind'] == 'fire' and box(*o['box']).buffer(.05).intersects(seg): miss.append(f'{n} 자리가 소화기와 겹침 {where}')
cnt = collections.Counter(o['kind'] for o in O); FK = ('exitsign', 'guide', 'fire', 'ext'); furn = [o for o in O if o['kind'] not in ('turn', 'wheel') + FK]
wc = [o for o in furn if o.get('src') == 'wc13']; mk = [o for o in furn if o.get('src') != 'wc13']
nf = sum(cnt[k] for k in FK); S_, D_ = len(J['소방']['S']), len(J['소방']['D']); u = collections.Counter(x[1] for x in F['units20']); ft = lambda z: sum(1 for x in F['units20'] if x[0] == z)
seat = J['식당좌석']; LK = J['사물함']; door_n = [w for w in J['walls'] if w['kind'] == 'door']; own = [w for w in door_n if w.get('frm') != '코어']; V = CK['값']
z26 = {i: z[1] for i, z in zip(F['zoneIDs'], F['zones'])}; meal = sum(x[7] for x in F['units20'] if x[1] == 'meal')
out = []; P = out.append
P('# 14층 직원 시설 층 — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)')
P(f'> `{IN}넘김_만들기.py`가 도면 v3 json과 a26 자료에서 자동으로 뽑음. 도안팀 v2 85점 합격 → 남은 지적 E1~E6 고친 판 = v3(검사 0건).')
P('\n## 0. 무엇을 만드나 (한 줄)')
P(f'지금 게임 **a26의 14층 방 안을 도면 v3 그대로 새로 만든다** — 가운데 직원 식당 {seat["의자"] + seat["창가"]}석 + 휠체어 {seat["휠체어"]}·주방, 서쪽 = 여성(탈의실·커피·수면·수유), 동쪽 = 남성(탈의실·안마·수면), 중정 쪽 복도. 건물 껍데기·유리·코어(계단·EV·화장실 기구)는 그대로. **사람 0명. 다른 층 수정 0.**')
P('\n## 1. 읽을 파일 (이 순서)')
P('| 순서 | 파일 | 무엇 |\n|---|---|---|')
P(f'| 1 | `{IN}도면/14F_v3_안.json` | **원본 도면.** objs {len(O)}줄(만들 가구 {len(mk)} + a26 화장실 기구 {len(wc)} + 비울 자리 {cnt["turn"] + cnt["wheel"]} + 소방 {nf}) · walls {len(J["walls"])}줄 · aisles(비워 둘 길) {len(J["aisles"])}곳 · 칸(방) {len(J["칸"])} · 코어 {len(J["코어"])} · 배관칸 {len(J["배관칸"])} · 배식(길 순서) · 소방(S {S_}·D {D_}) |')
P(f'| 2 | `{IN}도면/14F_v3_전체.png` | 도면 그림 전체 |')
for f, t in (('서쪽여성', '서쪽 확대'), ('동쪽남성', '동쪽 확대'), ('식당주방', '식당·주방 확대 — 파란 화살 = 들어와 줄, 갈색 화살 = 퇴식하고 나감')): P(f'| 2 | `{IN}도면/14F_v3_확대_{f}.png` | {t} |')
P(f'| 3 | `{G}src/layout20/floor-14F.json` | 지금 14층 원본(바깥 판 `plate`·코어 `cores`·`solids`는 여기 것 그대로 씀) |')
P(f'| 4 | `{IN}00_최종결정.md` · `lab/gpt/in/원경/00_최종결정.md` | 광수 결정 원본(14층 · 배경과 사람) |')
P(f'| 5 | `{IN}도면/14F_v3_재질표.md` | 방마다 재료·색·거칠기·금속값 |')
P(f'| 6 | `lab/gpt/in/15F/재질글씨그림/목록.md` · `lab/gpt/in/17F/재질글씨그림/목록.md` | 다시 쓰는 그림 설명 |')
P(f'| 7 | `{IN}재질글씨그림/필요목록.md` | 14층에 새로 필요한 그림 {len(NEED)}장' + ('(같은 폴더에 다 있음, 크기·확인한 것 = `%s재질글씨그림/목록.md`) |' % IN if ALLIN else '(제미나이로 뽑아 같은 폴더에 넣은 뒤 보냄) |'))
P(f'| 8 | `{G}05_KnowHow.md` 5~8장 | 게임 규칙(번호·보호 대상·LOD·폰 성능) |')
P('\n**그림 이름 읽는 법**: `15F/M11` = `lab/gpt/in/15F/재질글씨그림/M11.jpg`, `17F/M21` = `lab/gpt/in/17F/재질글씨그림/M21.jpg`, `새 S01` = `%s재질글씨그림/` 안 S01.jpg%s. "× #색" = 그림에 그 색을 곱함(괄호 = 곱한 뒤 색).' % (IN, '(다 있음)' if ALLIN else '(**아직 없음** — 오기 전에는 같은 크기 빈 판을 두고, 글자를 지어내지 않음)'))
P('\n**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** 14층 바닥 %.1f m, 층고 %.1f m. objs `box` = [x1,y1,x2,y2]. `face` = 앞면이 보는 쪽(없으면 방 안쪽).' % (F['h'], F['rise']))
P('\n## 2. 지금 게임(a26) 14층 ↔ v3 — 다른 점')
P('| 것 | 지금 a26 | v3 | 일 |\n|---|---|---|---|')
P(f'| 바깥 판·코어 {len(F["cores"])}칸·높이·유리 | `plate`·`cores`·유리 띠·남쪽 막힌 벽 | 같음 | **그대로** |')
P(f'| 식당 {z26["14F-07"]}(14F-07) | 4인 식탁 {u["meal"]}개 = {meal}석, 배식대 1·퇴식대 1 | 긴 탁자 9 + 창가 {seat["창가"]} = {seat["의자"] + seat["창가"]}석 + 휠체어 {seat["휠체어"]}, 배식 6 m(남 → 북), 퇴식대 = D5 서쪽 | **가구 전부 새로** |')
P(f'| 주방(14F-15) | 싱크·냉장·오븐·준비대 `support20` {len(F["support20"])}개 중 주방 11 + 세척·선반 {ft("14F-15")} | 후드 6 m 조리 줄 6 + 오븐·보온대·세척 줄·냉장 3·소독 2·섬, 소화기 4 | **전부 새로** |')
P(f'| 여 탈의실(14F-13) | 사물함 묶음 {sum(1 for x in F["units20"] if x[:2] == ["14F-13", "locker"])}·긴 의자 5 | 사물함 {LK["여직원 탈의실"]["기본"]}+{LK["여직원 탈의실"]["여분"]}칸·화장대 6·세면대 2·부스 2·가림벽 | **새로** |')
P(f'| 남 탈의실(14F-02) | 사물함 묶음 {sum(1 for x in F["units20"] if x[:2] == ["14F-02", "locker"])}·긴 의자 5 | 사물함 {LK["남직원 탈의실"]["기본"]}+{LK["남직원 탈의실"]["여분"]}칸·세면 거울 4·세면대 2·부스 1·가림벽 1.86 m | **새로** |')
P('| 휴게실 1 서·동(14F-11·04) | 소파 1·정수기 1씩, 카드 문 1.8 | 서 = 커피(붙박이 벤치 4명), 동 = 안마의자 2. 문 = **외미닫이 1.2** | **새로** + 문 바꿈 |')
P('| 휴게실 2 서·동(14F-09·05) | 소파 1·정수기 1씩 | 서 = 여성 수면 3 + 수유 부스, 동 = 남성 수면 4 | **새로** |')
P('| 장애인 화장실 2(14F-10·03) | 방·문 있음, 기구는 `wc13.js`가 자동 배치 | 방·문 같음, 기구 자리 = json | 기구 자리만 맞춤 |')
P('| 코어 남·여 화장실 4 | 기구 = `wc13.js`, **북쪽 끝이 벽 없이 비어 있음** | 기구 그대로 + 배관 벽 4 + 점검문 4 | **벽·문만 추가**(8장) |')
P(f'| 주방 드나드는 곳 | 문 1(43.7, 71.76) | 식당 쪽 문 D10 0.9 = y 67.9, 그릇 창 1.4 = y 66.6, **뒷문(방화문) 1.0 = 동쪽 EV 홀** | **문 옮김 + 2곳 새로** |')
P('| 식당 출구 | D5 1개 | D5 자동 양미닫이 1.8 + **E1 자동 미닫이 1.2(x 30.4)** | 1곳 새로 |')
P(f'| 소방 `safety18` | {len(F["safety18"])}건 | 스프링클러 {S_} · 감지기 {D_} · 피난구 유도등 {cnt["exitsign"]} · 통로 유도등 {cnt["guide"]} · 소화전 4 · 소화기 {cnt["fire"] + cnt["ext"] - 4} | **새로**(한 그물로) |')
P('| 복도 | 바닥·벽·천장, a24 라운지(`lounge24`) | a24 라운지 그대로 + 중정 창 벤치 6·화분 2 | 가구만 추가 |')
P('| EV 홀 4곳 | 직원 EV 홀에 작은 의자(`support20` rest) | 고객 EV 홀 벤치 3씩, 직원 EV 홀 벤치 2씩, 분리수거함·화분·표지 | 작은 의자 끄고 새로 |')
P(f'\n→ **껍데기는 두고 방 안은 새로 만들기.** `floor-14F.json`의 zones·doors·safety18·units20·support20을 v3에 맞추고, 방 번호(14F-02·04·05·07·09·11·13·15 등)는 **그대로**(다시 매기지 않음, `lounge24`도 그대로). 게임이 읽는 `{G}packs/floor-14F.js`도 같은 내용으로 맞춤(지금은 json과 똑같음). 만드는 길 = **a26의 15층과 같은 방식**: 14층 모듈 하나를 14층 팩에 담고, `{G}cinema/section12.js`에는 15층처럼 부르는 줄 하나만 넣음(`{G}packs/commons.js`에 같은 줄).')
P('\n## 3. 방 — 바닥·벽·천장')
P('| 방 | 넓이 ㎡ | 바닥 | 벽 | 천장 높이 m | 글씨 | 분위기 참고 |\n|---|---|---|---|---|---|---|')
for k, (fl, wl, ce, sg, mood) in ROOMS.items(): P(f'| {k} | {J["칸"][k]["면적"]} | {fl} | {wl} | {ce} | {sg} | {mood} |')
P(f'수면실 창 = 암막 블라인드 {BLIND}(반쯤 내림, 안쪽 판 1장). 고객 EV 홀 2곳 바닥·벽·천장은 a26 그대로. 조명은 빛나는 재질로만(진짜 조명 추가 0). 천장 3.20 m는 모두 a26 14층 값 그대로(수면실 유리도 3.20까지라 낮추지 않음).')
P('\n## 4. 벽·유리')
P('| walls kind | 줄 | 만들 것 |\n|---|---|---|')
for k, n in wk.items(): P(f'| {k} | {n} | {WALLK[k][0]} |')
P(f'- **유리 원칙(광수)**: 보이는 곳만 유리. a26에 이미 들어 있음(남쪽 다리 끝 12 m × 2 = 막힌 벽, 북쪽 = 겉 유리 띠, 안쪽 벽 = 유리 없음) → 새로 만들거나 바꾸지 않음. 가구는 유리에서 json 자리만큼 띄움.')
P(f'- 창밖·배경·유리 코드(`{G}packs/building.js`, `{G}src/engine.js`, 원경 그림)는 **손대지 않음** — 원경 patch4가 곧 얹힘. 참고: `building.js`의 "14F·15F staff offices · window interiors"는 **밖에서 볼 때** 창 안에 보이는 14층 가구인데 옛 a25 배치임. v3와 달라지지만 이번에 고치지 말고 "다름"으로 보고만.')
P('\n## 5. 문')
P('| 문 | 도면 a → b | 여는 법 |\n|---|---|---|')
for w in own:
    how = (('양미닫이' if w.get('pocket') == 'both' else f"미닫이, 문짝은 {dict(N='북', S='남', E='동', W='서')[w['pocket']]}쪽 벽 속") if w.get('slide') else ('양여닫이' if w.get('double') else '여닫이') + f" · 열리는 쪽 {dict(N='북', S='남', E='동', W='서')[w['swing']]}") + (' · 피난 문' if w.get('exit') else '') + (' · ' + w['벽속메모'] if w.get('벽속메모') else '')
    lab = w['label'].replace('(서)', ' 서').replace('(동)', ' 동').split('(')[0].split(' — ')[0].strip() + (f" — {w['frm']}" if '배관' in w['label'] else '')
    P(f"| {lab} | ({w['a'][0]}, {w['a'][1]}) → ({w['b'][0]}, {w['b'][1]}) | {how} |")
P(f'| 코어 문 {len(door_n) - len(own)}개(계단·부속실·EV·화장실·샤프트) | json `frm` = 코어 | a26 그대로 |')
P('\n## 6. 가구 → 재질 대응표 (json `objs` 번호는 0부터)')
P('높이 출처: json = 도면, 정 = 이 넘김에서 흔한 치수로 정함(±5 cm 바꿔도 됨. json `h`가 대충 0.9로 적힌 기계만).')
P('| 방 | 종류 | 가구 | objs 번호 | 개수 | 높이 m | 출처 | 붙일 것 |\n|---|---|---|---|---|---|---|---|')
grp = collections.OrderedDict()
for r, k, L, m, h, s, i in rows: grp.setdefault((r, k, L if k not in ('stall', 'urinal') else {'stall': '대변기 칸', 'urinal': '소변기'}[k], m, h, s), []).append(i)
for (r, k, L, m, h, s), ids in grp.items():
    lo = f'{ids[0]}~{ids[-1]}' if len(ids) > 3 and ids[-1] - ids[0] == len(ids) - 1 else ','.join(map(str, ids)); P(f'| {r} | {k} | {L} | {lo} | {len(ids)} | {h} | {s} | {m} |')
P('\n## 7. 글씨 붙일 자리 (벽에 딱 붙임, 거울상 금지)')
P('| 그림 | 곳 | 도면 (x, y) | 보는 쪽 | 가운데 높이 m | 폭×높이 m |\n|---|---|---|---|---|---|')
for n, where, x, y, f, hc, w, h, over in ART: P(f'| {n} | {where} | ({x:.2f}, {y:.2f}) | {f} | {hc:.2f} | {w:.2f}×{h:.2f} |')
P('| **15F/S20** | 분리수거함 %d개 앞 띠 | objs %s | 앞 | 0.70 | 함 폭에 맞춤 |' % (sum('분리수거' in o['label'] for o in O), ','.join(str(i) for i, o in enumerate(O) if '분리수거' in o['label'])))
P('코어 남·여 화장실 그림판과 층 숫자는 a26에 있는 것 그대로. 식당 바닥에 "오른쪽 걷기" 화살표 도형 4개(D5 동쪽 반 = 들어옴 2, 서쪽 반 = 나감 2, 글자 없음).')
P('\n## 8. 꼭 맞춰야 하는 곳 (도안팀 지적 E1~E6)')
P('- **E1 식당 길**: %s. 퇴식대는 D5 **서쪽**, 손 씻는 곳은 D5 **동쪽**. 줄 막대는 ㄴ자(남쪽 끝이 서쪽으로 1.0 m).' % J['배식']['순서'])
P('- **E2 주방 소화기 4**: 서쪽 벽 y 75.40~76.50(폭 1.10 m)과 그 앞 1 m는 아무것도 두지 않음. 북동 구석에는 소화기 없음.')
P('- **E3 화장실 북쪽 끝**: ' + ' · '.join(f"{w['frm']} 점검문 ({w['x']}, {w['y']})" for w in door_n if '배관 점검문' in w['label']) + f'. 벽은 그 y줄을 따라 방 너비 전부, 두께 0.10, 바닥~천장. 벽 북쪽은 안 보이는 칸이라 속을 만들지 않음. **`wc13.js`는 고치지 않음**(다른 층이 같이 씀) — 벽·문은 14층 모듈에서 그림.')
P('- **E4 휠체어 자리 2**: 탁자 서쪽 끝 0.90 m는 의자 없이 비움. 탁자 9개 모두 가운데 기둥 2(json `leg`), 무릎 높이 0.70.')
P(f'- **E5 소화기**: json 자리 그대로(걸어서 최장 {V["E5 소화기까지 걸어서 가장 먼(m, 20 이하)"]} m).')
P('- **E6**: 남 가림벽 y 51.452~53.312. 수면실 리클라이너를 다 펼치면 안쪽 벽 길이 0.55 m라 다른 물건을 더 두지 않음.')
P('- 재질 크기: 15F/M11·17F/M21·15F/M15·M17·M23은 한 장 = 약 1 m, 15F/M05(600×1200 타일 엇갈림)는 한 장 = 2.4 m, 15F/M10(천장 600×600)은 한 장 = 1.8 m, 15F/M19는 한 장 = 약 1.2 m. 이상하면 맞춰도 됨.')
P('- 아틀라스 한 장(2048×2048 이하), 재질 칸 ≤ 512 px, 글씨 칸 ≤ 512 px. 그림 원본을 그대로 싣지 않음.')
P('\n## 9. 지킬 것')
P(f'- **사람 0명**(직원·손님·창밖 실루엣 모두). **다른 층 수정 0**, 공용 엔진(`{G}src/lift18.js`, `{G}cinema/service.js`, `{G}cinema/wc13.js`) 수정 0. 공용 파일(`{G}cinema/section12.js`, `{G}cinema/decor13.js`, `{G}retail/upper.js`)은 14층 분기만.')
P('- 광수 결정이라 바꾸지 않음: 서쪽 여성·동쪽 남성 · 식당 86석 + 휠체어 2 · 샤워 0 · 계단 W2·E2는 14층이 꼭대기(올라가는 계단 0) · 직원 EV W3·E3 있음 · 유리 원칙 · 사람 0.')
P('- **시작 판 = a26에 원경 patch4까지 얹은 것**(아직 안 얹혔으면 먼저 물어봄). patch와 안 부딪치게 14층 것은 14층 모듈·14층 팩에만 담음.')
P(f'- 비워 둘 길 aisles {len(J["aisles"])}곳 안에 가구 0. EV 문 앞 2.2 m, 주방 뒷문 앞 비움.')
P('- 진짜 브랜드·로고 없음. 진짜 거울 반사·유리 굴절·동영상 화면 금지. 도면과 안 맞는 곳을 찾으면 마음대로 옮기지 말고 보고.')
P('- **폰 한도(세로 390×844): 층 화면 그리기 ≤ 40회·삼각형 ≤ 50,000 — 바깥(창밖·건물) 그리기까지 합쳐서** 셈(앱 화면 숫자는 바깥을 빼므로 쓰지 말고 WebGL 호출을 직접 셈). 30fps 이상. 지금 값(원경 patch3 실측, 바깥 포함): 14층 북쪽 26회·16,132△, **층 보기 50회·77,948△(이미 넘음)**. 옛 14층 가구를 끈 뒤 다시 재고, 그래도 넘으면 "14층 것 / 바깥 것"을 나눠 표로 보고(바깥은 고치지 않음).')
P(f'- 같은 모양은 묶어 그림(InstancedMesh): 식당 의자 {cnt["chair"]} · 높은 의자·화장대 의자 {cnt["stool"]} · 긴 탁자 {cnt["table"]} · 벤치 {cnt["bench"]} · 리클라이너 {cnt["recliner"]} · 화분 {cnt["plant"]} · 분리수거함 {sum("분리수거" in o["label"] for o in O)}. **의자 하나 ≤ 120△**(의자만 {cnt["chair"]}개라 여기서 한도가 갈림). 사물함 {sum(v["기본"] + v["여분"] for v in LK.values())}칸은 칸마다 3D로 나누지 않고 줄마다 상자 하나 + D01 그림. 소방 {S_ + D_ + nf}개는 한 그물.')
P('- 첫 빌드 즉시 + 20분마다 중간본 zip. 글 끝마다 "진행 ○○%(지금 하는 일)". 바꾼 파일 목록과 sha256을 같이. 허락이 필요한 사이트·버튼은 쓰지 말고 막히면 다른 방법으로 계속. 끝나면 방마다 자기 점수(100점)도 적음.')
P('\n## 10. 통과 검사표 (끝났다고 하기 전에 전부, 숫자를 적어 보고)')
P('| # | 검사 | 통과 기준 |\n|---|---|---|')
c2 = collections.Counter(o['kind'] for o in mk)
T = ['콘솔 오류 | 0, 14층 들어가기·나가기 3번', '만든 가구 개수 | ' + ', '.join(f'{k} {n}' for k, n in sorted(c2.items())) + f' (합 {len(mk)}) + a26 화장실 기구 {len(wc)} 그대로',
     f'식당 자리 | 의자 {seat["의자"]} + 창가 {seat["창가"]} = {seat["의자"] + seat["창가"]}석, 휠체어 빈자리 {seat["휠체어"]}(0.90×1.30)', f'사물함 | 여 {LK["여직원 탈의실"]["기본"]}+{LK["여직원 탈의실"]["여분"]} · 남 {LK["남직원 탈의실"]["기본"]}+{LK["남직원 탈의실"]["여분"]}칸, 샤워 0',
     '사람 | 0명(창밖 실루엣까지)', '가구 자리 | json과 가운데 차이 ≤ 5 cm, 크기 차이 ≤ 5 cm', f'비워 둘 길 | aisles {len(J["aisles"])}곳 안 가구 0, 가구끼리·벽과 겹침 0',
     '식당 길 | 들어오는 길(D5 동쪽 반 → 줄)과 퇴식·나가는 길(→ 퇴식대 → D5 서쪽 반) 교차 0, 퇴식대 = D5 서쪽', '긴 탁자 | 9개 모두 가운데 기둥 2, 모서리 다리 0, 휠체어 무릎 자리에 걸리는 것 0',
     '주방 | 서쪽 벽 열린 자리 1.10 m에 소화기 3, 뒷문 옆 1, 북동 구석 0. 조리 줄 6개가 후드 안', '화장실 | 코어 4실 북쪽 배관 벽 4·점검문 4, 벽 너머 빈 바닥 안 보임, 기구 수 남 4+5·여 6 그대로',
     '문 | 5장 표 전부, 여닫이·미닫이 자리에 가구 0, 휴게 1 = 외미닫이 1.2', '계단 | W2·E2 위로 올라가는 계단 0, 표지 S11·S12·S13', '유리 | 남쪽 막힌 벽·북쪽 유리 띠·중정 유리 a26과 같음, 안쪽 벽 유리 0, 창밖 모습 전과 같음',
     f'소방 | S {S_} · D {D_} · 피난구 유도등 {cnt["exitsign"]} · 통로 유도등 {cnt["guide"]} · 소화전 4 · 소화기 {cnt["fire"] + cnt["ext"] - 4}(소화전함 속 것 빼고)', f'글씨 | 7장 표 {len(ART) + 1}줄 전부, 글자 똑바로(거울상·잘림 0)',
     '다른 층 | 1~13층·15~17층·지하·옥상 사진 전후 같음, 바뀐 파일 목록에 다른 층 자료 0', '폰 한도 | 식당·주방·여 탈의실·수면실·복도 안 5곳 + 층 보기, 바깥 포함 ≤ 40회·≤ 50,000△ (넘으면 나눠서 표)', '사진 | 방마다 1장 + 위에서 본 14층 전체 1장 + 폰 세로 3장, 분위기 참고 그림과 나란히']
for i, t in enumerate(T, 1): P(f'| {i} | {t} |')
P('\n## 부록 A. 그림이 없는 것 (새로 뽑지 않음 — 이렇게 대신함)')
P('| 없는 그림 | 대신 |\n|---|---|')
for t in ['주방 기계 앞면(취반기·국솥·오븐·냉장고·세척기·소독고) | 간단한 3D + 15F/M24 금속, a26 `support20` 모양 참고', '반찬·밥 음식 그림 | 배식대 음식 칸에 단색 덩어리(가까이서만)', '커튼·식당 의자 | 단색(6장 표)', '유니폼 반납함 글자 | 게임 글자 함수', '코어 화장실·층 숫자 표지 | a26 그대로']: P(f'| {t} |')
text = '\n'.join(out); T_all = text + NEED_T
paths = sorted(set(re.findall(r'`(lab/[^`]+)`', T_all))); badp = [p for p in paths if not os.path.exists(os.path.join(ROOT, p)) and p != IN + 'ChatGPT_넘김.md']
refs = sorted(set(re.findall(r'\b(1[57]F)/([MSDPR]\d\d)', text))); badr = [f'{f}/{n}' for f, n in refs if not os.path.exists(P_(f, n))]
if NEED - usedN: miss.append(f'필요목록에만 있고 안 쓰는 것 {sorted(NEED - usedN)}')
pr = NEED_T[NEED_T.index('```'):]
for n_, cell in re.findall(r'^\| ([SDR]\d\d) \|.*\| ([^|]+) \|$', NEED_T, re.M):
    if n_ not in pr: miss.append(f'지시문에 {n_} 없음')
    if cell.strip() != '없음': miss += [f'{n_} 글자가 지시문에 없음: {w_}' for w_ in cell.strip().split(' / ') if w_ not in pr]
done = sorted(n for n in NEED if os.path.exists(f'{H}/재질글씨그림/{n}.jpg'))
P('\n## 부록 B. 자동 점검')
P(f'- 도면 {CK["한줄"].split("→")[-1].strip()} · 적힌 경로 {len(paths)}개 중 없는 것 {len(badp)} {badp or ""}')
P(f'- 다시 쓰는 그림 15층 {len(used15)}장({", ".join(sorted(used15))}) · 17층 {len(used17)}장({", ".join(sorted(used17))}) · 파일 없음 {len(badr)} {badr or ""}')
P(f'- 새로 필요한 그림 {len(NEED)}장 중 와 있는 것 {len(done)} — **다 온 뒤 이 스크립트를 다시 돌리고 보냄**' if len(done) < len(NEED) else f'- 새 그림 {len(NEED)}장 다 있음')
P(f'- 대응 못 한 가구·방·벽·표지 자리: {len(miss)} {miss or ""}')
open(H + '/ChatGPT_넘김.md', 'w').write('\n'.join(out) + '\n')
print('objs', len(O), '만들 가구', len(mk), '| 대응 못 함', miss, '| 경로', len(paths), '없는 것', badp, '| 15F', len(used15), '17F', len(used17), '새', len(NEED), '와 있음', len(done))
sys.exit(1 if miss or badp or badr or CK['합계'] else 0)
