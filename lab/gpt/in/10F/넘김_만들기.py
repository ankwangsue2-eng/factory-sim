#!/usr/bin/env python3
"""10층 ChatGPT 넘김 꾸러미 — 도면 v3 json의 모든 가구·벽·문을 그림에 대응(14층 넘김_만들기.py와 같은 꼴). 대응 못 한 것·없는 파일이 있으면 1로 끝남.
쓰는 법: python3 lab/gpt/in/10F/넘김_만들기.py → ChatGPT_넘김.md"""
import json, os, re, sys, math
from collections import OrderedDict, Counter
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../../../..'); G = 'lab/gpt/a26/'; IN = 'lab/gpt/in/10F/'
J = json.load(open(H + '/도면/10F_v3_안.json')); F = json.load(open(f'{ROOT}/{G}src/layout20/floor-10F.json')); CK = json.load(open(H + '/도면/10F_v3_검사결과.json'))
NEED = set(re.findall(r'^\| ([SGTD]\d\d) \|', open(H + '/재질글씨그림/필요목록.md').read(), re.M)); miss, u15, u17, un, _a = [], set(), set(), set(), {}
O, W = J['objs'], J['walls']
def use(f, n):
    (u15 if f == '15F' else u17).add(n)
    if not os.path.exists(f'{ROOT}/lab/gpt/in/{f}/재질글씨그림/{n}.jpg'): miss.append(f'파일 없음 {f}/{n}')
    return f'**{f}/{n}**'
def mul(f, n, hx):
    s = use(f, n)
    if (f, n) not in _a: _a[f, n] = Image.open(f'{ROOT}/lab/gpt/in/{f}/재질글씨그림/{n}.jpg').convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0))
    q = [int(hx[i:i + 2], 16) / a for i, a in zip((1, 3, 5), _a[f, n])]
    if max(q) > 1.12: miss.append(f'{f}/{n}로 {hx} 못 만듦({max(q):.2f})')
    return f'{s} 그대로' if all(abs(v - 1) <= .09 for v in q) else f'{s} × #' + ''.join(f'{min(255, round(v * 255)):02X}' for v in q) + f'(→ {hx})'
def new(n):
    un.add(n)
    if n not in NEED: miss.append('필요목록에 없음 ' + n)
    return f'**새 {n}**'
def wood(c):      # 밝은 색은 더 밝은 바탕 그림으로(곱하면 어두워지기만 함)
    for n in ('M12', 'M11', 'M17'):
        k = len(miss); was = n in u15; s = mul('15F', n, c)
        if len(miss) == k: return s
        if n != 'M17':
            del miss[k:]
            if not was: u15.discard(n)
    return s
cloth = lambda c: mul('17F', 'M21', c); steel = lambda: use('15F', 'M24'); dark = '#2B2D30'
GD = {'페이지': 'G01', '아트': 'G02', '보리': 'G04', '꼬리': 'G05', '율솔': 'G07'}
TP = {'페이지': 'T01', '아트': 'T02', '보리': 'T03', '꼬리': 'T03'}
key = lambda o, d: next((v for k, v in d.items() if o['room'].startswith(k)), None)
def board(o):
    w = o.get('what') or o['label']; g = key(o, GD)
    if any(k in w for k in ('인형', '키링', '컵', '파티')): g = 'G03'
    if any(k in w for k in ('이동장', '방석')): g = 'G06'
    if o['room'].startswith('보리') and any(k in w for k in ('장난감', '산책', '배변패드')): g = 'G05' if '배변' not in w else 'G04'
    if o['room'].startswith('꼬리') and any(k in w for k in ('간식', '영양제', '예약')): g = 'G04'
    if any(k in w for k in ('수건', '드라이어', '미용 도구', '샴푸', '빗')): g = 'G08'
    if g is None: miss.append('진열판 못 정함 ' + o['label'])
    return new(g)
