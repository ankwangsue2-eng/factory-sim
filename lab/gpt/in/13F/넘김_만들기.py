#!/usr/bin/env python3
"""13층 ChatGPT 넘김 꾸러미 — 도면 v2.1 json의 모든 가구·벽·문을 그림에 대응(10층 넘김_만들기.py와 같은 꼴). 대응 못 한 것·없는 파일이 있으면 1로 끝남.
쓰는 법: python3 lab/gpt/in/13F/넘김_만들기.py → ChatGPT_넘김.md"""
import json, os, re, sys, math
from collections import OrderedDict, Counter
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../../../..'); G = 'lab/gpt/a26/'; IN = 'lab/gpt/in/13F/'; V_ = '13F_v2.1'
J = json.load(open(f'{H}/도면/{V_}_안.json')); F = json.load(open(f'{ROOT}/{G}src/layout20/floor-13F.json')); CK = json.load(open(f'{H}/도면/{V_}_검사결과.json'))
NEED = set(re.findall(r'^\| ([SGTD]\d\d) \|', open(H + '/재질글씨그림/필요목록.md').read(), re.M)); miss, used, un, _a = [], {'15F': set(), '17F': set(), '10F': set()}, set(), {}
O, W, AI = J['objs'], J['walls'], J['aisles']; V = CK['값']
def use(f, n):
    used[f].add(n)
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
wood = lambda c: mul('15F', 'M12' if c != '#DCD3C3' else 'M11', c)
cloth = lambda c: mul('17F', 'M21', c); steel = lambda: use('15F', 'M24'); dark = '#2B2D30'
def omap(o):
    k, L, c = o['kind'], o['label'], o['col']
    if o.get('src') == 'wc13': return f'a26 화장실 그대로(`{G}cinema/wc13.js`, 새로 만들지 않음)'
    if k == 'turn': return '만들지 않음 — 비워 둘 자리'
    if o['room'].startswith('장애인'): return 'a26 장애인 화장실 기구 그대로(`wc13.js`가 문 자리를 읽어 놓음)' if k != 'sign' else '빨간 단추 단색 #D32F2F'
    if k == 'wheel': return '만들지 않음 — 비워 둘 자리(바닥 휠체어 그림은 a26 것)'
    if k == 'stage': return f'윗면·옆면 {wood(c)} · 앞 모서리 놋쇠 띠 단색 #B08D57'
    if k == 'steps': return f'4단(0.15씩) {wood(c)} · 앞 모서리 #B08D57 · 손잡이 #A88B5E'
    if k == 'ramp': return f'**기운 판**(높이 = json `z`) {wood(c)} · 가로 미끄럼 줄 · 손잡이 두 줄 0.65/0.85 m #A88B5E'
    if k == 'curtain': return f'세로 주름 판 {cloth(c)}, 바닥 위 0.03 ~ 천장 레일'
    if k == 'seat': return f'좌판·등 {cloth(c)} · 다리 {dark} — **한 모양 150개 묶음**'
    if k == 'chair': return f'좌판·등 단색 {c} · 다리 {dark}'
    if k == 'table': return f'상판 {mul("15F", "M11", c)} · ' + ('다리는 양 끝 안쪽(휠체어 무릎 자리 비움) ' if any(x in L for x in ('휠체어', '모임', '190')) else '다리 ') + dark
    if k == 'desk': return (f'상판 {mul("15F", "M11", c)} · 위에 안내지 {use("10F", "G10")} 윗줄 조금' if '거치대' in L else f'상판·앞판 {wood(c) if c in ("#5A4030",) else "단색 " + c if c.startswith("#3A") else mul("15F", "M11", c)}' + (' · 거울 = 밝은 회색 판(진짜 거울 금지)' if '거울' in L else ' · 낮은 조정 기계 상자 1' if '조정석' in L else ''))
    if k == 'counter': return f'앞판·몸통 {wood(c)} · 상판 {use("15F", "M18")} · 북쪽 0.9 m는 높이 0.75, 무릎 빈칸'
    if k == 'shelf':
        if '책장' in L: return f'앞면 {use("10F", "G01")} 1장(위 0.3 m 잘라 씀) · 옆 {wood(c)}'
        if any(x in L for x in ('교구장', '교재 장', '작품')): return f'앞면 {use("10F", "G02")} 1장씩(0.9 m마다) · 옆 {wood(c)}'
        if '옷걸이' in L: return f'봉 1 + 다리 {steel()} · 옷 = 단색 납작 상자 5'
        return f'단색 {c} 상자, 문 줄 2'
    if k == 'bench': return f'나무 {mul("15F", "M11", c)} · 방석 ' + (use('15F', 'M15') if o.get('cushion') == '#6E7A86' else cloth(o['cushion']) )
    if k == 'plant': return '화분 모형(a26 것 재사용)'
    if k == 'equip': return f'세로 화면 = {new("S01")}(빛나는 재질) · 몸통 {c}' if '신청' in L else f'몸통 단색 {c} · 앞 띠 {use("15F", "S20")}'
    if k == 'cook': return f'검은 유리판 단색 {c} + 둥근 줄 2'
    if k == 'hood': return f'{steel()} · 바닥 위 2.0 m, 아래 노즐 2'
    if k == 'sink':
        return f'{steel()} · 볼 파임 2·수전' + (' · 옆 재료 준비대 상판 ' + use('15F', 'M18') if '준비대' in L else '')
    if k in ('steel', 'cold'):
        if '피아노' in L: return f'단색 {c} + 흰 건반 띠 판 1장'
        if '정수기' in L: return f'앞면 {use("15F", "D13")} · 옆 #EDEDED'
        if '조리대' in L or '시범대' in L: return f'아래 {use("15F", "M17")} · 상판 {use("15F", "M18")}'
        return f'{steel()} 금속(roughness 0.4·metalness 0.8)' + (' · 문 유리 검정' if o.get('oven') else '')
    if k == 'sign':
        if 'LED' in L or '보조 화면' in L: return new('S03') + '(빛나는 재질)' + (f' · 천장 봉 2 {dark}' if o.get('sub') else '')
        if '칠판' in L: return f'흰 판 {use("15F", "M17")} + 가는 테 #A6A6A2'
        if '벽 화면' in L: return f'{use("17F", "P04")} 풍경 그림(빛나는 재질, 약하게) · 틀 {dark}'
        if '오늘 공연' in L: return new('S02') + f'(빛나는 재질) · 틀 {dark}'
        if L.startswith('안내판'): return new('S01')
        if '스피커' in L: return f'{use("17F", "M06")}'
        if '꽂이' in L: return use('10F', 'G10') + ' 한 줄'
        if '앞치마' in L: return f'걸이 봉 #A88B5E + 앞치마 6 = 단색 납작 판(#B7A58A)'
        if L.startswith('표지'): return f'단색 판 {c} + 흰 글씨 = 게임 글자 함수(json label의 따옴표 안 그대로)'
    if k == 'exitsign': return '초록 피난구 유도등(a26 것 재사용)'
    if k == 'guide': return '바닥 유도등 작은 판(빛나는 초록)' if o.get('seatlight') else '통로 유도등(a26 것 재사용), 화살 = json `dir`'
    if k in ('fire', 'ext'): return '소화전함 벽 매립(a26 것 재사용)' if o.get('fire') == '소화전' else ('노랑 띠 주방용' if o.get('tag') == 'K' else '빨강') + ' 소화기 벽 걸이(a26 것 재사용)'
    miss.append(f'대응 없음 {k} {L}'); return '?'
