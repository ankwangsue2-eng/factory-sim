# 대조.py — 완성된 2~17층 지시서의 표를 다시 읽어 json 원본과 맞춰 보고, 자료 자체도 검사한다.
# (표만들기.py 의 계산을 쓰지 않고 따로 셈) 실행: python3 docs/doan/부장에게_1218/지시서_2_14F/검사/대조.py  → 같은 폴더 대조_결과.txt
# 2~4층 초안(12/17)의 대조.py 를 2~14층으로 넓힘. 일부러 틀린 값 넣기 시험: --틀리게
import json, math, re, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(H, '../../../../..')) + '/'
W = R + 'lab/gpt/duet3/2F14F/'; A = R + 'lab/gpt/a19/'; D = os.path.normpath(H + '/..') + '/'
STORE = ('2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F'); MUSEUM = ('11F', '12F'); CULT = ('13F', '14F', '15F', '16F', '17F')   # 15~17층도(12/18)
SOLID = ('void', 'wall')
J = lambda p: json.load(open(p, encoding='utf-8'))
def read(fn):
    md = open(D + fn, encoding='utf-8').read()
    if '--틀리게' in sys.argv and fn == '지시서_5F.md':   # 시험: 숫자 2개를 틀리게
        md = md.replace('| 5F-02 | 나이키 | 31 |', '| 5F-02 | 나이키 | 32 |', 1).replace('| 스포츠 1 | 5F-06 | 112.7 |', '| 스포츠 1 | 5F-06 | 113.7 |', 1)
    return md, {k: [[c.strip() for c in l.strip('|').split('|')] for l in b.strip().split('\n')[2:]] for k, b in re.findall(r'<!--표:(.+?)-->\n(.+?)\n<!--끝-->', md, re.S)}
bad = []; cnt = {}
def eq(k, w, a, b, tol=.0051):
    cnt[k] = cnt.get(k, 0) + 1
    try: wrong = (abs(float(a) - float(b)) > tol) if isinstance(b, (int, float)) and not isinstance(b, bool) else a != b
    except ValueError: wrong = True
    if wrong: bad.append((k, w, a, b))
