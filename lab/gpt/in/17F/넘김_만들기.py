#!/usr/bin/env python3
"""17층 ChatGPT 넘김 꾸러미 만들기 — 도면 v3i json의 모든 가구·벽·방을 재질글씨그림 파일에 대응시킴(15층 넘김_만들기.py와 같은 꼴).
숫자는 전부 json·a26 자료에서 셈. 대응 못 한 가구·벽, 없는 파일·경로, 벽에서 뜬 그림 자리가 있으면 1로 끝남.
쓰는 법: python3 lab/gpt/in/17F/넘김_만들기.py → lab/gpt/in/17F/ChatGPT_넘김.md"""
import json, os, re, sys, collections, math
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../../../..'); IN = 'lab/gpt/in/17F/'; G = 'lab/gpt/a26/'
J = json.load(open(H + '/도면/_보관/17F_v3i_나_안.json')); F = json.load(open(ROOT + '/' + G + 'src/layout20/floor-17F.json')); CK = json.load(open(H + '/도면/_보관/17F_v3i_검사결과.json'))
O = J['objs']; IMG = H + '/재질글씨그림'
have = {f[:-4] for f in os.listdir(IMG) if re.match(r'^[MSP]\d\d\.jpg$', f)}
ans = open(ROOT + '/' + G + 'src/engine.js').read(); PRIV = float(re.search(r'privateX:([\d.]+)', ans).group(1))
FIRE = ('exitsign', 'guide', 'fire')

# ---- 가구 → 재질 (mat·kind·label로) ----
def omap(o):
    k, L, m = o['kind'], o['label'], o.get('mat') or ''
    if k == 'zone': return '만들지 않음 — 비워 둘 자리 표시'
    if k == 'exitsign': return '초록 피난구 유도등(a26 것 재사용, 문 위)'
    if k == 'guide': return '바닥 통로 유도등(a26 것 재사용), 화살 방향 = json `dir`'
    if k == 'fire': return '소화전 함 벽 매립(a26 것 재사용)' if '소화전' in L else '빨간 소화기, 벽 속 매립(통로 돌출 0)'
    if k == 'rug': return {'rug_gA': 'M02', 'rug_gB': 'M03', 'rug_gC': 'M04', 'rug_room': 'M20'}[m] + ' (원판 — 그림 속 둥근 러그만 잘라 붙임, 8장)'
    if m.startswith('curve'): return {'curve_gA': 'M08', 'curve_gB': 'M09', 'curve_gC': 'M10'}[m] + ' · 다리 놋쇠 #C8A96A'
    if m == 'banquette': return 'M08 · 등받이 두께 0.15 · 다리·밑판 M18'
    if m == 'swivel': return 'M11 · 회전 받침 놋쇠 #C8A96A'
    if m == 'arm_cognac': return 'M25'
    if m in ('arm_nook', 'arm_wait'): return 'M11을 #A0652F로 곱함 · 다리 #5A3E2B'
    if m == 'arm_win': return 'M23을 #EDE3D2로 곱함 · 다리 놋쇠 #C8A96A'
    if m == 'sofa_tv': return 'M10을 #4F5B2E로 곱함(짙은 올리브) · 다리 #5A3E2B'
    if m == 'bench': return 'M11을 #A0652F로 곱함 · 밑판 M22'
    if m == 'linen': return 'M23 · 다리 M22'
    if m == 'stool_champ': return 'M16 · 다리·발걸이 금 #C8A96A'
    if m == 'table': return '상판 M12 · 다리·테 놋쇠 #C8A96A'
    if m == 'table_bar': return '상판 M14 · 가운데 외기둥·둥근 받침 놋쇠 #C8A96A'
    if m == 'ledge_oak': return 'M18'
    if m == 'counter_champ': return '상판 M14 · 손님 쪽 앞판 M15 · 발걸이 놋쇠 #C8A96A · 직원 쪽 스테인리스 #A9ADB0'
    if m == 'backbar_champ': return '뒤판 M17(빛나는 재질, 실제 조명 아님) · 유리 선반 3단 · 아래장 스테인리스 #A9ADB0'
    if m == 'wallcase': return '틀 M18 · 뒤판 M17(은은하게 빛남) · 라벨 없는 병 한 줄(3D, 인스턴스)'
    if k == 'console': return '몸통 M22 · 상판 M12 · 손잡이 줄 놋쇠'
    if L.startswith('낮은 장'): return 'M22 (벽걸이 TV는 따로)'
    if k == 'tv': return '틀 #111111 · 화면 ' + ('P03' if o['box'][0] < 40 else 'P04')
    if k == 'mirror': return '거울 = 밝은 회색 판(진짜 반사 금지) · 가운데 43형 화면 P09 · 틀 놋쇠'
    if m == 'walnut': return '상판·몸통 M22' + (' · 놋쇠 행거봉, 간접등(문 없음)' if k == 'locker' else ' · 다리 놋쇠' if k == 'table' else '')
    if m == 'leather': return '앞면(남쪽) M07 · 가운데 글씨 S05'
    if k == 'desk': return '상판 M14 · 앞판 M15 · 금 띠 #C8A96A'
    if k == 'staffchair': return '단색 #2B2522(그림 없음)'
    if m == 'steel': return '스테인리스 단색 #A9ADB0(그림 없음)' + (' · 상판 위 기계는 `설비` 표' if k == 'counter' or '작업대' in L else ' · 위에 커피·티 머신' if '셀러' in L else '')
    if m == 'white': return '흰 도기 단색 #F7F7F7(그림 없음)'
    if m == 'gold': return '놋쇠 단색 #C8A96A' + (' · 2단 트롤리' if k == 'cart' else ' · 옷 몇 벌(3D)' if k == 'rail' else '')
    if k == 'bin': return '단색 #5B4636(그림 없음)'
    if k == 'plant': return '화분 모형(잎 #4F7A3A, 그림 없음) — 불 안 붙는 처리'
    return None
