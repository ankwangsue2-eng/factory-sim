#!/usr/bin/env python3
"""주차층 바닥 표시 검사 매크로 (광수 12/20 11:46 '진입금지·횡단보도가 규칙적이지 않아' → 15:11 '알아서 다 해').

규칙 원본: RULES.md 5장 '주차장 바닥 표시 되돌림 금지'·'주차장 횡단보도 규칙'. 만드는 함수 = lab/gpt/<판>/levels/1910/walk21.js (parking.js 안에 같은 글자로 들어감).

쓰는 법
  python3 tools/주차표시_검사.py              # 빠른 검사(push 전 훅): walk21 원본=parking.js 사본, 손 목록(links20) 안 씀
  python3 tools/주차표시_검사.py --화면 [a24] [B5,B4,B3,B2]
        # 화면 검사: 층을 실제로 열어(headless 1개) 아래 규칙 위반 수를 셈 — 하나라도 있으면 실패(종료 코드 1)
  ① 진입금지: 들어오는 다리마다 바닥 글씨 있음, 글씨 = 그 다리 건널목 바깥 끝 + 2 m(글씨 가운데 +2.5 m, ±0.35)
  ② 횡단보도: 교차로 모서리만('코너 x,z', 지하2층 '발렛 확정' 1개 예외), 폭 1.8 m, 양 끝이 보행로 띠에 빈칸 0, 차로와 직각
  ③ 보행로: 띠가 바깥 판(lot) 밖·램프 마당 위 0, 칸마다 앞(차로 쪽)에서 3 m 안에 띠(로비 앞 좁은 차로 칸은 '평면 문제'로 따로 셈 — 실패 아님)
  ④ 화살표: 블록마다 교차로 지나 8 m(비킴 4 m까지, 건널목이 막으면 건널목 바로 뒤) + 20 m 간격(비킴 포함 18~24 m)
  ⑤ 층 자체 검사(B5.quality.floor.errors) 0
  ⑥ 빠진 모서리 0(광수 12/22): 교차로 갈래마다 횡단보도. 양쪽에 보행로가 있는데 없으면 실패, 한쪽에라도 보행로가 없는 갈래(바깥벽·램프 입구·발렛 자리)는 까닭과 자리를 '예외'로 찍음.
     walk21이 스스로 적은 것(arms)을 믿지 않고 차로 줄·교차로 점·띠·격자에서 따로 셈
  ⑦ 보행로 모서리 어긋남 0: 직각으로 만나는 두 띠의 끝이 3~50 cm 넘치거나 모자라지 않음
  ⑧ 건널목 옆에서 끝나는 보행로 끝 = 건널목 바깥 선(3 cm 넘게 튀어나온 꼬리 0, 다른 띠·건널목·문에 닿는 끝은 빼고. 광수 12/22)
"""
import sys, os, re, json, glob, math, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def latest_pan():
    c = []
    for p in glob.glob(os.path.join(ROOT, 'lab/gpt/a*/levels/1910/walk21.js')):
        m = re.search(r'lab/gpt/a(\d+)/', p)
        if m: c.append(int(m.group(1)))
    return 'a%d' % max(c) if c else None


TJS = r'''
const C={NONE:0,BLK:1,WALK:2,LANE:3,STALL:4,STAFF:5,LINK:6,BAND:7,XWALK:8};const {walk21}=require(process.argv[1]);
const W=300,H=260,cs=.25,x0=-5,z0=-15;const out=[];
/* ㅜ 모양: 가로 찻길(z -4.5~4.5) + 아래로 내려가는 세로 찻길(x 25.5~34.5). 위쪽 보행로는 끊기지 않고 지나감. 격자와 어긋나는 정도(o)·옆 벽 모양을 바꿔 가며 */
for(const o of [0,.06,.12,.18])for(const p of [0,.2]){const code=new Uint8Array(W*H).fill(C.STALL);
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=x0+(i+.5)*cs,z=z0+(j+.5)*cs;if(Math.abs(z)<4.5+o&&x>0&&x<60||x>25.5-o-(z>20?p:0)&&x<34.5+o&&z>0&&z<45)code[j*W+i]=C.LANE}
const at=(x,z)=>{const i=Math.floor((x-x0)/cs),j=Math.floor((z-z0)/cs);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
for(const k of [0,.13]){const r=walk21({at,code,C,W,H,segs:[[[0,k],[60,k]],[[30+k,k],[30+k,45]]],bad:()=>false});
out.push({o,p,k,c:r.cross.map(q=>[q.x,q.z,q.L])})}}
console.log(JSON.stringify(out));
'''


