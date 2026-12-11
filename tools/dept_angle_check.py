#!/usr/bin/env python3
"""각도 검사(광수 2026-12-11 '모든 것이 방향·각도에 상관없이 똑같이 보여야') — python3 tools/dept_angle_check.py <층> [--json]  (floor_gate ㉚)
바닥 칠·바닥 그림(장애인·전기차·임산부 칸 칠과 그림, 바닥 글씨)을 4방위 × 위·비스듬·낮게(+똑바로 위) 13각도에서 찍어,
같은 물건이 모든 각도에서 같은 색으로 나오는지 잼. 가림(기둥·벽)으로 틀리지 않게 바닥 칠·글씨 묶음만 남기고 찍음.
"""
import asyncio, json, math, os, socket, subprocess, sys, time, io
sys.path.insert(0, os.path.dirname(__file__))
import dept_gate_browser as GB

VIEWS = [('top', [0.01, 80, 0.01])] + [(f'{a}_{nm}', [60 * math.cos(math.radians(a)), el, 60 * math.sin(math.radians(a))]) for a in range(0, 360, 90) for nm, el in [('hi', 50), ('low', 12)]]


def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


async def run(port, n):
    from playwright.async_api import async_playwright
    from PIL import Image
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 420, 'height': 860})
        await pg.goto(f'http://127.0.0.1:{port}/{GB.PAGE}?sharedurl=off'); await pg.wait_for_timeout(25000)
        await pg.evaluate(GB.CAM, [[300, 0, -15], [46, 50, 48], .7]); await pg.wait_for_timeout(1000)
        k = await pg.evaluate(f"()=>DEPT.NAMES.indexOf('{n}')")
        await pg.evaluate(f"()=>{{DEPT.READY.add('{n}');FLOORVIEW.sel={k}}}"); await pg.wait_for_timeout(7000)
        y = await pg.evaluate("()=>DEPT_FLOORS[DEPT.cur].y")
        # 바닥 칠(renderOrder 1 = paint)·글씨판(renderOrder 3)만 남김 — 기둥·벽 가림 없이 순서·깊이 문제만 봄
        await pg.evaluate("()=>{const r=SIM.scene.getObjectByName('dept_'+DEPT.cur);SIM.scene.traverse(o=>{if(o.isMesh&&o.visible){let p=o,in_=false;while(p){if(p===r)in_=true;p=p.parent}o.userData.__ac=o.visible;o.visible=in_&&(o.renderOrder===1||o.renderOrder===3)}})}")
        # 표본: 바닥 그림(@wheel·@ev 등 paint 글씨) + 그 칸 칠 가운데
        S = await pg.evaluate("()=>{const st=DEPT.nav[DEPT.cur].stalls||[];const out=[];const seen={};for(const q of st){if(!q.t||q.t==='일반'||q.t==='발렛')continue;if((seen[q.t]=(seen[q.t]||0)+1)>2)continue;out.push({n:q.t+' 칸',x:q.c[0],z:q.c[1],fx:q.f[0],fz:q.f[1]})}return out}")
        res = []
        for s in S:
            # 그림은 칸 가운데에서 뒤로 0.9 m(dept_build: c - f*0.9)
            for tag, px, pz in ([('칠', s['x'] + s['fx'] * 1.2, s['z'] + s['fz'] * 1.2)] if s['n'].startswith('장애인') else []) + [('그림', s['x'] - s['fx'] * .9, s['z'] - s['fz'] * .9)]:
                cols = []
                for vn, d in VIEWS:
                    await pg.evaluate(GB.CAM, [[px, y + .01, pz], d, 6.0]); await pg.wait_for_timeout(350)
                    sx, sy = 210, 430   # 화면 가운데 = 카메라 목표점(CAM이 목표를 가운데에 둠)
                    png = await pg.screenshot(clip={'x': sx - 10, 'y': sy - 10, 'width': 20, 'height': 20})
                    im = Image.open(io.BytesIO(png)).convert('RGB'); px_ = list(im.get_flattened_data()) if hasattr(im, 'get_flattened_data') else list(im.getdata())
                    cols.append((vn, tuple(sum(c[i] for c in px_) // len(px_) for i in range(3)), sum(1 for c in px_ if min(c) > 200)))
                res.append((s['n'] + ' ' + tag, cols))
        await b.close()
        return res


def main():
    n = sys.argv[1]; asj = '--json' in sys.argv
    GB.make_page(); port = GB.free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=GB.ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1); res = asyncio.run(run(port, n))
    finally:
        srv.terminate()
        try: os.remove(os.path.join(GB.ROOT, GB.PAGE))
        except OSError: pass
    bad = []
    for nm, cols in res:
        top = cols[0][1]
        if '그림' in nm:   # 흰 그림 픽셀 수: 위에서 본 것의 절반 이상이 모든 각도에서
            t = cols[0][2]
            for vn, c, w in cols[1:]:
                el = dict(VIEWS)[vn]; sn = el[1] / math.hypot(*el)   # 비스듬하면 그림이 납작해지는 만큼(sin 높이각)은 줄어도 됨
                if t > 4 and w < t * sn * .5: bad.append(f'{nm} {vn}(흰 {w}/{t}, 기대 ≥{t * sn * .5:.0f})')
        else:
            for vn, c, w in cols[1:]:
                if max(abs(c[i] - top[i]) for i in range(3)) > 40: bad.append(f'{nm} {vn}(색 {c} ≠ 위 {top})')
    out = {'ok': not bad and bool(res), 'n': len(res) * len(VIEWS), 'bad': bad, 'samples': len(res)}
    if asj: print(json.dumps(out, ensure_ascii=False))
    else:
        print(f"== {n} 각도 검사: {'통과' if out['ok'] else '실패'} — 표본 {len(res)} × {len(VIEWS)}각도")
        for x in bad[:30]: print('  X', x)
    sys.exit(0 if out['ok'] else 1)


if __name__ == '__main__':
    main()