nums = lambda s: [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', s)]
def rng(s): a, b = s.split(' / '); x0, x1 = a.split('~'); y0, y1 = b.split('~'); return [float(v) for v in (x0, x1, y0, y1)]
def box(mp):
    X = [p[0] for g in mp for r in g for p in r]; Y = [p[1] for g in mp for r in g for p in r]; return min(X), max(X), min(Y), max(Y)
def wbox(mp): a, b, c, d = box(mp); return 260 + a, 260 + b, 18 - d, 18 - c
P = {f: J(W + f'{f}/plan_{f}.json')['plan'] for f in STORE + MUSEUM + CULT}
K = {f: J(W + f'{f}/집기_{f}.json') for f in STORE}
SK = lambda f: P[f].get('skeleton') or P['10F']['skeleton']
F1 = J(A + 'src/layout198/floor-1F.json')['cores']; m1 = {(c[0], c[1], c[2]): box([[c[3]]]) for c in F1}

# 공통
md0, T0 = read('00_공통.md')
sk = P['2F']['skeleton']; eq('공통 뼈대 칸 수', '2F', len(T0['뼈대']), len(sk))
for f in ('3F', '4F'): eq('공통 뼈대 = 2~4층', f, json.dumps(P[f]['skeleton']), json.dumps(sk))
for f in ('5F', '6F', '7F'): eq('공통 뼈대 = 5~7층(C-PS 뺌)', f, json.dumps(P[f]['skeleton']), json.dumps([x for x in sk if x['id'] != 'C-PS']))
for f in ('5F', '6F', '7F', '8F', '9F', '10F', '13F', '14F', '15F', '16F', '17F'): eq('C-PS 1~4층만', f, any(x['id'] == 'C-PS' for x in P[f]['skeleton']), False)
for f in ('2F', '3F', '4F'): eq('C-PS 1~4층만', f, any(x['id'] == 'C-PS' for x in P[f]['skeleton']), True)
n1 = 0; d1 = []
for r, s in zip(T0['뼈대'], sk):
    eq('공통 뼈대', '이름', r[0] + r[1], s['id'] + s['name'])
    for a, b in zip(rng(r[2]), box(s['poly'])): eq('공통 뼈대', r[0] + r[1], a, b)
    for a, b in zip(rng(r[3]), wbox(s['poly'])): eq('공통 뼈대', r[0] + r[1], a, b)
    k = (s['kind'], s['id'], s['name'])
    if k in m1:
        n1 += 1; same = max(abs(a - b) for a, b in zip(box(s['poly']), m1[k])) < .02; eq('공통 뼈대 = 1층 코어', k, r[5], '같음' if same else '다름')
        if not same: d1.append(k[1] + ' ' + k[2])
eq('층 목록', '집기 합', int(next(r for r in T0['층목록'] if r[0] == '10F')[4]), K['10F']['합계']['집기'])
for r in T0['층목록']:
    if r[0] in K: eq('층 목록', r[0], (int(r[3]), int(r[4])), (K[r[0]]['합계']['매장'], K[r[0]]['합계']['집기']))
eq('층 목록', '집기 합', md0.count(f"집기 {sum(K[f]['합계']['집기'] for f in STORE)}개"), 1)
# EV — 바꾼 a19 승강로가 도면 뼈대와 같은 칸인지 (2~14층)
o = json.loads(subprocess.check_output(['node', H + '/ev_바꿔보기.js', A]))
for l in ('B5', 'B4', 'B3', 'B2', 'B1', '1F'): eq('지하·1층 EV 변화 0', l, json.dumps(o['지금'][l]), json.dumps(o['바꿈'][l]))
blind = []
for f in STORE + MUSEUM + CULT:
    S = {s['id']: s for s in o['바꿈'][f]['shafts']}
    for s in SK(f):
        if s['kind'] != 'ev': continue
        nm = 'S.고객 EV 2' if s['id'] == 'SE' else s['id'] + '.' + s['name']
        if nm not in S: blind.append(f'{f} {nm}'); continue
        b = S[nm]['bay']
        for x, y in zip(wbox(s['poly']), (b[0], b[2], b[1], b[3])): eq('EV = 도면', f + ' ' + nm, x, y)
    for i in ('EV-R1', 'EV-R2'):
        if i in S: eq('EV-R = 1층 자리', f + i, json.dumps(S[i]['bay']), json.dumps({s['id']: s for s in o['바꿈']['1F']['shafts']}[i]['bay']))
for r in T0['EV']:
    for l in [x for p in r[1].split('·') for x in ([p] if '~' not in p else [f'{i}F' for i in range(int(p.split('~')[0][:-1]), int(p.split('~')[1][:-1]) + 1)])]:
        S = {s['id']: s for s in o['바꿈'][l]['shafts']}; Q = {s['id']: s for s in o['지금'][l]['shafts']}
        if r[2] == '없앰': eq('EV 표', l + r[0], r[0] in S, False)
        else:
            b = S[r[0]]['bay']
            for x, y in zip(rng(r[2]), (b[0], b[2], b[1], b[3])): eq('EV 표', l + r[0], x, y)
        if r[4] != '없음':
            b = Q[r[0]]['bay']
            for x, y in zip(rng(r[4]), (b[0], b[2], b[1], b[3])): eq('EV 표', l + r[0], x, y)

# 매장 층
def pip(x, y, mp):
    c = False
    for g in mp:
        for r in g:
            for i in range(len(r)):
                (a, b), (u, v) = r[i - 1], r[i]
                if (b > y) != (v > y) and x < (u - a) * (y - b) / (v - b) + a: c = not c
    return c
def dist(x, y, mp):
    best = 9
    for g in mp:
        for r in g:
            for i in range(len(r)):
                a, b = r[i - 1], r[i]; dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) if L else 0
                best = min(best, math.hypot(x - a[0] - t * dx, y - a[1] - t * dy))
    return best