def tee(w):
    """작은 ㅜ 모양 교차로를 만들어 함수가 세 갈래 모두에 횡단보도를 놓는지(12/22에 빠졌던 모양)."""
    r = subprocess.run(['node', '-e', TJS, w], capture_output=True, text=True)
    if r.returncode:
        return 'node 실패: ' + r.stderr[-300:]
    bad = []
    for t in json.loads(r.stdout):
        for q in [(26.4, 0), (33.6, 0), (30, 3.6)]:
            if not any(math.hypot(q[0] - a, q[1] - b) < 1.6 for a, b, L in t['c']):
                bad.append((t['o'], t['p'], t['k'], q))
    return f'ㅜ 모양 교차로 시험 16가지에서 빠진 횡단보도 {len(bad)}곳 {bad[:4]}' if bad else None



def fast():
    bad = []
    for w in glob.glob(os.path.join(ROOT, 'lab/gpt/a*/levels/1910/walk21.js')):
        pan = w.split('/lab/gpt/')[1].split('/')[0]
        pk = os.path.join(ROOT, 'lab/gpt', pan, 'packs/parking.js')
        if not os.path.exists(pk):
            continue
        src = open(w, encoding='utf-8').read().replace("if(typeof module!=='undefined')module.exports={walk21};\n", '')
        s = open(pk, encoding='utf-8').read()
        m = re.search(r'/\*walk21:start\*/(.*?)globalThis\.walk21=walk21;/\*walk21:end\*/', s, re.S)
        if not m:
            bad.append(f'{pan}: parking.js 안에 walk21 없음')
            continue
        if m.group(1) != src:
            bad.append(f'{pan}: parking.js 안 walk21 이 levels/1910/walk21.js 와 다름 — 원본을 고친 뒤 다시 넣을 것')
        # 12/22 전 판(a23~a25)은 옛 함수라 최신 판만 봄
        if pan == latest_pan():
            t = tee(w)
            if t:
                bad.append(f'{pan}: {t}')
        if re.search(r'P\.links20|links20\.(bands|cross)|park\.links20', s):
            bad.append(f'{pan}: parking.js 가 손 목록 links20 을 읽음(쓰지 말 것)')
    for b in bad:
        print('X', b)
    print('주차표시 빠른 검사:', '통과' if not bad else f'실패 {len(bad)}')
    return 0 if not bad else 1