# ---- 높이(m): json h → 없으면 표. 출처: 회 = 진행자_결과.md, 정 = 넘김에서 흔한 치수로 정함 ----
def height(o):
    k, L, m = o['kind'], o['label'], o.get('mat') or ''
    if o.get('banquette'): return '앉는 0.45 / 등 1.0', 'json'
    if 'h' in o: return (f"{o['h'][0]}~{o['h'][1]}" if isinstance(o['h'], list) else f"{o['h']}"), 'json'
    if k in ('zone',) + FIRE: return '-', '-'
    T = [(k == 'rug', '0.012', '정'), (m.startswith('curve'), '앉는 0.42 / 등 0.80', '회(앉는)·정(등)'), (k == 'sofa', '앉는 0.42 / 등 0.80', '정'),
         (k == 'arm', '앉는 0.42 / 등 0.78', '정'), (k == 'stool', '앉는 0.76', '회'), (k == 'chair', '앉는 0.45 / 등 0.85', '정'), (k == 'staffchair', '앉는 0.45 / 등 0.90', '정'),
         (k == 'bench', '앉는 0.45', '정'), (k == 'ledge', '1.05', '회'), (m == 'counter_champ', '1.08(직원 쪽 0.90)', '회·정'), (m == 'backbar_champ', '아래장 0.90 / 선반 끝 2.10', '정'),
         (L.startswith('둥근 낮은 탁자'), '0.38', '회'), (k == 'side', '0.50', '정'), (L.startswith('둥근 탁자 Ø1.2'), '0.74', '정'), (L.startswith('둥근 탁자 Ø0.6'), '0.55', '정'),
         (k == 'desk', '0.74 / 앞턱 1.05', '정'), (k == 'panel', '2.40', '정'), (k == 'tv', '화면 가운데 1.45 · 1.44×0.81', '정'), (L.startswith('낮은 장'), '0.45', '정'),
         ('서비스장' in L or 'AV장' in L, '0.90', '정'), (L.startswith('보조장'), '0.85', '회'), (k == 'mirror', '1.60', '회'), (k == 'rail', '1.70', '회'), (k == 'locker', '2.00', '회'),
         ('직립 냉장' in L, '1.90', '정'), ('셀러' in L, '0.90 + 위 머신 0.40', '정'), (k == 'counter' or '작업대' in L, '0.90', '정'), (k == 'cart', '0.90', '회'),
         (k == 'bin', '0.90' if '분리수거' in L else '0.60', '정'), (k == 'plant', '1.20' if L.startswith('작은') else '1.40', '정'), (L.startswith('변기'), '0.42', '정'), (L.startswith('세면대'), '0.80(아래 무릎 빈칸 0.65)', '정'),
         (k == 'grab', '0.85' if '벽' in L else '0.70', '정')]
    for c, v, s in T:
        if c: return v, s
    return None, None
ROOMS = collections.OrderedDict([
    ('VIP 라운지', ('M01', '벽 위 M05 · 아래 1.1 m M06', '2.90(우물 3.05) #EFE8DA', 'P01·P02·P03·P04·P08·S05', '1_라운지_천장TV.jpg')),
    ('샴페인·티 바', ('M13(바텐더 자리만 매트 #2B2522)', '벽 #F3EEE6 · 백바 뒤 M17', '2.80 #F3EEE4', 'S01·S02', '2_서쪽_샴페인바.jpg')),
    ('샴페인 바 팬트리', ('a26 팬트리 바닥 그대로', 'a26 그대로', '2.80 a26 그대로', '', '')),
    ('프라이빗 룸 A(6인 식사)', ('M19 + 러그 M20', '위 M21 · 아래 1.1 m M22', '2.70 #2E2A27 + 둘레 띠등', 'P05·S03', '3_동쪽_프라이빗룸_나.jpg')),
    ('프라이빗 룸 B(3인 상담·피팅)', ('M19', '위 M21 · 아래 1.1 m M22', '2.70 #2E2A27 + 둘레 띠등', 'P06·P09·S04', '3_동쪽_프라이빗룸_나.jpg')),
    ('룸 전실', ('M24', '위 M21 · 아래 1.1 m M22', '2.70 #2E2A27', 'P07·S08', '3_동쪽_프라이빗룸_나.jpg')),
    ('프라이빗 룸 팬트리', ('a26 서쪽 팬트리 바닥과 같게', '샴페인 바 팬트리와 같게', '2.80 같게', '', '')),
    ('복도', ('a26 복도 그대로', 'a26 그대로', 'a26 그대로', 'S07', '')),
    ('서쪽 EV 홀', ('a26 그대로', 'a26 그대로', 'a26 그대로', 'S06', '')),
    ('동쪽 EV 홀', ('a26 그대로', 'a26 그대로', 'a26 그대로', 'S06', '')),
    ('장애인 화장실(서)', ('a26 화장실 그대로', 'a26 그대로', 'a26 그대로', '', '')),
    ('장애인 화장실(동)', ('a26 화장실 그대로', 'a26 그대로', 'a26 그대로', '', ''))])