def rng(v):
    r, i = [], 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[j + 1] == v[j] + 1: j += 1
        r.append(str(v[i]) if i == j else f'{v[i]}~{v[j]}'); i = j + 1
    return ','.join(r)
BUILD = [o for o in O if not o.get('src') and not o['room'].startswith('장애인') and not o.get('mark') and o['kind'] not in ('exitsign', 'guide', 'fire', 'ext', 'turn', 'wheel')]
cnt = Counter(o['kind'] for o in BUILD); DR = [w for w in W if w['kind'] == 'door']; WH = [o for o in O if o['kind'] == 'wheel']
gr = OrderedDict()
for i, o in enumerate(O): gr.setdefault((o['room'], o['kind'], o['label'].split(' — ')[0] if o['kind'] != 'sign' else o['label'], omap(o)), []).append(i)
NS, ND, FC = len(J['소방']['S']), len(J['소방']['D']), Counter(o.get('fire') for o in O if o['kind'] in ('fire', 'ext'))
NL = {k: len(J['소방'][k]) for k in ('비상조명', '시각경보기')}; NEX = sum(o['kind'] == 'exitsign' for o in O); NGD = sum(o['kind'] == 'guide' for o in O)
GOAL = dict(seat=90, chair=110, table=60, desk=60, bench=60, shelf=40, steel=60, cook=40, hood=40, sink=90, cold=30, counter=50, equip=50, plant=120, sign=14, stage=40, steps=60, ramp=60, curtain=60)
for k in cnt:
    if k not in GOAL: miss.append('삼각형 목표 없음 ' + k)
GSUM = sum(cnt[k] * GOAL.get(k, 0) for k in cnt)
_x = next(o['box'] for o in O if '무대 서쪽 계단 옆' in o['label']); XF = (round((_x[0] + _x[2]) / 2, 2), round(_x[3], 2))
SW = {'N': '북', 'S': '남', 'E': '동', 'W': '서'}
def dsay(w):
    if w.get('swing') and not w['slide']: return ('양여닫이' if w['double'] else '여닫이') + f' · {SW[w["swing"]]}쪽으로'
    if w['slide']: return f'미닫이, 문짝은 {SW.get(w.get("pocket"), "양")}쪽으로(벽 겉에서 밀림)'
    return '문짝 없음(트임)'
