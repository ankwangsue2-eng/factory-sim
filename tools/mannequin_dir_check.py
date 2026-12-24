#!/usr/bin/env python3
"""마네킹 방향 검사 (광수 12/24 16:00 "마네킹 방향이 왜 다 지멋대로야?", RULES.md 광수 12/19 18:27)

쓰는 법:  python3 tools/mannequin_dir_check.py [판=a26] [--표] [--화면]
  --표    마네킹마다 층·매장·자리·무리·지금 각도·주 방향·차이를 모두 찍음
  --화면  자료 셈 대신 게임을 실제로 열어 그려진 마네킹의 각도를 재서 검사(크로미움 필요, 5분쯤)
합격 = 1) 받침(또는 유리)의 손님 쪽 정면과 5도 안  2) 같은 무리(같은 받침, 같은 매장 2.5 m 안)끼리 5도 안
       3) 모형 고개 돌림 0·코드에 따로 비트는 값 없음  4) 모자·목·스카프 거치 모형 돌림 0
하나라도 어기면 X와 끝 코드 1. 새 층·새 받침도 자료에 '마네킹'·갈래 M으로 들어오면 저절로 검사됨.
각도: 0 = 남(+Z, 도면 y가 작아지는 쪽), 90 = 동(+X), 180 = 북, -90 = 서.
"""
import json, math, os, re, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
VER = next((a for a in args if re.fullmatch(r'a\d+', a)), 'a26')
P = f'{ROOT}/lab/gpt/{VER}/packs/'
LIMIT, NEAR = 5.0, 2.5
DEC = json.JSONDecoder()
# 막다른 구석의 정사각 받침: 문 방향만으로는 앞을 못 정함 → 손님이 걸어오는 매장 안 길(남쪽) 면. 동쪽은 벽선반 옆구리라 안 됨
CORNER = {('2F', 206): 0, ('2F', 408): 0, ('3F', 195): 0, ('3F', 367): 0}

wrap = lambda d: (d + 180) % 360 - 180
gap = lambda a, b: abs(wrap(a - b))
read = lambda f: open(P + f, encoding='utf-8').read()
bad = []
BAKED = set()  # 미리 구운 보석 목 모형(2층) — 화면 재기에서 뺌


def floor_data(s):
    d, _ = DEC.raw_decode(s[s.index('=', s.index('sectionFloors12[')) + 1:])
    return d


def fixtures(s):
    out = {}
    for m in re.finditer(r'\[(\d+),(?=\{"room":)', s):
        try:
            o, _ = DEC.raw_decode(s[m.end():])
        except ValueError:
            continue
        out[int(m[1])] = o
    return out


def front(floor, no, o, doors, centre):
    """받침이 손님을 보는 정면: 쇼윈도 단 = 유리 쪽(a+180), 받침 = 네 면 가운데 매장 입구 쪽에 가장 가까운 면"""
    a = math.degrees(o['a'])
    if (floor, no) in CORNER:
        return CORNER[floor, no]
    if o['kind'] == 'win':
        return wrap(a + 180)
    dr = doors.get(o['room'])
    if not dr:
        return wrap(a)
    x, y, t, (cx, cy) = dr[0], dr[1], dr[4], centre[o['room'].split('·')[0]]
    n = math.degrees(t)  # 문 선과 직각인 두 쪽 가운데 매장 한가운데에서 바깥(복도)으로 나가는 쪽
    want = max((n, n + 180), key=lambda k: (x - cx) * math.sin(math.radians(k)) - (y - cy) * math.cos(math.radians(k)))
    return min((wrap(a + k * 90) for k in range(4)), key=lambda k: gap(k, want))


