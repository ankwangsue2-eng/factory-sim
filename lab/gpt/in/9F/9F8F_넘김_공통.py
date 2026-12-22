#!/usr/bin/env python3
"""9·8층 ChatGPT 넘김 꾸러미 만들기(한 벌) — 도면 v2.1 json의 모든 가구·벽·문을 그림에 대응. 10F/넘김_만들기.py와 같은 꼴.
부르는 곳: 9F/넘김_만들기.py · 8F/넘김_만들기.py → make('9F') / make('8F'). 대응 못 한 것·없는 파일이 있으면 1로 끝남."""
import json, os, re, sys, math
from collections import OrderedDict, Counter
from PIL import Image
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../../..'); G = 'lab/gpt/a26/'; I9 = 'lab/gpt/in/9F/'
SW = {'N': '북', 'S': '남', 'E': '동', 'W': '서'}; dark = '#2B2D30'
def face(v):
    for k, d in (('E', (1, 0)), ('W', (-1, 0)), ('N', (0, 1)), ('S', (0, -1))):
        if v[0] * d[0] + v[1] * d[1] > .9995: return k
    return round(math.degrees(math.atan2(v[1], v[0])) % 360, 1)
def fsay(f): return SW.get(f) or f'{f}°'
def rng(v):
    r, i = [], 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[j + 1] == v[j] + 1: j += 1
        r.append(str(v[i]) if i == j else f'{v[i]}~{v[j]}'); i = j + 1
    return ','.join(r)