O2 = {n: next(o for o in O if n in o['label']) for n in ('LED 화면', '강연대', '강사 시범대')}
paths = [f'{IN}도면/{V_}_안.json', f'{IN}도면/{V_}_전체.png', f'{IN}도면/{V_}_소방.png', f'{IN}도면/{V_}_재질표.md', IN + '00_최종결정.md', IN + '재질글씨그림/필요목록.md', IN + '재질글씨그림/목록.md', G + 'src/layout20/floor-13F.json', G + 'packs/floor-13F.js', G + 'cinema/section12.js', G + 'cinema/wc13.js', G + 'retail/lounge24.js', G + 'retail/upper.js', G + '05_KnowHow.md', 'lab/gpt/in/원경/00_최종결정.md'] + [f'{IN}도면/{V_}_확대_{n}.png' for n in ('문화홀', '서쪽', '동쪽', '서쪽코어')] + [IN + f'재질글씨그림/{n}.jpg' for n in ('R01_문화홀', 'R02_강좌실', 'R03_요리교실', 'R04_문화센터안내대기')]
for p in paths:
    if not os.path.exists(f'{ROOT}/{p}'): miss.append('경로 없음 ' + p)
p_ = lambda s: f'`{s}`'
A = []; P = A.append
P(f'''# 13층 문화층(문화홀 · 문화센터) — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)
> `{IN}넘김_만들기.py`가 도면 v2.1 json과 a26 자료에서 자동으로 뽑음. 도안팀 v2 86점 합격 → 남은 지적 V1~V7 고친 판 = v2.1(검사 {len(CK["문제"])}항목 {CK["합계"]}건).

## 0. 무엇을 만드나 (한 줄)
지금 게임 **a26 13층의 방 안 가구를 도면 v2.1 그대로 새로 만든다** — 문화홀 150석 + 휠체어 4와 무대·경사로, 강좌실 4, 요리 교실, 안내·대기, 휴게·EV 홀. 건물 껍데기·코어·화장실 기구·창가 라운지는 그대로. **사람 0명. 다른 층 변화 0.**

## 1. 읽을 파일 (이 순서)
| 순서 | 파일 | 무엇 |
|---|---|---|
| 1 | {p_(paths[0])} | **원본 도면.** objs {len(O)}줄(만들 것 {len(BUILD)}) · walls {len(W)}줄(문 {len(DR)}) · aisles(비워 둘 길) {len(AI)}곳 · 칸 {len(J["칸"])} · 코어 {len(J["코어"])} · 난간 · 막음 · 소방 |
| 2 | {p_(paths[1])} · 확대 4장 `{IN}도면/{V_}_확대_*.png` · {p_(paths[2])} | 도면 그림(동쪽 코어는 서쪽의 거울) |
| 3 | {p_(paths[7])} | 지금 13층 원본(`plate`·`cores`·`solids`·`zones`·`lounge24`는 여기 것 그대로) |
| 4 | {p_(paths[4])} · {p_(paths[14])} | 결정 원본 |
| 5 | {p_(paths[3])} | 재질(색·거칠기·금속값) |
| 6 | {p_(paths[5])} · {p_(paths[6])} | 새 그림 {len(NEED)}장(번호.jpg로 같은 폴더에 들어옴) · 분위기 참고 R01~R04 |
| 7 | {p_(paths[13])} 5~8장 | 게임 규칙(번호·보호 대상·LOD·폰 성능) |

**그림 이름**: `15F/M11` = `lab/gpt/in/15F/재질글씨그림/M11.jpg`, `17F/M21`·`10F/G01`도 같은 꼴, `새 S01` = `{IN}재질글씨그림/S01.jpg`. "× #색" = 그림에 그 색을 곱함(괄호 = 곱한 뒤 색).
**새 그림 {len(NEED)}장이 아직 없으면 기다리지 말고** 단색(S01 #F2F1EE · S02 #2E3B55 · S03 #1B2230)으로 먼저 만들고, 파일이 들어오면 그 판에만 끼움(uv 0~1 한 장, 자리·크기는 7장).

**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** 13층 바닥 {F["h"]} m, 층고 {F["rise"]} m, 천장 3.2 m(문화홀만 3.5 m). `box` = [x1,y1,x2,y2], `face` = 앞면이 보는 쪽.

## 2. 고칠 수 있는 파일 (이 밖은 손대지 않음)
| 고침 | 파일 |
|---|---|
| 새 파일 하나 | `{G}src/unit13.js` (13층 가구 그리기. 이름은 바꿔도 되지만 하나만) |
| 13층 팩 | {p_(paths[8])} (자료 + 위 파일 내용을 같이 담음) |
| 13층 도면 자료 | {p_(paths[7])} |

**고치지 않음**: `engine.js` · `commons.js` · `runtime.js` · `cutview12.js` · `index.html` · `building.js` · `packs/vista26` · `section12.js` · `wc13.js` · `lounge24.js` · `upper.js` · `lift18.js` · `jyp.js` · 다른 층 자료 전부.

**13층 것을 부르는 길(코드만 읽고 찾음, 돌려 보지는 않음 — 먼저 확인할 것)**
- `section12.js`는 `data.support20`(직원 방) → `data.units20`이 있으면 `window.Upper20` → `data.lounge24`가 있으면 `window.Lounge24(C,{{data,f,h,box,cyl,occupied}})` 순서로 그림.
- 그래서 ① `units20`·`shape21`·`support20`은 **빈 목록 `[]`** 으로(지우지 말 것 — `Upper20`이 `halls20`을 읽어 문 위 방 이름을 써 줌) → 옛 가구가 사라지고 방 이름표는 남음 ② 13층 모듈은 `window.Lounge24`를 감싸, **f가 13일 때만** 원래 것을 부른 뒤 13층 가구를 더 그림. 다른 층은 원래 함수로 그대로 지나감.
- 주의: **10층도 같은 길로 감쌈** → 감싸기 전 함수를 꼭 이어 부르고, "이미 감쌌음" 표시는 층마다 따로(서로 지우지 않게). `lounge24` 팩이 층 팩보다 나중에 오면 감싼 것이 덮임 → 두 팩이 다 온 뒤에 감싸기.
- 문·안쪽 벽은 `floor-13F.json`의 `doors`·`edges`가 그림·부딪힘을 같이 정함 → 5장대로 두 목록을 같이 고침.
- 이 길이 안 되면 공용 파일을 몰래 고치지 말고 12장 목록에 "한 줄 필요"로 적어 보고.

## 3. 지금 게임(a26) 13층 ↔ v2.1
| 것 | 지금 a26 | v2.1 | 일 |
|---|---|---|---|
| 판·코어·계단·EV·화장실 4실 | `plate`·`cores`·`wc13` | 같음 | **그대로**(화장실 북쪽 끝 벽만 추가, 8장) |
| 문화홀 | 의자 150 + 무대 11×2.1 | 의자 150(줄 엇갈림) + 휠체어 4, 무대 9.6×2.65, 계단·경사로·막·화면 3·조정석 | **전부 새로** |
| 강좌실 1·2·3·4 | `units20` 책상 19·탁자 2 | 6·14·14·6석 + 휠체어 1씩 + 강사 | **전부 새로** |
| 요리 교실 | 탁자 1 | 벽 조리대 두 줄 + 강사 시범대 | **새로** |
| 안내·대기 | 의자 2 | 접수대·직원 의자 2·벤치 5석 | **새로** |
| 짧은 휴게 2·직원 EV 홀 2 | `support20` 20개 | 탁자·의자·탕비·벤치 | **옛것 끄고 새로** |
| 고객 EV 홀·복도 | 비어 있음 | 벤치·화분·분리수거함·안내판 | **새로** |
| 소방 | `safety18` 0건 | 9장 개수대로 | **새로**(한 그물로) |
| 창가 라운지 | `lounge24` {len(F["lounge24"])}줄 | 같음 | **그대로** |
| 중정 쪽 벽 | 돌벽 | 도면은 유리 | **이번엔 돌벽 그대로**(12장 — 공용 파일이라) |

→ 방 번호(13F-03·04·07·10 등)와 `zones`·`halls20`은 그대로. 단 `halls20`의 "문화홀(약 150석)" 글자는 그대로 둠.

## 4. 방 — 바닥·벽·천장
| 방 | 바닥 | 벽 | 천장 | 조명색 | 분위기 참고 |
|---|---|---|---|---|---|
| 문화홀 | {wood("#6B4E3A")} · 의자 밑 {mul("15F", "M03", "#2B3142")} | {use("17F", "M06")} 세로 살 | 3.5 m, 단색 #26282C | 3000K, 무대 앞만 조금 밝게 | **13F/R01** |
| 강좌실 1~4 | {wood("#B49A7A")} | {mul("15F", "M08", "#EDE8DF")} | 3.2 m, {use("15F", "M10")} | 4000K | **13F/R02** |
| 요리 교실 | {mul("15F", "M07", "#B9B3A8")} | 남·북 벽 {use("15F", "M19")} · 나머지 {mul("15F", "M08", "#EDE8DF")} | 3.2 m, 단색 #F4F1EA | 4000K | **13F/R03** |
| 문화센터 안내·대기 | {wood("#B49A7A")} | {mul("15F", "M08", "#EDE8DF")} · 접수대 뒤(동쪽 벽) {wood("#5A4030")} | 3.2 m, {use("15F", "M10")} | 3000K | **13F/R04** |
| 짧은 휴게·직원 EV 홀·고객 EV 홀·복도·화장실·계단·창가 라운지 | a26 그대로 | a26 그대로 | a26 그대로 | a26 그대로 | |
조명은 빛나는 재질로만(진짜 조명 추가 0). 참고 그림은 느낌만 — 자리 수·창문은 도면이 맞음.

| walls kind | 줄 | 만들 것 |
|---|---|---|''')
WS = {'wall': '안쪽 벽 — a26과 같음. `배관 벽` 4줄(화장실 북쪽 끝)과 정문 들임 벽(8장)만 새로', 'wall_ext': '바깥 돌벽 — **a26 그대로**', 'wall_court': '중정 쪽 남쪽 짧은 벽 — **a26 그대로**', 'glass_court': '도면은 유리지만 **이번엔 a26 돌벽 그대로**(12장)', 'door': '5장'}
for k, n in Counter(w['kind'] for w in W).items():
    if k not in WS: miss.append('벽 ' + k)
    P(f'| {k} | {n} | {WS.get(k)} |')