def omap(o):
    k, L, R, c = o['kind'], o['label'], o['room'], o['col']
    if o.get('src') == 'lounge24': return 'a26 창가 라운지 그대로(`lounge24` 자료, 새로 만들지 않음)'
    if o.get('src') == 'wc13': return f'a26 화장실 그대로(`{G}cinema/wc13.js`, 새로 만들지 않음)'
    if o.get('fix') and k in ('toilet', 'grab', 'sink', 'turn', 'sign'): return '만들지 않음 — 비워 둘 자리' if k == 'turn' else 'a26 장애인 화장실 기구 모양, 자리만 json대로'
    if k in ('wheel', 'turn', 'cart'): return '만들지 않음 — 비워 둘 자리(바닥 휠체어 그림은 a26 것)' if k == 'wheel' else '만들지 않음 — 비워 둘 자리'
    if k == 'shelf' or k == 'case' and o.get('mod') == 'shelf': return f'앞면 {board(o)} 1장 · 옆·위 {wood(c)}'
    if k == 'case': return f'상자 하나 · {wood(c)}'
    if k == 'bookw': return f'앞면 {new("G01")} · 옆·위 {wood(c)}'
    if k == 'slim': return f'앞면 {new("G10")} · 옆 {wood(c)}'
    if k == 'gui': return f'앞면 {new("G11")} 그림판 + 3칸에 1대만 기타 간단 3D(≤ 160△) · 옆 {wood(c)}'
    if k in ('isle', 'flat'): return f'윗면 {new(key(o, TP))} · 옆면 네 쪽 {wood(c)}' + (' + 양 긴 쪽에 ' + board(o) + ' 아래 절반' if k == 'isle' else ' · 낮은 상품 상자 6')
    if k == 'window': return f'상판·받침 {wood(c)} · 위에 모형 1(책 더미·큰 인형·강아지 집, ≤ 120△)'
    if k == 'count': return f'몸통 {wood(c)} · 상판 {use("15F", "M18")} · 계산기 1(간단 3D) · 낮은 칸 0.75'
    if k == 'rack': return f'앞면 {new("G09")} · 기둥 {steel()}'
    if k == 'meshdoor': return f'철망 = 가는 격자 판 1장(반투명, 단색 {c}) · 틀 {steel()}'
    if k in ('bench3', 'bench2'): return f'나무 {mul("15F", "M11", c)} · 방석 {use("15F", "M15")}'
    if k == 'banq': return f'앉는 판·등 {cloth(c)}(닦이는 천) · 밑판 {dark}'
    if k == 'sofa2': return f'천 {cloth(c)} · 밑판 {dark}'
    if k == 'chair': return f'좌판·등 단색 {c} · 다리 {dark}'
    if k in ('table', 'table_r'): return f'상판 {mul("15F", "M11", c)} · 가운데 기둥 {dark}(휠체어 탁자는 모서리 다리 금지)'
    if k == 'recy': return f'몸통 단색 {c} · 앞 띠 {use("15F", "S20")}'
    if k == 'plant': return '화분 모형(a26 것 재사용)'
    if k == 'capsule': return f'앞면 {new("D02")} · 옆 단색 {c}'
    if k == 'cage': return f'앞면 {new("D01")} · 옆 단색 {c}'
    if k == 'gpart': return '유리 한 겹 #BCC6C4 불투명도 0.12 · 틀 #A88B5E, 바닥~천장 3.2 m'
    if k == 'tub': return f'{steel()} · 둥근 통 파임·물 꼭지, 위 배기 덮개'
    if k == 'drain': return f'바닥 홈 = 어두운 띠 1장 {c}'
    if k == 'gtable': return f'상판 {use("15F", "M23")} · 외다리·받침 {steel()} · 안전 줄 걸이 봉 1'
    if k == 'piano': return f'{wood(c)} · 흰 건반 띠(단색 판 1장)'
    if k == 'gate': return f'낮은 문 단색 {c}'
    if k in ('bin', 'binroom'): return f'단색 {c}, 앞면 글자 "{"배변 봉투·손 소독" if k == "bin" else "배변·털 쓰레기"}" = 게임 글자 함수'
    if k == 'work': return f'상판 {wood(c)} · 다리 {dark}'
    if k == 'sink': return f'{steel()} · 볼 파임·수전' if '정수기' not in L else f'아래 장 {use("15F", "M17")} · 상판 {use("15F", "M18")} · 정수기 앞 {use("15F", "D13")}'
    if k in ('cook', 'hood', 'cold'): return f'{steel()} 금속(roughness 0.4·metalness 0.85)'
    if k == 'kiosk': return f'세로 화면 = {new("S01")}(빛나는 재질) · 몸통 {dark}'
    if k == 'shopsign': return f'**a26 간판 그대로** — `{G}retail/logos20/`(retail20 `logo`), 새로 만들지 않음'
    if k == 'hangsign': return '천장에 매단 얇은 판 양면, 글자 = 게임 글자 함수(json label의 매장 이름 + 화살표 도형)'
    if k == 'fframe': return f'고정 틀·방화 유리벽: 단색 {c}, 유리는 한 겹'
    if k == 'sign': return new('S01') if '층 안내판' in L else new('S02') if '예방접종' in L else new('S03') if '목줄' in L else new('S05' if 'W1' in L else 'S06')
    if k == 'exitsign': return '초록 피난구 유도등(a26 것 재사용)'
    if k == 'guide': return '통로 유도등(a26 것 재사용), 화살 = json `dir`'
    if k in ('fire', 'ext'): return '소화전함 벽 매립(a26 것 재사용)' if k == 'fire' else ('노랑 띠 주방용' if o.get('tag') == 'K' else '빨강') + ' 소화기 벽 걸이(a26 것 재사용)'
    miss.append(f'대응 없음 {k} {L}'); return '?'
def rng(v):
    r, i = [], 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[j + 1] == v[j] + 1: j += 1
        r.append(str(v[i]) if i == j else f'{v[i]}~{v[j]}'); i = j + 1
    return ','.join(r)
