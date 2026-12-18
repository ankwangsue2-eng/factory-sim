# 표만들기.py — json 원본에서 표를 뽑아 2~17층 지시서를 만든다. 손으로 숫자를 적지 않음.
# 실행: python3 docs/doan/부장에게_1218/지시서_2_14F/검사/표만들기.py   (저장소 어디서 돌려도 됨)
# 만드는 것: ../00_공통.md (틀_공통.md 의 {{표}} 채움) + ../지시서_<층>.md (2F~17F)
# 2~4층 초안(12/17, 보관 폴더)의 표만들기.py 를 2~17층으로 넓힌 것. 표 계산식은 그대로.
import json, math, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(H, '../../../../..')) + '/'
W = R + 'lab/gpt/duet3/2F14F/'; A = R + 'lab/gpt/a19/'
OUT = os.path.normpath(H + '/..') + '/'
BASE = 'c73a691'   # a19 바탕 = main 의 a19 마지막 커밋(19.13)
STORE = ('2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F')
MUSEUM = ('11F', '12F'); CULT = ('13F', '14F'); TOP = ('15F', '16F', '17F'); TODO = ()
ALL = STORE + MUSEUM + CULT + TOP
SOLID = ('void', 'wall')   # 12/18: 'wall' = 바깥벽 두께(메움) — 공간이 아니라 꽉 찬 벽
NAME = {'17F': 'VIP 라운지 · 전망 바 (광수 12/18 16:18 OK)'}
def wall_tab(f, P):
    w = [z for z in P['zones'] if z['kind'] in SOLID]
    if not w: return '없음'
    return tab(f + '벽', ['번호', '무엇', '㎡', 'X / Z 범위'], [(z['id'], z['name'] + (' (막음 — 남으면 안 됨)' if z['kind'] == 'void' else ''), n(z['area']), XZ(pbb(z['poly']))) for z in w]) + f"\n\n- 꽉 찬 벽 {len(w)}곳, 합 {n(sum(z['area'] for z in w))}㎡ — **방·통로가 아니다.** 바닥부터 천장까지 바깥벽과 같은 재질로 채운다(문·바닥·천장·조명·소화기 없음, 사람·길찾기 칸 아님)."
LEVELS = ['B5', 'B4', 'B3', 'B2', 'B1'] + [f'{i}F' for i in range(1, 18)]
HEIGHTS = [-23.9, -19.4, -15.5, -11, -5, 0, 6, 12, 17, 21.5, 26, 30.5, 34.7, 38.9, 43.1, 47.3, 51.5, 55.7, 59.9, 64.1, 68.3, 72.5]
HT = dict(zip(LEVELS, HEIGHTS))
def rise(f): i = LEVELS.index(f); return round(HEIGHTS[i + 1] - HEIGHTS[i], 2) if i + 1 < len(HEIGHTS) else None
J = lambda p: json.load(open(p, encoding='utf-8'))
def plan(f): return J(W + f'{f}/plan_{f}.json')['plan']
PL = {f: plan(f) for f in ALL}
FX = {f: J(W + f'{f}/집기_{f}.json') for f in STORE}
def old(f):
    p = A + f'src/layout198/floor-{f}.json'
    return J(p) if os.path.exists(p) else None
OLD = {f: old(f) for f in ('1F',) + ALL}
EV = json.loads(subprocess.check_output(['node', H + '/ev_바꿔보기.js', A]))
n = lambda v: '-' if v is None else (f'{v:.2f}'.rstrip('0').rstrip('.') if abs(v) >= .005 else '0')
def bb(rings):
    p = [q for r in rings for q in r]; return min(q[0] for q in p), min(q[1] for q in p), max(q[0] for q in p), max(q[1] for q in p)