P('\n## 5. 문 (`doors`와 `edges`를 같이 고침)\n| 문 | 도면 a → b | 여는 법 | a26과 |\n|---|---|---|---|')
OLD = {}; nc = 0
for d in F['doors']: OLD.setdefault(d[5], []).append((round(d[0] - 260, 2), round(18 - d[1], 2), d[3]))
ZID = {n: c.get('zone') for n, c in J['칸'].items()}; hit = set()
for w in DR:
    if w['frm'] == '코어': nc += 1; continue
    x, y = w['x'], w['y']; z = ZID.get(w['to']); near = min(OLD.get(z) or [(0, 0, 0)], key=lambda q: math.dist(q[:2], (x, y))); dd = math.dist(near[:2], (x, y)) if z not in hit else 99      # 같은 방 옛 문은 한 번만 짝지음
    hit.add(z)
    st = '**새로**' if dd > 3.0 or '배관' in w['label'] else ('같은 자리' if dd < .06 else f'**{dd:.2f} m 옮김**') + ('' if abs(near[2] - w['w']) < .06 else f' · 폭 {near[2]:.1f} → **{w["w"]}**')
    P(f"| {w['label'].split(' (')[0]}{' · ' + w['frm'] if '배관' in w['label'] else ''} | ({w['a'][0]}, {w['a'][1]}) → ({w['b'][0]}, {w['b'][1]}) | {dsay(w)} | {st} |")