def rect(q):
    a = math.radians(q['앞면각도']); c, s = math.cos(a), math.sin(a); w, d = q['가로'] / 2, q['깊이'] / 2
    return [(q['x'] - i * w * s + j * d * c, q['y'] + i * w * c + j * d * s) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def deep(p, q):
    best = 9
    for Pp in (p, q):
        for i in range(4):
            ex, ey = Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1]; L = math.hypot(ex, ey); a = [(v[1] * ex - v[0] * ey) / L for v in p]; b = [(v[1] * ex - v[0] * ey) / L for v in q]
            best = min(best, min(max(a), max(b)) - max(min(a), min(b)))
    return best
def wall_check(f, T, Pf):   # 꽉 찬 벽 표 = json wall 칸, void(막음) 0
    w = {z['id']: z for z in Pf['zones'] if z['kind'] in SOLID}; rows = T.get(f + '벽', [])
    eq('꽉 찬 벽', f + ' 칸 수', len(rows), len(w)); eq('막음 void 0', f, sum(z['kind'] == 'void' for z in Pf['zones']), 0)
    for r in rows:
        z = w.get(r[0]); eq('꽉 찬 벽', r[0], z is not None, True)
        if z: eq('꽉 찬 벽', r[0], r[2], z['area'], .051); [eq('꽉 찬 벽', r[0], a, b) for a, b in zip(rng(r[3]), wbox(z['poly']))]