# ---- 글씨·그림 자리: 번호, 곳, 붙는 벽 점(x,y), 보는 쪽, 가운데 높이, 폭×높이 ----
ART = [('P01', '라운지 서쪽 벽(구석 1인 소파 위)', 29.3, 69.8, 'E', 1.70, .75, 1.0), ('P02', '라운지 동쪽 벽(구석 1인 소파 위)', 50.7, 69.8, 'W', 1.70, .75, 1.0),
       ('P05', '룸 A 서쪽 벽, 보조장 위', 72.45, 63.18, 'E', 1.55, .90, .675), ('P06', '룸 B 북쪽 벽, 거울 왼쪽 빈 벽(앞 옷 레일 1.7 m 위로 보이게 높임)', 72.70, 69.0, 'S', 2.05, .45, .60),
       ('P07', '전실 서쪽 벽', 71.0, 67.9, 'E', 1.55, .60, .90), ('S08', '전실 서쪽 벽(소화기 남쪽)', 71.0, 66.05, 'E', 1.50, .40, .60),
       ('S01', '바 입구 남쪽 유리벽, 복도 쪽', 9.05, 63.2, 'E', 1.60, 1.0, None), ('S03', '룸 A 문 남쪽 벽, 전실 쪽(판만 붙임, 못 안 박음)', 72.45, 64.6, 'W', 1.50, .30, None),
       ('S04', '룸 B 문 북쪽 벽, 전실 쪽(판만 붙임)', 72.45, 67.35, 'W', 1.50, .30, None), ('S05', '안내 데스크 뒤 장식벽 가운데', 40.0, 68.95, 'S', 1.75, 2.0, None),
       ('S06', '서쪽 EV 홀 벽(벤치 위)', 29.3, 70.2, 'W', 1.75, .70, .70), ('S06', '동쪽 EV 홀 벽(벤치 위)', 50.7, 70.2, 'E', 1.75, .70, .70),
       ('S07', '라운지 정문 서쪽 유리 칸막이, 복도 쪽(북쪽을 보고 읽어야 화살표가 맞음)', 38.2, 65.6, 'S', 1.50, .50, .75)]
WALL = {'wall': '안쪽 벽(방 재질은 3장). `solid` = 남쪽 막힌 벽(돌) — 4장 유리 줄', 'glass_ext': '바깥 유리 — **a26 것 그대로, 손대지 않음**(자리 확인용)',
        'glass_int': '안쪽 유리 칸막이(#9FB4BF, 불투명도 0.15, 부딪힘 막는 띠 한 줄)', 'door': '5장', 'fold': '접이 방음 칸막이 두께 0.10, 천 M21 — 평소 닫힘'}
from PIL import Image
AR = {n: (lambda s: s[0] / s[1])(Image.open(f'{IMG}/{n}.jpg').size) for n in have}
miss, used = [], set()
use = lambda s: used.update(re.findall(r'\b([MSP]\d\d)\b', s))
rows = []
for i, o in enumerate(O):
    m = omap(o); h, src = height(o)
    if not m: miss.append(f'재질 objs[{i}] {o["label"]}'); continue
    if h is None: miss.append(f'높이 objs[{i}] {o["label"]}')
    use(m); rows.append((o['room'], o['kind'], o['label'], m, h, src, i))
for r in ROOMS.values(): use(' '.join(r))
for a in ART: use(a[0])
for k in WALL.values(): use(k)
use('P08 S02')
for k in J['칸']:
    if k not in ROOMS: miss.append('방 ' + k)