P(f'| 코어 문 {nc}개(계단·부속실·EV·샤프트) | json `frm` = 코어 | a26 그대로 | 같음 |\n옛 트인 구멍 1.8 m보다 좁아진 곳은 남은 구멍을 벽으로 메움. 강좌실 2·3은 문이 1개 → 2개.')
P('\n## 6. 가구 → 그림 대응표 (json `objs` 번호는 0부터)\n| 방 | 종류 | 가구 | objs 번호 | 개수 | 높이 m | 붙일 것 |\n|---|---|---|---|---|---|---|')
for (rm, k, lb, m), ix in gr.items():
    o = O[ix[0]]; hz = f"{o['led'][0]}~{o['led'][1]}" if o.get('led') else ('2.0~2.5' if k == 'hood' else '3.0(천장까지)' if k == 'curtain' else f"{o['z'][0]}→{o['z'][1]}" if o.get('z') else '0.6 + ' + ('1.1' if '강연대' in lb else '1.25') if o.get('on') == '무대' else '-' if k in ('exitsign', 'guide', 'fire', 'ext', 'stall', 'urinal', 'sign', 'wheel', 'turn', 'cook') else f"{o['h']}")
    P(f'| {rm} | {k} | {lb} | {rng(ix)} | {len(ix)} | {hz} | {m} |')
SG = [(new('S01'), '서쪽 고객 EV 홀 벽', (29.3, 69.5), 'W', 1.75, '1.20×0.60'), (new('S01'), '동쪽 고객 EV 홀 벽', (50.7, 69.5), 'E', 1.75, '1.20×0.60'), (new('S01'), '안내·대기 앞 신청 기계 화면(그림 전체)', (65.03, 63.22), 'W', 1.25, '0.40×0.20'),
      (new('S02'), '문화홀 앞 복도 벽(서)', (32.7, 65.5), 'S', 1.6, '1.40×0.79'), (new('S02'), '문화홀 앞 복도 벽(동)', (47.3, 65.5), 'S', 1.6, '1.40×0.79'), (new('S03'), '무대 큰 화면', (40.0, 77.81), 'S', 2.625, '2.93×1.65'),
      (new('S03'), '보조 화면(서)', (34.05, 74.6), 'S', 2.735, '1.90×1.07'), (new('S03'), '보조 화면(동)', (45.95, 74.6), 'S', 2.735, '1.90×1.07'), (use('17F', 'P04'), '강좌실 1 벽 화면', (9.08, 61.93), 'E', 1.6, '1.65×0.93'), (use('17F', 'P04'), '강좌실 4 벽 화면(동쪽 벽)', (71.92, 58.65), 'W', 1.6, '1.50×0.84'),
      (use('15F', 'S26'), '장애인 화장실 1 문 북쪽', (14.5, 56.82), 'E', 1.6, '0.40×0.20'), (use('15F', 'S26'), '장애인 화장실 2 문 북쪽', (65.48, 56.82), 'W', 1.6, '0.40×0.20'), (use('15F', 'S21'), '직원 EV W3 문 동쪽', (7.85, 59.6), 'N', 1.6, '0.40×0.20'), (use('15F', 'S21'), '직원 EV E3 문 서쪽', (72.15, 59.6), 'N', 1.6, '0.40×0.20'),
      (use('15F', 'S22'), '계단 A 부속실 문 동쪽', (22.25, 65.6), 'S', 1.6, '0.40×0.20'), (use('15F', 'S23'), '계단 B 부속실 문 서쪽', (57.75, 65.6), 'S', 1.6, '0.40×0.20')]