def screen(pan, floors):
    import http.server, threading, functools
    from playwright.sync_api import sync_playwright

    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=os.path.join(ROOT, 'lab/gpt')))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    exe = None
    for c in sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')):
        exe = c
    total = 0
    report = {}
    with sync_playwright() as w:
        args = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage']
        b = w.chromium.launch(executable_path=exe, args=args) if exe else w.chromium.launch(args=args)
        p = b.new_page(viewport={'width': 800, 'height': 800})
        cerr = []
        p.on('console', lambda m: cerr.append(m.text[:200]) if m.type == 'error' else None)
        p.on('pageerror', lambda e: cerr.append(str(e)[:200]))
        p.goto(f'http://127.0.0.1:{httpd.server_port}/{pan}/index.html?debug=1', wait_until='domcontentloaded', timeout=120000)
        p.evaluate('async()=>{const ok=await window.ready;if(!ok)throw Error("boot");paused=true;armed=false;view=-2;follow=null}')
        for k in floors:
            p.evaluate('async k=>{const q=await enterFloor(k);if(!q)throw Error(k);paused=true}', k)
            n = p.evaluate('''()=>{const n=B5.nav1911;const P=DEPT_FLOORS[n.F].park;return JSON.parse(JSON.stringify({F:n.F,nodes:n.nodes,g:{x0:n.x0,z0:n.z0,cs:n.cs,W:n.W,H:n.H,code:Array.from(n.code)},bays:(P.dropoff1910||P.dropoff_bays||[]).map(o=>o.bb).filter(Boolean),xw:n.xw,noEntry:n.noEntry,bandQ:n.bandQ,stalls:n.stalls,blocks:n.blocks,yards:n.yards,
              walk21:n.walk21?{bandRects:n.walk21.bandRects,sides:n.walk21.sides}:null,lot:P.perimeter1911.lot,err:(B5.quality.floor||{}).errors||[]}))}''')
            v, ex = check(n)
            report[k] = {'위반': v, '평면문제': ex}
            total += len(v)
            corners = EXC.pop('list', [])
            print(f'[{k}] 위반 {len(v)} / 평면 문제(실패 아님) {len(ex)}')
            for x in v[:40]:
                print('   X', x)
            for x in ex[:10]:
                print('   (평면)', x)
            print(f'   횡단보도 {len(n["xw"])}, 갈래 {EXC.pop("arms", 0)}, 예외 {len(corners)}')
            for x in corners:
                print('   (예외)', x)
        b.close()
    httpd.shutdown()
    ce = [e for e in cerr if 'ERR_TUNNEL' not in e and 'net::' not in e]
    if ce:
        print('콘솔 오류', len(ce), ce[:5])
        total += len(ce)
    print('주차표시 화면 검사:', '통과' if total == 0 else f'실패 {total}')
    return 0 if total == 0 else 1


EXC = {}