wk = collections.Counter(w['kind'] for w in J['walls'])
miss += ['벽 종류 ' + k for k in wk if k not in WALL]
# 그림 자리가 벽 위인지 · 문·소화기·장식과 안 겹치는지
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
W = unary_union([LineString([w['a'], w['b']]) for w in J['walls'] if w['kind'] in ('wall', 'glass_int')] + [Polygon(p).exterior for p in J['칸'].values()] + [box(*o['box']).exterior for o in O if o['kind'] == 'panel'])
DR = [LineString([w['a'], w['b']]) for w in J['walls'] if w['kind'] == 'door']
art_rows = []
for n, where, x, y, f, hc, w, h in ART:
    if n not in AR: miss.append('파일 ' + n); continue
    h = h or w / AR[n]
    if abs(w / h / AR[n] - 1) > .03: miss.append(f'{n} 비율 그림 {AR[n]:.2f} ≠ 판 {w / h:.2f}')
    seg = LineString([(x, y - w / 2), (x, y + w / 2)] if f in 'EW' else [(x - w / 2, y), (x + w / 2, y)])
    if seg.difference(W.buffer(.011)).length > .01: miss.append(f'{n} 자리가 벽 위 아님 {where}')
    if any(seg.buffer(.01).intersects(d) for d in DR): miss.append(f'{n} 자리가 문과 겹침 {where}')
    for o in O:
        if o['kind'] == 'fire' and box(*o['box']).buffer(.05).intersects(seg): miss.append(f'{n} 자리가 소화기와 겹침')
    art_rows.append((n, where, f'({x:.2f}, {y:.2f})', f, f'{hc:.2f}', f'{w:.2f}×{h:.2f}'))
nofile = sorted(used - have); unused = sorted(have - used)
area = {k: Polygon(v).area for k, v in J['칸'].items()}
cnt = collections.Counter(o['kind'] for o in O); furn = [o for o in O if o['kind'] not in ('zone',) + FIRE]; nz = cnt['zone']; nf = sum(cnt[k] for k in FIRE)
gseat = sum(J['자리'][k] for k in ('VIP 라운지', '샴페인·티 바', '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)'))
S_, D_ = len(J['소방']['S']), len(J['소방']['D'])
u = F['units20']; us = collections.Counter(x[1] for x in u); oldseat = sum(x[7] for x in u)
stone = J['유리원칙']['막힘']; gl = J['유리원칙']['유리']