P('\n## 7. 글씨·화면 붙일 자리 (벽에 딱 붙임, 거울상 금지)\n| 그림 | 곳 | 도면 (x, y) | 보는 쪽 | 가운데 높이 m | 폭×높이 m |\n|---|---|---|---|---|---|')
for n, w_, q, f_, z, s in SG: P(f'| {n} | {w_} | ({q[0]:.2f}, {q[1]:.2f}) | {f_} | {z} | {s} |')
nrec = sum(o['kind'] == 'equip' and '분리' in o['label'] and not o.get('src') for o in BUILD); npan = sum(o['label'].startswith('표지') for o in BUILD)
P(f'| {use("15F", "S20")} | 분리수거함 {nrec}개 앞 띠 | json | 앞 | 0.70 | 함 폭에 맞춤 |')
P(f'''W2·E2 안내 표지 {npan}개(json `표지 …`)는 남색/초록 판 + 게임 글자 함수, 가운데 높이 1.7 m. 방 이름은 a26 `halls20`이 문 위에 써 줌(문을 옮기면 따라옴). 층 숫자·코어 화장실 표지는 a26 그대로.

## 8. 꼭 맞춰야 하는 곳 (도안팀 지적 V1~V7)
- **V1 무대·경사로**: 무대 (35.0~44.6, 74.8~77.45) 높이 0.60. 경사로 1 = (46.45~49.15, 74.85~76.05) 0 → 0.223 → **도는 참 1.50 m** = (49.15~50.65, 74.85~77.30) 0.223 → 경사로 2 = (44.6~49.15, 76.10~77.30) 0.223 → 0.60. 둘 다 1/12보다 완만, 폭 1.2. 경사로 1 아래 (44.6~46.45)는 휠체어가 도는 자리라 비움. 난간 = json `난간`(양쪽 손잡이 0.65·0.85 m). 동쪽 막은 x 47.0부터 — 매단 화면·난간과 0.10 m 넘게 떨어짐. **승강대(리프트)는 절대 만들지 않음.**
- **무대·경사로 뒤 틈**: json `막음` = 바깥벽까지 높이 0.6 덮개로 막음(사람이 빠지지 않게).
- **V2 소화기**: 무대 서쪽 계단 옆 북쪽 벽 ({XF[0]}, {XF[1]})에 1개 더(문화홀 가장 먼 곳에서 걸어서 19.7 → {V["E5 방별(m)"]["문화홀"]} m). 앞 1 m 비움.
- **V3 강좌실 4**: 가로 탁자, 화면 = **동쪽 벽**, 강사 = 화면 쪽 끝, 휠체어 = 문 쪽 끝(탁자 아래로 0.42 m 들어감 → 그쪽 끝에 다리 금지).
- **V4 강좌실 3**: 뒷문 앞 탁자는 문 쪽 의자 없음(모두 14석). 가운데 두 탁자 사이 1.10 m = 휠체어가 뒷문으로 나가는 길.
- **V5 요리 교실**: 강사 시범대는 벽에서 0.82 m 띄움. 강사는 서쪽에 서서 동쪽 학생을 봄. 인덕션 줄 동쪽 끝 0.9 m = 높이 0.75, 무릎 빈칸.
- **V6**: 짧은 휴게 탁자·의자는 json 자리 그대로(휜 바깥벽과 0.76 m). 장애인 화장실 1 동쪽 벽은 0.04 m 기울어 있음 → 문틀을 평평하게 맞춤. 문화홀 남서쪽 탁자 = 직원 없는 "프로그램 거치대".
- **정문 들임**: 문화홀 정문은 벽에서 북쪽으로 0.5 m 들어감(들임 칸 x 39.0~41.0, y 65.6~66.1, 옆벽 두 장 새로). 문이 복도 쪽으로 열려도 큰 길 3.2 m.
- **옆문 S1·S2**: EV 홀 쪽으로 열림. 벤치·화분·분리수거함이 열린 문에 안 닿게 json 자리 그대로.
- **객석**: 줄마다 옆으로 조금씩 어긋남(앞사람에 가리지 않게 계산한 값) → 줄을 똑바로 맞추지 말 것.
- **화장실 4실 북쪽 끝**: 배관 벽(남 y 72.65 · 여 y 74.07) + 점검문 0.6. `wc13.js`는 고치지 않고 모듈에서 벽만 그림.
- **W2·E2 고객 EV**: 12층이 끝. 13층은 문 없는 막힌 상자 + 표지.

## 9. 지킬 것
- **사람 0명**(무대·조정석·접수대에도). **다른 층 변화 0.**
- 결정이라 바꾸지 않음: 문화홀 150석 + 휠체어 4 · 방 쓰임과 벽 · 남쪽 양 끝 콘크리트 칸 · 남색 살롱 라운지 · 직원 EV W3·E3 · 무대 옆은 막 · 리프트 없음.
- **시작 판 = a26에 원경 patch4까지 얹은 것**(아직이면 먼저 물어봄). 10층이 먼저 합쳐졌으면 그 판에서 시작.
- 비워 둘 길 {len(AI)}곳 안에 가구 0. 도면과 안 맞는 곳을 찾으면 마음대로 옮기지 말고 보고. 바닥 아래로 내려가는 것 없음(무대·경사로는 바닥 위에 얹음).
- 실제 상표·공연 이름 금지. 진짜 거울·유리 굴절·동영상 금지.
- **폰 한도(세로 390×844): 실내 그리기 ≤ 40회 · ≤ 50,000△**, 30fps 이상. 바깥까지 합친 값도 WebGL 호출을 직접 세서 같이 적음. **13층의 지금 값은 재어 둔 것이 없음 → 고치기 전에 층 보기·문화홀 안 두 곳을 먼저 재서 적기.**
- 같은 모양은 묶어 그림(InstancedMesh): 객석 150 · 의자 {cnt["chair"]} · 벤치 {cnt["bench"]} · 화분 {cnt["plant"]}. 1개 목표 △ = {", ".join(f"{k} {v}" for k, v in GOAL.items())} → 가구 합 약 {GSUM:,}△(도면 쪽 추정). **객석 하나 ≤ 90△**(여기서 한도가 갈림). 소방은 한 그물.
- 아틀라스 한 장(2048×2048 이하), 칸 ≤ 512 px(S03만 1024×576 허용). 그림 원본을 그대로 싣지 않음.
- 첫 빌드 즉시 + 20분마다 중간본 zip. 글 끝마다 "진행 ○○%(지금 하는 일)". 바꾼 파일 목록과 sha256. 끝나면 방마다 자기 점수(100점).

## 10. 통과 검사표 (끝났다고 하기 전에 전부, 숫자를 적어 보고)
| # | 검사 | 통과 기준 |
|---|---|---|
| 1 | 콘솔 오류 | 0, 13층 들어가기·나가기 3번, 14층 → 13층 → 10층 → 13층 차례로도 0 |
| 2 | 바뀐 파일 | 2장 표 3개뿐 |
| 3 | 만든 것 개수 | {", ".join(f"{k} {v}" for k, v in sorted(cnt.items()))} (합 {sum(cnt.values())}) |
| 4 | 가구 자리 | json과 가운데·크기 차이 ≤ 5 cm, 가구끼리·벽과 겹침 0 |
| 5 | 비워 둘 길 | {len(AI)}곳 안 가구 0(바닥 표시·벽 부착물 빼고) |
| 6 | 자리 | 문화홀 150 · 강좌실 6/14/14/6 · 안내 5 · 복도 12 · 고객 EV 홀 3씩 · 직원 EV 홀 6씩 · 휴게 8씩, 휠체어 빈자리 {len(WH)}(문화홀 4) |
| 7 | 옛 가구 | 옛 `units20`(의자 150·무대·책상)·`support20`이 화면에 0, 문 위 방 이름은 남음 |
| 8 | 무대 | 높이 0.60, 경사로 두 줄 이어짐(0 → 0.223 → 0.60), 도는 참 깊이 1.50, 리프트 0 |
| 9 | 막·화면 | 막 ↔ 매단 화면·난간 ≥ 0.10 m, 보조 화면 아래 끝 2.20 m, 큰 화면 1.80~3.45 m |
| 10 | 강좌실 3·4 | 4 = 화면이 동쪽 벽·휠체어가 문 쪽, 3 = 뒷문 앞 의자 0·탁자 사이 1.10 m |
| 11 | 요리 교실 | 두 줄 사이 2.1 m, 시범대 뒤 0.82 m, 인덕션 3이 후드 안, 낮은 칸 0.75 |
| 12 | 문 | 5장 표 전부, 문짝 자리에 가구 0, 좁아진 구멍은 벽으로 메움 |
| 13 | 소방 | 스프링클러 {NS} · 감지기 {ND} · 비상조명 {NL["비상조명"]} · 시각경보기 {NL["시각경보기"]} · 피난구 유도등 {NEX} · 통로·객석 유도등 {NGD} · 소화전 {FC["소화전"]} · 소화기 {FC["소화기"]}(소화전함 속 것 빼고) |
| 14 | 글씨 | 7장 표 {len(SG) + 1}줄 + 표지 {npan}개, 똑바로(거울상·잘림 0). 새 그림이 없으면 단색으로 두고 "S0? 대기"로 적기 |
| 15 | 사람 | 0명 |
| 16 | 그대로인 것 | 창가 라운지·화장실 기구·중정 벽·바깥 모습 전후 같음 |
| 17 | 다른 층 | 1~12·14~17층·지하·옥상 사진 전후 같음. 특히 10·11·14·15층 창가 라운지 |
| 18 | 폰 한도 | 문화홀 앞·뒤, 강좌실 2, 요리 교실, 안내, 복도 6곳 실내 ≤ 40회·≤ 50,000△ + 층 보기(안/밖 나눠서 표) |
| 19 | 사진 | 방마다 1장 + 위에서 본 13층 전체 1장 + 폰 세로 3장, 분위기 참고와 나란히 |

## 11. 가구 좌표표 (같은 모양끼리, 가운데 x, y → 앞면 쪽)
크기는 폭×깊이×높이 m. 폭 = 앞면 너비. 다르면 json이 맞음. `sign` 높이는 7장.
| 모양 | 크기 | 개수 | 자리 |
|---|---|---|---|''')
g2 = OrderedDict()
for o in BUILD:
    x0, y0, x1, y1 = o['box']; dx, dy = x1 - x0, y1 - y0; wd = (dx, dy) if o.get('face', 'N') in 'NS' else (dy, dx)
    g2.setdefault((o['kind'], f'{wd[0]:.2f}×{wd[1]:.2f}' + ('' if o['kind'] == 'sign' else f'×{o["h"]}')), []).append(f'({(x0 + x1) / 2:.2f}, {(y0 + y1) / 2:.2f})' + SW.get(o.get('face'), ''))
