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
  ④ 화살표: 블록마다 교차로 지나 8 m(비킴 4 m까지) + 20 m 간격(비킴 포함 18~24 m)
  ⑤ 층 자체 검사(B5.quality.floor.errors) 0
"""
import sys, os, re, json, glob, math, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def latest_pan():
    c = []
    for p in glob.glob(os.path.join(ROOT, 'lab/gpt/a*/levels/1910/walk21.js')):
        m = re.search(r'lab/gpt/a(\d+)/', p)
        if m: c.append(int(m.group(1)))
    return 'a%d' % max(c) if c else None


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
            n = p.evaluate('''()=>{const n=B5.nav1911;const P=DEPT_FLOORS[n.F].park;return JSON.parse(JSON.stringify({F:n.F,xw:n.xw,noEntry:n.noEntry,bandQ:n.bandQ,stalls:n.stalls,blocks:n.blocks,yards:n.yards,
              walk21:n.walk21?{bandRects:n.walk21.bandRects,sides:n.walk21.sides}:null,lot:P.perimeter1911.lot,err:(B5.quality.floor||{}).errors||[]}))}''')
            v, ex = check(n)
            report[k] = {'위반': v, '평면문제': ex}
            total += len(v)
            print(f'[{k}] 위반 {len(v)} / 평면 문제(실패 아님) {len(ex)}')
            for x in v[:40]:
                print('   X', x)
            for x in ex[:10]:
                print('   (평면)', x)
        b.close()
    httpd.shutdown()
    ce = [e for e in cerr if 'ERR_TUNNEL' not in e and 'net::' not in e]
    if ce:
        print('콘솔 오류', len(ce), ce[:5])
        total += len(ce)
    print('주차표시 화면 검사:', '통과' if total == 0 else f'실패 {total}')
    return 0 if total == 0 else 1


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
            if not (bk['A'] + 8 - .01 <= u[0] <= bk['A'] + 12.01):
                v.append(f'화살표 블록 {bk["a"]} 첫 화살표 {u[0] - bk["A"]:.1f} m(8 m)')
            for a, b2 in zip(u, u[1:]):
                if not (15.99 <= b2 - a <= 24.01):
                    v.append(f'화살표 블록 {bk["a"]} 간격 {b2 - a:.1f} m(20 m)')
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