out = []; P = out.append
P('# 17층 VIP 층 — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)')
P(f'> `{IN}넘김_만들기.py`가 도면 v3i json과 a26 자료에서 자동으로 뽑음. 도안팀 v3h 88점 합격 → 지적 H1~H4·H6 고친 판 = v3i(검사 0건).')
P('\n## 0. 무엇을 만드나 (한 줄)')
P(f'지금 게임 **a26의 17층 방 안을 도면 v3i 그대로 새로 만든다** — 서쪽 샴페인·티 바 {J["자리"]["샴페인·티 바"]}석 + 가운데 VIP 라운지 {J["자리"]["VIP 라운지"]}석(천장 TV {len(J["천장TV"])}대) + 동쪽 예약 룸 A·B + 전실 + 팬트리 2 + 장애인 화장실 2. 건물 껍데기·유리·코어(계단·EV·화장실)는 그대로. **사람 0명. 다른 층 수정 0.**')
P('\n## 1. 읽을 파일 (이 순서)')
P('| 순서 | 파일 | 무엇 |\n|---|---|---|')
P(f'| 1 | `{IN}도면/_보관/17F_v3i_나_안.json` | **원본 도면.** objs {len(O)}줄(가구 {len(furn)} + 비울 자리 {nz} + 소방 {nf}) · walls {len(J["walls"])}줄 · aisles(비워 둘 길) {len(J["aisles"])}곳 · 칸(방 다각형) {len(J["칸"])} · 천장TV {len(J["천장TV"])} · 우물천장 {len(J["우물천장"])} · 설비(카운터 속 기계 줄) {len(J["설비"])} · 소방(S {S_}·D {D_}) |')
P(f'| 2 | `{IN}도면/_보관/17F_v3i_나_전체.png` | 도면 그림 전체 |')
for f, t in (('서쪽바', '서쪽 바 남쪽 확대(오른쪽 v3i가 맞는 것)'), ('라운지러그', '러그·TV 장식장 확대(오른쪽)'), ('버틀러냉장고', '버틀러 냉장고 문(오른쪽)'), ('보조출구벤치', '복도 벤치(오른쪽)')): P(f'| 2 | `{IN}도면/_보관/17F_v3i_{f}_전후.png` | {t} |')
P(f'| 3 | `{G}src/layout20/floor-17F.json` | 지금 17층 원본(바깥 판 `plate`·코어 `cores`는 여기 것 그대로 씀) |')
P(f'| 4 | `{IN}00_최종결정.md` | 광수 결정 원본 |')
P(f'| 5 | `{IN}재질글씨그림/목록.md` | 재질 M·글씨 S·그림 P 설명({len(have)}장, 같은 폴더) |')
P(f'| 6 | `{IN}진행자_결과.md` 3-0-1~3-0-4, 3-B, 3-9 | 천장·조명·TV 움직임·작은 물건 목록. **자리·크기가 json과 다르면 json이 맞음**(옛 회의 숫자: 바 14석·룸 B 천장 TV·룸 A 탁자 Ø1.4 등은 버림) |')
P(f'| 7 | `{G}05_KnowHow.md` 5~8장 | 게임 규칙(번호·보호 대상·LOD·폰 성능), 17층 팩 조립법 |')
P('\n**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** 17층 바닥 %.1f m, 층고 %.1f m. objs 모양 = `box`[x1,y1,x2,y2] / `c`+`r`(원) / `pts`(다각형). `face` = 앉은 사람·기계 앞면이 보는 쪽.' % (F['h'], F['rise']))
P('\n## 2. 지금 게임(a26) 17층 ↔ v3i — 새로 만들기냐 고치기냐')
P('| 것 | 지금 a26 | v3i | 일 |\n|---|---|---|---|')
P(f'| 바깥 판·코어 {len(F["cores"])}칸·높이 | `plate`·`cores` | 같음 | **그대로** |')
P(f'| 가운데 라운지(17F-05) | 마주 보는 소파 묶음 {us["suite"]}개 + 안내대 {us["info"]} | 곡선 소파 3묶음·천장 TV·벽 TV 2·창가 1인 {sum(1 for o in O if o.get("mat") == "arm_win")}·데스크, {J["자리"]["VIP 라운지"]}석 | **가구 전부 새로** |')
P(f'| 서쪽 끝(17F-07) | 직원 팬트리·창고(선반 {us["rack"]}, 손님 자리 0) | 샴페인·티 바 13석 + 북쪽 바 팬트리 | **새로**(쓰임이 바뀜) |')
P(f'| 동쪽 끝(17F-08) | 전망 바(바 1 + 높은 탁자 {us["high"]}, {sum(x[7] for x in u if x[0] == "17F-08")}석) | 전실 + 룸 A 6인 + 룸 B 3인 + 버틀러 팬트리 | **새로**(쓰임이 바뀜) |')
P(f'| 장애인·가족 화장실 | 동쪽 {sum(1 for z in F["zones"] if z[0] == "wc")}곳(17F-04) | 서·동 2곳, x = 40 기준 좌우 대칭(문 x 29.45~30.45 / 49.55~50.55) | 동쪽 고치기 + **서쪽 새로** |')
P(f'| 방 안 문 | {sum(1 for d in F["doors"] if d[5] != "core")}곳 | {sum(1 for w in J["walls"] if w["kind"] == "door" and not w.get("core"))}곳(5장) | **새로** |')
P(f'| 소방 `safety18` | {len(F["safety18"])}건 | 스프링클러 {S_} · 감지기 {D_} · 피난구 유도등 {cnt["exitsign"]} · 통로 유도등 {cnt["guide"]} · 소화기·소화전 {cnt["fire"]} | **새로**(한 그물로) |')
P(f'| 남쪽 유리 | 코드상 x 4~{PRIV} 투명, {PRIV}~76 안쪽이 막힌 판 | 막힌 벽 x {stone[0][0]:g}~{stone[0][1]:g} · {stone[1][0]:g}~{stone[1][1]:g}, 투명 {gl[0]:g}~{gl[1]:g}({gl[1] - gl[0]:g} m) | **방 안쪽에 막힌 판만 덧댐**(4장), 유리·창밖 코드는 그대로 |')
P(f'| 복도·EV 홀 | 바닥·벽·천장 있음 | 복도 벤치 {sum(1 for o in O if o["room"] == "복도" and o["kind"] == "bench")}·화분, EV 홀 벤치·분리수거함 | 가구만 새로 |')
P(f'| 손님 자리 합 | {oldseat}석(units20 합) | {gseat}석 | |')
P('\n→ **고치기가 아니라 "껍데기는 두고 방 안은 새로 만들기"**. 도안팀 H5: 지금 `floor-17F.json`은 옛 구획이므로 zones·doors·safety18·units20·support20을 v3i에 맞춰 같이 바꿈. 있는 방 ID(17F-04·05·07·08)는 번호 그대로 이름·모양만 바꾸고, 새 칸(룸 A·B·전실·팬트리·서쪽 화장실)은 **끝에 새 번호로 추가**(다시 매기지 않음). 옛 가구(units20·support20·niches20)는 17층 것만 끔. 게임이 읽는 것은 `%spacks/floor-17F.js`라 이 파일도 같은 내용으로 맞춤(지금은 json과 똑같음).' % G)
P('\n## 3. 방 — 바닥·벽·천장')
P('| 방 | 넓이 ㎡ | 자리 | 바닥 | 벽 | 천장 높이 m·색 | 글씨·그림 | 분위기 참고 |\n|---|---|---|---|---|---|---|---|')
for k, (fl, wl, ce, sg, mood) in ROOMS.items():
    seat = J['자리'].get(k, ''); P(f'| {k} | {area[k]:.1f} | {seat or ""} | {fl} | {wl} | {ce} | {sg} | {"`" + IN + mood + "`" if mood else ""} |')