def collect():
    """[층, 매장, 이름, 받침, x, y, 지금, 주방향, 쇼윈도?]  +  코드에 남은 비틀림 검사"""
    rows = []
    for path in sorted(glob.glob(P + 'floor-*F.js'), key=lambda p: int(re.search(r'(\d+)F', p)[1])):
        f = re.search(r'(\d+F)', path)[1]
        s = open(path, encoding='utf-8').read()
        if f == '1F':
            deck, _ = DEC.raw_decode(s[s.index('const deck=') + 11:])
            for o in deck['objs']:
                if o.get('kind') != 'figure':
                    continue
                b, (nx, ny) = o['box'], o['fv']
                a = math.degrees(math.atan2(nx, -ny))
                rows.append([f, o['room'], o['진열번호'], 'P%d-%d' % (round(b[0]), 0 if b[1] < 57 else 1), (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, a, a, False])
            continue
        data, centre = floor_data(s), {}
        doors = {r['id']: r['door'] for r in data.get('retail20', []) if r.get('door')}
        for z, k in zip(data['zones'], data.get('zoneIDs', [])):
            pts = [p for ring in z[2] for p in ring]
            centre.setdefault(k, (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)))
        m = re.search(r'const bust26=\{([^}]*)\}', s)
        turns = {int(k): float(v) for k, v in (x.split(':') for x in m[1].split(','))} if m else {}
        for no, o in fixtures(s).items():
            goods = [p for p in o.get('상품', []) if p.get('갈래') == 'M' and not p.get('special')]
            child = o['kind'] == 'stage' and '마네킹' in o['label'] and not o.get('상품')
            special = [p for p in o.get('상품', []) if p.get('갈래') == 'M' and p.get('special')]
            if not goods and not child and not (special and '목 모형' in o['label']):
                continue
            main = front(f, no, o, doors, centre)
            now = math.degrees(o['a'] if o.get('look') is None else o['look'])
            if special and not goods:
                BAKED.update(p['slot'] for p in special)
            names = [p['slot'] for p in goods] or (['K%dA' % no, 'K%dB' % no] if child else [p['slot'] for p in special])
            if special and not goods:  # 미리 구운 목 모형은 받침 각도 + 코드의 돌림표(bust26)로 섬
                now = math.degrees(o['a'] + turns.get(no, 0))
            for i, n in enumerate(names):
                u = (i - (len(names) - 1) / 2) * o['w'] * .44
                rows.append([f, o['room'], n, no, o['x'] + u * math.cos(o['a']), o['y'] + u * math.sin(o['a']), wrap(now), main, o['kind'] == 'win'])
    return rows


def code_check():
    for f in ('mannequin26.js', 'floor-5F.js'):
        s = read(f)
        blk = s[s.index('const cuts={'):]
        blk = blk[:blk.index('\n}\n')]
        turns = re.findall(r"(\w+):\['[wmc]','\w+','\w+',\s*-?[\d.]+,\s*-?[\d.]+,\s*(-?[\d.]+),", blk)
        for k, v in turns:
            if float(v):
                bad.append(f'{f} 모형 {k}: 고개가 {v}도 돌아감(0이어야)')
        if len(turns) < 16:
            bad.append(f'{f}: 모형 표를 못 읽음({len(turns)}개) — 검사기를 고칠 것')
        if 'angle:atan2(nx,-ny)}' not in s:
            bad.append(f'{f}: 1층 마네킹에 따로 비트는 값이 있음')
    if not re.search(r'forms26\.rack\(s,item,world\([^()]*\),q\.look\?\?r\.a\)', read('floor-4F.js')):
        bad.append('floor-4F.js: 마네킹에 상품표 돌림이 더해짐')
    if not re.search(r'rack\.mannequin\(i,x,y0,-y,yw,DR\[0\]\)', read('building.js')):
        bad.append('building.js: 거리 진열창 마네킹이 유리 정면에서 비틀림')
    if 'Math.atan2(q[2],-q[3]),...rest)' not in read('window26.js'):
        bad.append('window26.js: 거리 진열창 마네킹이 유리 정면에서 비틀림')
    N, K = r'-?[\d.]+', '(모자 받침|목 모형|목 받침|옷깃 모형)'
    for f, pat in (('floor-1F.js', rf'\["([^"]+)","{K}[^"]*","[^"]*",(?:{N},){{9}}({N}),'), ('floor-6F.js', rf'\["([^"]+)","{K}[^"]*","[^"]*",(?:{N},){{9}}({N}),'),
                   ('floor-5F.js', rf'\[(\d+),"{K}[^"]*","[^"]*",(?:{N},){{9}}({N})[\],]'), ('floor-4F.js', rf'"것":"([^"]+)","방식":"{K}[^{{}}]*?"돌림":({N})[,}}]')):
        for k, kind, v in re.findall(pat, read(f)):
            if float(v):
                bad.append(f'{f} {k} {kind}: {v}도 돌아감(0이어야)')


SCREEN = '''async()=>{const out=[],seen=new Set();for(let t of window.__scenes){while(t.parent)t=t.parent;t.traverse(o=>{if(!o.userData.forms||seen.has(o))return;seen.add(o);
 o.updateWorldMatrix(true,false);const e=o.matrixWorld.elements;for(const c of o.userData.forms){const p=c.base;out.push([o.parent?.name||'',String(c.slot??c.id),e[0]*p[0]+e[8]*p[2]+e[12]-260,18-(e[2]*p[0]+e[10]*p[2]+e[14]),(c.angle+Math.atan2(-e[2],e[0]))*180/Math.PI])}})}
 window.__scenes.clear();return out}'''