FILE = {'무신사 스탠다드': '무신사스탠다드'}
mx = 0; r1 = 0; tot_all = 0
for f in STORE:
    md, T = read(f'지시서_{f}.md'); Z = {z['id']: z for z in P[f]['zones']}; M = {m['id']: m for m in K[f]['매장']}; seen = set()
    eq('층 뼈대 칸 수', f, len(T[f + '뼈대']), len(P[f]['skeleton']))
    for r, s in zip(T[f + '뼈대'], P[f]['skeleton']):
        eq('층 뼈대', f + '이름', r[0] + r[1], s['id'] + s['name'])
        for a, b in zip(rng(r[3]), wbox(s['poly'])): eq('층 뼈대', f + r[0] + r[1], a, b)
    shape = {}
    for m in K[f]['매장']:
        if '·' in m['id']: shape[m['id']] = [[J(W + '브랜드/' + FILE.get(m['이름'], m['이름']).replace(' ', '') + '.json')['매장모양']]]
        else: shape[m['id']] = Z[m['id']]['poly']
    eq('매장 줄 수', f, len(T[f + '매장']), len(K[f]['매장']))
    for r in T[f + '매장']:
        m = M[r[0]]; zid = r[0].split('·')[0]; z = Z[zid]; seen.add(zid)
        eq('매장', r[0], m['이름'] in r[1], True); eq('매장', r[0], r[4], m['넓이'], .051)
        if '·' not in r[0]:
            eq('매장', r[0], r[2], z['name'] if z['name'] == m['원래이름'] else m['원래이름']); eq('매장', r[0], m['넓이'], z['area'], .051) if r[0] + '·안' not in M else eq('매장', r[0] + ' 나머지+구역', m['넓이'] + M[r[0] + '·안']['넓이'], z['area'], .2)
            for a, b in zip(rng(r[6]), wbox(z['poly'])): eq('매장', r[0], a, b)
            d = z['door']
            for a, b in zip(nums(r[7]), (260 + d['x'], 18 - d['y'], d['w'])): eq('매장 문', r[0], a, b)
            eq('매장 문', r[0], m['주입구']['x'], d['x']); eq('매장 문', r[0], m['주입구']['y'], d['y'])
        else:
            d = m['주입구']
            for a, b in zip(nums(r[7]), (260 + d['x'], 18 - d['y'], d['폭'])): eq('매장 문', r[0], a, b)
    for r in T[f + '방']:
        z = Z[r[0]]; seen.add(r[0]); eq('방', r[0], r[1], z['name']); eq('방', r[0], r[2], z['area'], .051); d = z.get('door')
        for a, b in zip(rng(r[3]), wbox(z['poly'])): eq('방', r[0], a, b)
        if d:
            for a, b in zip(nums(r[4]), (260 + d['x'], 18 - d['y'], d['w'])): eq('방 문', r[0], a, b)
    void = {z['id'] for z in P[f]['zones'] if z['kind'] in SOLID}
    eq('방 빠짐 0', f, len(seen | void), len(Z)); eq('방 빠짐 0', f, len(seen & void), 0)
    wall_check(f, T, P[f])
    tot = 0
    for r in T[f + '집기']:
        m = M[r[0]]; c = {}; g = {}
        for q in m['집기']:
            c[q['집기']] = c.get(q['집기'], 0) + 1
            for a, b in q.get('상품', {}).get('개수', {}).items(): g[a] = g.get(a, 0) + b
        t = {x.rsplit(' ', 1)[0]: int(x.rsplit(' ', 1)[1]) for x in r[3].split(' · ')}; u = {x.rsplit(' ', 1)[0]: int(x.rsplit(' ', 1)[1]) for x in r[4].split(' · ')} if r[4] != '-' else {}
        eq('집기 개수', r[0], json.dumps(t, sort_keys=True), json.dumps(c, sort_keys=True)); eq('상품 개수', r[0], json.dumps(u, sort_keys=True), json.dumps(g, sort_keys=True)); eq('집기 개수', r[0], int(r[2]), len(m['집기'])); tot += len(m['집기'])
        eq('집기 개수', r[0], int(r[5]), sum('탈의실' in q['집기'] for q in m['집기'])); eq('집기 개수', r[0], int(r[6]), sum(q['집기'] in ('계산대', '셀프계산대', '포스대', '주문대') for q in m['집기']))
        l = next((x for x in open(W + f'{f}/집기_{f}.md', encoding='utf-8') if x.startswith(f'| {r[0]} |')), None)
        if l:
            w = [x.strip() for x in l.strip().strip('|').split('|')]
            eq('집기_층.md 와', r[0], int(w[3]), len(m['집기']))
            if w[7] not in ('', '-'): eq('집기_층.md 와', r[0], json.dumps(dict((a.rsplit(' ', 1)[0], int(a.rsplit(' ', 1)[1])) for a in w[7].split(', ')), sort_keys=True), json.dumps(g, sort_keys=True))
        else: eq('집기_층.md 와', r[0], '줄 있음', '줄 없음')
    eq('집기 합', f, tot, K[f]['합계']['집기']); tot_all += tot
    eq('집기 합', f, md.count(f"집기 {K[f]['합계']['집기']}개"), 2)
    for r in T.get(f + '브랜드개수', []):
        m = M[r[0]]; eq('브랜드 개수', r[0] + r[2], int(r[4]), sum(q['집기'] == r[2] for q in m['집기']))
    for m in K[f]['매장']:
        if m['실제브랜드']:
            b = J(W + '브랜드/' + FILE.get(m['이름'], m['이름']).replace(' ', '') + '.json'); eq('브랜드 json = 층 json', m['이름'], json.dumps(b['집기'], sort_keys=True), json.dumps(m['집기'], sort_keys=True))
    for m in K[f]['매장']:
        for q in m['집기']:
            e = max(abs(q['X'] - 260 - q['x']), abs(18 - q['y'] - q['Z'])); mx = max(mx, e); r1 += e > .006; eq('집기 좌표식', m['id'] + q['번호'], e, 0., .0101)
            a = math.radians(q['앞면각도']); eq('집기 회전식', m['id'] + q['번호'], math.sin((math.atan2(math.cos(a), -math.sin(a)) - q['rotY']) / 2), 0., .002)
            eq('집기 매장 안', m['id'] + q['번호'], max([0] + [dist(x, y, shape[m['id']]) for x, y in rect(q) if not pip(x, y, shape[m['id']])]), 0., .03)
        F = m['집기']
        for i in range(len(F)):
            for j in range(i): eq('집기 겹침', m['id'] + F[i]['번호'] + F[j]['번호'], max(0, deep(rect(F[i]), rect(F[j]))), 0., .03)