P(f'EV 홀 벤치 자리 {J["자리"]["EV 홀"]}석·복도 {J["자리"]["복도"]}석·전실 {J["자리"]["룸 전실"]}석은 대기 자리라 손님 {gseat}석에 안 셈. 조명은 빛나는 재질로만(진짜 조명 추가 0): 라운지·룸 2700K, 바 3000K, 바 천장 유리 공 펜던트 3(Ø0.3), 룸 A 탁자 위 납작 놋쇠 펜던트 1(Ø0.6).')
P('\n## 4. 벽·유리')
P('| walls kind | 줄 | 만들 것 |\n|---|---|---|')
for k, n in wk.items(): P(f'| {k} | {n} | {WALL[k]} |')
P(f'- **막힌 벽(광수 유리 원칙)**: x {stone[0][0]:g}~{stone[0][1]:g}와 {stone[1][0]:g}~{stone[1][1]:g}, y 62.6. 유리는 그대로 두고 **방 안쪽에 불투명 판**(높이 바닥~천장)을 세움. 이미 막혀 있는 {PRIV}~76은 겹쳐 만들지 않음. 안쪽 색: 바 #F3EEE6, 복도 a26 벽색, 룸 A는 M21/M22.')
P('- 뱅킷·진열 띠·룸 A 보조장은 json **앞면 좌표가 기준**. 판 두께(0.08 m 안쪽)는 가구 뒤로 숨기고 가구를 앞으로 밀지 않음.')
P(f'- 창밖·배경·유리 코드(`{G}src/engine.js`의 ANS17, `{G}packs/building.js`, 원경 그림)는 **손대지 않음** — 원경 patch4가 곧 얹힘. 같은 파일을 꼭 고쳐야 하면 고치지 말고 보고.')
P('\n## 5. 문')
P('| 문 | 도면 a → b | 여는 법 |\n|---|---|---|')
for w in J['walls']:
    if w['kind'] != 'door': continue
    how = '코어 문 — a26 그대로' if w.get('core') else ('양여닫이' if w.get('sv') else '미닫이') + (f", 문짝은 {dict(N='북', S='남', E='동', W='서')[w['pocket']]}쪽 벽 속" if w.get('pocket') else '') + (' · 열리는 쪽 남(복도)' if w.get('sv') == [0, -1] else '') + (' · 불나면 자동으로 열림' if w.get('failsafe') else '') + (' · 피난 문' if w.get('exit') else '')
    P(f"| {w['label'].split('(')[0].split(' — ')[0].strip()} | ({w['a'][0]}, {w['a'][1]}) → ({w['b'][0]}, {w['b'][1]}) | {how} |")