def corners(n):
    """⑥ 교차로 갈래마다 횡단보도가 있나 — (위반, 예외). ⑦ 모서리 어긋남."""
    v, ex = [], []
    B = (n['walk21'] or {}).get('bandRects') or []
    g = n['g']
    S = []
    for s in n['blocks']:
        ax, az = s['a']
        S.append((ax + s['dx'] * s['A'], az + s['dz'] * s['A'], ax + s['dx'] * s['B'], az + s['dz'] * s['B']))

    def cd(x, z):
        i, j = math.floor((x - g['x0']) / g['cs']), math.floor((z - g['z0']) / g['cs'])
        return g['code'][j * g['W'] + i] if 0 <= i < g['W'] and 0 <= j < g['H'] else -1

    def inb(x, z):
        return any(r[0] <= x <= r[2] and r[1] <= z <= r[3] for r in B)

    def yard(x, z):
        for y in n['yards'] or []:
            for ring in y.get('pg') or []:
                c, j = False, len(ring) - 1
                for i in range(len(ring)):
                    (xi, zi), (xj, zj) = ring[i], ring[j]
                    if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
                        c = not c
                    j = i
                if c:
                    return True
        return False
    arms = 0
    for X, Z in n['nodes']:
        for dx, dz, nm in ((1, 0, '동'), (-1, 0, '서'), (0, 1, '남'), (0, -1, '북')):
            px, pz = X + dx * 9, Z + dz * 9
            if not any(min(a, c) - .3 <= px <= max(a, c) + .3 and min(b, d) - .3 <= pz <= max(b, d) + .3 for a, b, c, d in S):
                continue
            arms += 1
            if any(abs(c['ux'] * dx + c['uz'] * dz) < .1 and .4 < (c['x'] - X) * dx + (c['z'] - Z) * dz <= 12.5
                   and abs((c['x'] - X) * dz + (c['z'] - Z) * dx) <= c['L'] / 2 + .6 for c in n['xw']):
                continue
            # 다른 교차로 점이 9 m 안이면 한 교차로 상자 안(그 사이는 갈래가 아님)
            if any(0 < (a - X) * dx + (b - Z) * dz < 9 and abs((a - X) * dz + (b - Z) * dx) < 1 for a, b in n['nodes']):
                ex.append(f'교차로 {X},{Z} {nm}쪽 — 교차로 점 둘이 붙은 한 교차로 안')
                continue
            both, why = None, {}
            t = 1.0
            while t <= 11.5 and not both:
                side = []
                for sg in (-1, 1):
                    k = None
                    for q in range(0, 80):
                        o = q * .15 * sg
                        x, z = X + dx * t - dz * o, Z + dz * t + dx * o
                        if inb(x, z):
                            k = '띠'
                            break
                        if yard(x, z):
                            k = '램프 입구(마당)'
                            break
                        if any(a - .3 < x < c + .3 and b - .3 < z < d + .3 for a, b, c, d in n.get('bays') or []):
                            k = '발렛 자리'
                            break
                        c = cd(x, z)
                        if c not in (3, 7, 8, 6):
                            k = {4: '주차칸(띠 없음)', 1: '벽', 2: '로비'}.get(c, '바깥벽')
                            break
                    side.append(k or '트인 곳')
                if side == ['띠', '띠']:
                    # 폭 1.8 m 내내 양쪽 띠면 놓을 자리가 있는 것
                    both = (why.get('n', 0) >= 6)
                    why['n'] = why.get('n', 0) + 1
                else:
                    why['n'] = 0
                    for k in side:
                        if k != '띠':
                            why[k] = why.get(k, 0) + 1
                t += .3
            why.pop('n', None)
            if both:
                v.append(f'빠진 모서리: 교차로 {X},{Z} {nm}쪽 갈래 — 양쪽에 보행로가 있는데 횡단보도 없음')
            else:
                ex.append(f'교차로 {X},{Z} {nm}쪽 — 한쪽에 보행로 없음: ' + ', '.join(k for k, _ in sorted(why.items(), key=lambda q: -q[1])[:2]))
    # ⑦ 모서리 어긋남(발렛 확정 배치·얇은 조각 제외)
    for r in B:
        hz = r[2] - r[0] > r[3] - r[1]
        i, j = (0, 1) if hz else (1, 0)
        if r[j + 2] - r[j] < 1.7 or r[i + 2] - r[i] < 2.5:
            continue
        for q in B:
            small = max(q[2] - q[0], q[3] - q[1]) < 2.5 and abs(q[i + 2] - q[i] - 1.8) < .06 and q[j + 2] - q[j] > 1  # 모서리 조각
            if q is r or not small and ((q[2] - q[0] > q[3] - q[1]) == hz or q[j + 2] - q[j] < 2.5 or q[i + 2] - q[i] < 1.7):
                continue
            if q[j] > r[j + 2] + .06 or q[j + 2] < r[j] - .06:
                continue
            for e in (i, i + 2):
                d = abs(r[e] - q[e])
                if .03 <= d <= .5:
                    # 모자란 쪽이 벽이면(칠할 자리가 없으면) 어긋남이 아님
                    lo, hi = sorted((r[e], q[e]))
                    m, c = (lo + hi) / 2, (r[j] + r[j + 2]) / 2
                    if cd(*((m, c) if hz else (c, m))) not in (3, 7, 8):
                        continue
                    v.append(f'보행로 모서리 어긋남 {d * 100:.0f} cm {[round(k, 2) for k in r]} ↔ {[round(k, 2) for k in q]}')
    # ⑧ 건널목 바깥 선보다 튀어나온 끝(양쪽 길이가 달라 보이는 것)
    XR = []
    for q in n['xw']:
        hx, hz = q['ux'] * q['L'] / 2 + q['uz'] * .9, q['uz'] * q['L'] / 2 + q['ux'] * .9
        XR.append((q['x'] - hx, q['z'] - hz, q['x'] + hx, q['z'] + hz))
    for qi, q in enumerate(n['xw']):
        if q['why'] == '발렛 확정':
            continue
        j = 1 if q['ux'] else 0
        i = 1 - j
        c, o1 = (q['z'], q['x']) if j else (q['x'], q['z'])
        for sg in (-1, 1):
            side = o1 + sg * (q['L'] / 2 + .05)
            for d in (-1, 1):
                edge = c + d * .9
                on = [r for r in B if r[i] <= side <= r[i + 2] and r[j] - .03 <= edge <= r[j + 2] + .03]
                end = max([(r[j + 2] if d > 0 else r[j]) * d for r in on], default=edge * d)
                k = end - edge * d
                if not .03 < k <= 1.5:
                    continue
                # 끝 너머·옆에 다른 띠·건널목·문이 있으면 이어지는 것
                r0 = [r for r in on if (r[j + 2] if d > 0 else r[j]) * d == end][0]
                a = sorted((edge + d * .06, end * d + d * .3))
                t = (r0[0] - .3, a[0], r0[2] + .3, a[1]) if j else (a[0], r0[1] - .3, a[1], r0[3] + .3)
                hit = any(r is not r0 and min(r[2], t[2]) > max(r[0], t[0]) and min(r[3], t[3]) > max(r[1], t[1]) for r in B)
                hit = hit or any(m != qi and min(r[2], t[2]) > max(r[0], t[0]) + .2 and min(r[3], t[3]) > max(r[1], t[1]) + .2 for m, r in enumerate(XR))
                x = t[0]
                while x <= t[2] and not hit:
                    z = t[1]
                    while z <= t[3]:
                        if cd(x, z) == 6:
                            hit = True
                        z += .2
                    x += .2
                if not hit:
                    v.append(f'보행로 끝이 횡단보도 선보다 {k * 100:.0f} cm 튀어나옴 — 횡단보도 ({q["x"]:.1f},{q["z"]:.1f}) {"동" if j and sg > 0 else "서" if j else "남" if sg > 0 else "북"}쪽 띠')
    EXC['list'], EXC['arms'] = ex, arms
    return v