def make(FL):
    N9 = FL == '9F'; n = FL[:-1]; IN = f'lab/gpt/in/{FL}/'; H = f'{ROOT}/{IN}'; V_ = f'{FL}_v2.1'
    J = json.load(open(f'{H}도면/{V_}_안.json')); F = json.load(open(f'{ROOT}/{G}src/layout20/floor-{FL}.json')); CK = json.load(open(f'{H}도면/{V_}_검사결과.json')); O, W = J['objs'], J['walls']
    NEED = {m[0]: m[1] for m in re.findall(r'^\| ([SGTDA]\d\d) \| ([^|]+) \|', open(f'{ROOT}/{I9}재질글씨그림/필요목록.md').read(), re.M)}; NEED = {k for k, v in NEED.items() if n in v}
    miss, used, un, _a = [], {}, set(), {}
    def use(f, k):
        used.setdefault(f, set()).add(k)
        if not os.path.exists(f'{ROOT}/lab/gpt/in/{f}/재질글씨그림/{k}.jpg'): miss.append(f'파일 없음 {f}/{k}')
        return f'**{f}/{k}**'
    def mul(f, k, hx, lim=1.12):
        if (f, k) not in _a: _a[f, k] = Image.open(f'{ROOT}/lab/gpt/in/{f}/재질글씨그림/{k}.jpg').convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0))
        q = [int(hx[i:i + 2], 16) / a for i, a in zip((1, 3, 5), _a[f, k])]
        if max(q) > lim: return None
        s = use(f, k); return f'{s} 그대로' if all(abs(v - 1) <= .09 for v in q) else f'{s} × #' + ''.join(f'{min(255, round(v * 255)):02X}' for v in q) + f'(→ {hx})'
    def first(hx, *c):
        for f, k in c:
            s = mul(f, k, hx)
            if s: return s
        return f'단색 {hx}'
    wood = lambda c: first(c, ('15F', 'M12'), ('15F', 'M11'), ('15F', 'M17')); cloth = lambda c: first(c, ('17F', 'M21'), ('17F', 'M23')); steel = lambda: use('15F', 'M24')
    def new(k):
        un.add(k)
        if k not in NEED: miss.append(f'필요목록에 {FL} 것으로 없음 {k}')
        return f'**새 9F/{k}**'
    kw = lambda w, *k: any(q in w for q in k)
    def board(o):      # 벽 진열장 앞면
        w, r = o.get('what') or '', o['room']
        if kw(w, '책장'): return use('10F', 'G01')
        if kw(w, '포장·쇼핑백'): return use('10F', 'G09')
        if N9:
            if kw(w, '조리 도구'): return new('G05')
            return new('G02' if r.startswith('LUMITREN') else 'G01' if r[:4] in ('NEST', 'ORBY') else 'G03')
        if kw(w, '수건', '바구니', '수납함', '정리대'): return use('10F', 'G08')
        if kw(w, '쿠션', '앞치마'): return new('G06')
        if r.startswith('HERVINOX'): return new('G03')
        if kw(w, '접시', '컵', '그릇', '선물', '소품'): return new('G04')
        if kw(w, '냄비', '팬', '칼', '도마', '수저', '조리', '후추'): return new('G05')
        miss.append('진열판 못 정함 ' + o['label']); return '?'
    def top(o):        # 섬·평대 윗면
        w, r = o.get('what') or '', o['room']
        if N9: return new('T01') if r[:4] in ('LUMI', 'NEST', 'ORBY', '삼성스토', 'LG베스') or '스피커' in w else wood(o['col']) + ' + 작은 가전 모형 3(≤ 150△)'
        if kw(w, '이불', '담요', '만져 보는'): return cloth('#D9C6B4') + '(접은 이불 낮은 상자 3)'
        if kw(w, '잠옷'): return use('10F', 'T02')
        if kw(w, '작은 가구'): return wood('#DCC9A8') + ' + 작은 스툴 모형 2'
        return new('T02')
    def omap(o):
        k, L, c, w = o['kind'], o['label'], o['col'], o.get('what') or ''
        if o.get('src') == 'wc13': return f'a26 화장실 그대로(`{G}cinema/wc13.js`, 새로 만들지 않음)'
        if o.get('fix'): return '만들지 않음 — 비워 둘 자리' if k == 'turn' else 'a26 장애인 화장실 기구 모양, 자리만 json대로'
        if k == 'fridge': return f'앞면 {new("A03" if kw(w, "오븐", "식기", "식세기") else "A01")} · 옆·위 단색 {c}' + (' (앞면에 유리문 어두운 판 1장)' if '와인' in w else '')
        if k == 'wash': return (f'앞면 {new("A02")}' if '세탁' in w else '앞면 어두운 거울 느낌 단색 #3B4147 + 세로 손잡이') + f' · 옆·위 단색 {c}'
        if k in ('tv', 'tvst'): return f'화면 {new("D01")}(빛나는 재질, 약하게) · 틀 {dark}' + (' · 아래 낮은 장 ' + wood('#8A6243') if k == 'tvst' else '')
        if k == 'gond': return f'앞면 {board(o)} 1장 · 옆·위 {wood(c)}'
        if k == 'shelfb': return f'앞면 {new("G06")} 1장 · 옆·위 {wood(c)}'
        if k == 'ward': return f'문짝 2 {wood(c)} · 가운데 세로 홈·손잡이 {dark}'
        if k == 'side': return f'{wood(c)} · 문 홈 2줄' + (f' · 위 접시·화병 모형 3(≤ 120△)' if '접시' in w else '')
        if k == 'isle': return f'윗면 {top(o)} · 옆면 네 쪽 {wood(c)}'
        if k == 'dgon': return f'양 긴 쪽 {new("G05" if kw(w, "냄비") else "G04")} 아래 절반 · 윗면 {new("T02")} · 옆 {wood(c)}'
        if k in ('flat', 'flat2'): return f'윗면 {top(o)} · 옆면 네 쪽 {wood(c)}'
        if k in ('demo', 'dbar'): return f'몸통 {wood(c)} · ' + ('위에 인덕션 판(어두운 단색)·수전' if '부엌 섬' in w else '윗면 ' + (top(o) if N9 else '작은 기기·도구 모형 3(≤ 150△)'))
        if k == 'window': return f'상판·받침 {wood(c)} · 위에 상품 모형 1(≤ 120△)'
        if k in ('count', 'count2'): return f'몸통 {wood(c)} · 상판 {use("15F", "M18")} · 계산기 {2 if k == "count2" else 1}(간단 3D) · 낮은 칸 0.75'
        if k == 'rack': return f'앞면 {use("10F", "G09")} · 기둥 {steel()}' + (' · 앞에 가는 격자 철망문(반투명 1장)' if '철망' in L else '')
        if k == 'work': return f'상판 {wood(c)} · 다리 {dark}'
        if k in ('bed', 'bed1'): return f'이불 {cloth(c)} · 베개 단색 #F2F0EC {2 if k == "bed" else 1} · 틀 {wood("#B99468")}'
        if k == 'night': return wood(c)
        if k in ('sofa3', 'sofa2'): return ((use('17F', 'M11') + '(가죽)') if '가죽' in w else f'천 {cloth(c)}') + f' · 밑판 {dark}'
        if k == 'arm': return f'{cloth(c)} · 다리 {wood("#8A6243")}'
        if k in ('ctable', 'dine', 'desk', 'table', 'table_r', 'talk', 'talk3', 'talkw'): return f'상판 {wood(c)} · 다리 {dark}' + (f' · 모니터 화면 {use("15F", "D03")}(의자 쪽을 봄)' if k == 'desk' and '컴퓨터' in w else '') + (' · 위에 접시·컵 모형 2벌(≤ 150△)' if '상차림' in w else '')
        if k in ('chair', 'stool'): return f'좌판{"·등" if k == "chair" else ""} 단색 {c} · 다리 {dark}'
        if k in ('bench3', 'bench2'): return f'나무 {wood(c)} · 방석 {use("15F", "M15")}'
        if k == 'recy': return f'몸통 단색 {c} · 앞 띠 {use("15F", "S20")}'
        if k == 'plant': return '화분 모형(a26 것 재사용)'
        if k == 'kwall': return f'아래 장 {use("15F", "M17")} · 상판 {use("15F", "M18")} · 볼 파임·수전 · 인덕션 판'
        if k == 'part': return f'단색 {c}' + (' — 바깥벽 쪽에 틈 없이 붙임' if '설비' in L else (' + 선반 2줄' if '선반' in L else ''))
        if k == 'gate': return f'낮은 문 {wood(c)}'
        if k == 'sink': return f'아래 장 {use("15F", "M17")} · 상판 {use("15F", "M18")} · 정수기 앞 {use("15F", "D13")}'
        if k == 'rug': return f'바닥 깔개 {cloth(c)}'
        if k == 'fit': return f'벽 단색 {c}(천장까지 아님, 2.3 m) · 문 = 커튼 {cloth("#C8BBA6")} · 안쪽 5가지는 아래 줄'
        if k == 'fitin': return '바닥 원 표시 없음 — 비워 둘 자리' if '회전' in L else '커튼 ' + cloth('#C8BBA6') if '커튼' in L else '거울 = 밝은 회색 판(진짜 거울 금지)' if '거울' in L else f'단색 {c}'
        if k in ('stage', 'podium'): return f'윗면 {wood(c)} · 앞 테두리 0.08과 옆면 #5B4636(바닥과 다른 짙은 색) · 밑에 간접등 띠 3000K 1줄' + (' · 0.4 높이' if o['h'] == .4 else '')
        if k == 'shopsign': return f'**a26 간판 그대로**(retail20 `logo`)' if 'a26 그림' in L else f'있는 로고를 씀 — `docs/dept/브랜드/그림/8F/{o["room"].split("(")[0]}_로고.jpg`(흰 바탕을 지운 png로 만들어 `retail/logos20/`에 새 파일로)'
        if k == 'hang': return '천장에 매단 얇은 판 양면, 글자 = 게임 글자 함수(json `down`·`up` 매장 이름 + 화살표 도형)'
        if k == 'sign': return new('S01' if N9 else 'S02')
        if k == 'exitsign': return '초록 피난구 유도등(a26 것 재사용)'
        if k == 'guide': return '통로 유도등(a26 것 재사용), 화살 = json `dir`'
        if k == 'ext': return '빨강 소화기 벽 걸이(a26 것 재사용)'
        if k == 'fire': return '소화전함 — 벽 밖으로 0.2 나온 상자(엘리베이터 벽에 구멍 내지 않음)' if '벽 밖' in L else '소화전함(a26 것 재사용)'
        miss.append(f'대응 없음 {k} {L}'); return '?'
    BUILD = [o for o in O if not o.get('src') and not o.get('fix') and not o.get('mark') and o['kind'] not in ('fire', 'ext')]
    cnt = Counter(o['kind'] for o in BUILD); DR = [w for w in W if w['kind'] == 'door']; seats = J['자리']
    gr = OrderedDict()
    for i, o in enumerate(O): gr.setdefault((o['room'], o['kind'], o['label'].split(' — ')[0] if o.get('mod') else o['label'], round(o.get('z0', 0), 2), omap(o)), []).append(i)
    Tn = {k: len(J['소방'][k]) for k in ('S', 'D', '비상조명', '시각경보기')}; nf = Counter(o['kind'] for o in O); SHP = [k for k, r in J['칸'].items() if r['kind'] in ('app', 'it', 'real', 'furn', 'bed', 'kit')]; short = lambda s: s.split('(')[0]
    WL = []
    for r in F['retail20']:
        if not r.get('wall'): continue
        x, y, z, w, h, a = r['wall']; hits = [o['h'] + o.get('z0', 0) for o in O if o['box'][0] - .3 < x + w / 2 * abs(math.cos(a)) and x - w / 2 * abs(math.cos(a)) < o['box'][2] + .3 and o['box'][1] - .3 < y + w / 2 * abs(math.sin(a)) and y - w / 2 * abs(math.sin(a)) < o['box'][3] + .3 and o['h'] + o.get('z0', 0) > z - h / 2 and not o.get('mark') and not o.get('wall')]
        WL.append((r['id'], r['name'], (x, y), z, h, max(hits) if hits else None))
    fl = first('#D9CFBE', ('15F', 'M05'), ('15F', 'M18')); st = first('#BDB8AE', ('15F', 'M07')); wh = first('#EEE8DD', ('15F', 'M08')); ref = {'9F': {'app': '9F/R02', 'it': '9F/R01', 'real': '9F/R01'}, '8F': {'furn': '8F/R01', 'bed': '8F/R01', 'kit': '8F/R02', 'real': '8F/R02'}}[FL]
    MM = [(short(k), fl + ('' if N9 else (' · 방 꾸민 자리(깔개)만 ' + wood('#CFC4B2') if J['칸'][k]['kind'] == 'furn' else '')), wh + ' + 기둥 띠 ' + wood('#A9835F'), '3400K', ref[J['칸'][k]['kind']]) for k in SHP] + [('직원 뒷방 2 · 창고 · 짧은 휴게 2', st, first('#EEEBE5', ('15F', 'M08')), '4000K', ''), ('손님 복도·EV 홀·화장실·계단·다리', 'a26 그대로', 'a26 그대로', 'a26 그대로', '')]
    def pos(o):
        p = o['poly'][:4]; return sum(q[0] for q in p) / 4, sum(q[1] for q in p) / 4
    def dsay(w):
        if w['typ'] == 'bridge': return '평소 천장 속(보이는 것은 상자·레일뿐)'
        if w.get('sv'): return ('양여닫이' if w['double'] else '여닫이') + f' · {SW[face(w["sv"])]}쪽으로 · 경첩 = ' + ('양쪽' if w['double'] else f'a({w["a"][0]}, {w["a"][1]})')
        if w.get('pocket'): (ax, ay), (bx, by) = w['pocket']; return f'미닫이, 문짝 자리 ({ax:.2f}, {ay:.2f})~({bx:.2f}, {by:.2f})'
        return '떼는 판(안 돎)' if w['typ'] == 'pipe' else '문짝 없음(영업 중 트임)'
    A = []; P = A.append
    paths = [f'{IN}도면/{V_}_안.json', f'{IN}도면/{V_}_전체.png', f'{IN}도면/{V_}_재질표.md', IN + '00_최종결정.md', 'lab/gpt/in/원경/00_최종결정.md', G + f'src/layout20/floor-{FL}.json', G + f'packs/floor-{FL}.js', I9 + '재질글씨그림/필요목록.md', G + '05_KnowHow.md', G + 'cinema/section12.js', G + 'cinema/wc13.js', G + 'retail/fashion19.js'] + [f'{IN}도면/{V_}_확대_{k}.png' for k in ('서쪽', '동쪽', '남서', '남동', '북쪽', '북쪽끝')] + ([] if N9 else [f'docs/dept/브랜드/그림/8F/{k}_로고.jpg' for k in ('KILNMERE', 'NUAGEL')])
    for p in paths:
        if not os.path.exists(f'{ROOT}/{p}'): miss.append('경로 없음 ' + p)
    q_ = lambda s: f'`{s}`'; fix = sum(len(r['fixtures']) for r in F['retail20'] if not r['id'].endswith('BK'))
    hh = {'9F': (38.9, '가전 · 테크'), '8F': (34.7, '리빙')}[FL]
    P(f'''# {n}층 {"가전·테크관(서 대형 가전 / 동 IT·소형 가전)" if N9 else "리빙(서 가구·침구 / 동 주방·그릇)"} — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)
> `{IN}넘김_만들기.py`가 도면 v2.1 json과 a26 자료에서 자동으로 뽑음. 도안팀 v2 {"87" if N9 else "85"}점 합격 → 남은 지적까지 고친 판 = v2.1(검사 {len(CK["문제"])}가지 {CK["합계"]}건).

## 0. 무엇을 만드나 (한 줄)
지금 게임 **a26 {n}층의 매장·뒷방 가구를 도면 v2.1 그대로 바꾸고 가볍게 만든다.** 건물 껍데기·코어·화장실 기구·중정 유리·다리 몸통·매장 간판은 그대로. **사람 0명. 다른 층 변화 0.**

## 1. 읽을 파일 (이 순서)
| 순서 | 파일 | 무엇 |
|---|---|---|
| 1 | {q_(paths[0])} | **원본 도면.** objs {len(O)}줄(만들 것 {len(BUILD)}) · walls {len(W)}줄(문 {len(DR)}) · 비움(비워 둘 길) {len(J["비움"])}곳 · 칸 {len(J["칸"])} · 코어 {len(J["코어"])} · 소방 |
| 2 | {q_(paths[1])} · 확대 6장 `{IN}도면/{V_}_확대_*.png` | 도면 그림(확대에 소방 점까지) |
| 3 | {q_(paths[5])} | 지금 {n}층 원본(`plate`·`bridges`·`cores`·`solids`·`roof20`은 여기 것 그대로) |
| 4 | {q_(paths[3])} · {q_(paths[4])} | 결정 원본 |
| 5 | {q_(paths[2])} | 재질 · 모양 종류와 개수 |
| 6 | {q_(paths[7])} | 새 그림 목록. {n}층이 쓰는 것 {len(NEED)}장(9·8층이 한 폴더 `{I9}재질글씨그림/`을 같이 씀) |
| 7 | {q_(paths[8])} 5~8장 | 게임 규칙(번호·보호 대상·LOD·폰 성능) |

**그림 이름**: `15F/M11` = `lab/gpt/in/15F/재질글씨그림/M11.jpg`(17F·10F도 같은 꼴), `새 9F/G01` = `{I9}재질글씨그림/G01.jpg`. "× #색" = 그림에 그 색을 곱함(괄호 = 곱한 뒤 색). **새 그림이 폴더에 아직 없으면 멈추지 말고 단색으로 먼저 다 만들고, 들어오면 그 자리에 끼운다**(대신 쓸 색 = 부록 A).

**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** {n}층 바닥 {hh[0]} m, 층고 4.2 m, 천장 3.2 m. `poly` = [뒤왼, 뒤오른, 앞오른, 앞왼], `fv` = 앞면이 보는 쪽(단위 벡터), `box` = 둘레 네모(비스듬한 가구는 `poly`가 맞음). `z0` = 단 위에 올린 물건의 바닥 높이.

## 2. 고칠 수 있는 파일 (이 밖은 손대지 않음)
| 고침 | 파일 |
|---|---|
| 새 파일 하나 | `{G}src/unit{n if N9 else "8"}.js` ({n}층 가구 그리기. 이름은 바꿔도 되지만 하나만) |
| {n}층 팩 | {q_(paths[6])} (자료 + 위 파일 내용을 같이 담음) |
| {n}층 도면 자료 | {q_(paths[5])} |''' + ('' if N9 else f'''
| 새 로고 그림 2장 | `{G}retail/logos20/ans-08f-kilnmere.png` · `ans-08f-nuagel.png` (8장) |''') + f'''

**고치지 않음**: `engine.js` · `commons.js` · `runtime.js` · `viewer.js` · `cutview12.js` · `index.html` · `building.js` · `packs/vista26` · `section12.js` · `wc13.js` · `lounge24.js` · `fashion19.js`·`retail-*.js` · 다른 층 자료 전부.

**{n}층 것을 부르는 길 (코드만 읽고 찾음, 돌려 보지는 않음 — 먼저 확인할 것)**
- `section12.js`는 `data.retail20`(매장 가구·간판) → `data.support20`(직원 방) → `data.lounge24`가 있고 `window.Lounge24`도 있으면 `window.Lounge24(C,{{data,f,h,box,cyl,occupied}})` 순서로 그림.
- 그래서 ① `retail20`에는 매장 8곳의 이름·간판·포스터 줄만 남기고 `fixtures`는 비움(`{FL}-BK` 줄은 뺌) ② `support20`은 비움 ③ {n}층 자료에 `lounge24: []`(빈 줄)을 넣어 위 자리가 불리게 하고, **f가 {n}일 때만** {n}층 가구를 그림.
- **10층과 다른 점 두 가지**: {n}층을 열 때는 `lounge24` 팩을 받지 않음(10~15층만 받음) → `window.Lounge24`가 아직 없을 수 있음. 또 팩은 한 번 받으면 다시 실행되지 않으므로, {n}층을 먼저 보고 10층을 열면 `lounge24.js`가 `window.Lounge24`를 새로 덮어써서 **{n}층에 돌아왔을 때 가구가 사라질 수 있음.**
- 권하는 방법: 층마다 그리는 함수를 표 하나(`window.Unit20 ??= {{}}; Unit20[{n}] = …`)에 넣고, `window.Lounge24`는 값을 넣어도 감싼 것이 남는 꼴(get/set)로 한 번만 정의. 10층 모듈이 이미 비슷한 틀을 만들었으면 **그 틀에 {n}층만 더함**(두 번 감싸지 않기). 그려야 할 원래 함수가 없으면 건너뜀.
- 꼭 시험: {n} → 10 → {n} → 11 → {n}층 차례로 열어도 가구가 그대로, 10~15층 라운지도 그대로.
- 이 길이 안 되면 공용 파일을 몰래 고치지 말고 12장 목록에 "한 줄 필요"로 적어 보고.

## 3. 지금 게임(a26) {n}층 ↔ v2.1
| 것 | 지금 a26 | v2.1 | 일 |
|---|---|---|---|
| 판·코어·계단·EV·화장실 4실 | `plate`·`cores`·`wc13` | 같음 | **그대로** |
| 매장 8곳 가구 | `retail20` 가구 {fix}개 + 상품 자료 | 같은 모양을 되풀이(상품 = 그림판) | **전부 새로** |
| 매장 이름·간판·포스터 | `logos20`·`posters20` | 같음 | **그대로**''' + ('(삼성스토어·LG베스트샵만 입구를 따라 옮김, 8장)' if N9 else '(KILNMERE·NUAGEL은 글자판 → 로고 그림, 8장)') + f''' |
| 직원 뒷방·창고·휴게 | `{FL}-BK` + `support20` | 랙·작업대·탁자 새 자리 | **둘 다 끄고 새로** |''')
    if N9: P('| 두 체험관 입구 | 중정 다리 끝 바로 앞 | 다리에서 3 m 넘게 떨어짐 | **옮김**(`doors`·`edges`·`retail20.door` 셋 다) |\n| 중정 다리 | 문·가구 없음 | 양 끝 셔터 2.7 + 옆 방화문 0.9 + 고정 방화 유리 0.8, 전망 벤치 2 + 짧은 돌벽 | **새로**(8장) |')
    else: P('| 남쪽 두 매장 | 입구 1곳씩 | 계단 W1·E1 앞에 둘째 입구 1.8 | **새로**(`doors`·`edges`) |\n| 남쪽 앞 끝 | 손님이 걷는 바닥 | 높이 0.30 전시 단(사람 안 올라감) + 설비 벽 2.35 | **새로**(8장) |\n| HERVINOX | 세탁기·TV·냉장고가 잘못 놓임 | 작은 주방 가전 | **전부 새로** |')
    P(f'''| 아치 다리 양 끝 | 문 없음 | 천장 셔터 2.2 + 옆 방화문 0.9 | **새로**(8장) |
| 에스컬레이터 둘레 | 셔터 없음 | 셔터 네 면 + 옆 방화문 4 | **새로**(8장) |
| 장애인 화장실 2실 | 문 가운데 | 자동 미닫이, 북쪽으로 옮김. 기구는 a26 모양 | 문만 **옮김** |
| EV 홀·복도 | 비어 있음 | 벤치·화분·분리수거함·층 안내판 | **새로** |
| 소방 | 자료 0건(실행 때 `section12.js`가 저절로 벽에 붙이는 것이 있음) | 10장 13줄 개수 | **새로**(한 그물로). 저절로 붙는 것과 겹치면 하나만 남게 하고, 안 되면 보고 |
| 층 이름 | "{F["name"]}" | 같음 | **그대로** |

→ 방 번호와 `zones`는 그대로.

## 4. 방 — 바닥·벽 (천장은 모두 3.20 m, {use("15F", "M10")})
| 방 | 바닥 | 벽 | 조명색 | 분위기 참고 |
|---|---|---|---|---|''')
    for a, b, c, d, r in MM:
        if r and not any(x.startswith(r[3:]) for x in os.listdir(f'{ROOT}/lab/gpt/in/{r[:2]}/재질글씨그림')): miss.append('참고 없음 ' + r)
        P(f'| {a} | {b} | {c} | {d} | {"**" + r + "**" if r else ""} |')
    P(f'''조명은 빛나는 재질로만(진짜 조명 추가 0). 참고 그림(`lab/gpt/in/{FL}/재질글씨그림/R01_*.jpg`·`R02_*.jpg`)은 느낌만 — 가구 수·자리는 도면이 맞고, **그림에 보이는 바깥 창문은 만들지 않음**({n}층은 창 없는 돌 외벽).

| walls kind | 줄 | 만들 것 |
|---|---|---|''')
    WS = {'wall': '안쪽 벽 — a26과 같음. `배관 벽`(화장실 북쪽 끝)과 `post`가 붙은 방화 기둥·문틀·셔터 레일만 새로', 'wall_ext': '바깥 돌 외벽 — **a26 그대로**', 'glass_court': '중정 쪽 유리 — **a26 그대로**', 'glass_leg': '말발굽 비스듬한 안쪽 유리 난간 — **a26 그대로**', 'glass_shop': '매장 앞 유리 — **a26 그대로**(입구가 바뀐 곳만 맞춤)', 'rail': '다리 유리 난간 1.2 m — **a26 그대로**', 'edge_south': '앞 끝 — **a26 그대로**', 'glass_fire': '고정 방화 유리 0.8 × 3.2 m — **새로**(중정 다리 끝 2곳)', 'door': '5장'}
    for k, c in Counter(w['kind'] for w in W).items():
        if k not in WS: miss.append('벽 ' + k)
        P(f'| {k} | {c} | {WS.get(k)} |')
    P('\n## 5. 문\n| 문 | 도면 a → b | 여는 법 | a26과 |\n|---|---|---|---|')
    OLD = [(d[0] - 260, 18 - d[1], d[3]) for d in F['doors']]; nc = 0
    for w in DR:
        if w['frm'] == '코어': nc += 1; continue
        dd = min(math.dist(q[:2], (w['x'], w['y'])) for q in OLD); st = '**새로**' if w['typ'] in ('wicket', 'bridge', 'pipe') or '둘째' in w['label'] else '같은 자리' if dd < .03 else f'**{dd:.2f} m 옮김**'
        if w.get('pocket'): st += ' · **미닫이로 바꿈**'
        P(f"| {w['label'].split(' (')[0]} | ({w['a'][0]}, {w['a'][1]}) → ({w['b'][0]}, {w['b'][1]}) | {dsay(w)} | {st} |")
    P(f'| 코어 문 {nc}개(계단·부속실·EV·샤프트) | json `frm` = 코어 | a26 그대로 | 같음 |')
    P('\n## 6. 가구 → 그림 대응표 (json `objs` 번호는 0부터)\n| 방 | 종류 | 가구 | objs 번호 | 개수 | 높이 m | 붙일 것 |\n|---|---|---|---|---|---|---|')
    for (rm, k, lb, z0, m), ix in gr.items():
        o = O[ix[0]]; hz = f"{z0}~{z0 + o['h']:.2f}" if z0 else (f"{o['h']}" if o['h'] and k not in ('exitsign', 'guide', 'shopsign', 'hang') and not o.get('fix') else '-'); P(f'| {rm} | {k} | {lb} | {rng(ix)} | {len(ix)} | {hz} | {m} |')
    SG = [(new('S01' if N9 else 'S02'), '서·동 고객 EV 홀 벽', pos(o), face(o['fv']), 1.85, '1.20×0.60(json 자리의 가운데에 맞춤)') for o in O if o['kind'] == 'sign' and not o.get('fix')]
    wcd = [w for w in DR if w['typ'] == 'slide']
    SG += [(use('15F', 'S26'), '장애인 화장실 문 위', (w['x'] + (.07 if w['x'] < 40 else -.07), w['y']), 'E' if w['x'] < 40 else 'W', 2.35, '0.40×0.20') for w in wcd]
    SG += [(use('15F', 'S21'), f'직원 EV {a} 문 옆', (x, 59.6), 'N', 1.6, '0.40×0.20') for a, x in (('W3', 6.3), ('E3', 73.7))] + [(use('15F', 'S22'), '계단 A 부속실 문 동쪽', (22.25, 65.6), 'S', 1.6, '0.40×0.20'), (use('15F', 'S23'), '계단 B 부속실 문 서쪽', (57.75, 65.6), 'S', 1.6, '0.40×0.20')]
    P('\n## 7. 글씨 붙일 자리 (벽에 딱 붙임, 거울상 금지)\n| 그림 | 곳 | 도면 (x, y) | 보는 쪽 | 가운데 높이 m | 폭×높이 m |\n|---|---|---|---|---|---|')
    for g, w_, q, f_, z, s in SG: P(f'| {g} | {w_} | ({q[0]:.2f}, {q[1]:.2f}) | {fsay(f_)} | {z} | {s} |')
    P(f'| {use("15F", "S20")} | 분리수거함 {cnt["recy"]}개 앞 띠 | json | 앞 | 0.70 | 함 폭에 맞춤 |')
    P('직원 방·창고 문패와 매단 안내판 4개 글자는 게임 글자 함수. 코어 화장실 표지·층 숫자는 a26 그대로.\n\n**a26 매장 벽 로고(`retail20`의 `wall`)가 새 진열장에 가리는 곳** — 가운데 높이만 올림(자리·그림 그대로):\n| 매장 | 도면 (x, y) | 지금 높이 | 고칠 높이 |\n|---|---|---|---|')
    for i, nm, q, z, h, hit in WL:
        z2 = round(hit + .12 + h / 2, 2) if hit else z
        if z2 + h / 2 > 3.15: miss.append(f'{nm} 벽 로고 천장 넘음 {z2}')
        P(f'| {nm}({i}) | ({q[0]:.2f}, {q[1]:.2f}) | {z} | {"그대로" if not hit else f"**{z2}**"} |')
    P('벽 포스터가 새 진열장에 가리면 같은 매장의 빈 벽으로 옮기고 보고.\n\n## 8. 꼭 맞춰야 하는 곳')
    P('''- **아치 다리 양 끝(x 32.42 / 47.58, y 62.0~65.4 = 3.4 m, 빈틈 0)**: 남쪽부터 문틀 0.10 · 옆 방화문 0.90 · 기둥 0.12 · 셔터 2.20 · 레일 0.08(10층과 같음). 평소 = 셔터는 천장 속(상자·레일만 보임), 옆문은 실내 쪽으로 90° 열려 있음. 걸을 수 있는 폭 합 3.1 m. 다리 위에 물건 0.''')
    if N9: P('''- **중정 다리 양 끝(x 20 / 60, y 23.5~28.5 = 5.0 m, 빈틈 0)**: 남쪽부터 고정 방화 유리 0.80 · 기둥 0.20 · 셔터 2.70 · 기둥 0.20 · 옆 방화문 0.90 · 기둥 0.20. 불빛 경보기는 북쪽 끝 기둥(셔터 레일 없는 쪽).
- **중정 다리 전망 발코니**: 벤치 2(1.2 m) 사이에 짧은 돌벽 1.3 × 0.24 × 2.35, 돌벽 앞면에 소화전. 급수관은 바닥판 밑이라 안 보임(만들지 않음).
- **삼성스토어·LG베스트샵 입구**: 가운데 x 18.63 → **15.65**, 61.38 → **64.35**(y 23.5). `doors` 자리, `edges`의 유리 줄(옛 구멍은 유리로 막고 새 구멍 냄), `retail20`의 `door` x를 함께 고침.
- **삼성스토어 서재·게임 방**: 의자에 앉으면 남쪽 큰 화면이 보임(의자 = 책상 북쪽). 모니터 화면은 의자 쪽(북)을 봄.
- **두 체험관 끝 설비 벽(1.0 × 0.28 × 2.35)**: 바깥벽에 틈 없이 붙임. 옆 비스듬한 유리 난간과의 7 cm는 같은 색 마감으로 메움.''')
    else: P('''- **남쪽 앞 끝 전시 단(OAKSTEDT·KILNMERE)**: 높이 **0.30**(뾰족한 끝만 0.40), 앞 테두리·옆면은 바닥보다 확실히 짙은 월넛 + 밑 간접등 띠. 큰 단·앞쪽 단·구석 단은 json에 나뉘어 있지만 **한 덩어리로 보이게**(사이 줄 없음). 창고 벽과 틈 0. 단 위 물건은 `z0`에서 시작.
- **설비 벽 1.4 × 0.24 × 2.35**(서 x 22.1~23.5 / 동 56.5~57.9, y 7.66~7.90): 앞면에 소화전. 소화전 옆 0.5 m는 평평한 바닥(단 앞쪽이 x 21.6 / 58.4에서 끝남) — 이 자리를 메우지 말 것.
- **남쪽 통로 가구를 옮기지 말 것**: 둘째 계단까지 거리가 한도 50 m에 가까움(8방향으로 재면 49.9 m).
- **둘째 입구 1.8**(x 11.6 / 68.4, y 24): `doors` 줄과 `edges` 유리 구멍을 더함.
- **KILNMERE·NUAGEL 간판**: `docs/dept/브랜드/그림/8F/`의 로고를 바탕을 지운 png로 만들어 `retail20`의 `logo`에 이름을 넣음. 옛 `door` 5칸 가운데 높이·폭이 다른 매장과 다르면(2.65·1.8) 간판 높이를 3.0으로 맞춤. 게임이 새 로고를 못 읽으면 지금 글자판 그대로 두고 보고.
- **자주 옷 입어 보는 칸**: 벽에 틈 0, 안에 도는 자리 Ø1.5 비움. 거울은 밝은 판(진짜 거울 금지).
- **상차림 식탁 옆 의자 6개**는 전시용(앉는 자리로 세지 않음).''')
    P(f'''- **에스컬레이터 두 곳**: 셔터 줄 네 면 = json `소방.셔터`의 `line`. 큰 길 쪽(x 14.97 / 65.03) 양 끝은 셔터 대신 기둥 + 방화문 0.9(평소 닫힘): 남쪽 y 30.85~32.25, 북쪽 y 44.75~46.15(`고정벽`), 모서리까지 빈틈 0. 에스컬레이터 유리 난간은 y 32.1~44.9 안에서만 시작·끝나게 확인(더 나와 있으면 옆 방화문을 막으므로 보고). 셔터는 천장 상자만. a26은 `plan197.shutters`를 읽어 상자를 그리는 줄이 있음(`section12.js`) — {n}층 자료에 넣어 먼저 보고, 안 되면 모듈에서 그림.
- **엘리베이터 벽의 소화전 6개**: 벽을 파지 않고 0.2 m 나온 상자로.
- **미닫이 문**: 문짝이 밀려 가는 자리(5장)에 물건 0. 닫힌 모습이 기본.
- **화장실 4실 북쪽 끝**: 배관 벽(남 y 72.65 · 여 y 74.07) + 떼는 점검판 0.7. `wc13.js`는 고치지 않고 모듈에서 벽만 그림.
- 상품 = 선반마다 3D로 만들지 않음. 진열장 1칸 = 상자 + 앞면 그림 1장(+ 선반 턱 3줄까지).

## 9. 지킬 것
- **사람 0명**(`retail20`의 `staff` 자리에도 아무도 안 세움). **다른 층 변화 0.**
- 결정이라 바꾸지 않음: 아치 다리{"·중정 다리(가운데 발코니)" if N9 else ""} · 바깥 돌 외벽(유리 띠 없음) · 중정 유리 · 매장 이름과 간판 · 에스컬 옆 1 m 띠는 손님 길 · 화물 엘리베이터 앞은 지금 그대로 트임.
- **시작 판 = a26에 원경 patch4까지 얹은 것**(10층이 이미 얹힌 판이 있으면 그 판 위에. 아직이면 먼저 물어봄).
- 비워 둘 길 {len(J["비움"])}곳 안에 가구 0. 도면과 안 맞는 곳을 찾으면 마음대로 옮기지 말고 보고.
- 실제 상표는 {"삼성스토어·LG베스트샵" if N9 else "자주"} 간판(a26에 있는 것) 말고 새로 만들지 않음. 상품 앞면에도 상표 글자 0. 진짜 거울·유리 굴절·동영상 금지.
- **폰 한도(세로 390×844): 실내 그리기 ≤ 40회 · ≤ 50,000△**, 30fps 이상. 바깥 그리기까지 합친 값도 WebGL 호출을 직접 세서 같이 적음(앱 화면 숫자는 바깥을 뺀 값). **{n}층 지금 값은 잰 적이 없음 → 시작 전에 층 보기·이동 중을 먼저 재서 적음**(견줄 값: 10층 층 보기 112회·311,141△).
- 같은 모양은 묶어 그림(InstancedMesh). 가구 목표 합 약 {J["가구삼각형_목표"]:,}△(도면 쪽 추정, 1개 목표는 재질표 아래 표). 소방은 한 그물.
- 아틀라스 한 장(2048×2048 이하), 칸 ≤ 512 px. 그림 원본을 그대로 싣지 않음.
- 첫 빌드 즉시 + 20분마다 중간본 zip. 글 끝마다 "진행 ○○%(지금 하는 일)". 바꾼 파일 목록과 sha256. 끝나면 방마다 자기 점수(100점).

## 10. 통과 검사표 (끝났다고 하기 전에 전부, 숫자를 적어 보고)
| # | 검사 | 통과 기준 |
|---|---|---|
| 1 | 콘솔 오류 | 0. {n} → 10 → {n} → 11 → {n}층 차례로도 0이고 가구가 그대로 |
| 2 | 바뀐 파일 | 2장 표 {3 if N9 else 5}개뿐 |
| 3 | 만든 것 개수 | {", ".join(f"{k} {v}" for k, v in sorted(cnt.items()))} (합 {sum(cnt.values())}) |
| 4 | 가구 자리 | json과 가운데·크기 차이 ≤ 5 cm, 가구끼리·벽과 겹침 0 |
| 5 | 비워 둘 길 | {len(J["비움"])}곳 안 가구 0(바닥 표시·벽 부착물 빼고) |
| 6 | 자리 | {" · ".join(f"{short(k) if k in SHP else k} {v}" for k, v in seats.items())} (합 {sum(seats.values())}) |
| 7 | 옛 가구 | `retail20` 옛 가구·`{FL}-BK`·옛 `support20`이 화면에 0 |
| 8 | 간판 | 매장 8곳 입구 간판 {"a26과 같은 그림(두 체험관은 새 입구 위)" if N9 else "6곳 a26과 같은 그림 + KILNMERE·NUAGEL 로고"}, 벽 로고가 진열장에 안 가림 |
| 9 | 다리 끝 | 셔터 상자 {4 if N9 else 2} · 옆 방화문 {4 if N9 else 2}(열린 모습) · 벽 쪽 빈틈 0, 아치 다리 위 물건 0 |
| 10 | 에스컬레이터 | 셔터 상자 네 면 × 2 · 방화문 4 · 모서리 빈틈 0, 타고 내리는 앞 3 m 비움 |''')
    P('| 11 | 체험관·발코니 | 두 입구 새 자리, 옛 입구 구멍 0, 게임 방 화면이 의자 앞쪽, 전망 벤치 2·돌벽 1 |' if N9 else '| 11 | 남쪽 전시 단 | 높이 0.30(끝 0.40), 테두리가 바닥과 눈에 띄게 다름, 창고 옆 틈 0, 소화전 옆 0.5 m 평평 |')
    P(f'''| 12 | 문 | 5장 표 전부, 문짝 자리에 가구 0 |
| 13 | 소방 | 스프링클러 {Tn["S"]} · 감지기 {Tn["D"]} · 비상조명 {Tn["비상조명"]} · 시각경보기 {Tn["시각경보기"]}(가구에 안 가림) · 피난구 유도등 {nf["exitsign"]} · 통로 유도등 {nf["guide"]} · 소화전 {nf["fire"]} · 소화기 {nf["ext"]} |
| 14 | 글씨 | 7장 표 {len(SG) + 1}줄, 똑바로(거울상·잘림 0) |
| 15 | 사람 | 0명 |
| 16 | 그대로인 것 | 화장실 기구·중정 유리·다리 몸통·바깥 모습 전후 같음 |
| 17 | 다른 층 | 나머지 층·지하·옥상 사진 전후 같음. 특히 10~15층 창가 라운지 |
| 18 | 폰 한도 | 매장 {"KELVARA·삼성스토어·LUMITREN·HUMMIO" if N9 else "OAKSTEDT·KILNMERE·BRYNKELD·자주"}·다리 끝 5곳 실내 ≤ 40회·≤ 50,000△ + 층 보기(나눠서 표, 전 → 후) |
| 19 | 사진 | 매장마다 1장 + 위에서 본 {n}층 전체 1장 + 폰 세로 3장, 분위기 참고와 나란히 |

## 11. 가구 좌표표 (같은 모양끼리, 가운데 x, y → 앞면 쪽)
크기는 폭×깊이×높이 m. 폭 = 앞면 너비. °는 앞면 방향(동 0, 북 90). "@" = 바닥 높이 z0. 다르면 json이 맞음.
| 모양 | 크기 | 개수 | 자리 |
|---|---|---|---|''')
    g2 = OrderedDict()
    for o in BUILD:
        p = o['poly']
        if o['kind'] == 'stage' and len(p) != 4: g2.setdefault((o['kind'], f'모양은 json poly, 높이 {o["h"]}'), []).append(f'box {o["box"]}'); continue
        x, y = pos(o); g2.setdefault((o['kind'], f'{math.dist(p[0], p[1]):.2f}×{math.dist(p[1], p[2]):.2f}×{o["h"]}'), []).append(f'({x:.2f}, {y:.2f}){fsay(face(o["fv"]))}' + (f'@{o["z0"]}' if o.get('z0') else ''))
    for (k, s), v in g2.items(): P(f'| {k} | {s} | {len(v)} | {" ".join(v)} |')
    COL = {'A01': '#C9D6DC', 'A02': '#B8C7D1 + 어두운 원 2', 'A03': '#8E949A + 어두운 네모 2', 'D01': '#22303C', 'G01': '#C9B496 + 어두운 작은 네모', 'G02': '#B9BFC4', 'G03': '#D8D2C6', 'G04': '#EEE8DE', 'G05': '#6B6E70', 'G06': '#E9DCD0', 'T01': '#D9B98A', 'T02': '#E3CFA6', 'S01': '흰 #F2F1EE 바탕에 게임 글자 함수', 'S02': '흰 #F2F1EE 바탕에 게임 글자 함수'}
    P(f'''
## 12. 공용 파일을 고쳐야 되는 것 (이번엔 하지 않음 — 부장에게 넘기는 목록)
| 것 | 왜 공용인가 | {n}층에서 이번에 하는 만큼 |
|---|---|---|
| 셔터 내려오는 움직임 | 층마다가 아니라 공용 엔진 일. 8~11층을 한 번에 | 천장 상자·레일·옆문 모양만 |
| 중정 유리 | `building.js`·중정 외벽 공용 코드 | 손대지 않음 |
| 화장실 가림벽 옆 1.0 m · 세면대 깊이 0.31 m | `wc13.js`를 여러 층이 같이 씀 | 손대지 않음 |
| {n}층 모듈 부르는 줄 | 2장 길이 안 될 때만 `section12.js`·`viewer.js`에 한 줄 | 되도록 0 |
| 밖에서 보는 모습 | {n}층은 유리 띠 층이 아니라 바깥에서 안이 안 보임 | 할 일 없음 |

## 부록 A. 그림이 없을 때
| 그림 | 들어오기 전 대신 쓸 색 |
|---|---|''')
    for k in sorted(NEED): P(f'| 새 9F/{k} | {COL[k]} |')
    P(f'''의자·칸막이·막이문은 처음부터 단색(6장). 매단 안내판·문패는 게임 글자 함수. 간판·포스터는 a26 그대로.

## 부록 B. 자동 점검
- 도면 문제 합계 {CK["합계"]} · 적힌 경로 {len(paths)}개 중 없는 것 {sum("경로 없음" in m for m in miss)}
- 다시 쓰는 그림 {" · ".join(f"{f} {len(s)}장({', '.join(sorted(s))})" for f, s in sorted(used.items()))}
- 새 그림 {len(NEED)}장({", ".join(sorted(NEED))}) 중 안 쓰인 것: {", ".join(sorted(NEED - un)) or "없음"} · 이 파일을 만들 때 아직 폴더에 없던 것: {sum(not os.path.exists(f"{ROOT}/{I9}재질글씨그림/{k}.jpg") for k in NEED)}장
- 대응 못 한 것: {len(miss)}''')
    if NEED - un: miss.append('안 쓰는 새 그림 ' + str(NEED - un))
    open(H + 'ChatGPT_넘김.md', 'w').write('\n'.join(A) + '\n'); print(FL, 'objs', len(O), '만들 것', len(BUILD), '줄', len(A), '새 그림', len(NEED), '안 맞음', len(miss)); [print(' -', m) for m in miss]
    return 1 if miss else 0