P('\n## 6. 가구 → 재질 그림 대응표 (json `objs` 번호는 0부터)')
P('높이 출처: json = 도면, 회 = 진행자_결과.md, 정 = 이 넘김에서 흔한 치수로 정함(±5 cm 바꿔도 됨). "곱함" = 그림에 색을 곱해 맞춤.')
P('| 방 | 종류 | 가구 | objs 번호 | 개수 | 높이 m | 출처 | 붙일 것 |\n|---|---|---|---|---|---|---|---|')
grp = collections.OrderedDict()
for r, k, L, m, h, s, i in rows: grp.setdefault((r, k, L, m, h, s), []).append(i)
for (r, k, L, m, h, s), ids in grp.items(): P(f'| {r} | {k} | {L} | {",".join(map(str, ids))} | {len(ids)} | {h} | {s} | {m} |')
P('\n**카운터 속 기계 줄(`설비`)** — 앞면 줄눈만 나누고 상자는 하나로:')
P('| 줄 | x 범위 | 기계(폭 m) | 상판 위 |\n|---|---|---|---|')
for k, v in J['설비'].items(): P(f"| {k} | {v['host'][0]}~{v['host'][1]} | {' / '.join(f'{a} {b}' for a, b, _ in v['items'])} | {' / '.join(a for a, *_ in v.get('top', [])) or '-'} |")
P('\n## 7. 글씨·그림 붙일 자리 (벽에 딱 붙임, 거울상 금지)')
P('| 그림 | 곳 | 도면 (x, y) | 보는 쪽 | 가운데 높이 m | 폭×높이 m |\n|---|---|---|---|---|---|')
for r in art_rows: P('| ' + ' | '.join(r) + ' |')
P('| S02 | 메뉴판 — 바 카운터 손님 쪽 1장(x 7.05, y 66.72) + 바 둥근 탁자 3개에 1장씩, 눕힘 | - | 위 | 상판 | 0.20×0.30 |')
P(f'| P03·P04 | 라운지 벽걸이 TV 서·동 화면 | objs {",".join(str(i) for i, o in enumerate(O) if o["kind"] == "tv")} | E·W | 1.45 | 1.44×0.81 |')
P(f'| P08 | 천장 TV {len(J["천장TV"])}대 화면(같은 그림) | x {" · ".join(str(t["c"][0]) for t in J["천장TV"])}, y {J["천장TV"][0]["screen"][1]} | S | {J["천장TV"][0]["center_h"]} | 1.44×0.81 |')
P('| P09 | 룸 B 3면 거울 가운데 43형 | objs %d | S | 1.45 | 0.95×0.535 |' % next(i for i, o in enumerate(O) if o['kind'] == 'mirror'))
P('\n**천장 TV**: 화면 아래끝 %.3f m, 뚜껑 1.6×0.9 m(천장), 바로 밑 허리 장식장 0.78 m. 내려오는 데 게임 10초(뚜껑 1.5 → 뒤집힘 4 → 내려옴 3 → 켜짐 1.5), 불나면 올라감, 시계는 `SIM.now()`. **처음 보이는 모습 = 내려와 켜진 상태.**' % J['천장TV'][0]['screen_h'][0])
P('\n## 8. 재질 그림 쓸 때 조심')
P('- 둥근 러그 M02·M03·M04·M20은 정사각 그림 안에 원이 있고 둘레는 갈색·그림자 → **원판 UV를 그림 가운데, 반지름 0.41(M20은 0.44)**로 잘라 갈색 테가 안 보이게.')
P('- 크기는 그림 원래 비율대로(늘리지 않음): ' + ', '.join(f'{n} {AR[n]:.2f}:1' for n in ('S01', 'S03', 'S05', 'P08')) + ' — 목록.md에 적힌 비율(3:1·2:1)과 실제 파일이 다름.')
P('- M05·M06·M21·M22·M18은 한 장 = 약 1 m, M01·M13은 한 장 = 약 1.2 m, M07은 한 장 = 1.6 m(네모 4×4), M24는 줄이 남북으로 가게(크기는 이 넘김에서 정함 — 이상하면 바꿔도 됨).')
P('- 아틀라스 한 장(2048×2048 이하), 재질 칸 ≤ 512 px, 글씨 칸 ≤ 512 px. 그림 원본(1024~1400 px)을 그대로 싣지 않음.')
P('\n## 9. 지킬 것')
P('- **사람 0명**(손님·직원·창밖 실루엣 모두). **다른 층 수정 0**, 공용 엔진(`%ssrc/lift18.js`, `%scinema/service.js`) 수정 0. 공용 파일(`%scinema/section12.js`, `%scinema/decor13.js`, `%sretail/upper.js`)은 17층 분기만.' % ((G,) * 5))
P('- 광수 결정이라 바꾸지 않음: 바 13석(서쪽 선반 3·카운터 4·뱅킷 6) · 뱅킷 6석 + 둥근 탁자 3 · TV 아래 허리 장식장 · 라운지 45석 · 유리 원칙 · 두 번째 비상문·창가 놋쇠 가로대·덤웨이터 없음.')
P('- **시작 판 = a26에 원경 patch4까지 얹은 것**(아직 안 얹혔으면 먼저 물어봄). patch와 안 부딪치게 17층 것은 되도록 새 파일 하나(16층 `%sretail/deck25.js` 방식)와 17층 팩에 담고, 공용 파일은 부르는 줄만 넣음.' % G)
P('- 비워 둘 길 aisles %d곳 안에 가구 0. 보조 출구 2곳 정면 2.05 m 곧게. EV 문 앞 2.2 m 비움.' % len(J['aisles']))
P('- 버틀러 냉장고 문은 **북쪽 경첩**(71.70, 71.50), 90° 열린 자리까지 비움. 바 탁자는 다리 4개 금지(가운데 기둥 하나).')
P('- 진짜 브랜드·로고 없음(바 이름 = 가상 CLAIRVELLE). 진짜 거울 반사·유리 굴절·동영상 화면 금지.')
P('- 천장 보 자리는 자료가 없어 확인 안 됨 → 보를 새로 그리지 않음. 도면과 안 맞는 곳을 찾으면 마음대로 옮기지 말고 보고.')
P(f'- **폰 한도(세로 390×844): 층 화면 그리기 ≤ 40회·삼각형 ≤ 50,000 — 바깥(창밖·건물) 그리기까지 합쳐서** 셈(앱 화면의 숫자는 바깥을 빼고 세므로 쓰지 말고 WebGL 호출을 직접 셈). 30fps 이상. 지금 값(원경 patch3 실측, 바깥 포함): 라운지 안 20회·9,243△, **층 보기 98회·237,104△(이미 넘음)**. 층 보기는 옛 17층 가구를 끈 뒤 다시 재고, 그래도 넘으면 "17층 것 / 바깥 것"을 나눠 표로 보고(바깥은 고치지 않음).')
ci = collections.Counter(o['label'].split('(')[0] for o in furn)
P(f'- 같은 모양은 묶어 그림(InstancedMesh): 벤치 {cnt["bench"]} · 1인 의자 {cnt["arm"]} · 화분 {cnt["plant"]} · 바 의자 {cnt["stool"]} · 식사 의자 {cnt["chair"]} · 작은 탁자 {cnt["side"]}. 소방 {S_ + D_ + nf}개는 한 그물. 병·잔은 멀리서(LOD) 안 그림.')
P('- 첫 빌드 즉시 + 20분마다 중간본 zip. 글 끝마다 "진행 ○○%(지금 하는 일)". 바꾼 파일 목록과 sha256을 같이.')
P('\n## 10. 통과 검사표 (끝났다고 하기 전에 전부, 숫자를 적어 보고)')
P('| # | 검사 | 통과 기준 |\n|---|---|---|')
c2 = collections.Counter(o['kind'] for o in furn)
T = ['콘솔 오류 | 0, 17층 들어가기·나가기 3번', '가구 개수 | ' + ', '.join(f'{k} {n}' for k, n in sorted(c2.items())) + f' (합 {len(furn)})',
     f'손님 자리 | {gseat}석 = 라운지 {J["자리"]["VIP 라운지"]} + 바 {J["자리"]["샴페인·티 바"]} + 룸 A {J["자리"]["프라이빗 룸 A(6인 식사)"]} + 룸 B {J["자리"]["프라이빗 룸 B(3인 상담·피팅)"]}', '사람 | 0명(창밖 실루엣까지)',
     '가구 자리 | json과 가운데 차이 ≤ 5 cm, 크기 차이 ≤ 5 cm', f'비워 둘 길 | aisles {len(J["aisles"])}곳 안 가구 0(각 줄 `skip_label`은 뺌), 가구끼리·벽과 겹침 0',
     '서쪽 바 | 진열 띠 y 62.60~62.75·높이 1.35~2.4, 건물 밖으로 나간 부분 0 / 탁자 0.72 m 외기둥 3 / 뱅킷 양 끝 마감 판 2', '러그 | Ø3.2 3장, TV 장식장과 안 겹침(틈 0.05 m)',
     f'천장 TV | {len(J["천장TV"])}대, 화면 아래끝 {J["천장TV"][0]["screen_h"][0]} m, 장식장 1.80×0.65×0.78 바로 밑, 오르내림 됨', '버틀러 냉장고 | 북쪽 경첩, 90° 열려도 벽·가구 안 닿음',
     f'유리 | 남쪽 x {gl[0]:g}~{gl[1]:g}만 밖이 보임, 양 끝 막힘 / 창밖 모습·바깥 유리 전과 같음', f'소방 | S {S_} · D {D_} · 피난구 유도등 {cnt["exitsign"]} · 통로 유도등 {cnt["guide"]} · 소화기·소화전 {cnt["fire"]}',
     f'글씨·그림 | 7장 표 자리 전부, 글자 똑바로(거울상·잘림 0), {len(have)}장 다 쓰임', '다른 층 | 1~16층·지하·옥상 사진 전후 같음, 바뀐 파일 목록에 다른 층 자료 0',
     '폰 한도 | 라운지·바·룸 A·복도 안 4곳 + 층 보기, 바깥 포함 ≤ 40회·≤ 50,000△ (넘으면 나눠서 표)', '사진 | 방마다 1장 + 위에서 본 17층 전체 1장 + 폰 세로 3장, 분위기 참고 그림과 나란히']