BUILD = [o for o in O if not o.get('src') and not o.get('fix') and not o.get('mark') and o['kind'] not in ('exitsign', 'guide', 'fire', 'ext', 'shopsign')]
cnt = Counter(o['kind'] for o in BUILD); DR = [w for w in W if w['kind'] == 'door']
gr = OrderedDict()
for i, o in enumerate(O):
    lb = o['label'].split(' — ')[0]; gr.setdefault((o['room'], o['kind'], lb, omap(o)), []).append(i)
T_ = {k: len(J['소방'][k]) for k in ('S', 'D', '비상조명', '시각경보기')}; V = CK['값']; nf = V['소방 개수']
# 벽 로고(retail20 wall)가 새 가구에 가리나
WL = []
for r in F['retail20']:
    if 'wall' not in r: continue
    x, y, z, w, h, a = r['wall']; hits = [o['h'] for o in O if o['box'][0] - .3 < x < o['box'][2] + .3 and o['box'][1] - .3 < y < o['box'][3] + .3 and o['h'] > z - h / 2 and o['kind'] not in ('shopsign', 'hangsign', 'gpart') and not o.get('mark')]
    WL.append((r['id'], r['name'], (x, y), z, w, h, max(hits) if hits else None))
SW = {'N': '북', 'S': '남', 'E': '동', 'W': '서'}
def dsay(w):
    if w['typ'] == 'bridge': return '평소 천장 속(보이는 것은 상자·레일뿐)'
    if w.get('swing'): return ('양여닫이' if w['double'] else '여닫이') + f' · {SW[w["swing"]]}쪽으로 · 경첩 = ' + ('양쪽' if w['double'] else ('아래/왼쪽 끝' if w['hinge'] == 'a' else '위/오른쪽 끝'))
    if w['typ'] == 'auto': return f'미닫이, 문짝 {w["문짝"]:.2f} m × ' + ('4(두 겹)' if w.get('겹침') == 2 else '2') + ', 실내 쪽 레일'
    if w.get('pocket'): return f'미닫이, 문짝은 {SW[w["pocket"]]}쪽으로'
    return '떼는 판(안 돎)' if w['typ'] == 'pipe' else '문짝 없음(영업 중 트임)'
ROOMMAT = [('페이지뜰(서점)', wood('#C9B496'), mul('15F', 'M08', '#EEEBE5'), '3500K', 'R01'), ('아트박스(문구)', wood('#C9B496'), mul('15F', 'M08', '#EEEBE5'), '4000K', ''), ('율솔마루(취미·악기)', wood('#C9B496'), wood('#584335') + ' 세로 살', '3500K', 'R02'),
           ('보리꼬순(반려동물 용품)', mul('15F', 'M07', '#CFC3AE'), mul('15F', 'M08', '#EEEBE5'), '3500K', 'R03'), ('꼬리구름 펫라운지(용품·미용)', mul('15F', 'M07', '#CFC3AE'), '매장 ' + mul('15F', 'M08', '#EEEBE5') + ' · 미용실 1.8 m까지 ' + use('15F', 'M19'), '3500K / 미용실 4000K', 'R03'),
           ('포옹정원(반려동물 카페)', mul('15F', 'M07', '#CFC3AE'), mul('15F', 'M08', '#EEEBE5'), '3000K', ''), ('카페 주방', mul('15F', 'M18', '#9C9A95'), use('15F', 'M17'), '4000K', ''),
           ('직원 뒷방·창고 3·짧은 휴게 2', mul('15F', 'M07', '#BDB8AE'), mul('15F', 'M08', '#EEEBE5'), '4000K', ''), ('손님 복도·EV 홀·화장실·계단·창가 라운지', 'a26 그대로', 'a26 그대로', 'a26 그대로', '')]
FX = J['칸']; b = lambda o: o['box']; at = lambda s: next(o for o in O if s in o['label'])
def pos(o, f):
    x0, y0, x1, y1 = b(o); return {'E': (x0, (y0 + y1) / 2), 'W': (x1, (y0 + y1) / 2), 'N': ((x0 + x1) / 2, y0), 'S': ((x0 + x1) / 2, y1)}[f]
SG = [('S01', '서쪽 EV 홀 벽(벤치 위)', (29.3, 72.5), 'W', 1.75, '1.20×0.60'), ('S01', '동쪽 EV 홀 벽(벤치 위)', (50.7, 72.5), 'E', 1.75, '1.20×0.60'), ('S02', '포옹정원 문 동쪽 유리, 복도 쪽', (50.4, 65.4), 'S', 1.5, '0.50×0.50'), ('S03', '포옹정원 동쪽 벽', (50.7, 69.7), 'W', 1.5, '0.80×0.40'),
      ('S04', '포옹정원 계산대 뒤 벽(주방 문 동쪽)', (50.14, 74.46), 'S', 1.95, '1.00×0.56'), ('S05', '계단 W1 부속실 문 위', (8.0, 25.0), 'E', 2.75, '1.00×0.50'), ('S06', '계단 E1 부속실 문 위', (72.0, 25.0), 'W', 2.75, '1.00×0.50'), ('S07', '꼬리구름 미용실 유리 벽, 벤치 위', (70.65, 55.57), 'S', 1.7, '0.60×0.30')]