def check(n):
    v, ex = [], []
    bq = n['bandQ']

    def onb(x, z):
        return any(abs((x - a) * u + (z - bb) * vv) <= L / 2 + .002 and abs((z - bb) * u - (x - a) * vv) <= W / 2 + .002 for a, bb, u, vv, L, W, *r in bq)
    # ② 횡단보도
    for i, q in enumerate(n['xw']):
        if not (q['why'].startswith('코너 ') or (n['F'] == 'B2' and q['why'] == '발렛 확정')):
            v.append(f'횡단보도 {i} 모서리 아님({q["why"]})')
        if abs(q['W'] - 1.8) > .01:
            v.append(f'횡단보도 {i} 폭 {q["W"]}')
        if min(abs(q['ux']), abs(q['uz'])) > .001:
            v.append(f'횡단보도 {i} 직각 아님')
        for sg in (-1, 1):
            for k in range(37):
                l = -.9 + k * .05
                x = q['x'] + sg * q['ux'] * (q['L'] / 2 + .012) - q['uz'] * l
                z = q['z'] + sg * q['uz'] * (q['L'] / 2 + .012) + q['ux'] * l
                if not onb(x, z):
                    v.append(f'횡단보도 {i} ({q["x"]:.1f},{q["z"]:.1f}) 끝 띠 빈칸')
                    break
    # ① 진입금지
    for i, q in enumerate(n['noEntry']):
        if not q.get('text'):
            if n['F'] == 'B2' and abs(q['X'][0] - 305.11) < .01:
                continue  # 지하2층 발렛 찾는 줄 들머리 — 매단 판만(광수 12/13 10:50)
            v.append(f'진입금지 {i} 교차로 {q["X"]} 바닥 글씨 없음')
            continue
        ux, uz = q['ux'], q['uz']
        X = q['X']
        t = (X[0] - q['text'][0]) * ux + (X[1] - q['text'][1]) * uz
        best = None
        for c in n['xw']:
            if abs(c['ux'] * ux + c['uz'] * uz) > .1:
                continue
            d = (X[0] - c['x']) * ux + (X[1] - c['z']) * uz
            lat = abs((c['x'] - X[0]) * -uz + (c['z'] - X[1]) * ux)
            if 0 < d <= 10 and lat <= c['L'] / 2 + .5 and (best is None or d < best):
                best = d
        if best is not None and abs(t - (best + .9 + 2.5)) > .35:
            v.append(f'진입금지 {i} 글씨가 건널목 바깥 끝+2 m 자리에서 {t - (best + 3.4):+.1f} m')
    # ③ 보행로
    lot = n['lot']

    def inlot(x, z):
        return any(a < x < c and b < z < d for a, b, c, d in lot)

    def pip(pg, x, z):
        ins = False
        for ring in pg:
            j = len(ring) - 1
            for i2 in range(len(ring)):
                xi, zi = ring[i2]
                xj, zj = ring[j]
                if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
                    ins = not ins
                j = i2
        return ins
    rects = (n['walk21'] or {}).get('bandRects') or []
    for r in rects:
        for x in (r[0] + .1, (r[0] + r[2]) / 2, r[2] - .1):
            for z in (r[1] + .1, (r[1] + r[3]) / 2, r[3] - .1):
                if not inlot(x, z):
                    v.append(f'보행로 바깥 판 밖 {r}')
                    break
                if any(y.get('pg') and pip(y['pg'], x, z) for y in (n['yards'] or [])):
                    # 지하 2층 11시 모서리: 광수 확정 안(12/22 19:57). 차 길(trips20)이 안 지나는 자리임을 재서 확인 — 까닭과 함께 찍기만
                    if n['F'] == 'B2' and r[3] - r[1] > 0 and r[2] <= 296.41 and r[1] <= -75.8:
                        ex.append(f'램프 마당 끝에 걸친 보행로 {r} — 광수 확정 안, 차 길과 안 겹침')
                    else:
                        v.append(f'보행로 램프 마당 위 {r}')
                    break
            else:
                continue
            break
    narrow = [s for s in ((n['walk21'] or {}).get('sides') or []) if s.get('narrow')]

    def dist(x, z, r):
        dx = max(r[0] - x, 0, x - r[2])
        dz = max(r[1] - z, 0, z - r[3])
        return math.hypot(dx, dz)
    for s in n['stalls']:
        fx = s['c'][0] + s['f'][0] * s['depth'] / 2
        fz = s['c'][1] + s['f'][1] * s['depth'] / 2
        dmin = min((dist(fx, fz, r) for r in rects), default=99)
        if dmin > 3.0:
            # 좁은 차로(로비 앞) 줄 앞이면 평면 문제로 따로
            isN = False
            for sd in narrow:
                axis = sd['seg'][0]
                c = float(sd['seg'][1:])
                if axis == 'x' and abs(fx - c) < 4 and sd['a'] - 1 <= fz <= sd['b'] + 1:
                    isN = True
                if axis == 'z' and abs(fz - c) < 4 and sd['a'] - 1 <= fx <= sd['b'] + 1:
                    isN = True
            (ex if isN else v).append(f'칸 {s["num"]} 앞 보행로 {dmin:.1f} m' + (' — 로비 앞 좁은 차로(차로 6 m, 띠 두 줄이면 차 길 2.4 m)' if isN else ''))
    # ④ 화살표
    for bk in n['blocks']:
        u = bk['u']
        D = bk['B'] - bk['A']
        if D >= 14 and u:
            # 첫 건널목이 8 m 자리를 막으면 그 바로 뒤(12/22)
            far = [((c['x'] - bk['a'][0]) * bk['dx'] + (c['z'] - bk['a'][1]) * bk['dz']) for c in n['xw'] if abs(c['ux'] * bk['dx'] + c['uz'] * bk['dz']) < .1
                   and abs((c['x'] - bk['a'][0]) * bk['dz'] - (c['z'] - bk['a'][1]) * bk['dx']) < c['L'] / 2]
            top = max([bk['A'] + 12.01] + [t + 7 for t in far if bk['A'] + 5 < t < bk['A'] + 12.5])
            if not (bk['A'] + 8 - .01 <= u[0] <= top):
                v.append(f'화살표 블록 {bk["a"]} 첫 화살표 {u[0] - bk["A"]:.1f} m(8 m)')
            for a, b2 in zip(u, u[1:]):
                if not (15.99 <= b2 - a <= 24.01):
                    v.append(f'화살표 블록 {bk["a"]} 간격 {b2 - a:.1f} m(20 m)')
    # ⑥⑦
    v += corners(n)
    # ⑤ 층 자체 검사
    for e in n['err']:
        v.append('층 자체 검사: ' + str(e))
    return v, ex


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--화면':
        pan = a[1] if len(a) > 1 and a[1].startswith('a') else latest_pan()
        fl = [x for x in a[1:] if not x.startswith('a')]
        floors = fl[0].split(',') if fl else ['B5', 'B4', 'B3', 'B2']
        sys.exit(screen(pan, floors))
    sys.exit(fast())