for i, t in enumerate(T, 1): P(f'| {i} | {t} |')
P('\n## 부록 A. 그림이 없는 것 (새로 뽑지 않음 — 이렇게 대신함)')
P('| 없는 그림 | 대신 |\n|---|---|')
for t in ['스테인리스 재질(팬트리·카운터 속) | 단색 #A9ADB0', '기계 앞면(에스프레소·쇼케이스·제빙기·냉장고·와인 셀러·잔 세척기) | 상자 + 손잡이·줄눈 3D', '진열 띠 속 병 | 라벨 없는 병 3D 인스턴스',
          '17층용 화장실·계단 문패 | a26에 있는 표지 그대로(서쪽 장애인 화장실은 동쪽 것을 좌우 대칭 자리에 복사)', '복도·EV 홀·화장실·팬트리 바닥과 벽 | a26 그대로', '올리브 소파·캐러멜 의자·아이보리 의자 천 | M10·M11·M23에 색 곱함', '천장 | 단색(3장 표)']: P(f'| {t} |')
P(f'\n`{IN}4_동쪽_서재바_가.jpg`와 `{IN}6_밤전체_가.jpg`는 **안 뽑힌 (가)안 그림이라 쓰지 않음**. `{IN}5_밤전체_나.jpg`는 밤 느낌 참고만.')
text = '\n'.join(out)
paths = sorted(set(re.findall(r'`(lab/[^`]+)`', text))); badp = [p for p in paths if not os.path.exists(os.path.join(ROOT, p))]
P('\n## 부록 B. 자동 점검')
P(f'- 도면 {CK["한줄"].split("→")[-1].strip()} · 적힌 경로 {len(paths)}개 중 없는 것 {len(badp)} {badp or ""}')
P(f'- 그림 파일 {len(have)}장 · 이 문서가 쓰는 것 {len(used)} · 파일 없음 {len(nofile)} {nofile or ""} · 안 쓰는 그림 {len(unused)} {unused or ""}')
P(f'- 대응 못 한 가구·방·벽·그림 자리: {len(miss)} {miss or ""}')
open(H + '/ChatGPT_넘김.md', 'w').write('\n'.join(out) + '\n')
print('objs', len(O), '가구', len(furn), '| 대응 못 함', miss, '| 파일 없음', nofile, '| 안 씀', unused, '| 경로', len(paths), '없는 것', badp)
sys.exit(1 if miss or nofile or badp or '문제 합계 0' not in CK['한줄'] else 0)