SR = [('S26', '장애인 화장실 1 문 남쪽', (14.5, 55.45), 'E'), ('S26', '장애인 화장실 2 문 남쪽', (65.5, 55.24), 'W'), ('S21', '직원 EV W3 문 서쪽', (6.3, 59.6), 'N'), ('S21', '직원 EV E3 문 동쪽', (73.7, 59.6), 'N'), ('S22', '계단 A 부속실 문 동쪽', (22.25, 65.6), 'S'), ('S23', '계단 B 부속실 문 서쪽', (57.75, 65.6), 'S')]
A = []; P = A.append
paths = [IN + '도면/10F_v3_안.json', IN + '도면/10F_v3_전체.png', IN + '도면/10F_v3_소방.png', IN + '도면/10F_v3_재질표.md', IN + '도면/10F_v3_종류표.md', IN + '도면/10F_지금.json', IN + '00_최종결정.md', IN + '재질글씨그림/필요목록.md', IN + '재질글씨그림/목록.md', G + 'src/layout20/floor-10F.json', G + 'packs/floor-10F.js', G + 'cinema/section12.js', G + 'cinema/wc13.js', G + 'retail/lounge24.js', G + 'retail/fashion19.js', G + '05_KnowHow.md', 'lab/gpt/in/원경/00_최종결정.md'] + [IN + f'도면/10F_v3_확대_{n}.png' for n in ('서점', '미용실', '다리_카페_악기', '문구_용품', '북쪽끝')]
for p in paths:
    if not os.path.exists(f'{ROOT}/{p}'): miss.append('경로 없음 ' + p)