# 실제 브랜드 14곳만
REAL14 = {'올리브영', '무신사 스탠다드', '리바이스', '유니클로', '나이키', '아디다스', '뉴발란스', '노스페이스', '뉴발란스키즈', '레고', '자주', '삼성스토어', 'LG베스트샵', '아트박스'}
got = [m['이름'] for f in STORE for m in K[f]['매장'] if m['실제브랜드']]
eq('실제 브랜드 14곳만', '개수', len(got), 14); eq('실제 브랜드 14곳만', '이름', sorted(got), sorted(REAL14))
# SACQUELLE = 가방
sq = next(m for m in K['3F']['매장'] if m['이름'] == 'SACQUELLE')
eq('SACQUELLE 가방', '가방 집기', sum(q['집기'] in ('벽선반(가방)', '진열장(유리)', '평대(소품)') for q in sq['집기']) > 0, True)
eq('SACQUELLE 가방', '옷 집기 0', sum(q['집기'] in ('벽행거', '일자행거', '사방행거', '탈의실') for q in sq['집기']), 0)
# 미술관
for f in MUSEUM:
    md, T = read(f'지시서_{f}.md'); Z = {z['id']: z for z in P[f]['zones']}; w = {x['번호']: x for x in J(W + f'{f}/작품표_{f}.json')['작품']}
    eq('작품 줄 수', f, len(T[f + '작품']), len(w))
    for r in T[f + '작품']:
        x = w[r[0]]; eq('작품', r[0], (r[1], r[2], r[3]), (x['방'], x['작가'], x['제목'])); eq('작품', r[0], r[5], x['자유이용'])
        for a, b in zip(nums(r[7]), (x['게임X'], x['게임Z'])): eq('작품 자리', r[0], a, b)
        eq('작품 방 있음', r[0], x['방'] in Z, True)
    for r in T[f + '방']:
        z = Z[r[0]]; eq('방', r[0], r[1], z['name']); eq('방', r[0], r[3], z['area'], .051)
        for a, b in zip(rng(r[4]), wbox(z['poly'])): eq('방', r[0], a, b)
    eq('방 빠짐 0', f, len(T[f + '방']) + sum(z['kind'] in SOLID for z in P[f]['zones']), len(Z)); wall_check(f, T, P[f])
for f in CULT:
    md, T = read(f'지시서_{f}.md'); Z = {z['id']: z for z in P[f]['zones']}
    eq('층 뼈대 칸 수', f, len(T[f + '뼈대']), len(P[f]['skeleton']))
    for r, s in zip(T[f + '뼈대'], P[f]['skeleton']):
        for a, b in zip(rng(r[3]), wbox(s['poly'])): eq('층 뼈대', f + r[0] + r[1], a, b)
    for r in T[f + '방']:
        z = Z[r[0]]; eq('방', r[0], r[1], z['name']); eq('방', r[0], r[3], z['area'], .051)
        for a, b in zip(rng(r[4]), wbox(z['poly'])): eq('방', r[0], a, b)
    eq('방 빠짐 0', f, len(T[f + '방']) + sum(z['kind'] in SOLID for z in P[f]['zones']), len(Z)); wall_check(f, T, P[f])
    for r in T[f + '가구']: eq('가구 방 있음', r[0], r[0] in Z, True)
out = ['맞춰 본 수 (모두 ' + str(sum(cnt.values())) + ')'] + [f'  {k}: {v}' for k, v in cnt.items()]
out += [f'1층 코어와 맞춘 칸 {n1} (다름 {len(d1)}: ' + ', '.join(d1) + ' — 12/18 화장실 곡선까지, 1층도 12-7로 같이 바꿈)', f'1층과 비교한 코어 {n1} 칸 · 집기 합 {tot_all} · 집기 X/Z 와 x/y 가 1 cm 어긋난 집기 {r1} 개(최대 {round(mx, 3)} m)',
        f'a19 에 승강로가 없는 도면 EV 칸(막힌 승강로로 만들 곳) {len(blind)}: ' + ', '.join(blind), f'안 맞음 {len(bad)}'] + [f'   {b}' for b in bad[:60]]
print('\n'.join(out))
if '--틀리게' not in sys.argv: open(H + '/대조_결과.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