def pbb(mp): return bb([r for g in mp for r in g])
def rg(b): return f'{n(b[0])}~{n(b[2])} / {n(b[1])}~{n(b[3])}'
def XZ(b): return f'{n(260 + b[0])}~{n(260 + b[2])} / {n(18 - b[3])}~{n(18 - b[1])}'
def ar(r): return abs(sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r))) / 2)
def tab(name, head, rows):
    return f'<!--표:{name}-->\n| ' + ' | '.join(head) + ' |\n|' + '---|' * len(head) + '\n' + '\n'.join('| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows) + '\n<!--끝-->'
def door(d): return f"({260 + d['x']:.2f}, {18 - d['y']:.2f}) {n(d.get('w', d.get('폭', 0)))}" if d else '문 없음'
key = lambda s: (s['kind'], s['id'], s['name'])
def corridor_area(P): return n(sum(ar(g[0]) - sum(ar(h) for h in g[1:]) for g in P['corridor']))
SK10 = PL['10F']['skeleton']   # 11·12층 미술관 도면엔 skeleton 이 없음 → 같은 뼈대(10층) 를 씀
def skel(f): return PL[f].get('skeleton') or SK10

# ───── 공통: EV 표 (2~17층, 같은 칸·같은 이동은 한 줄로)
fc = lambda s: ', '.join(f"({n(d['x'])}, {n(d['z'])}) {'동' if d['nx'] > 0 else '서' if d['nx'] < 0 else '남' if d['nz'] > 0 else '북'} {n(d['w'])}" for d in s['faces']) or '문 없음(지나감)'
by = lambda b: f'{n(b[0])}~{n(b[2])} / {n(b[1])}~{n(b[3])}'
UP = LEVELS[6:]   # 2F~17F
grp = {}
for l in UP:
    N = {s['id']: s for s in EV['바꿈'][l]['shafts']}; O = {s['id']: s for s in EV['지금'][l]['shafts']}
    for i in sorted(set(N) | set(O)):
        a, b = O.get(i), N.get(i)
        if a and b and a['bay'] == b['bay'] and a['faces'] == b['faces']: continue
        k = (i, by(b['bay']) if b else '없앰', fc(b) if b else '-', by(a['bay']) if a else '없음', fc(a) if a else '-',
             f"{n((b['bay'][0] + b['bay'][2] - a['bay'][0] - a['bay'][2]) / 2)} / {n((b['bay'][1] + b['bay'][3] - a['bay'][1] - a['bay'][3]) / 2)}" if a and b else '-')
        grp.setdefault(k, []).append(l)
def span(ls):
    idx = sorted(LEVELS.index(l) for l in ls); out = []; s = p = idx[0]
    for v in idx[1:] + [None]:
        if v is not None and v == p + 1: p = v; continue
        out.append(LEVELS[s] if s == p else f'{LEVELS[s]}~{LEVELS[p]}'); s = p = v
    return '·'.join(out)
T = {}
T['EV'] = tab('EV', ['lift18 이름', '층', '새 X / Z', '새 문 (X, Z) 보는 쪽 폭', '지금 X / Z', '지금 문', '이동 X / Z'],
              [(k[0], span(v)) + k[1:] for k, v in sorted(grp.items(), key=lambda t: (t[0][0], LEVELS.index(t[1][0])))])
T['에스컬'] = tab('에스컬', ['층', '이름', '새 가운데 X', '지금 가운데 X', '이동 X'],
                  [(l, e['id'], n(e['x']), n(o['x']) if o else '없음', n(e['x'] - o['x']) if o else '-')
                   for l in UP for e in EV['바꿈'][l]['flights'] for o in [next((q for q in EV['지금'][l]['flights'] if q['id'] == e['id']), None)]]
                  + [(l, o['id'], '없앰', n(o['x']), '-') for l in UP for o in EV['지금'][l]['flights'] if not any(e['id'] == o['id'] for e in EV['바꿈'][l]['flights'])])
T['계단'] = open(H + '/계단_결과.txt', encoding='utf-8').read().strip()
# 공통 뼈대(2층 47칸) — 1층 a19 코어와 같은지
c1 = {(c[0], c[1], c[2].split('(')[0]): bb([c[3]]) for c in OLD['1F']['cores']}
rows = []
for s in PL['2F']['skeleton']:
    b = pbb(s['poly']); o = c1.get(key(s))
    fl = [f for f in ALL if any(key(t) == key(s) for t in skel(f))]
    rows.append((s['id'], s['name'], rg(b), XZ(b), span(fl), '같음' if o and max(abs(x - y) for x, y in zip(b, o)) < .02 else '1층 코어에 없음' if not o else '다름'))
T['뼈대'] = tab('뼈대', ['이름표', '무엇', 'x / y', 'X / Z', '있는 층(새 도면)', '1층 a19 코어와'], rows)

# ───── 층 파일
bt = J(A + 'retail/매장_브랜드표.json')['brands']
jin = {m['이름'].replace('(JAJU)', '').strip(): m for m in J(R + 'docs/doan/실제브랜드_진열표.json')['매장']}
base = lambda s: s.replace('·서쪽 칸', '')
FILE = {'무신사 스탠다드': '무신사스탠다드'}
NOTE = {
 '2F': ['남쪽 큰 매장이 계단에서 둘로 나뉨(2F-39·40). 두 칸은 같은 브랜드, 계산대와 입구는 따로.', '북쪽 앵커 2F-20: 옛 EV 3·4 자리를 흡수해 커짐.',
        '1층 영화관 작은 돌음계단(x 47.6~50.35 / y 48.5~52)은 1층→M(7 m) 안. 2층 바닥엔 구멍을 내지 않는다(그 위 칸은 영화관 둘레 안).'],
 '3F': ['SACQUELLE(3F-10) = **여성 핸드백**(팀장 결정 12/18, 브랜드표 그대로). 집기를 가방 집기로 다시 뽑았다(벽선반(가방)·진열장(유리)·평대(소품), 탈의실 없음).',
        '남쪽 큰 매장 DUNELLE 이 둘로 나뉨(3F-38·39).', '3층 오후뜰 카페(옛 브랜드표 3F-10·11)는 새 도면에 없음 — 만들지 않는다.'],
 '4F': ['실제 브랜드 4곳: 올리브영(4F-02)·리바이스(4F-30)·유니클로(4F-35)·무신사 스탠다드(4F-19).', '남쪽 큰 매장이 둘로 나뉨(4F-38·39).',
        '4층 중정 마당·카페(영화관 지붕 위)는 그대로. EV-C1·C2 는 이 층까지(4층 마당 문).',
        '**영화관 환기 샤프트 C-PS 는 이 층이 꼭대기**(광수 12/18 13:25). 4층 영화관 천장 안에서 가로 덕트로 북동 배관 샤프트 DS·PS-E 에 합쳐 옥상까지 — 공통 12-4.'],
 '5F': ['실제 브랜드 4곳: 나이키(5F-02)·노스페이스(5F-04)·뉴발란스(5F-10)·아디다스(5F-38). 5F-39 는 GREENHALO(가상) 서쪽 칸.', 'ESC-S·고객 EV 3·4·직원 EV W3·E3 자리는 새 도면의 매장·복도가 됨.', '5층부터 C-PS 없음(뼈대 46칸) — 옛 C-PS 자리(x 57.5~60 / y 58~62)는 통로·중정. a19 의 5층 위 C-PS 상자·점검문을 지운다(공통 12-4).'],
 '6F': ['실제 브랜드 2곳은 큰 매장 **안의 구역**: 뉴발란스키즈(6F-03 안 165㎡, 나머지는 깡총발), 레고(6F-18 안 60㎡, 나머지는 뭉게토이). 구역 모양은 `브랜드/<이름>.json` 의 `매장모양`.',
        '6층 수유실·휴게실(30.0㎡)은 `수유실_6F.py` 결과 그대로 — 방 표에 있음.'],
 '7F': ['식당가 "하늘 정원". 집기 = 식탁·의자·주문대·쇼케이스. 좌석 수는 집기 표 `좌석` 상품 수.', '주방은 방 표의 주방 칸. 손님 줄은 RULES 5장 줄서기(계산대 앞 0.9 m 띠, 복도 3.5 m).',
        '7층이 S·SE 계단·S EV·장애인 화장실 SW·SE 의 꼭대기 층.', 'C-PS 없음(5층부터).'],
 '8F': ['실제 브랜드 1곳: 자주(8F-08). 나머지 7곳 가상.', 'OAKSTEDT(8F-30) 제품 사진은 아직 없음 — 빈 그림판을 만들지 말고 보고.',
        '8F 부터 S·SE 코어 없음(뼈대 39칸). 서쪽 직원 뒷방 북벽 0.9 m 단(x 9.0, y 62.6→61.7)은 그대로(복도 3.9 m 지키려고).'],
 '9F': ['실제 브랜드 2곳: LG베스트샵(9F-02)·삼성스토어(9F-28). 옛 ZENTRIQ·FLUXEN 은 새 도면에 없음 — 만들지 않는다.', '아치 다리·중정 다리로 한 바퀴 — 다리는 a19 지금 것 그대로.'],
 '13F': ['**동·서 끝 4×4 m 칸(13F-01·13F-20)은 꽉 찬 벽(kind `wall`)** — 방·창고로 만들지 않는다(광수 12/18 16:18 원칙: 계단·EV 뒤 네모 칸 = 바깥벽 두께로 메움).'],
 '15F': ['백화점 사무실 층(직원만). 손님 EV 는 서지 않거나 직원 카드로만 — a19 운행 층 그대로, 늘리지 않는다(공통 3-1).'],
 '16F': ['전망 레스토랑 3곳 + 주방 3곳. 줄서기·주방 규칙은 7층 식당가와 같다(RULES 5장).'],
 '17F': ['**광수 OK(12/18 16:18, `2F14F/사진_1218/17F_전체_문_벽.png`)**: 서쪽 끝 = VIP 라운지·바 준비실(팬트리 17F-07), 동쪽 끝 = 전망 바(17F-08), 가운데 = VIP 라운지(17F-05). **식당은 없다** — plan 의 층 이름 "전망 레스토랑" 글자는 따르지 않는다.'],
 '10F': ['실제 브랜드 1곳: 아트박스(10F-25 문구 칸, 12/18 방 번호 바뀜 — 옛 10F-23 은 이제 바깥벽 두께).', 'W1·E1 계단·EV 는 a19 3D 꼭대기가 10층(도면은 12층까지) — 공통 3-3 표.'],
}
def store_floor(f):
    P = PL[f]; F = FX[f]; Z = {z['id']: z for z in P['zones']}; O = OLD.get(f)
    oz = {z[1]: z for z in O['zones']} if O else {}
    fr = {x['name']: x for x in O['plan197']['frontage']} if O and 'plan197' in O else {}
    t = {}
    # 뼈대
    oc = {(c[0], c[1], c[2].split('(')[0]): bb([c[3]]) for c in O['cores']} if O else {}
    rows = []
    for s in P['skeleton']:
        b = pbb(s['poly']); o = oc.get(key(s))
        st = '새로 생김' if o is None else '같음' if max(abs(x - y) for x, y in zip(b, o)) < .02 else f'옮김 {n(math.hypot((b[0] + b[2] - o[0] - o[2]) / 2, (b[1] + b[3] - o[1] - o[3]) / 2))}'
        rows.append((s['id'], s['name'], rg(b), XZ(b), rg(o) if o else '없음', st))
    t['뼈대'] = tab(f + '뼈대', ['이름표', '무엇', '새 x / y', '새 X / Z', f'a19 지금 {f} x / y', '가운데 이동 m'], rows)
    gone = [(c[1], c[2], rg(bb([c[3]])), XZ(bb([c[3]]))) for c in (O['cores'] if O else []) if not any(key(s) == (c[0], c[1], c[2].split('(')[0]) for s in P['skeleton'])]
    t['빼는뼈대'] = tab(f + '빼는뼈대', ['이름표', '무엇', '지금 x / y', '지금 X / Z'], gone) if gone else '(없음)'
    rows = []; rows2 = []
    for m in F['매장']:
        zid = m['id'].split('·')[0]; z = Z[zid]; sub = '·' in m['id']
        d = m['주입구'] if sub else z['door']
        q = oz.get(base(m['원래이름']).replace(' (나머지)', ''))
        B = next((x for x in bt if x['층'] == f and x['지금이름'] == base(m['원래이름'])), None)
        e = fr.get(m['가상브랜드'], {}).get('entry')
        mv = n(math.hypot(260 + d['x'] - e[0], 18 - d['y'] - e[1])) if e else '-'
        nm = ('**' + m['이름'] + '** (자리: ' + m['가상브랜드'] + ')') if m['실제브랜드'] else m['이름']
        rows.append((m['id'], nm, m['원래이름'], B['room_id'] if B else '-', n(m['넓이']), n(ar(q[2][0])) if q and q[2] and isinstance(q[2][0][0], list) else '-',
                     '구역(브랜드 json 매장모양)' if sub else XZ(pbb(z['poly'])), door(d), f'({n(e[0])}, {n(e[1])})' if e else '-', mv))
        k = m['집기수']; c = m['검사']
        rows2.append((m['id'], m['이름'], sum(k.values()), ' · '.join(f'{a} {v}' for a, v in k.items()), ' · '.join(f'{a} {v}' for a, v in m['상품수'].items()) or '-',
                      k.get('탈의실', 0) + k.get('휠체어탈의실', 0), sum(k.get(x, 0) for x in ('계산대', '셀프계산대', '포스대', '주문대')), c.get('바닥 차지 %', '-'),
                      n(sum(k.values()) / m['넓이']), m.get('a19상품수') if m.get('a19상품수') is not None else '-'))
    t['매장'] = tab(f + '매장', ['새 번호', '이름', '방 이름', 'a19 옛 번호', '새 ㎡', '지금 ㎡(옛 방)', '새 X / Z 범위', '새 주 입구 (X, Z) 폭', '지금 앞문', '앞문 이동 m'], rows)
    t['집기'] = tab(f + '집기', ['번호', '이름', '집기', '집기 내역', '상품', '피팅', '계산대', '바닥 %', '개/㎡', 'a19 상품'], rows2)
    shopz = {m['id'].split('·')[0] for m in F['매장']}
    t['방'] = tab(f + '방', ['번호', '방', '㎡', 'X / Z 범위', '문 (X, Z) 폭', '들어오는 곳'],
                 [(z['id'], z['name'], n(z['area']), XZ(pbb(z['poly'])), door(z.get('door')), z.get('via') or '-') for z in P['zones'] if z['kind'] not in SOLID and z['id'] not in shopz])
    t['빈칸'] = wall_tab(f, P)
    t['합'] = f"매장 {F['합계']['매장']}곳 · 집기 {F['합계']['집기']}개 · " + ', '.join(f'{a} {v}' for a, v in F['합계']['상품'].items())
    sz = {}
    for m in F['매장']:
        for q in m['집기']: sz.setdefault(q['집기'], {}).setdefault((q['가로'], q['깊이'], q['높이']), 0); sz[q['집기']][(q['가로'], q['깊이'], q['높이'])] += 1
    t['집기크기'] = tab(f + '집기크기', ['집기', '가로×깊이×높이 (개수)', '이 층 합'], [(k, ' / '.join('×'.join(n(x) for x in a) + f' ({c})' for a, c in v.items()), sum(v.values())) for k, v in sorted(sz.items(), key=lambda t: -sum(t[1].values()))])
    rows = []; rr = []
    for m in F['매장']:
        if not m['실제브랜드']: continue
        b = J(W + '브랜드/' + FILE.get(m['이름'], m['이름']).replace(' ', '') + '.json'); w = jin.get(m['이름'], {}); c = {}
        for x in w.get('배치', []): c[x['집기']] = c.get(x['집기'], 0) + x['개수']
        ks = list(c) + [k for k in m['집기수'] if k not in c]
        rows += [(m['id'], m['이름'], k, c.get(k, 0), m['집기수'].get(k, 0)) for k in ks]
        r = b['재질']; rr.append((m['id'], m['이름'], f"{w.get('넓이', '-')} → {n(m['넓이'])}", r['벽'], r['바닥'], r['천장'], r['조명'], r['포인트'], r['근거']))
    t['브랜드개수'] = tab(f + '브랜드개수', ['번호', '브랜드', '집기', '진열표(원래 넓이)', '이 도면'], rows) if rows else ''
    t['브랜드재질'] = tab(f + '브랜드재질', ['번호', '브랜드', '넓이 진열표 → 도면 ㎡', '벽', '바닥', '천장', '조명', '눈에 띄는 것', '근거'], rr) if rr else ''
    rows = []
    for m in F['매장']:
        if m['실제브랜드']: continue
        B = next((x for x in bt if x['층'] == f and x['지금이름'] == base(m['원래이름']).replace(' (나머지)', '')), None) or next((x for x in bt if x['층'] == f and x['브랜드'] == m['가상브랜드']), None)
        rows.append((m['id'], m['이름'], B['종류'] if B else '-', B['색1'] if B else '-', B['색2'] if B else '-', B['도형'] if B else '-', B['간판'] if B else '-'))
    t['가상브랜드'] = tab(f + '가상브랜드', ['번호', '이름', '파는 것(브랜드표)', '색1', '색2', '도형', '간판'], rows)
    real = [m['이름'] for m in F['매장'] if m['실제브랜드']]
    s = [f"# 20차 지시서 — {f} {P['name']}", '',
         f"- 먼저 `00_공통.md`를 읽는다(바탕 커밋·좌표·EV·계단·재질·검사·결과물·점수는 거기 하나). 이 글은 {f}만.",
         f"- 바닥 높이 {n(HT[f])} m, 층고 {n(rise(f))} m. 정답 자료 = `2F14F/{f}/plan_{f}.json`(벽·방·복도·문)·`2F14F/{f}/집기_{f}.json`(집기·상품). 그림 = `{f}_평면_공간번호.png`·`{f}_매장집기_한눈.png`·`{f}_매장별_집기.png`.",
         f"- 표는 json에서 스크립트로 뽑은 반올림 값이다. 만들 때는 json 값을 그대로 읽는다.", '',
         f"## 1. 한눈에", t['합'], '', f"- 실제 브랜드: {', '.join(real) if real else '없음(이 층 매장은 모두 a19 가상 브랜드 그대로)'}.",
         *[f'- {x}' for x in NOTE.get(f, [])], '',
         f"## 2. 뼈대 ({len(P['skeleton'])}칸, 공통 2장 표와 같은 자리)", t['뼈대'], '', '**a19에서 빼는 것** — 빈자리는 새 도면의 매장·복도·직원 방이 차지한다.', '', t['빼는뼈대'], '',
         f"## 3. 매장·방", f"복도 `plan.corridor` 넓이 {corridor_area(P)}㎡.", '', t['매장'], '', t['방'], '', '**꽉 찬 벽(kind `wall`, 공통 12-1)**', '', t['빈칸'], '',
         f"## 4. 집기·상품", t['집기'], '', '**집기 크기**', '', t['집기크기'], '']
    if real:
        s += [f"## 5. 실제 브랜드 ({len(real)}곳)", '- 개수는 **이 도면** 칸을 따른다. 진열표 칸은 참고. 한 곳마다 `2F14F/브랜드/<이름>.md·.json·.png`에 집기 번호와 상품 이름이 이어져 있다.', '', t['브랜드개수'], '', t['브랜드재질'], '']
    s += [f"## {6 if real else 5}. 가상 브랜드 옮기는 법", '이름·색·도형·간판은 그대로, 자리만 바꾼다. 새 이름을 짓지 않는다.', '', t['가상브랜드'], '',
          f"## {7 if real else 6}. 이 층 검사 숫자 (공통 8장 표에 넣는 값)",
          f"- 집기 {F['합계']['집기']}개, 매장 {F['합계']['매장']}곳, 실제 브랜드 {len(real)}곳, 뼈대 {len(P['skeleton'])}칸.", '- 사진: 위에서 1 + 복도 4 + 매장 정면 전부(실제 브랜드는 매대 가까이 1장씩 더).']
    return '\n'.join(s) + '\n'

def museum_floor(f):
    P = PL[f]; A_ = J(W + f'{f}/작품표_{f}.json')
    rooms = tab(f + '방', ['번호', '방', '종류', '㎡', 'X / Z 범위', '문 (X, Z) 폭', '들어오는 곳'],
                [(z['id'], z['name'], z['kind'], n(z['area']), XZ(pbb(z['poly'])), door(z.get('door')), z.get('via') or '-') for z in P['zones'] if z['kind'] not in SOLID])
    works = tab(f + '작품', ['번호', '방', '작가', '제목', '세로×가로 cm', '자유 이용', '거는 법', 'X, Z', '가운데 높이 m', '받을 주소'],
                [(w['번호'], w['방'], w['작가'], w['제목'], f"{n(w['세로cm'])}×{n(w['가로cm'])}", w['자유이용'], w['거는법'], f"{n(w['게임X'])}, {n(w['게임Z'])}", n(w.get('가운데m', 0)), w.get('주소', '-')) for w in A_['작품']])
    void = wall_tab(f, P)
    s = [f"# 20차 지시서 — {f} 하늘 미술관", '',
         f"- 먼저 `00_공통.md`. 11·12층은 **하늘 미술관**(광수 12/17 확정). 영화관·매점·매표·대기·영사실은 남기지 않는다(RULES 5장).",
         f"- 바닥 높이 {n(HT[f])} m, 층고 {n(rise(f))} m. 정답 자료 = `2F14F/{f}/plan_{f}.json`·`2F14F/{f}/작품표_{f}.json`·`2F14F/미술관.md`. 그림 = `{f}_미술관_한눈.png`·`{f}-*_벽펼침.png`.",
         '- 이 층 도면 json 에는 `skeleton` 이 없다 — 뼈대(EV·계단·화장실 A·B·샤프트 39칸)는 10층과 같은 자리(공통 2장 표, 이 층 방과 겹침 0 확인). 아래 방 표의 화장실·장애인 화장실은 그것과 따로 더 있는 것. 큰 전시실 서·동(11F-35·36)은 11·12층 통(12층은 내려다보는 회랑).', '',
         '## 1. 방', rooms, '', '**꽉 찬 벽(kind `wall`, 공통 12-1)**', '', void, '', '',
         f"## 2. 작품 ({len(A_['작품'])}점)", works, '',
         '- 작품 그림은 **보호기간이 끝난 작가의 자유 이용 원본만**(RULES 5장). 원본 파일은 팀장이 받아 따로 넘긴다 — 파일이 없는 작품은 빈 액자·색 네모를 두지 말고 보고에 적는다.',
         '- 거는 높이·조명·이름표 자리는 작품표 json 값(`가운데m`·`조명`·`이름표`). 이름표 글에 "전시용 복제"를 넣는다.',
         '- 보는 길 1.8 m, 휠체어 1.5 m, 소화기함–작품 1 m(미술관.md 표). 의자·지킴이 자리·온습도계·카메라도 미술관.md대로.', '',
         '## 3. 이 층 검사 숫자', f"- 작품 {len(A_['작품'])}점이 표 자리에 있음, 방 {sum(z['kind'] not in SOLID for z in P['zones'])}개, 사진: 위에서 1 + 전시실마다 정면 1 + 벽 펼친 그림과 같은 각도 1."]
    if A_.get('뺀작품'): s += ['', f"- 뺀 작품(만들지 않음): " + ', '.join(str(x.get('작품', x.get('제목', x))) if isinstance(x, dict) else str(x) for x in A_['뺀작품'])]
    return '\n'.join(s) + '\n'

# 13·14층 가구 목표: 자료 없음 → 넓이로 센 목표(추정). 만들 때 길 1.2 m를 지키고 실제 개수를 보고.
FURN = {'culture': [('강좌실', '2인 책상 1.2×0.6 + 의자 2, 앞 강사 탁자 1 · 화이트보드 1', 2.0, '석'), ('문화홀', '접이 의자 줄(앞뒤 0.9 m) · 무대 단 1', 1.6, '석'), ('요리 교실', '조리대 4인 1.8×1.2(개수대·화구) · 앞 시연대 1', 8.0, '조리대')],
        'staff': [('탈의실', '사물함 0.3×0.5×1.8(2단) + 긴 의자, 벽 쪽 줄', 0.9, '칸'), ('식당', '4인 식탁 1.2×0.8 + 의자 4 · 배식대 · 퇴식대', 1.4, '석'), ('휴게', '소파·탁자·정수기', 3.0, '석')],
        'service': [('VIP 라운지', '소파 2~3인 + 낮은 탁자 묶음 · 안내 데스크 1 · 음료 카운터', 3.0, '석'), ('안내', '안내 데스크 1 · 대기 의자', 2.5, '석')],
        'kitchen': [('주방', '조리 줄·식기세척·냉장고 — 주방 칸 벽 쪽', 0, '')],
        'fnb': [('전망 바', '바 카운터(높이 1.05) + 높은 의자 · 창가 2인 높은 탁자', 1.5, '석'), ('전망 레스토랑', '4인 식탁 1.2×0.8 + 의자 4 · 창가 2인석 · 계산대 1', 1.6, '석')]}
FURN['staff'] = [('팀', '사무 책상 1.4×0.7 + 의자 · 서류장 · 복합기 1', 6.0, '석'), ('점장실', '점장 책상 1 · 회의 탁자 10인 1 · 의자', 8.0, '석'),
                 ('팬트리', '개수대·냉장고·잔 선반·창고 선반 — 벽 쪽', 0, ''), ('식당 창고', '창고 선반 벽 쪽 · 직원 의자 2', 0, '')] + FURN['staff']
def furn(z):
    for nm, what, per, unit in FURN.get(z['kind'], []):
        if nm in z['name'] or (z['kind'] == 'service' and nm == '안내'):
            if '150석' in z['name']: return what, '150석(방 이름)'
            if not per: return what, '-'
            v = z['area'] / per
            return what, f'{int(v // 4 * 4) if unit == "석" and "식당" in z["name"] else int(v)}{unit}(넓이 ÷ {n(per)}㎡, 추정)'
    return None
def culture_floor(f):
    P = PL[f]; O = OLD.get(f)
    oc = {(c[0], c[1], c[2].split('(')[0]): bb([c[3]]) for c in O['cores']} if O else {}
    rows = []
    for s in P['skeleton']:
        b = pbb(s['poly']); o = oc.get(key(s))
        rows.append((s['id'], s['name'], rg(b), XZ(b), rg(o) if o else '없음', '새로 생김' if o is None else '같음' if max(abs(x - y) for x, y in zip(b, o)) < .02 else f'옮김 {n(math.hypot((b[0] + b[2] - o[0] - o[2]) / 2, (b[1] + b[3] - o[1] - o[3]) / 2))}'))
    sk = tab(f + '뼈대', ['이름표', '무엇', '새 x / y', '새 X / Z', f'a19 지금 {f} x / y', '가운데 이동 m'], rows)
    rooms = tab(f + '방', ['번호', '방', '종류', '㎡', 'X / Z 범위', '문 (X, Z) 폭', '들어오는 곳'],
                [(z['id'], z['name'], z['kind'], n(z['area']), XZ(pbb(z['poly'])), door(z.get('door')), z.get('via') or '-') for z in P['zones'] if z['kind'] not in SOLID])
    fr = [(z['id'], z['name'], n(z['area'])) + furn(z) for z in P['zones'] if z['kind'] not in SOLID and furn(z)]
    ft = tab(f + '가구', ['번호', '방', '㎡', '놓을 가구', '목표 개수'], fr)
    void = wall_tab(f, P)
    s = [f"# 20차 지시서 — {f} {NAME.get(f, P['name'])}", '', f"- 먼저 `00_공통.md`. 바닥 높이 {n(HT[f])} m, 층고 {n(rise(f)) + ' m' if rise(f) else '= 지붕까지 a19 값'}. 정답 자료 = `2F14F/{f}/plan_{f}.json`. 그림 = `{f}_평면_공간번호.png`.",
         *[f'- {x}' for x in NOTE.get(f, [])],
         '- 이 층은 매장이 없어 로고·브랜드 그림이 필요 없다. **가구 자리 자료가 없다** — 아래 목표 개수(넓이로 센 추정)를 보고 ChatGPT가 놓고, 실제 놓은 개수를 표로 보고한다.', '',
         f"## 1. 뼈대 ({len(P['skeleton'])}칸)", sk, '', '## 2. 방', rooms, '', '**꽉 찬 벽(kind `wall`, 공통 12-1)**', '', void, '', f"- 복도 `plan.corridor` 넓이 {corridor_area(P)}㎡.", '',
         '## 3. 가구 (목표)', ft, '',
         '- 길: 책상·식탁 사이 1.2 m, 앉은 사람 뒤 1.2 m, 문 앞 비움, 사람 길 1.8 m(RULES 5장). 의자는 탁자에 붙여 쌍으로, 혼자 뜬 의자 0.',
         '- 재질: 공용부는 a19 지금 값. 강좌실·홀 = 밝은 나무 바닥·흰 벽, 직원 식당 = 밝은 타일·흰 벽, 탈의실 = 회색 타일(공통 6장 재질표에 줄을 더해 보고).', '',
         '## 4. 이 층 검사 숫자', f"- 뼈대 {len(P['skeleton'])}칸, 방 {sum(z['kind'] not in SOLID for z in P['zones'])}개, 가구 목표 대비 실제 개수 표. 사진: 위에서 1 + 방마다 1."]
    return '\n'.join(s) + '\n'

def todo_floor(f):
    return '\n'.join([f'# 20차 지시서 — {f} (자리만)', '', '- **아직 쓰지 않음.** 15~17층 새 도면은 다른 에이전트가 그리는 중이다(1층 코어 자리에 맞춰 다시 그림, `2F14F/전체_이어짐.md` "15층 위로 안 맞는 뼈대").',
                      '- 도면이 나오면 `검사/표만들기.py`의 `TODO`에서 이 층을 빼고 알맞은 틀(사무실·전망 레스토랑·VIP 라운지)로 다시 뽑는다. 방 이름은 a19 명세에서.',
                      f'- 그때까지 ChatGPT는 {f} 도면을 바꾸지 않는다. 다만 EV·계단은 공통 3장대로 1층 줄로 같이 옮긴다(승강로는 층마다 끊기지 않으므로).']) + '\n'

T['층목록'] = tab('층목록', ['층', '쓰임', '파일', '매장', '집기', '실제 브랜드'],
                 [(f, NAME.get(f) or PL[f].get('name') or '하늘 미술관', f'지시서_{f}.md', FX[f]['합계']['매장'] if f in FX else '-', FX[f]['합계']['집기'] if f in FX else '-',
                   ', '.join(m['이름'] for m in FX[f]['매장'] if m['실제브랜드']) if f in FX else '-') for f in ALL] + [(f, '도면 그리는 중', f'지시서_{f}.md', '-', '-', '-') for f in TODO])
T['집기합'] = str(sum(FX[f]['합계']['집기'] for f in STORE))
T['바탕'] = BASE
t = open(H + '/틀_공통.md', encoding='utf-8').read()
miss = set(re.findall(r'\{\{(.+?)\}\}', t)) - set(T); assert not miss, miss
for k, v in T.items(): t = t.replace('{{' + k + '}}', v)
open(OUT + '00_공통.md', 'w', encoding='utf-8').write(t)
for f in STORE: open(OUT + f'지시서_{f}.md', 'w', encoding='utf-8').write(store_floor(f))
for f in MUSEUM: open(OUT + f'지시서_{f}.md', 'w', encoding='utf-8').write(museum_floor(f))
for f in CULT + TOP: open(OUT + f'지시서_{f}.md', 'w', encoding='utf-8').write(culture_floor(f))
for f in TODO: open(OUT + f'지시서_{f}.md', 'w', encoding='utf-8').write(todo_floor(f))
print('만듦:', '00_공통.md +', len(ALL + TODO), '층 · 집기 합', T['집기합'])