p_ = lambda s: f'`{s}`'
P(f'''# 10층 서점·문구·악기 / 반려동물 — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)
> `{IN}넘김_만들기.py`가 도면 v3 json과 a26 자료에서 자동으로 뽑음. 도안팀 v2 84점 합격 → 남은 지적 V1~V6 고친 판 = v3(검사 {len(CK["문제"])}항목 {CK["합계"]}건).

## 0. 무엇을 만드나 (한 줄)
지금 게임 **a26 10층의 매장·뒷방 가구를 도면 v3 그대로 바꾸고 가볍게 만든다**(지금 층 보기 약 31만△). 건물 껍데기·코어·화장실 기구·창가 라운지·매장 간판은 그대로. **사람 0명. 다른 층 변화 0.**

## 1. 읽을 파일 (이 순서)
| 순서 | 파일 | 무엇 |
|---|---|---|
| 1 | {p_(paths[0])} | **원본 도면.** objs {len(O)}줄(만들 것 {len(BUILD)}) · walls {len(W)}줄(문 {len(DR)}) · 비움(비워 둘 길) {len(J["비움"])}곳 · 칸 {len(J["칸"])} · 코어 {len(J["코어"])} · 소방 |
| 2 | {p_(paths[1])} · 확대 5장 `{IN}도면/10F_v3_확대_*.png` · {p_(paths[2])} | 도면 그림 |
| 3 | {p_(paths[9])} | 지금 10층 원본(`plate`·`bridges`·`cores`·`solids`·`lounge24`는 여기 것 그대로) |
| 4 | {p_(paths[6])} · {p_(paths[16])} | 결정 원본 |
| 5 | {p_(paths[3])} · {p_(paths[4])} | 재질 · 모양 종류와 개수 |
| 6 | {p_(paths[7])} · {p_(paths[8])} | 새 그림 {len(NEED)}장(번호.jpg로 같은 폴더에 들어옴) · 분위기 참고 R01~R04 |
| 7 | {p_(paths[15])} 5~8장 | 게임 규칙(번호·보호 대상·LOD·폰 성능) |

**그림 이름**: `15F/M11` = `lab/gpt/in/15F/재질글씨그림/M11.jpg`, `17F/M21`도 같은 꼴, `새 G01` = `{IN}재질글씨그림/G01.jpg`. "× #색" = 그림에 그 색을 곱함(괄호 = 곱한 뒤 색). 새 그림이 아직 없으면 단색으로 먼저 만들고 나중에 끼움.

**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** 10층 바닥 43.1 m, 층고 4.2 m, 천장 3.2 m. `box` = [x1,y1,x2,y2], `face` = 앞면이 보는 쪽.

## 2. 고칠 수 있는 파일 (이 밖은 손대지 않음)
| 고침 | 파일 |
|---|---|
| 새 파일 하나 | `{G}src/unit10.js` (10층 가구 그리기. 이름은 바꿔도 되지만 하나만) |
| 10층 팩 | {p_(paths[10])} (자료 + 위 파일 내용을 같이 담음) |
| 10층 도면 자료 | {p_(paths[9])} |

**고치지 않음**: `engine.js` · `commons.js` · `runtime.js` · `cutview12.js` · `index.html` · `building.js` · `packs/vista26` · `section12.js` · `wc13.js` · `lounge24.js` · `retail-*.js` · 다른 층 자료 전부.

**10층 것을 부르는 길(코드만 읽고 찾음, 돌려 보지는 않음 — 먼저 확인할 것)**
- `section12.js`는 `data.retail20`(매장 가구·간판) → `data.support20`(직원 방) → `data.lounge24`가 있으면 `window.Lounge24(C,{{data,f,h,box,cyl,occupied}})` 순서로 그림.
- 그래서 ① `retail20`에는 매장 6곳의 이름·간판·포스터 줄만 남기고 `fixtures`는 비움(`10F-BK` 줄은 뺌) → a26 간판이 그대로 나옴 ② `support20`은 비움 ③ 10층 모듈은 `window.Lounge24`를 감싸, **f가 10일 때만** 원래 것을 부른 뒤 10층 가구를 더 그림. 다른 층은 원래 함수로 그대로 지나가야 함.
- 주의: `lounge24` 팩이 층 팩보다 나중에 오면 감싼 것이 덮임 → 두 팩이 다 온 뒤에 감싸기. 두 번 감싸지 않게 표시 하나. 11~15층 창가 라운지가 전과 같은지 꼭 확인.
- 이 길이 안 되면 공용 파일을 몰래 고치지 말고 12장 목록에 "한 줄 필요"로 적어 보고.

## 3. 지금 게임(a26) 10층 ↔ v3
| 것 | 지금 a26 | v3 | 일 |
|---|---|---|---|
| 판·코어·계단·EV·화장실 4실 | `plate`·`cores`·`wc13` | 같음 | **그대로** |
| 매장 6곳 가구 | `retail20` 가구 116개 + 상품 자료 1만 개 넘음 | 진열장·섬·평대를 같은 모양으로 되풀이 | **전부 새로**(상품 = 그림판) |
| 매장 이름·간판·포스터 | `logos20`·`posters20` | 같음 | **그대로**(꼬리구름만 문을 따라 0.45 m 남쪽) |
| 직원 뒷방·창고·휴게 | `10F-BK` + `support20`가 서로 겹침 10쌍 | 랙·작업대·탁자 새 자리 | **둘 다 끄고 새로** |
| 꼬리구름 북쪽 | 매장과 한 방 | 미용실(천장까지 유리 벽, 목욕대, 미용대 2, 뒷방 직원 문) | **새로** |
| 다리 양 끝 | 문 없음 | 천장 셔터 2.2 + 옆 방화문 0.9 | **새로**(8장) |
| 에스컬레이터 둘레 | 셔터 없음 | 셔터 네 면 + 옆 방화문 4 | **새로**(8장) |
| EV 홀·복도 | 비어 있음 | 벤치·화분·분리수거함·안내 화면 | **새로** |
| 소방 | `safety18` 0건 | 9장 개수대로 | **새로**(한 그물로) |
| 창가 라운지 | `lounge24` 42줄 | 같음 | **그대로** |
| 층 이름 | "서점·취미(서) · 반려동물·여행(동)" | "서점·취미(서) · 반려동물(동)" | `floor-10F.json`의 `name`만 |

→ 방 번호(10F-02·04·11 등)와 `zones`는 그대로. `doors`는 5장 표에서 자리가 바뀐 것만 고침.

## 4. 방 — 바닥·벽 (천장은 모두 3.20 m, {use("15F", "M10")})
| 방 | 바닥 | 벽 | 조명색 | 분위기 참고 |
|---|---|---|---|---|''')
for n, f_, w_, l_, r_ in ROOMMAT:
    P(f'| {n} | {f_} | {w_} | {l_} | {"**10F/" + r_ + "**" if r_ else ""} |')
P(f'''조명은 빛나는 재질로만(진짜 조명 추가 0). 참고 그림은 느낌만 — 가구 수·자리·창문은 도면이 맞음(R04 여행 가방은 쓰지 않음).

| walls kind | 줄 | 만들 것 |
|---|---|---|''')
WS = {'wall': '안쪽 벽 — a26과 같음. `배관 벽` 4줄(화장실 북쪽 끝)만 새로', 'wall_ext': '바깥 돌 외벽 — **a26 그대로**', 'glass_court': '중정 쪽 유리 — **a26 그대로**', 'glass_shop': '매장 앞 유리 — **a26 그대로**(문 자리 바뀐 곳만 맞춤)', 'rail': '다리 유리 난간 1.2 m — **a26 그대로**', 'door': '5장'}
for k, n in Counter(w['kind'] for w in W).items():
    if k not in WS: miss.append('벽 ' + k)
    P(f'| {k} | {n} | {WS.get(k)} |')