def screen(rows):
    """그려진 마네킹 각도를 재서 rows의 '지금'을 바꿈. 자료에 없는데 그려진 것도 X"""
    import functools, http.server, threading
    from playwright.sync_api import sync_playwright

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=f'{ROOT}/lab/gpt'))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    got = {}
    exe = sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'))
    with sync_playwright() as w:
        for f in sorted({r[0] for r in rows}, key=lambda k: int(k[:-1])):
            for turn in range(3):  # 메모리가 모자라 죽으면 다시. 층마다 새로 켬
                b = w.chromium.launch(executable_path=exe[-1] if exe else None, args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'])
                try:
                    p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
                    p.set_default_timeout(120000)
                    p.goto(f'http://127.0.0.1:{srv.server_port}/{VER}/index.html', wait_until='domcontentloaded')
                    p.evaluate('async()=>!!(await window.ready)')
                    p.evaluate('()=>{window.__scenes=new Set();const o=R.render;R.render=function(s){window.__scenes.add(s);return o.apply(this,arguments)}}')
                    p.evaluate('async k=>{await enterFloor(k);dirty=true}', f)
                    p.wait_for_timeout(2500)
                    p.evaluate('()=>{window.__scenes.clear();dirty=true}')
                    p.wait_for_timeout(1500)
                    got[f] = [r for r in p.evaluate(SCREEN) if 'street' not in r[0]]
                    break
                except Exception as e:
                    print(f'{f} 다시 켬: {str(e)[:80]}')
                finally:
                    b.close()
    srv.shutdown()
    left = {(f, r[1]): r for f, L in got.items() for r in L}
    for r in rows:
        key = r[2]
        if r[0] == '1F':
            m = re.match(r'1F-(.+)-0*(\d+)$', key)
            cand = [k for k, v in left.items() if k[0] == '1F' and math.hypot(v[2] - r[4], v[3] - r[5]) < .45]
            hit = left.pop(cand[0]) if cand else None
        elif r[0] == '4F':  # 4층은 상품 번호로 불리므로 자리로 짝지음
            cand = sorted((math.hypot(v[2] - r[4], v[3] - r[5]), k) for k, v in left.items() if k[0] == '4F')
            hit = left.pop(cand[0][1]) if cand and cand[0][0] < .9 else None
        else:
            hit = left.pop((r[0], key), None)
        if hit:
            r[4], r[5], r[6] = hit[2], hit[3], wrap(hit[4])
        elif r[2] not in BAKED:
            bad.append(f'{r[0]} {r[2]}: 자료에는 있는데 안 그려짐')
    for (f, k), v in left.items():
        bad.append(f'{f} {k}: 그려졌는데 자료에 없음 ({v[2]:.1f},{v[3]:.1f}) — 검사 대상에 넣을 것')


rows = collect()
code_check()
if '--화면' in args:
    screen(rows)
group = list(range(len(rows)))


def root(i):
    while group[i] != i:
        i = group[i]
    return i


pairs = 0
for i, a in enumerate(rows):
    for j in range(i):
        b = rows[j]
        if a[:2] != b[:2]:
            continue
        same = a[3] == b[3]
        if not same and math.hypot(a[4] - b[4], a[5] - b[5]) > NEAR:
            continue
        # 유리 진열창 단은 유리 밖을, 매장 안 받침은 입구를 보므로 다른 무리. 모퉁이에서 60도 넘게 꺾인 두 유리도 따로
        if not same and (a[8] != b[8] or a[8] and gap(a[7], b[7]) >= 60):
            continue
        group[root(i)] = root(j)
        g = gap(a[6], b[6])
        if g > LIMIT:
            pairs += 1
            bad.append(f'{a[0]} {a[1]} {b[2]} ↔ {a[2]}: 한 무리인데 {g:.1f}도 다름')
tally = {}
for i, r in enumerate(rows):
    d = gap(r[6], r[7])
    t = tally.setdefault(r[0], [0, 0, 0])
    t[0] += 1
    t[1] += d > LIMIT
    t[2] += d > 90
    if d > LIMIT:
        bad.append(f'{r[0]} {r[1]} {r[2]} ({r[4]:.1f},{r[5]:.1f}): {r[6]:.1f}도 → 주 방향 {r[7]:.1f}도, {d:.1f}도 틀어짐')
    if '--표' in args:
        print(f'{r[0]}\t{r[1]}\t{r[2]}\t{r[4]:.2f},{r[5]:.2f}\t무리{root(i)}\t{r[6]:.1f}\t{r[7]:.1f}\t{d:.1f}')
print('층   마네킹  틀어짐  등 돌림')
for f, t in tally.items():
    print(f'{f:4} {t[0]:5} {t[1]:6} {t[2]:6}')
for b in bad:
    print('X', b)
print('합격' if not bad else f'불합격 {len(bad)}건')
sys.exit(bool(bad))
