#!/usr/bin/env python3
"""11·12층 하늘 미술관 ChatGPT 넘김 꾸러미 만들기(한 벌) — 도면 v3.1 json의 모든 가구·벽·문·작품을 그림에 대응. 9F/9F8F_넘김_공통.py와 같은 꼴.
부르는 곳: 11F/넘김_만들기.py · 12F/넘김_만들기.py → make('11F') / make('12F'). 대응 못 한 것·없는 파일·두 층이 안 맞는 것이 있으면 1로 끝남."""
import json, os, re, math
from collections import OrderedDict, Counter
from PIL import Image
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../../..'); G = 'lab/gpt/a26/'
SW = {'N': '북', 'S': '남', 'E': '동', 'W': '서'}; dark = '#2B2D30'
MOVE = {(12, '미디어아트관(12층에서 내려가는 손님)'), (12, '빛 전시실(서)'), (12, '빛 전시실(동)')}      # a26 자리에서 옮긴 매표 직원 의자
def rng(v):
    r, i = [], 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[j + 1] == v[j] + 1: j += 1
        r.append(str(v[i]) if i == j else f'{v[i]}~{v[j]}'); i = j + 1
    return ','.join(r)
def mid(b): return (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
def stool_of(b):                                                          # upper.js 매표대 직원 의자 = local(0, -0.535)
    x0, y0, x1, y1 = b; cx, cy = mid(b); a = (math.pi if x0 > 40 else 0) if x1 - x0 > 1 else (-math.pi / 2 if x0 > 40 else math.pi / 2)
    return round(cx - .535 * math.sin(a), 3), round(cy + .535 * math.cos(a), 3)
TRI = dict(bench=60, chair=110, stool=70, table=60, counter=60, desk=60, steel=60, shelf=40, rack=60, rail=60, locker=30, equip=50, plant=120, sofa=90, casein=70, sign=14, hang=20, stairbox=12, fframe=12, stall=60, urinal=60, sink=90, screen=12, toilet=120, grab=30, fire=40, column=0)
HT = dict(stall=2.1, screen=2.1, urinal=1.1, sink=.85, toilet=.75, grab=.75, desk=1.0)
def make(FL):
    n = int(FL[:-1]); D11 = n == 11; IN = f'lab/gpt/in/{FL}/'; H = f'{ROOT}/{IN}'; V_ = f'{FL}_v3.1'; o_ = 23 - n
    J = json.load(open(f'{H}도면/{V_}_안.json')); E = json.load(open(f'{ROOT}/lab/gpt/in/{o_}F/도면/{o_}F_v3.1_안.json')); F = json.load(open(f'{ROOT}/{G}src/layout20/floor-{FL}.json')); FE = json.load(open(f'{ROOT}/{G}src/layout20/floor-{o_}F.json')); CK = json.load(open(f'{H}도면/{V_}_검사결과.json')); O, W = J['objs'], J['walls']
    NEED = dict(re.findall(r'^\| ([SGTDA]\d\d) \| ([^|]+) \|', open(f'{H}재질글씨그림/필요목록.md').read(), re.M))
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
    wood = lambda c: first(c, ('15F', 'M12'), ('15F', 'M11'), ('15F', 'M17')); cloth = lambda c: first(c, ('15F', 'M15'), ('17F', 'M21')); steel = lambda: use('15F', 'M24'); stone = lambda c: first(c, ('15F', 'M05'), ('15F', 'M07'), ('15F', 'M18'))
    def new(k):
        un.add(k)
        if k not in NEED: miss.append('필요목록에 없음 ' + k)
        return f'**새 {FL}/{k}**'
    TK = {t['표']: t for t in J['매표']}; stools = [o for o in O if o['label'] == '매표 직원 의자']; mv = []
    for t, s in zip(J['매표'], stools):
        a, b = stool_of(t['카운터']), mid(s['box'])
        if math.dist(a, b) > .03: mv.append((t['표'], a, b))
    if {(n, q[0]) for q in mv} != {q for q in MOVE if q[0] == n}: miss.append(f'옮긴 매표 의자 목록 다름 {[q[0] for q in mv]}')
    mvb = [q[2] for q in mv]
    def omap(o):
        k, L, c = o['kind'], o['label'], o['col']
        if o.get('src') == 'wc13': return ('A', f'a26 화장실 그대로(`{G}cinema/wc13.js`)')
        if o.get('lounge'): return ('A', '창가 라운지 — a26 `lounge24` 그대로')
        if k in ('art', 'case'): return ('A', 'a26 `Upper20`이 그림(12장 작품표)')
        if k == 'sculpt': return ('A', 'a26 `Upper20`의 조각 그대로')
        if k == 'screenm': return ('A', 'a26 `Upper20`의 영상 벽 그대로(그림 12장이 7초마다 바뀜)')
        if k == 'ticket': return ('A', 'a26 매표대 그대로')
        if L == '매표 직원 의자': return ('B', '좌판 단색 #416869 · 기둥 ' + dark + ' (a26 것은 끄고 새 자리에)') if any(math.dist(mid(o['box']), q) < .01 for q in mvb) else ('A', 'a26 매표대에 딸린 의자 그대로')
        if L == '지킴이 의자': return ('A', '`gallery20`의 `지킴이` 값만 새 자리로 → a26이 그림')
        if k == 'cam': return ('A', '`gallery20`의 `카메라` 값만 새 자리로 → a26이 그림')
        if k == 'column': return ('A', 'a26 것 그대로(없으면 보고)')
        if k in ('line', 'turn', 'wheel'): return ('X', '만들지 않음 — 비워 둘 자리')
        if k == 'bench':
            if '영상 보는' in L: return ('B', f'천 단색 {c} 덩어리, 등받이 없음')
            if '관람' in L: return ('B', f'다리 {wood("#5A3B26")} · 앉는 판 {wood("#B59877")}(a26 관람 의자와 같은 모양)')
            return ('B', f'나무 {wood(c)} · 방석 {use("15F", "M15")}')
        if k == 'equip': return ('B', f'몸통 단색 {c} · 앞 띠 {use("15F", "S20")}') if '분리수거' in L else ('B', f'낮은 받침 단색 {c} + 접은 휠체어 2·유아차 2 간단 모형(≤ 200△)')
        if k == 'plant': return ('B', '화분 모형(a26 것 재사용)' + (' — 크게 0.8 m' if '큰' in L else ''))
        if k == 'sign':
            if '층 안내판' in L: return ('B', new('S01'))
            if '비상 호출' in L: return ('B', '빨강 단추 작은 판')
            if '소개 글판' in L: return ('B', f'판 {c} + 게임 글자 함수: 방 이름 / 전시 주제(`gallery20`의 `주제`) / "표는 안에서" — 폭이 0.6 m보다 좁은 것은 두 줄까지')
            if '미술관 안내판' in L: return ('B', f'판 {c} + 게임 글자 함수 6줄(11층 ① ② ⑤ ⑥ · 12층 ③ ④ ⑦ ⑧ 방 이름)')
            return ('B', f'판 {c} + 게임 글자 함수: "맞은편 전시실 → 11층 다리"')
        if k == 'hang': return ('B', f'천장에 매단 얇은 판 양면, 바탕 #33475B · 글자 = 게임 글자 함수(라벨의 따옴표 안)')
        if k in ('table',): return ('B', f'상판 {steel()} · 다리 {dark}') if '작업대' in L else ('B', f'상판 {wood(c)} · 다리 {dark}')
        if k in ('chair', 'stool'): return ('B', f'좌판{"·등" if k == "chair" else ""} 단색 {c} · 다리 {dark}')
        if k == 'sofa': return ('B', f'천 {cloth(c)} · 밑판 {dark}')
        if k == 'steel':
            if '정수기' in L: return ('B', f'앞면 {use("15F", "D13")} · 옆·위 단색 #EDEDED · 높이 1.1')
            if '뒷줄' in L: return ('B', f'아래 장 {use("15F", "M17")} · 상판 {use("15F", "M18")} · 볼 파임·수전 · 커피 기계 앞 {use("15F", "D10")}')
            if '냉장고' in L: return ('B', f'아래 장 {use("15F", "M17")} · 위에 전자레인지 상자')
            if '항온' in L: return ('B', f'{steel()} 상자 + 앞면 가는 살, 높이 1.8')
            return ('B', f'접힌 판 단색 {c}')
        if k == 'counter': return ('B', f'몸통 {wood(c)} · 상판 {use("15F", "M18")} · 계산기 1(간단 3D)' + (' · 남쪽 끝 0.9 m는 높이 0.75' if '픽업' in L else ''))
        if k == 'desk': return ('B', f'몸통 {wood(c)} · 상판 {use("15F", "M18")} · 남쪽 앞 0.9 m는 높이 0.75(휠체어)')
        if k == 'shelf': return ('B', f'앞면 {use("10F", "G01" if "도록" in L else "G10" if "엽서" in L else "G03")} 폭 0.9~1.0 m마다 1장 · 옆·위 {wood(c)}')
        if k == 'locker': return ('B', f'앞면 {use("14F", "D01")}의 문짝 칸을 4열 × 3단으로 · 옆·위 단색 {c}')
        if k == 'rail': return ('B', f'철망 판 2장(반투명 1겹) · 틀 {steel()} · 그림은 걸지 않고 흰 포장판 2~3장만')
        if k == 'rack': return ('B', f'앞면 {use("10F", "G09")} · 기둥 {steel()}')
        if k == 'casein': return ('B', f'받침 {wood("#5A3B26")} 0.022~0.755 · 놋쇠 단색 #B89B6A 띠 0.06 · 유리 상자 0.28(불투명도 0.1 한 겹)' + (' · 안 = 흰 천판만(작품 0)' if '붙박이' in L else ' · 작품 4점은 a26이 그림'))
        if k == 'stairbox': return ('B', f'계단 옆면·밑면을 단색 {c} 판으로 막음(계단 밑 높이를 따라 비스듬히, 계단보다 위로 나오지 않게)')
        if k == 'fframe': return ('B', f'단색 {c}' + ('(유리 부분은 불투명도 0.16 한 겹)' if '유리벽' in L else ''))
        if k == 'toilet' or k == 'grab' or k == 'sink' and '무릎' in L: return ('B', 'a26 장애인 화장실 기구 모양, 자리는 json(a26이 이미 그리고 있으면 두 번 그리지 않음)')
        if k in ('stall', 'screen'): return ('B', f'물에 강한 월넛 무늬 판 {wood("#5B4636")}' + (' · 문짝 1, 안에 변기' if k == 'stall' else ''))
        if k == 'urinal': return ('B', '흰 도기, 돌출 0.30 이하(얇은 꼴) · 옆 작은 칸막이')
        if k == 'sink': return ('B', f'상판 {use("15F", "M18")} · 볼 1 · 수전 · 거울 대신 밝은 회색 판')
        if k == 'fire': return ('F', '소화전함(a26 것 재사용)' if '소화전' in L else '빨강 소화기 벽 걸이(a26 것 재사용)' if 'a24' not in L else 'a26 `lounge24`가 이미 그림 → 두 번 그리지 않음')
        if k == 'exitsign': return ('F', '초록 피난구 유도등(a26 것 재사용)')
        if k == 'guide': return ('F', '통로 유도등(a26 것 재사용), 화살 = json `dir`')
        miss.append(f'대응 없음 {k} {L}'); return ('B', '?')
    M = [omap(o) for o in O]; BUILD = [o for o, m in zip(O, M) if m[0] == 'B']; cnt = Counter(o['kind'] for o in BUILD); DR = [w for w in W if w['kind'] == 'door']; seats = {k: v for k, v in J['자리'].items() if v}
    Tn = {k: len(J['소방'][k]) for k in ('S', 'D', '비상조명', '시각경보기')}; nf = Counter(o['kind'] for o in O); hyd = sum(o['kind'] == 'fire' and '소화전' in o['label'] for o in O); ext = nf['fire'] - hyd; bud = sum(TRI.get(o['kind'], 60) for o in BUILD)
    # ---- 두 층이 맞는지 숫자로 ----
    UP = open(f'{ROOT}/{G}retail/upper.js', encoding='utf-8').read(); LO, HI = (J, E) if D11 else (E, J); st = []
    def eq(t, ok, v): st.append((t, ok, v)); ok or miss.append('두 층 안 맞음 ' + t)
    eq('안 계단 두 곳 좌표(json `안계단`)', J['안계단'] == E['안계단'], '두 층 json이 글자까지 같음')
    fl = [(8.8, 53.06, 1), (8.8, 57.53, 1), (66.7, 51.4, 1), (68.3, 54.37, -1)]; js = [(mid(q)[0], q[1] if s > 0 else q[3]) for a, s4 in zip(J['안계단'], ((1, 1), (1, -1))) for q, s in zip(a['fl'], s4)]
    eq('a26 계단 코드와 도면', all(f'flight({x:g},{y:g},{s},' in UP for x, y, s in fl) and all(math.dist(a[:2], b) < .011 for a, b in zip(fl, js)), 'a26 `flight` 4줄 = 도면 계단 네 토막')
    hh = (F['h'], FE['h']) if D11 else (FE['h'], F['h']); eq('높이', abs(hh[0] + 24 * .175 - hh[1]) < 1e-6, f'11층 {hh[0]} + 24단 × 0.175 = 12층 {hh[1]} m')
    vb = [(min(p[0] for p in v[0]), min(p[1] for p in v[0]), max(p[0] for p in v[0]), max(p[1] for p in v[0])) for v in (FE if D11 else F)['voids']]
    eq('12층 뚫린 곳', vb == [(8.0, 49.0, 17.0, 60.5), (65.4, 51.4, 69.6, 58.1)], '서 (8.0~17.0, 49.0~60.5) = 11층 미디어아트관 전체 / 동 (65.4~69.6, 51.4~58.1) = 11층 큰 전시실 가운데')
    top = [w for w in HI['walls'] if w['kind'] == 'gate' and w['방향'] == '양쪽'][0]; eq('서쪽 꼭대기 앞', abs(top['a'][1] - 60.5 - 1.05) < 1e-6, '계단 끝 y 60.5 → 12층 표 문 y 61.55까지 1.05 m 비움')
    # ---- 문 ----
    OLD = [(d[0] - 260, 18 - d[1], d[3], d[4], d[5]) for d in F['doors'] if d[5] != 'core']
    def dsay(w):
        L = w['label']
        if '배관' in L: return '떼는 판(안 돎)'
        if w['slide']:
            q = w['문짝']; return '자동 미닫이, 문짝이 밀려 가는 자리 ' + ' · '.join(f'({b[0]:.2f}, {b[1]:.2f})~({b[2]:.2f}, {b[3]:.2f})' for b in q)
        if w['double']: return f'쌍여닫이 · {SW[w["swing"]]}쪽으로 · 경첩 = 양 끝'
        return f'여닫이 · {SW[w["swing"]]}쪽으로 · 경첩 ({w["경첩자리"][0]}, {w["경첩자리"][1]}) · 90° 열린 끝 ({w["열린끝"][0]}, {w["열린끝"][1]})'
    def dnew(w):
        L = w['label']
        if '배관' in L: return '**새로**(모듈에서 벽과 같이)'
        if w.get('옆문'): return '**새로**(모듈에서만 그림, `doors`에는 안 넣음)'
        q = min(OLD, key=lambda q: math.dist(q[:2], (w['x'], w['y']))); d = math.dist(q[:2], (w['x'], w['y'])); k = ('card' if '카드' in L or '수장고' in L else 'slide' if '장애인' in L or '화장실' in L else 'open')
        s = '같은 자리' if d < .03 and abs(q[2] - w['w']) < .01 else f'지금 ({q[0]:.2f}, {q[1]:.2f}) 폭 {q[2]} → 여기' if d < 3 else '**새로**'
        return s + f' · `doors` 종류 `{k}`'
    A = []; P = A.append; q_ = lambda s: f'`{s}`'
    paths = [f'{IN}도면/{V_}_안.json', f'{IN}도면/{V_}_전체.png', f'{IN}도면/{V_}_재질표.md', IN + '00_최종결정.md', 'lab/gpt/in/원경/00_최종결정.md', G + f'src/layout20/floor-{FL}.json', G + f'packs/floor-{FL}.js', IN + '재질글씨그림/필요목록.md', G + '05_KnowHow.md', G + 'cinema/section12.js', G + 'cinema/wc13.js', G + 'retail/upper.js', G + 'packs/retail-upper.js', G + f'retail/gallery20/{FL}.webp', f'lab/gpt/in/{o_}F/도면/{o_}F_v3.1_안.json', 'lab/gpt/in/11F/00_최종결정.md', f'lab/gpt/duet3/2F14F/{FL}/작품표_{FL}.json', 'lab/gpt/in/11F/넘김_틀시험.js'] + [f'{IN}도면/{V_}_확대_{k}.png' for k in ('서쪽', '동쪽', '북쪽')] + ([G + 'retail/gallery20/media.webp', G + 'tools/inside_model24.py', G + 'tools/inside_bake24.py'] + [G + f'packs/inside-11F.{e}' for e in ('bin', 'json', 'webp')] if D11 else [G + 'retail/gallery20/11F.webp', 'lab/gpt/in/11F/도면/유리가능지도_점_11F_12F.json', 'lab/gpt/in/15F/3D변경메모_유리.md'])
    for p in dict.fromkeys(paths):
        if not os.path.exists(f'{ROOT}/{p}'): miss.append('경로 없음 ' + p)
    arts = J['작품']; kinds = Counter('영상' if a['종류'] == '영상 벽' else '조각' if a['종류'] == '조각' else '소장' if re.fullmatch(r'S\d+', a['id']) else '원작' for a in arts)
    if (len(arts), kinds['원작']) != ((63, 44) if D11 else (38, 21)): miss.append(f'작품 수 다름 {kinds}')
    HIDE = [(70.2, 51.3, '큰 전시실 관람 의자(새 자리 70.05, 51.45)')] if D11 else [(70.2, 51.3, '아래층 큰 전시실 관람 의자'), (69.4, 53.6, '아래층 옛 진열대 1'), (69.4, 56.4, '아래층 옛 진열대 2'), (68.0, 58.0, '아래층 옛 의자')] + [(a[0], a[1], f'매표 직원 의자 — {t}(새 자리 {b[0]:.2f}, {b[1]:.2f})') for t, a, b in mv]
    G20 = {q['id']: q for q in F['gallery20']}; zid = {r['zone']: k for k, r in J['칸'].items()}
    P(f'''# {n}층 하늘 미술관({"아래층 — 미디어아트관·큰 전시실·작은 전시실 1·3·카페·아트숍" if D11 else "위층 — 회랑·작은 전시실 2·빛 전시실 2·수장고·벤치 쉼터"}) — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)
> `{IN}넘김_만들기.py`가 도면 v3.1 json과 a26 자료에서 자동으로 뽑음. 도안팀 v3 {"89" if D11 else "85"}점 합격 → 남은 작은 지적까지 고친 판 = v3.1(검사 {len(CK["문제"])}가지 {CK["합계"]}건).

## 0. 무엇을 만드나 (한 줄)
지금 게임 **a26 {n}층의 가구·매표 칸막이·문·난간을 도면 v3.1 그대로 새로 만든다.** 작품 {len(arts)}점({" · ".join(f"{k} {v}" for k, v in kinds.items())})·매표대 {len(J["매표"])}곳·안 계단·건물 껍데기·코어는 **a26 것 그대로**. **사람 0명. 다른 층 변화 0.**

## 1. 읽을 파일 (이 순서)
| 순서 | 파일 | 무엇 |
|---|---|---|
| 1 | {q_(paths[0])} | **원본 도면.** objs {len(O)}줄(새로 만들 것 {len(BUILD)}) · walls {len(W)}줄(문 {len(DR)}) · aisles(비워 둘 길) {len(J["aisles"])}곳 · 칸 {len(J["칸"])} · 코어 {len(J["코어"])} · 작품 {len(arts)} · 안계단 · 소방 |
| 2 | {q_(paths[1])} · 확대 3장 `{IN}도면/{V_}_확대_*.png` | 도면 그림(확대에 소방 점까지) |
| 3 | {q_(paths[5])} | 지금 {n}층 원본(`plate`·`cores`·`solids`·`zones`·`pictures20`·`ticket20`{"·`media20`·`bridges`" if D11 else "·`voids`"}·`lounge24`는 여기 것 그대로) |
| 4 | {q_(paths[3])}{"" if D11 else " · " + q_(paths[15]) + "(두 층 공통 결정)"} · {q_(paths[4])} | 결정 원본 |
| 5 | {q_(paths[2])} | 재질(색·거칠기·금속값) |
| 6 | {q_(paths[7])} | 새 그림 {len(NEED)}장 |
| 7 | {q_(paths[11])} | 작품·조각·매표대·안 계단{"·영상 벽" if D11 else ""}을 그리는 코드. **읽기만** |
| 8 | {q_(paths[8])} 5~8장 | 게임 규칙(번호·보호 대상·LOD·폰 성능) |

**그림 이름**: `15F/M11` = `lab/gpt/in/15F/재질글씨그림/M11.jpg`(10F·14F·17F도 같은 꼴), `새 {FL}/S01` = `{IN}재질글씨그림/S01.jpg`. "× #색" = 그림에 그 색을 곱함(괄호 = 곱한 뒤 색). **새 그림이 폴더에 아직 없으면 멈추지 말고 단색으로 먼저 다 만들고, 들어오면 그 자리에 끼운다**(대신 쓸 것 = 부록 A).

**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** {n}층 바닥 {F["h"]} m, 층고 4.2 m, 천장 3.2 m{"(미디어아트관·큰 전시실 뚫린 곳만 12층 천장까지)" if D11 else ""}. `box` = [x1, y1, x2, y2], `face` = 앞면이 보는 쪽.

## 2. 고칠 수 있는 파일 (이 밖은 손대지 않음)
| 고침 | 파일 |
|---|---|
| 새 파일 하나 | `{G}src/unit{n}.js` ({n}층에서 새로 그리는 것. 이름은 바꿔도 되지만 하나만) |
| {n}층 팩 | {q_(paths[6])} (자료 + 위 파일 내용을 같이 담음) |
| {n}층 도면 자료 | {q_(paths[5])} |''' + (f'''
| 밖에서 보이는 11층 모형 3개 | `{G}packs/inside-11F.bin` · `.json` · `.webp` — **맨 마지막에** `tools/inside_model24.py`·`inside_bake24.py`로 다시 뽑음(파일 이름 그대로). 안 되면 옛것을 두고 보고 |''' if D11 else '') + f'''

**고치지 않음**: `retail/upper.js` · `retail-upper.js` · `section12.js` · `wc13.js` · `lounge24.js` · `engine.js` · `commons.js` · `runtime.js` · `viewer.js` · `cutview12.js` · `index.html` · `building.js` · `packs/vista26` · `retail/gallery20/*` · {o_}층과 다른 층 자료 전부.

**{n}층 것을 부르는 길 (코드만 읽고 찾음, 게임에서 돌려 보지는 않음 — 먼저 확인할 것)**
- `section12.js`는 `support20`(직원 방) → `niches20`(화분·의자) → `units20`이 있으면 `window.Upper20(C,{{data,f,h,T,field,box,cyl,headroom}})` → `lounge24` 순서로 그림. `Upper20`이 옛 가구(`units20`)와 **작품·조각·매표대·안 계단{"·영상 벽" if D11 else "·아래층 내려다보는 모형"}**을 다 그림.
- 그래서 {n}층 자료에서 ① `units20`·`shape21`·`support20`{"·`niches20`" if D11 else ""}은 **빈 목록 `[]`**(지우면 `Upper20`이 안 불려 작품까지 사라짐) ② `gallery20`의 `가운데`는 `[]`, `지킴이`·`카메라`는 새 자리(아래 표) ③ `doors`·`edges`는 5장대로 ④ `pictures20`·`ticket20`·`halls20`은 한 글자도 안 고침.
- 새 가구는 `Upper20`이 다 그린 **바로 뒤에** 이어 그림. `Upper20` 안에 숫자로 박힌 옛 물건 {len(HIDE)}개는 공용 파일을 고치지 않고, 넘겨주는 `box`·`cyl`을 감싸 **그 자리 것만 버림**:

| 버릴 것(가운데 x, y) | 무엇 |
|---|---|''')
    for x, y, t in HIDE: P(f'| ({x:.3f}, {y:.3f}){"" if D11 or "아래층" not in t else " · 높이 z < 0인 것만"} | {t} |')
    hj = ','.join(f'[{x:g},{y:g}{",1" if (not D11 and "아래층" in t) else ""}]' for x, y, t in HIDE)
    P(f'''
```js
;(()=>{{                                             // {n}층 팩 끝에 넣는 틀. 11·12층이 같은 틀을 씀(먼저 온 쪽이 한 번만 깖)
 const U=window.Unit20??={{}}
 U[{n}]={{hide:[{hj}],draw(C,x){{ /* 여기서 {n}층 새 가구를 그림 */ }}}}   // 셋째 칸 1 = z<0(아래층)만
 if(U.hook)return
 U.hook=true
 let orig=window.Upper20                              // 아직 안 왔으면 undefined
 const wrap=(C,x)=>{{
  const u=U[x.f];if(!u?.draw)return orig(C,x)          // 13·14·15·17층은 그대로 지나감
  const cut=g=>(X,Y,Z,...r)=>u.hide?.some(p=>Math.hypot(p[0]-X,p[1]-Y)<.03&&(!p[2]||Z<0))?undefined:g(X,Y,Z,...r)
  orig(C,{{...x,box:cut(x.box),cyl:cut(x.cyl)}});u.draw(C,x)
 }}
 Object.defineProperty(window,'Upper20',{{configurable:true,get:()=>orig&&wrap,set(v){{if(v!==wrap)orig=v}}}})
}})()
```
- 위 틀은 **진짜 `upper.js`를 화면 없이 node로 돌려** 시험함(`lab/gpt/in/11F/넘김_틀시험.js`): 팩이 먼저 오든 나중에 오든, 다시 덮어써도 내 것이 남고, 버릴 것 {len(HIDE)}개가 0이 되고, 그림 {61 if D11 else 53}장(소장 그림{'' if D11 else '·아래층 것'} 포함)·매표대 {len(J["매표"])}·계단 48단은 그대로, 13층은 전과 같음. 진짜 게임 화면에서는 아직.

**층을 오갈 때 가구가 사라지는 것 막기 (9층 넘김에 적힌 문제) — 까닭 셋, 막는 법 셋**
1. 팩은 한 번 받으면 다시 실행되지 않음. 나중에 온 `retail-upper` 팩이 `window.Upper20`을 새로 덮으면 감싼 것이 사라짐 → 위 틀처럼 **값을 넣어도 감싼 것이 남게**(get/set) 한 번만 정의. `window.Upper20=function…`으로 직접 감싸지 말 것.
2. 층을 떠나면 게임이 그 층의 모양·재질·그림을 모두 버림(`dispose`). 처음 만든 것을 변수에 담아 두었다가 다시 쓰면 빈 화면이 됨 → **`draw`가 불릴 때마다 모양·재질·그림을 새로 만들고**, 내 아틀라스 그림은 `const old=C.upper19Free;C.upper19Free=()=>{{old?.();tex.dispose()}}`로 이어서 버림. 그림을 다 읽을 때까지 기다리게 `C.readyUpper20=Promise.all([C.readyUpper20,내것])`.
3. 10·9·8·13층 모듈은 `window.Lounge24`를 감쌈. {n}층은 **`Lounge24`를 건드리지 않음** → 서로 지울 일이 없음. `Unit20` 표에 이미 다른 층 번호가 있으면 지우지 않고 {n}만 더함.
- 꼭 시험(가구 개수를 세어 처음과 같은지): {n} → {o_} → {n} → 13 → {n} → 10 → {n} → 9 → {n}, 그리고 새로고침 뒤 13 → {n}, {o_} → {n}.
- 이 길이 안 되면 공용 파일을 몰래 고치지 말고 14장 목록에 "한 줄 필요"로 적어 보고.

| `gallery20` 방 | `지킴이` 지금 → 새 | `카메라` 지금 → 새 |
|---|---|---|''')
    for q in F['gallery20']:
        rm = zid[q['id']]; a = next(o for o in O if o['room'] == rm and o['label'] == '지킴이 의자'); b = next(o for o in O if o['room'] == rm and o['kind'] == 'cam'); f_ = lambda b: '[' + ', '.join(f'{v:.2f}' for v in mid(b)) + ']'; P(f'| {q["id"]} {rm} | {q["지킴이"]} → **{f_(a["box"])}** | {q["카메라"]} → **{f_(b["box"])}** |')
    P(f'''
## 3. 지금 게임(a26) {n}층 ↔ v3.1
| 것 | 지금 a26 | v3.1 | 일 |
|---|---|---|---|
| 판·코어·계단·EV·코어 화장실 4실 | `plate`·`cores`·`wc13` | 같음 | **그대로**(화장실 북쪽 끝 배관 벽만 추가) |
| 작품 {len(arts)}점 | `pictures20` {len(F["pictures20"])} + `upper.js` 소장 그림·조각 | 자리·크기·높이 같음 | **그대로** — 하나도 옮기거나 더하지 않음 |
| 매표대 {len(J["매표"])}곳 | `ticket20` | 자리 같음 | **그대로**{"" if D11 else " + 직원 의자 3개만 옮김"} |
| 매표 칸막이·표 문 | 없음 | 낮은 유리 1.0 m {sum(w["kind"] == "barrier" for w in W)}토막 + 표 문 {sum(w["kind"] == "gate" for w in W)} | **새로**(9장) |
| 전시실 문 | 문 하나로 드나듦 | 들어가는 문·나가는 문 따로 | **새로**(5장) |
| 안 계단 | `upper.js`가 {"아래에서 위까지" if D11 else "−4.2 m부터"} 그림 | 같음 + 옆 유리 난간{"·밑 막음" if D11 else ""} | 계단은 **그대로**, 난간 판{"·막음" if D11 else ""}만 **새로**(8장) |''')
    if D11: P(f'''| 앞 화장실 2실 | 문 하나 1.8 m | 남·여 문 따로 + 가림벽 + 칸 | **새로**(지금 안에 기구가 그려지는지 못 확인 → 먼저 열어 보고, 있으면 두 번 그리지 않게) |
| 카페·아트숍 | `units20` | 한 줄 주방·11석 + 휠 1 / 책장·계산대 | **전부 새로** |
| 다리 양 끝·에스컬 둘레 | 셔터·문 없음 | 천장 셔터 + 옆 방화문 | **새로**(9장) |
| 창가 라운지 | `lounge24` 30줄 | 같음 | **그대로** |''')
    else: P('''| 빠진 벽 3곳 | `section12.js`가 뚫린 곳 둘레 벽을 다 빼서 계단 W2·직원 EV·화장실 벽까지 사라짐 | 벽 있음 | **새로 세움**(9장, 공용 파일은 안 고침) |
| 동쪽 계단 꼭대기 난간 틈 0.55 m | 뚫려 있음 | 막음 | **새로**(8장) |
| 작품 수장고 | `units20` 선반 | 걸이 레일 5 + 상자 선반 6 + 작업대 | **전부 새로** |
| 빈 바닥 2곳(옛 에스컬 자리) | 비어 있음 | 벤치 쉼터 14석 + 휠 1씩 | **새로** |
| 내려다보이는 아래층 | `upper.js`가 옛 진열대·의자를 그림 | 11층 v3.1과 같게 | **갈아 끼움**(8장) |''')
    P(f'''| 직원 휴게 2·직원 EV 홀 2·고객 EV 홀 2·복도 | `support20` 등 | 탁자·벤치·화분·안내판 | **옛것 끄고 새로** |
| 중정 쪽 벽{"" if D11 else "·바깥 벽"} | {"돌벽(바깥은 이미 유리 띠)" if D11 else "돌벽"} | **도면 = 유리** | 공용 파일이라 이번엔 돌벽 그대로 두고 14장으로 넘김. 유리를 도면에서 지우지 말 것 |
| 소방 | 자료 0건(실행 때 저절로 붙는 것이 있음) | 11장 검사 13줄 개수 | **새로**(한 그물로). 저절로 붙는 것과 겹치면 하나만 남게 하고, 안 되면 보고 |

→ 방 번호·`zones`·`halls20`은 그대로(방 이름표는 `Upper20`이 문 위에 써 줌).

## 4. 방 — 바닥·벽·천장
| 방 | 바닥 | 벽 | 천장 | 조명색 |
|---|---|---|---|---|''')
    CEIL = use('15F', 'M10')
    for k, r in J['칸'].items():
        g = G20.get(r['zone'])
        if g: P(f'| {k} | a26 무광 마루 {g["바닥색"]} **그대로** | a26 {g["벽색"]} **그대로** | 3.2 m, 단색 #F4F3EF + 스포트 레일 | 3000~3500K, 그림 {g["밝기lx"]} lx 느낌 |')
        elif r['kind'] == 'media': P(f'| {k} | 단색 #EEEBE5 | 단색 #D8CFC3 | 단색 #26282C(어둡게, 두 층 높이) | 화면만 밝게 |')
        elif r['kind'] in ('cafe', 'shop'): P(f'| {k} | {wood("#B79E7C")} | {first("#EDE8DF", ("15F", "M08"))} | 3.2 m, 단색 #F4F3EF | 3000K |')
        elif r['kind'] == 'store': P(f'| {k} | 단색 #9C9A95 | {first("#EDE8DF", ("15F", "M08"))} | 3.2 m, {CEIL} | 4000K |')
        elif k.startswith('앞 화장실') or k.startswith('장애인'): P(f'| {k} | {stone("#CFC8BC")} | {first("#E8E3DA", ("15F", "M19"))} | 3.2 m, 단색 #F4F3EF | 3500K |')
    P(f'''| 복도·EV 홀·직원 휴게·코어 화장실·계단{"·다리·창가 라운지" if D11 else "·벤치 쉼터"} | a26 그대로 | a26 그대로 | a26 그대로 | a26 그대로 |
조명은 빛나는 재질로만(진짜 조명 추가 0). 분위기 참고 그림은 따로 없음 — a26 미술관의 색과 액자가 기준.

| walls kind | 줄 | 만들 것 |
|---|---|---|''')
    WS = {'wall': '안쪽 벽 — a26과 같음. 문이 바뀐 자리와 `배관 벽` 4줄(화장실 북쪽 끝)' + ('·`남·여 가름벽` 2줄' if D11 else ' · 빠진 벽 3곳(9장)') + '만 새로', 'wall_ext': '막힌 바깥벽 — **a26 그대로**', 'wall_arch': '아치 구멍 쪽 벽 — **a26 그대로**', 'glass_ext': '바깥 진짜 유리 — ' + ('**a26 그대로**(11층은 이미 유리 띠 층)' if D11 else '14장(공용)'), 'skin_ext': '겉 유리 띠 + 안 막힌 벽 — ' + ('**a26 그대로**' if D11 else '14장(공용)'), 'glass_court': '중정 쪽 유리 — 14장(공용)', 'glass_shop': '카페·아트숍 앞 유리 — **a26 그대로**, 문 폭 1.6에 맞춰 양옆만', 'guard': '유리 난간 — 8장', 'barrier': '매표 낮은 유리 칸막이 1.0 m — **새로**(9장)', 'gate': '표 문 — **새로**(9장)', 'open': '다리로 나가는 트임 — **a26 그대로**', 'door': '5장'}
    for k, c in Counter(w['kind'] for w in W).items():
        if k not in WS: miss.append('벽 ' + k)
        P(f'| {k} | {c} | {WS.get(k)} |')
    P(f'''
## 5. 문 (`doors`와 `edges`를 같이 고침)
| 문 | 도면 a → b | 여는 법 | a26에서 |
|---|---|---|---|''')
    nc = 0
    for w in DR:
        if w['frm'] == '코어': nc += 1; continue
        nm = w['label'].split(' (')[0].split('(복도')[0].split('(누름')[0].split('(떼')[0].split('(0.55')[0].strip(); rm = '' if w.get('옆문') or w['to'] is None else ('서쪽 ' if w['x'] < 40 else '동쪽 ') if '배관' in w['label'] or w['label'].startswith(('장애인', '직원', '수장고')) else w['to'] + ' '; P(f"| {rm}{nm} | ({w['a'][0]}, {w['a'][1]}) → ({w['b'][0]}, {w['b'][1]}) | {dsay(w)} | {dnew(w)} |")
    P(f'''| 코어 문 {nc}개(계단·부속실·EV·샤프트) | json `frm` = 코어 | a26 그대로 | 같음 |
- `open`·`slide` = 틀과 문 위 벽은 a26이 그림, **문짝은 모듈에서 그림**(닫힌 모습이 기본. 장애인 화장실 문짝을 a26이 이미 그리고 있으면 두 번 그리지 않음). `card` = 문짝까지 a26이 그림. `edges` = 옛 구멍을 벽으로 메우고 새 구멍을 냄(json walls의 `칸 경계 벽` 줄이 고친 뒤 모습).
- **나가는 문만**: 복도 쪽 면에 손잡이 없음, 방 쪽 면에 밀대. `doors` 줄의 방 번호 뒤에 `x`를 붙이면(예 `{FL}-{"31" if D11 else "31"}x`) 방 이름표가 안 붙음 → 문 위에 "나가는 문"을 게임 글자 함수로.
- 자동 미닫이 문짝 자리에 물건 0. 벽에 붙는 글판·소화전·유도등은 문·문짝 자리에서 0.30 m 넘게 떨어져 있음(json 자리 그대로).

## 6. 가구 → 그림 대응표 (json `objs` 번호는 0부터)
"새로" = 모듈에서 만듦, "a26" = 이미 있는 것이 그림(두 번 그리지 않음), "비움" = 비워 둘 자리, "소방" = 한 그물로.
| 일 | 방 | 종류 | 가구 | objs 번호 | 개수 | 높이 m | 붙일 것 |
|---|---|---|---|---|---|---|---|''')
    gr = OrderedDict(); side = lambda r: r.replace('(서)', '').replace('(동)', '').replace('서쪽 ', '').replace('동쪽 ', '').replace(' 1', '').replace(' 2', '') if '전시실' not in r and '화장실 ' not in r else r
    for i, (o, m) in enumerate(zip(O, M)):
        if o['kind'] in ('art', 'case'): key = ('작품', o['kind'], '벽 그림' if o['kind'] == 'art' else '벽 유리 진열장', m)
        elif o['kind'] in ('exitsign', 'guide', 'fire'): key = ('전 층', o['kind'], o['label'], m)
        elif o.get('src') == 'wc13' or o.get('lounge'): key = ('코어 화장실 4실' if o.get('src') else '창가 라운지', '여러 가지', '전부', m)
        else: key = (side(o['room']), o['kind'], re.sub(r'\(\d\)$', '', o['label'].split(' — ')[0]) if o['kind'] == 'rail' or '소개' in o['label'] or '매표대' in o['label'] else o['label'], m)
        gr.setdefault(key, []).append(i)
    TG = dict(A='a26', B='**새로**', X='비움', F='소방')
    for (rm, k, lb, m), ix in gr.items():
        o = O[ix[0]]; hz = HT.get(k, o['h']) if m[0] == 'B' and k not in ('hang',) else '-'
        hz = 1.1 if '정수기' in lb else 1.8 if '항온' in lb else '계단 밑까지' if k == 'stairbox' else hz; P(f'| {TG[m[0]]} | {rm} | {k} | {lb} | {rng(ix)} | {len(ix)} | {hz} | {m[1]} |')
    SG = [(new('S01'), f'{"서" if mid(o["box"])[0] < 40 else "동"}쪽 고객 EV 홀 벽', mid(o['box']), 'W' if mid(o['box'])[0] < 40 else 'E', 1.85, '1.20×0.60') for o in O if o['kind'] == 'sign' and '층 안내판' in o['label']]
    SG += [(use('15F', 'S26'), f'장애인 화장실({s}) 문 옆', (x, 63.27), 'N', 1.6, '0.40×0.20') for s, x in (('서', 16.15), ('동', 63.85))]
    if D11: SG += [(use('15F', k), f'앞 화장실({s}) {t} 문 위', (x, y), f_, 2.35, '0.40×0.20') for s, x, f_ in (('서', 12.07, 'E'), ('동', 67.93, 'W')) for k, t, y in (('S24', '남자', 33.85), ('S25', '여자', 34.95))]
    SG += [(use('15F', 'S21'), f'직원 EV {a} 문 옆', (x, 59.67), 'N', 1.6, '0.40×0.20') for a, x in (('W3', 6.25), ('E3', 73.75))] + [(use('15F', 'S22'), '계단 A 부속실 문 동쪽', (22.25, 65.53), 'S', 1.6, '0.40×0.20'), (use('15F', 'S23'), '계단 B 부속실 문 서쪽', (57.75, 65.53), 'S', 1.6, '0.40×0.20')]
    from shapely.geometry import box as bx, LineString as LS
    for i, (g_, w_, q, f_, z, s) in enumerate(SG):                              # 표지가 문 구멍·다른 벽 부착물과 안 겹치는지
        wd = float(s.split('×')[0]); b = bx(q[0] - wd / 2, q[1] - .08, q[0] + wd / 2, q[1] + .08) if f_ in 'NS' else bx(q[0] - .08, q[1] - wd / 2, q[0] + .08, q[1] + wd / 2)
        if '층 안내판' in w_ or 'EV 홀 벽' in w_: continue
        for d in DR:
            if '문 위' not in w_ and LS([d['a'], d['b']]).intersects(b): miss.append(f'표지가 문 위 {w_} {d["label"][:14]}')
            if '문 위' not in w_ and any(bx(*p).intersects(b) for p in d.get('문짝') or []): miss.append(f'표지가 문짝 자리 {w_}')
        for o in O:
            if o['kind'] in ('fire', 'sign') and bx(*o['box']).intersects(b): miss.append(f'표지 겹침 {w_} {o["label"][:14]}')
    P(f'''
## 7. 글씨 붙일 자리 (벽에 딱 붙임, 거울상 금지)
| 그림 | 곳 | 도면 (x, y) | 보는 쪽 | 가운데 높이 m | 폭×높이 m |
|---|---|---|---|---|---|''')
    for g_, w_, q, f_, z, s in SG: P(f'| {g_} | {w_} | ({q[0]:.2f}, {q[1]:.2f}) | {SW[f_]} | {z} | {s} |')
    P(f'''| {use("15F", "S20")} | 분리수거함 {sum("분리수거" in o["label"] for o in BUILD)}개 앞 띠 | json | 앞 | 0.70 | 함 폭에 맞춤 |
나머지 글자(소개 글판 4 · {"미술관 안내판 2 · 천장 매단 안내판 6" if D11 else '"맞은편" 표지 5 · 천장 매단 안내판 2'} · "나가는 문" · "표 보여 주세요")는 **게임 글자 함수**(새 그림 없음). 코어 화장실 표지·층 숫자·작품 이름표는 a26 그대로.

## 8. 안 계단 — 두 층이 하나로 이어짐 (위아래가 맞는지 꼭 볼 것)
| 맞춘 것 | 결과 | 값 |
|---|---|---|''')
    for t, ok, v in st: P(f'| {t} | {"O" if ok else "X"} | {v} |')
    P(f'''
| 계단 | 첫 토막(오르는 쪽) | 계단참(높이 2.1 m) | 둘째 토막 | 꼭대기(12층 바닥) |
|---|---|---|---|---|
| 서 | x 8.05~9.55, y 53.06 → 56.03(북으로) | (8.05~9.55, 56.03~57.53) | y 57.53 → 60.50(북으로) | y 60.50, 북쪽으로 내려섬 |
| 동 | x 65.95~67.45, y 51.40 → 54.37(북으로) | (65.90~69.10, 54.37~55.87) | x 67.55~69.05, y 54.37 → 51.40(남으로) | y 51.40, 남쪽으로 내려섬 |
- 한 단 0.175 × 디딤 0.27, 12단 + 12단 = 4.20 m. **계단·손잡이·놋쇠 기둥은 `upper.js`가 이미 두 층에서 같은 코드로 그림 → 새로 만들지도, 옮기지도 않음.**
- 모듈에서 더할 것 = 옆 떨어짐 막는 **유리 판 1.2 m**(불투명도 0.16 한 겹, 계단 기울기를 따라). 선: 서 x 9.55, y 53.06~60.50 / 동 x 65.90·69.10, y 51.40~55.87 · y 55.87, x 65.90~69.10 · 가운데 x 67.50, y 51.40~54.37. {"11층은 바닥 0에서 +4.2까지" if D11 else "12층에서는 바닥보다 아래(−4.2 → 0)에 그림"}. 두 층이 **같은 선·같은 두께**여야 함.''')
    if D11:
        P('''- **계단 밑 막음 3개**(json `stairbox`): 판은 계단 밑면을 따라 비스듬히. 계단참(2.1 m)보다 높이 나오면 12층에서 바닥을 뚫고 보임 → 위 끝 ≤ 계단 디딤판 아래.
- 동쪽 붙박이 진열대 2개는 계단 옆 막음(x 69.10)에 등을 붙임. 위로 1.1 m까지라 계단참과 안 닿음.
- 11층에서 위를 보면 뚫린 곳 가장자리에 12층 난간이 보여야 함(그건 12층 꾸러미가 만듦). **11층 바닥·벽은 뚫린 곳 밖으로 넓히지 말 것.**
- 끝나면: 11층 층 보기와 12층 층 보기를 같은 자리·같은 각도로 찍어 계단 첫 단·계단참·꼭대기가 이어지는지 나란히 보냄.''')
        UNDER = []
    else:
        P(f'''- **뚫린 곳 난간**: a26이 1.19 m 유리 난간을 둘레에 이미 그림. 빠진 곳은 동쪽 계단 꼭대기 옆 **(69.05, 51.40) → (69.60, 51.40) 0.55 m** 한 토막 → 모듈에서 같은 모양으로 막음(사람이 떨어지는 자리). 계단이 닿는 곳(서 x 8.05~9.55 · 동 x 67.55~69.05)은 막지 말 것.
- **내려다보이는 11층**: `upper.js`가 뚫린 곳 밑에 11층 방 두 개의 바닥·벽·유리 진열장·그림을 −4.2 m에 그림. 거기 박힌 옛 진열대·의자는 2장 표대로 버리고, 아래 물건을 −4.2 m에 **간단한 덩어리**로(1개 ≤ 60△):

| 11층에서 보이는 것 | box | 높이 m | 색 |
|---|---|---|---|''')
        UNDER = [o for o in E['objs'] if o['room'] in ('미디어아트관', '큰 전시실(동)') and (o['kind'] in ('bench', 'casein', 'ticket', 'stairbox') or o['label'] in ('매표 직원 의자', '지킴이 의자'))]
        for o in UNDER: P(f'| {o["room"]} {o["label"].split("(")[0].split(" — ")[0]} | {o["box"]} | {"계단 밑까지" if o["kind"] == "stairbox" else o["h"]} | {o["col"]} |')
        P('''- 이 값은 11층 도면 v3.1과 같음(위 표는 그 json에서 뽑음). 11층을 먼저 만들었으면 그 모양·색에 맞춤.
- 끝나면: 11층 층 보기와 12층 층 보기를 같은 자리·같은 각도로 찍어 계단 첫 단·계단참·꼭대기가 이어지는지 나란히 보냄.''')
    P(f'''
## 9. 꼭 맞춰야 하는 곳
**매표 칸막이(낮은 유리 1.0 m)와 표 문** — 투명 유리 + 놋쇠 윗줄 0.04. 표 문 = 가슴 높이 유리 날개 두 짝(닫힌 모습), 위에 초록 작은 등:
| 방 | 무엇 | 선 |
|---|---|---|''')
    bg = OrderedDict()
    for w in W:
        if w['kind'] in ('barrier', 'gate'): bg.setdefault((w['방'], '칸막이' if w['kind'] == 'barrier' else ('**표 문 두 짝** ' if w['방향'] == '양쪽' else '**표 문** ') + f'{math.dist(w["a"], w["b"]):.2f} m'), []).append(f'({w["a"][0]}, {w["a"][1]})→({w["b"][0]}, {w["b"][1]})')
    for (r, t), v in bg.items(): P(f'| {r} | {t} | {" · ".join(v)} |')
    P('- 손님 흐름: 들어가는 문 → 줄(2 m, 비워 둠) → 매표대 → 표 문 → 전시 → **나가는 문만**. 칸막이가 끊기거나 0.4 m 넘는 틈이 있으면 표 없이 들어가게 되므로 json 선을 그대로.')
    if D11: P('''- **다리 양 끝(x 32.42 / 47.58, y 62.0~65.4 = 3.4 m, 빈틈 0)**: 남쪽부터 문틀 0.10 · 옆 방화문 0.90 · 기둥 0.12 · 셔터 2.20 · 레일 0.08(10·9층과 같음). 옆 방화문은 **경첩이 남쪽 끝(y 62.1)**, 평소 복도 쪽으로 90° 열린 채 서 있음(문짝이 y 62.1 줄을 따라 x 31.52 / 48.48까지). 셔터는 평소 천장 속. 다리 위 물건 0.
- **에스컬레이터 두 곳(11층이 꼭대기)**: 셔터 줄 네 면 = json `소방.셔터`의 `line`. 큰 길 쪽(x 15 / 65) 양 끝은 기둥 + 방화문 0.9(평소 닫힘): y 30.95~32.25, 44.40~45.70, 빈틈 0. 내리는 곳(북쪽) 3 m 비움.
- 셔터 상자는 `plan197.shutters`에 `{id, line, closed}`로 넣으면 `section12.js`가 천장 상자를 그림(코드로만 확인). 안 되면 모듈에서.
- **앞 화장실**: 복도에서 소변기가 안 보이게 가림벽이 문 폭을 다 가림. 소변기는 벽에서 0.30 m까지만 나옴(앞 0.75 m).
- **카페**: 한 줄 주방, 직원 자리 0.92 m. 휠체어 탁자 밑 0.45 m는 다리 없이 비움.
- **시각경보기**: 큰 전시실은 진열장 J1 남쪽 벽 (71.94, 53.66), 미디어아트관은 문 남쪽 벽 (16.94, 52.90). 높이 2.2~2.4 m, 앞을 가리는 것 0.''')
    else: P('''- **빠진 벽 3곳을 모듈에서 세움**(두께 0.16, 색 #E2DACB, 다른 안쪽 벽과 같은 높이·같은 잘린 윗면): ① 계단 W2 동쪽 벽 (8.0, 49.0)→(8.0, 57.0) ② 직원 EV W3 동쪽 벽 (8.0, 57.0)→(8.0, 59.6) ③ 장애인 화장실 1 남쪽 벽 (13.5, 60.5)→(17.0, 60.5), 화장실 타일 색 #E4DCCD. 부딪힘은 a26에 이미 있어 그림만. 다른 벽이 층 보기에서 낮아질 때 이 벽만 높이 남지 않게(안 되면 보고).
- **회랑 뚫린 곳 둘레 벽은 세우지 않음**(광수 결정: 유리 난간으로 위아래가 보이게).
- **서쪽 계단 꼭대기**: 표 문은 y 61.55(폭 1.60, 옆으로 접히는 날개 → 계단 쪽으로 안 열림). 직원 EV 홀 문틀(y 61.65)과 0.10 m. 직원 문은 표 없는 복도 쪽에 있음.
- **작은 전시실 2**: 나가는 문 경첩은 **북쪽 끝(y 42.9)**. 소화전함 y 40.0~40.9, 그 북쪽에 폭 0.5 m 세로 글판.
- **빛 전시실(서) 북쪽 창**: 바깥 (32.65, 77.74) 한 점이 유리 가능 지도에서 "막힘"으로 나옴 → 아치 기둥·마감이 창 앞에 걸리는지 사진으로 보고(고치지는 않음).
- **수장고**: 문 안 2.5 × 2.5 m, 레일 앞 3.4 m(끌어낸 1.9 + 사람 1.5) 비움. 레일·선반에 실제 작품처럼 보이는 그림 0.
- **시각경보기**: 수장고는 고객 EV 쪽 벽 (71.52, 41.53), 빛 전시실은 서·동 거울 (33.22 / 46.78, 70.20). 높이 2.2~2.4 m.''')
    P(f'''- **화장실 4실 북쪽 끝**: 배관 벽(남 y 72.65 · 여 y 74.07) + 떼는 점검판 0.7. `wc13.js`는 고치지 않고 모듈에서 벽만 그림.

## 10. 지킬 것
- **사람 0명**(매표·안내·지킴이 자리에도). **다른 층 변화 0.**
- 이미 정해져 있어 바꾸지 않음: 작품 {len(arts)}점과 자리 · 매표대 {len(J["매표"])}곳 · 방마다 표 따로(한 바퀴 길 강제 없음) · 안 계단 2곳 · 뚫린 곳 유리 난간 · {"다리·창가 라운지·앞 화장실 자리" if D11 else "12층에는 다리 없음 · 앞 화장실 없음 · 벤치 쉼터"} · 유리(도면 = 유리).
- 새 작품을 그리거나 뽑지 않음. 작품 이름표·"전시용 복제"·소장처 글자를 지우지 않음(출처 표시 의무).
- **시작 판 = a26에 원경 patch4까지 얹은 것**(10·9·8층{"·12층" if D11 else "·11층"}이 이미 얹힌 판이 있으면 그 판 위에. 아직이면 먼저 물어봄).
- 비워 둘 길 {len(J["aisles"])}곳 안에 가구 0. 도면과 안 맞는 곳을 찾으면 마음대로 옮기지 말고 보고.
- 실제 상표 0. 진짜 거울·유리 굴절·동영상 금지(영상 벽은 a26의 바뀌는 그림 그대로).
- **폰 한도(세로 390×844): 실내 그리기 ≤ 40회 · ≤ 50,000△**, 30fps 이상. 바깥 그리기까지 합친 값도 WebGL 호출을 직접 세서 같이 적음. **{n}층 지금 값은 잰 적이 없음 → 시작 전에 층 보기·방 안 두 곳을 먼저 재서 적음**(견줄 값: 10층 층 보기 112회·311,141△). 작품·계단은 a26 것이라 그 몫을 나눠 적음.
- 같은 모양은 묶어 그림(InstancedMesh). 1개 목표 △ = {", ".join(f"{k} {TRI.get(k, 60)}" for k in sorted(cnt))} → 새 가구 합 약 {bud:,}△(도면 쪽 추정). 칸막이·난간 유리는 한 그물, 소방도 한 그물.
- 아틀라스 한 장(2048×2048 이하), 칸 ≤ 512 px. 그림 원본을 그대로 싣지 않음. `gallery20/*.webp`는 이미 있는 것을 a26이 읽음 → 아틀라스에 또 넣지 않음.
- 첫 빌드 즉시 + 20분마다 중간본 zip. 글 끝마다 "진행 ○○%(지금 하는 일)". 바꾼 파일 목록과 sha256. 끝나면 방마다 자기 점수(100점).

## 11. 통과 검사표 (끝났다고 하기 전에 전부, 숫자를 적어 보고)
| # | 검사 | 통과 기준 |
|---|---|---|
| 1 | 콘솔 오류 | 0 |
| 2 | 층 오가기 | 2장 순서 두 가지로 다녀도 새 가구 {len(BUILD)}개가 그대로, 작품도 그대로. 13·14·15·17층 가구도 전과 같음 |
| 3 | 바뀐 파일 | 2장 표의 것뿐({"3개 + 밖에서 보이는 모형 3개" if D11 else "3개"}) |
| 4 | 만든 것 개수 | {", ".join(f"{k} {v}" for k, v in sorted(cnt.items()))} (합 {len(BUILD)}) |
| 5 | 가구 자리 | json과 가운데·크기 차이 ≤ 5 cm, 가구끼리·벽과 겹침 0 |
| 6 | 작품 | {len(arts)}점({" · ".join(f"{k} {v}" for k, v in kinds.items())}), 자리·크기·높이 전후 같음, 앞을 새 물건이 가리지 않음 |
| 7 | 옛 가구 | 옛 `units20`·`support20`{"·`niches20`" if D11 else ""}·2장 "버릴 것" {len(HIDE)}개가 화면에 0 |
| 8 | 매표 | 매표대 {len(J["매표"])} · 표 문 {sum(w["kind"] == "gate" for w in W)} · 칸막이 {sum(w["kind"] == "barrier" for w in W)}토막, 표 없이 들어갈 틈 0, 줄 자리 2 m 비움 |
| 9 | 안 계단 | 11·12층에서 같은 자리(차이 ≤ 1 cm), 24단, 옆 유리 난간 빈틈 0, 두 층 나란히 찍은 사진 2쌍 |
| 10 | {"다리 끝·에스컬" if D11 else "떨어짐"} | {"셔터 상자 2 + 네 면 × 2 · 옆 방화문 2(열린 모습, 경첩 남쪽) + 4(닫힘) · 빈틈 0" if D11 else "뚫린 곳 둘레 난간 빈틈 0(동쪽 0.55 m 막음), 빠진 벽 3곳 섬"} |
| 11 | 문 | 5장 표 전부, 문짝 자리에 가구·글판 0, 나가는 문은 밖에 손잡이 0 |
| 12 | 비워 둘 길·자리 | {len(J["aisles"])}곳 안 가구 0. 자리 {" · ".join(f"{k} {v}" for k, v in seats.items())} (합 {sum(seats.values())}, 휠체어 빈자리 포함) |
| 13 | 소방 | 스프링클러 {Tn["S"]}(그중 미분무 {sum("미분무" in q["종류"] for q in J["소방"]["S"])}) · 감지기 {Tn["D"]} · 비상조명 {Tn["비상조명"]} · 시각경보기 {Tn["시각경보기"]}(가리는 것 0) · 피난구 유도등 {nf["exitsign"]} · 통로 유도등 {nf["guide"]} · 소화전 {hyd} · 소화기 {ext}{"(라운지 2개는 a26 것)" if D11 else ""} |
| 14 | 글씨 | 7장 표 {len(SG) + 1}줄, 똑바로(거울상·잘림 0). 새 그림이 없으면 단색 + "S01 대기"로 적기 |
| 15 | 사람 | 0명 |
| 16 | 그대로인 것 | 코어 화장실·바깥 모습{"·창가 라운지·다리 몸통" if D11 else ""}·중정 벽 전후 같음 |
| 17 | 다른 층 | 나머지 층·지하·옥상 사진 전후 같음. 특히 {o_}·13층 |
| 18 | 폰 한도 | {"미디어아트관·큰 전시실·작은 전시실 1·카페·다리 끝" if D11 else "회랑·작은 전시실 2·빛 전시실(서)·수장고·벤치 쉼터"} 5곳 실내 ≤ 40회·≤ 50,000△ + 층 보기(나눠서 표, 전 → 후) |
| 19 | 사진 | 방마다 1장 + 위에서 본 {n}층 전체 1장 + 폰 세로 3장 + 계단 두 층 나란히 |

## 12. 작품표 — 이미 있는 그림만 씀 (새로 뽑거나 그리지 않음)
- 원작 복제 {kinds["원작"]}점 = **`{G}retail/gallery20/{FL}.webp` 한 장**의 칸(uv = `floor-{FL}.json`의 `pictures20` 8번째 값). a26 `Upper20`이 액자·이름표·관람 줄까지 그림.
- 자유 이용 근거: 외국 미술관 = 메트로폴리탄·클리블랜드·워싱턴 국립미술관의 자유 이용(CC0) 공개 그림, 국립중앙박물관 = 공공누리 제1유형(**출처 표시 필요** → 이름표의 소장처 글자 유지). 기록 = `{paths[16]}`(작품마다 소장번호·자유 이용 표시·주소). 아래 "자유 이용" 칸 = 그 파일에서 방·번호·제목·소장처·폭이 모두 맞는 줄에서 옮김.
- 소장 그림(가상) {kinds["소장"]}점·조각 {kinds["조각"]} = 실제 작품이 아니라 `upper.js`가 코드로 그림(그림 파일 없음).{" 영상 벽 = `" + G + "retail/gallery20/media.webp`의 12칸." if D11 else ""}
| 번호 | 방 | 제목 | 작가 | 소장처 | 그림 파일 · 칸 uv | 자리(가운데 x, y · 높이) | 폭×높이 m | 거는 법 | 자유 이용 · 소장번호 |
|---|---|---|---|---|---|---|---|---|---|''')
    TB = {}
    def walk(o):
        if isinstance(o, dict):
            if {'자유이용', '번호', '방', '제목'} <= set(o): TB[o['방'], o['번호']] = o
            for v in o.values(): walk(v)
        elif isinstance(o, list): [walk(v) for v in o]
    walk(json.load(open(f'{ROOT}/{paths[16]}'))); nr = 0
    for p in F['pictures20']:
        t, au, own = p[8], p[9], p[11]; r = TB.get((p[0][:6], p[0][7:])); ok = r and t.split('(')[0] in r['제목'] and r.get('자유이용') and r['소장'].split('(')[0] == own.split('(')[0] and abs(r['가로cm'] / 100 - p[5]) < .02
        if not ok: nr += 1; miss.append(f'자유 이용 기록이 안 맞음 {p[0]} {t} {r and (r["제목"], r["소장"], r["가로cm"], r.get("자유이용"))}')
        lic = f'{r["자유이용"].split("(출처")[0].strip()} · {r.get("소장번호") or ""}' if r else '못 찾음'
        P(f'| {p[0][7:]} | {zid[p[0][:6]]} | {t} | {au} | {own} | {FL}.webp · {", ".join(f"{v:.4f}" for v in p[7])} | ({p[1]:.2f}, {p[2]:.2f}) · {p[3]} | {p[5]:.3f}×{p[6]:.3f} | {p[15].split("(")[0]} | {lic} |')
    P('\n| 소장(가상)·조각' + ('·영상' if D11 else '') + ' | 방 | 자리 box | 가운데 높이 |\n|---|---|---|---|')
    for a in arts:
        if re.fullmatch(r'S\d+', a['id']) or a['종류'] in ('조각', '영상 벽'): P(f'| {a["id"]} {a["제목"] if a["id"] in ("조각", "영상") else ""} | {a["방"]} | {[round(v, 2) for v in a["box"]]} | {a["가운데높이"]} |')
    P(f'''
## 13. 새로 만들 것 좌표표 (같은 모양끼리, 가운데 x, y → 앞면 쪽)
크기는 동서×남북×높이 m(돌려 놓은 값 그대로). 앞면이 없는 것은 쪽을 안 적음. 다르면 json이 맞음.
| 모양 | 크기 | 개수 | 자리 |
|---|---|---|---|''')
    g2 = OrderedDict()
    for o in BUILD:
        b = o['box']; x, y = mid(b); h = 1.1 if '정수기' in o['label'] else 1.8 if '항온' in o['label'] else '아래 2.6' if o['kind'] == 'hang' else '계단 밑까지' if o['kind'] == 'stairbox' else HT.get(o['kind'], o['h']); g2.setdefault((o['kind'], o['label'].split(' — ')[0].split('(')[0].strip()[:18], f'{b[2] - b[0]:.2f}×{b[3] - b[1]:.2f}×{h}'), []).append(f'({x:.2f}, {y:.2f})' + SW.get(o.get('face') or o.get('앞') or '', ''))
    for (k, l, s), v in g2.items(): P(f'| {k} {l} | {s} | {len(v)} | {" ".join(v)} |')
    gl = lambda *k: [w for w in W if w['kind'] in k]; L_ = lambda ws: round(sum(w['len'] for w in ws), 1); seg = lambda ws: ' · '.join(f'({w["a"][0]:.2f}, {w["a"][1]:.2f})→({w["b"][0]:.2f}, {w["b"][1]:.2f}) {w["len"]} m' for w in ws)
    P(f'''
## 14. 공용 파일을 고쳐야 되는 것 (이번엔 하지 않음 — 부장에게 넘기는 목록)
| 것 | 왜 공용인가 | {n}층에서 이번에 하는 만큼 |
|---|---|---|
| **중정 쪽 유리 {L_(gl("glass_court"))} m** | 층 안 돌벽은 `section12.js`, 바깥 모습은 건물 겉 코드. 10~13층을 한 번에 | 돌벽 그대로. 그 앞 벤치·화분은 도면 자리. 바꿀 선(꼭짓점은 json `glass_court`의 `pts`): {seg(gl("glass_court"))} |''')
    if not D11: P(f'''| **바깥 유리 {L_(gl("glass_ext"))} m + 겉 유리 띠(안은 벽) {L_(gl("skin_ext"))} m** | `building.js`의 `GLASS_F`에 11(= 12층)을 더해야 함. 지금 11층(10)과 14층(13)은 이미 유리라, 하는 때는 13층(12)과 같이 정함. 방식 = `lab/gpt/in/15F/3D변경메모_유리.md` | 돌벽 그대로. 진짜 유리로 바꿀 선: {seg(gl("glass_ext"))} |
| 막힌 끝 | 경사 지붕에 걸리는 남쪽 끝은 유리 아님 | {seg(gl("wall_ext"))} |''')
    else: P(f'''| 밖에서 보이는 11층 모형의 새 판 번호 | `viewer.js`의 `REAL_V`가 네 층 공용 → 안 바꾸면 손님 폰에 옛 모형이 남을 수 있음 | 파일 3개만 다시 뽑고, 번호 올리기는 부장이 |''')
    P(f'''| 셔터 내려오는 움직임 | 층마다가 아니라 공용 엔진 일 | {"천장 상자·레일·옆문 모양만" if D11 else "12층에는 셔터 없음"} |
| `upper.js`에 박힌 옛 물건 {len(HIDE)}개 | 11~15·17층이 같이 씀 | 2장 틀로 가려서 버림. 나중에 공용을 고칠 때 지우면 깔끔함 |
| {n}층 모듈 부르는 줄 | 2장 길이 안 될 때만 `section12.js`에 한 줄 | 되도록 0 |
| 화장실 가림벽 옆 1.0 m · 세면대 깊이 0.31 m | `wc13.js`를 여러 층이 같이 씀 | 손대지 않음 |
| 소방 실제 기준 | 방화 구획·미분무·제연은 소방 전문가 확인 전 값 | 그림 모양만 |

## 부록 A. 그림이 없을 때
| 그림 | 들어오기 전 대신 |
|---|---|''')
    for k in sorted(NEED): P(f'| 새 {FL}/{k} | 흰 #F2F1EE 바탕에 게임 글자 함수(같은 글자) |')
    P(f'''안내판·글판·표지는 처음부터 게임 글자 함수. 작품은 a26 그림 그대로.

## 부록 B. 자동 점검
- 도면 문제 합계 {CK["합계"]} · 적힌 경로 {len(dict.fromkeys(paths))}개 중 없는 것 {sum("경로 없음" in m for m in miss)} · 두 층 맞춤 {sum(o for _, o, _ in st)}/{len(st)}
- 작품 {len(arts)}점 · 원작 {kinds["원작"]}점 가운데 자유 이용 기록을 못 찾은 것 {nr}점
- 다시 쓰는 그림 {" · ".join(f"{f} {len(s)}장({', '.join(sorted(s))})" for f, s in sorted(used.items()))}
- 새 그림 {len(NEED)}장({", ".join(sorted(NEED))}) 중 안 쓰인 것: {", ".join(sorted(set(NEED) - un)) or "없음"} · 이 파일을 만들 때 아직 폴더에 없던 것: {sum(not os.path.exists(f"{H}재질글씨그림/{k}.jpg") for k in NEED)}장
- 대응 못 한 것: {len(miss)}''')
    if set(NEED) - un: miss.append('안 쓰는 새 그림 ' + str(set(NEED) - un))
    open(H + 'ChatGPT_넘김.md', 'w').write('\n'.join(A) + '\n'); print(FL, 'objs', len(O), '새로', len(BUILD), '△', bud, '줄', len(A), '새 그림', len(NEED), '기록 못 찾음', nr, '안 맞음', len(miss)); [print(' -', m) for m in miss]
    return 1 if miss else 0