P('\n## 5. 문\n| 문 | 도면 a → b | 여는 법 | a26과 |\n|---|---|---|---|')
OLD = [(round(d[0] - 260, 2), round(18 - d[1], 2), d[3]) for d in F['doors']]
nc = 0
for w in DR:
    if w['frm'] == '코어': nc += 1; continue
    x, y = w['x'], w['y']; near = min(OLD, key=lambda q: math.dist(q[:2], (x, y))); dd = math.dist(near[:2], (x, y))
    st = '같은 자리' if dd < .03 else ('**새로**' if dd > .6 or w['typ'] in ('wicket', 'bridge', 'pipe', 'inner') else f'**{dd:.2f} m 옮김**')
    if '자동문' in w['label'] or '자동 미닫이' in w['label'] and w['typ'] == 'slide': st += ' · **문 종류 바꿈**'
    P(f"| {w['label'].split(' (')[0]} | ({w['a'][0]}, {w['a'][1]}) → ({w['b'][0]}, {w['b'][1]}) | {dsay(w)} | {st} |")
P(f'| 코어 문 {nc}개(계단·부속실·EV·샤프트) | json `frm` = 코어 | a26 그대로 | 같음 |')
P('\n## 6. 가구 → 그림 대응표 (json `objs` 번호는 0부터)\n| 방 | 종류 | 가구 | objs 번호 | 개수 | 높이 m | 붙일 것 |\n|---|---|---|---|---|---|---|')
for (rm, k, lb, m), ix in gr.items():
    o = O[ix[0]]; hz = f"{o['z0']}~{o['z0'] + o['h']:.1f}" if o.get('z0') else (f"{o['h']}" if o['h'] and k not in ('exitsign', 'guide', 'fire', 'ext', 'stall', 'urinal', 'sign') else '-')
    P(f'| {rm} | {k} | {lb} | {rng(ix)} | {len(ix)} | {hz} | {m} |')
P(f'''
## 7. 글씨 붙일 자리 (벽에 딱 붙임, 거울상 금지)
| 그림 | 곳 | 도면 (x, y) | 보는 쪽 | 가운데 높이 m | 폭×높이 m |
|---|---|---|---|---|---|''')
for n, w_, q, f_, z, s in SG: P(f'| {new(n)} | {w_} | ({q[0]:.2f}, {q[1]:.2f}) | {f_} | {z} | {s} |')
for n, w_, q, f_ in SR: P(f'| {use("15F", n)} | {w_} | ({q[0]:.2f}, {q[1]:.2f}) | {f_} | 1.6 | 0.40×0.20 |')
P(f'| {use("15F", "S20")} | 분리수거함 {cnt["recy"]}개 앞 띠 | json | 앞 | 0.70 | 함 폭에 맞춤 |')
P('직원 방·창고 문패, 매단 안내판 4개 글자, 배변 통 글자는 게임 글자 함수. 코어 화장실 표지·층 숫자는 a26 그대로.\n\n**a26 매장 벽 로고(`retail20`의 `wall`)가 새 진열장에 가리는 곳** — 가운데 높이만 올림(자리·그림 그대로):\n| 매장 | 도면 (x, y) | 지금 높이 | 고칠 높이 |\n|---|---|---|---|')
for i, n, q, z, w, h, hit in WL:
    z2 = round(hit + .12 + h / 2, 2) if hit else z
    if z2 + h / 2 > 3.15: miss.append(f'{n} 벽 로고 천장 넘음')
    P(f'| {n}({i}) | ({q[0]:.2f}, {q[1]:.2f}) | {z} | {"그대로" if not hit else f"**{z2}**"} |')