for (k, s), v in g2.items(): P(f'| {k} | {s} | {len(v)} | {" ".join(v)} |')
P(f'''
## 12. 공용 파일을 고쳐야 되는 것 (이번엔 하지 않음 — 부장에게 넘기는 목록)
| 것 | 왜 공용인가 | 13층에서 이번에 하는 만큼 |
|---|---|---|
| 중정 쪽 유리(y 45 위 약 68 m) | 층 안 벽은 `section12.js`가 판 모양대로 돌벽을 세움(14층만 f===14 갈래로 유리), 바깥 모습은 건물 겉 코드. 둘을 같이 바꿔야 함 | 돌벽 그대로. 그 앞 벤치 4·화분 2는 도면 자리에 놓음 |
| 13층 모듈 부르는 줄 | 2장 길이 안 될 때만 `section12.js`·`commons.js`에 한 줄 | 되도록 0 |
| 문화홀 천장 3.5 m | 3D 천장·보 자료가 도면에 없음. 공용 천장판이 3.5 m보다 낮으면 화면 위 끝(3.45)이 걸림 | 재서 보고. 걸리면 화면을 줄이지 말고 먼저 물어봄 |
| 화장실 가림벽 옆 폭·세면대 깊이 | `wc13.js`를 여러 층이 같이 씀 | 손대지 않음 |

## 부록 A. 그림이 없는 것 (새로 뽑지 않고 이렇게 대신함)
| 없는 그림 | 대신 |
|---|---|
| 강좌실 칠판 | 흰 판 + 가는 테(글씨 없음) |
| 옷·앞치마·조정 기계·피아노 | 단색 간단 3D |
| W2·E2 안내, 방 이름 | 게임 글자 함수 |
| 요리 기계 | 간단한 3D + 15F/M24 금속 |

## 부록 B. 자동 점검
- 도면 문제 합계 {CK["합계"]} · 적힌 경로 {len(paths)}개 중 없는 것 {sum("경로 없음" in m for m in miss)}
- 다시 쓰는 그림 ''' + ' · '.join(f'{k[:-1]}층 {len(v)}장({", ".join(sorted(v))})' for k, v in used.items()) + f'''
- 새 그림 {len(NEED)}장(필요목록) 중 안 쓰인 것: {", ".join(sorted(NEED - un)) or "없음"} · 아직 폴더에 없는 것: {sum(not os.path.exists(f"{H}/재질글씨그림/{n}.jpg") for n in NEED)}장
- 대응 못 한 것: {len(miss)}''')
if NEED - un: miss.append('안 쓰는 새 그림 ' + str(NEED - un))
if CK['합계'] or CK['대상'] != f'{V_}_안.json': miss.append('도면 검사가 0건이 아님')
open(H + '/ChatGPT_넘김.md', 'w').write('\n'.join(A) + '\n')
print('objs', len(O), '만들 것', len(BUILD), '△', GSUM, '줄', len(A), '안 맞음', len(miss)); [print(' -', m) for m in miss]
sys.exit(1 if miss else 0)