sh = J['소방']['셔터']
P(f'''입구 간판은 `door` 값으로 자리가 정해짐 → 꼬리구름은 `door`의 y 53.74 → 53.29. 벽 포스터가 새 진열장에 가리면 빈 벽으로 옮기고 보고.

## 8. 꼭 맞춰야 하는 곳
- **다리 양 끝(x 32.42 / 47.58, y 62.0~65.4 = 3.4 m)**: 남쪽부터 문틀 0.10 · 옆 방화문 0.90 · 기둥 0.12 · 셔터 2.20 · 레일 0.08. 평소 = 셔터는 천장 속(상자·레일만 보임), 옆문은 실내 쪽으로 90° 열려 남쪽(y 62.1)에 붙어 있음. 걸을 수 있는 폭 합 3.1 m. 다리 위에 물건 0.
- **에스컬레이터 두 곳**: 셔터 줄 네 면 = json `소방.셔터` 8줄. 큰 길 쪽 양 끝 1.3 m에는 셔터 대신 고정 방화 유리벽 + 방화문 0.9(평소 닫힘). 셔터는 천장 상자만 만듦(내려온 모습은 안 만듦). a26은 `plan197.shutters`를 읽어 상자를 그리는 줄이 있음(`section12.js`) — 10층 자료에 넣어 그려지는지 먼저 보고, 안 되면 모듈에서 그림. 에스컬레이터 기계와 유리벽이 겹치지 않는지 확인.
- **미용실 유리 벽**(y 55.6, x 68.05~71.97): 바닥~천장 3.2 m. 미용대 2개 사이 0.90 m, 뒷방 직원 문 (70.6~71.5, 59.6).
- **자동문·미닫이 6곳**: 문짝이 밀려 가는 자리(5장)에 물건 0. 닫힌 모습이 기본.
- **포옹정원**: 휠체어 자리는 탁자 북쪽 끝, 그 탁자는 가운데 기둥 하나. 일행 자리는 붙박이 의자 북쪽 끝 0.5 m. 계산대 옆 막는 문 1.2 m.
- **뒷방**: 재고 랙 5칸씩, 철망문은 랙 바로 앞 0.04 m. 배변 장은 천장까지 막힌 장.
- **화장실 4실 북쪽 끝**: 배관 벽(남 y 72.65 · 여 y 74.07) + 떼는 점검 판 0.7. `wc13.js`는 고치지 않고 모듈에서 벽만 그림.
- 상품 = 선반마다 3D로 만들지 않음. 진열장 1칸 = 상자 + 앞면 그림 1장(+ 선반 턱 3줄까지).

## 9. 지킬 것
- **사람 0명**(`retail20`의 `staff` 자리에도 아무도 안 세움). **다른 층 변화 0.**
- 결정이라 바꾸지 않음: 다리(유리 난간 + 셔터) · 반려동물 카페의 작은 주방 · 바깥 돌 외벽 · 창가 라운지 · 매장 이름과 간판 · 계단 W1·E1은 10층이 꼭대기 · 여행 매장 없음 · 다리 유리 자동문 없음.
- **시작 판 = a26에 원경 patch4까지 얹은 것**(아직이면 먼저 물어봄).
- 비워 둘 길 {len(J["비움"])}곳 안에 가구 0. 도면과 안 맞는 곳을 찾으면 마음대로 옮기지 말고 보고.
- 실제 상표 글자는 아트박스 간판(a26에 있는 것) 말고 새로 만들지 않음. 진짜 거울·유리 굴절·동영상 금지.
- **폰 한도(세로 390×844): 실내 그리기 ≤ 40회 · ≤ 50,000△**, 30fps 이상. 바깥 그리기까지 합친 값도 WebGL 호출을 직접 세서 같이 적음(앱 화면 숫자는 바깥을 뺀 값). 지금 값(patch3 실측, 바깥 포함): **층 보기 112회·311,141△, 이동 중 102,780△**. 층 보기가 그래도 넘으면 "10층 것 / 바깥 것"을 나눠 보고(바깥은 고치지 않음).
- 같은 모양은 묶어 그림(InstancedMesh). 가구 목표 합 약 {J["가구삼각형_목표"]:,}△(도면 쪽 추정, 1개 목표는 종류표). 소방은 한 그물.
- 아틀라스 한 장(2048×2048 이하), 칸 ≤ 512 px. 그림 원본을 그대로 싣지 않음.
- 첫 빌드 즉시 + 20분마다 중간본 zip. 글 끝마다 "진행 ○○%(지금 하는 일)". 바꾼 파일 목록과 sha256. 끝나면 방마다 자기 점수(100점).

## 10. 통과 검사표 (끝났다고 하기 전에 전부, 숫자를 적어 보고)
| # | 검사 | 통과 기준 |
|---|---|---|
| 1 | 콘솔 오류 | 0, 10층 들어가기·나가기 3번, 11층 → 10층 → 11층 차례로도 0 |
| 2 | 바뀐 파일 | 2장 표 3개뿐 |
| 3 | 만든 것 개수 | {", ".join(f"{k} {v}" for k, v in sorted(cnt.items()))} (합 {sum(cnt.values())}) |
| 4 | 가구 자리 | json과 가운데·크기 차이 ≤ 5 cm, 가구끼리·벽과 겹침 0 |
| 5 | 비워 둘 길 | {len(J["비움"])}곳 안 가구 0(바닥 표시·벽 부착물 빼고) |
| 6 | 자리 | 서점 7 · 카페 5 · 악기 2 · EV 홀 서 9·동 6 · 휴게 10씩, 휠체어 빈자리 {sum(J["휠체어"].values())} |
| 7 | 옛 가구 | `retail20` 옛 가구·`10F-BK`·옛 `support20`이 화면에 0 |
| 8 | 간판 | 매장 6곳 입구 간판이 a26과 같은 그림, 벽 로고가 진열장에 안 가림 |
| 9 | 다리 끝 | 셔터 상자 2 · 옆 방화문 2(열린 모습) · 걸을 폭 2.2 + 0.9, 다리 위 물건 0 |
| 10 | 에스컬레이터 | 셔터 상자 네 면 × 2 · 방화문 4, 타고 내리는 앞 3 m 비움 |
| 11 | 미용실 | 유리 벽 바닥~천장, 미용대 사이 0.90, 목욕대·배기·물 홈 |
| 12 | 문 | 5장 표 전부, 문짝 자리에 가구 0 |
| 13 | 소방 | 스프링클러 {T_["S"]} · 감지기 {T_["D"]} · 비상조명 {T_["비상조명"]} · 시각경보기 {T_["시각경보기"]} · 피난구 유도등 {nf["exitsign"]} · 통로 유도등 {nf["guide"]} · 소화전 {nf["fire"]} · 소화기 {nf["ext"]} |
| 14 | 글씨 | 7장 표 {len(SG) + len(SR) + 1}줄, 똑바로(거울상·잘림 0), 층 이름·안내판에 "여행" 0(서점 책장 칸 이름 "여행 책"은 괜찮음) |
| 15 | 사람 | 0명 |
| 16 | 그대로인 것 | 창가 라운지·화장실 기구·중정 유리·바깥 모습 전후 같음 |
| 17 | 다른 층 | 1~9·11~17층·지하·옥상 사진 전후 같음. 특히 11·13·14·15층 창가 라운지 |
| 18 | 폰 한도 | 서점·문구·보리꼬순·미용실·카페·다리 끝 6곳 실내 ≤ 40회·≤ 50,000△ + 층 보기(나눠서 표) |
| 19 | 사진 | 매장마다 1장 + 위에서 본 10층 전체 1장 + 폰 세로 3장, 분위기 참고와 나란히 |

## 11. 가구 좌표표 (같은 모양끼리, 가운데 x, y → 앞면 쪽)
크기는 폭×깊이×높이 m. 폭 = 앞면 너비. 다르면 json이 맞음.
| 모양 | 크기 | 개수 | 자리 |
|---|---|---|---|''')
g2 = OrderedDict()
for o in BUILD:
    x0, y0, x1, y1 = b(o); dx, dy = x1 - x0, y1 - y0; wd = (dx, dy) if o.get('face', 'N') in 'NS' else (dy, dx)
    g2.setdefault((o['kind'], f'{wd[0]:.2f}×{wd[1]:.2f}×{o["h"]}'), []).append(f'({(x0 + x1) / 2:.2f}, {(y0 + y1) / 2:.2f})' + SW.get(o.get('face'), ''))
for (k, s), v in g2.items(): P(f'| {k} | {s} | {len(v)} | {" ".join(v)} |')
P(f'''
## 12. 공용 파일을 고쳐야 되는 것 (이번엔 하지 않음 — 부장에게 넘기는 목록)
| 것 | 왜 공용인가 | 10층에서 이번에 하는 만큼 |
|---|---|---|
| 층 이름의 "여행" | 10층 자료 `name`은 10층 것이라 이번에 고침. EV·안내판 글자(`src/lift18.js`·`packs/plaza.js`)는 이미 "서점 · 취미 · 반려동물"이라 **고칠 것 없음**. 옛 이름이 다른 화면에 남으면 자리만 보고 | `name` 한 줄 |
| 셔터 내려오는 움직임 | 불났을 때 움직임은 층마다가 아니라 공용 엔진 일. 8·9·11층과 같은 방식으로 한 번에 | 천장 상자·레일·옆문 모양만 |
| 중정 유리 | 겉 유리는 `building.js`·중정 외벽 공용 코드. 중정 안쪽 둥근 선만 유리로 하는 일은 여러 층이 같이 걸림 | 손대지 않음 |
| 화장실 가림벽 옆 1.0 m · 세면대 깊이 0.31 m | `wc13.js`를 여러 층이 같이 씀 | 손대지 않음 |
| 10층 모듈 부르는 줄 | 2장 길이 안 될 때만 `section12.js`·`commons.js`에 한 줄 | 되도록 0 |
| 밖에서 보는 모습 | 10층은 유리 띠 층이 아니라 바깥에서 안이 안 보임 | 할 일 없음 |

## 부록 A. 그림이 없는 것 (새로 뽑지 않고 이렇게 대신함)
| 없는 그림 | 대신 |
|---|---|
| 주방 기계·목욕대·미용대 | 간단한 3D + 15F/M24 금속 |
| 의자·막음 문·배변 통 | 단색(6장 표) |
| 매단 안내판·문패 | 게임 글자 함수 |
| 매장 간판·포스터 | a26 그대로 |

## 부록 B. 자동 점검
- 도면 문제 합계 {CK["합계"]} · 적힌 경로 {len(paths)}개 중 없는 것 {sum("경로 없음" in m for m in miss)}
- 다시 쓰는 그림 15층 {len(u15)}장({", ".join(sorted(u15))}) · 17층 {len(u17)}장({", ".join(sorted(u17))})
- 새 그림 {len(NEED)}장(필요목록) 중 안 쓰인 것: {", ".join(sorted(NEED - un)) or "없음"} · 아직 폴더에 없는 것: {sum(not os.path.exists(f"{H}/재질글씨그림/{n}.jpg") for n in NEED)}장
- 대응 못 한 것: {len(miss)}''')
if NEED - un: miss.append('안 쓰는 새 그림 ' + str(NEED - un))
open(H + '/ChatGPT_넘김.md', 'w').write('\n'.join(A) + '\n')
print('objs', len(O), '만들 것', len(BUILD), '줄', len(A), '안 맞음', len(miss)); [print(' -', m) for m in miss]
sys.exit(1 if miss else 0)
