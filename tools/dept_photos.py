#!/usr/bin/env python3
"""물건별 가까이 사진 세트(광수 확인용·눈검사용) — python3 tools/dept_photos.py <층> [폴더]
폴더 기본 = $DEPT_PHOTOS(없으면 /home/claude/ws/dept_photos)/<층>/ — 저장소 밖. 파일 obj_<층>_<물건>.png.
물건 자리는 층을 만들 때 기록한 DEPT.nav[층].objs(종류마다 첫 번째)에서 읽음 → 새 물건을 만들면 mark()만 부르면 사진도 자동.
덤: 위에서_넓게, 지게차(공장 기준 그림, 같은 거리), 램프 위·비스듬(주차층).
"""
import asyncio, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import dept_gate_browser as GB

CAM = GB.CAM


async def run(port, n, out):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 420, 'height': 860})
        await pg.goto(f'http://127.0.0.1:{port}/{GB.PAGE}?sharedurl=off'); await pg.wait_for_timeout(30000)
        try:
            fk = await pg.evaluate("()=>{const p=SIM.fk2?null:null;return null}")
        except Exception: fk = None
        await pg.evaluate(CAM, [[300, 0, -15], [46, 50, 48], .7]); await pg.wait_for_timeout(1500)
        k = await pg.evaluate(f"()=>DEPT.NAMES.indexOf('{n}')")
        await pg.evaluate(f"()=>{{FLOORVIEW.sel={k}}}"); await pg.wait_for_timeout(7000)
        y = await pg.evaluate("()=>DEPT_FLOORS[DEPT.cur].y")
        objs = await pg.evaluate(f"()=>DEPT.nav['{n}'].objs")
        big = {'물탱크', '발전기', '펌프', '줄조명', '덕트', '스프링클러', '연료탱크'}
        L = [(kk, [v[0], y + v[1], v[2]], [v[3] * 40 + (v[4] * 12 or 12), 35, v[4] * 40 + (v[3] * -12 or 12)], 4.5 if kk in big else 7.5) for kk, v in objs.items()]
        L.append(('위에서_넓게', [300, y, -15], [1, 80, 1], .8))
        if '화장실' in objs: L.append(('화장실_위에서', [objs['화장실'][0], y, objs['화장실'][2]], [1, 80, 1], 7.5))
        L += [('램프나감_위에서', [343, y + 2.5, -33], [1, 80, 1], 2.2), ('램프나감_비스듬', [343, y + 2.5, -30], [-40, 40, 30], 2.6), ('램프들어감_위에서', [257, y + 2.5, -33], [1, 80, 1], 2.2)]
        for nm, t, d, z in L:
            await pg.evaluate(CAM, [t, d, z]); await pg.wait_for_timeout(1800)
            await pg.screenshot(path=os.path.join(out, f'obj_{n}_{nm}.png'))
        await pg.evaluate("()=>{FLOORVIEW.sel=null}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const b=document.querySelector('#cmp');b&&b.click()}"); await pg.wait_for_timeout(2000)
        f = await pg.evaluate("()=>{let p=null;SIM.scene.traverse(o=>{if(!p&&/fork|지게차/i.test(o.name||''))p=o.getWorldPosition(new o.position.constructor())});return p?[p.x,p.y,p.z]:[2,0,4]}")
        await pg.evaluate(CAM, [[f[0], 1, f[2]], [30, 35, 40], 4.5]); await pg.wait_for_timeout(2000)
        await pg.screenshot(path=os.path.join(out, '기준_지게차.png'))
        await b.close()
        return len(L)


def main():
    n = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.environ.get('DEPT_PHOTOS', '/home/claude/ws/dept_photos'), n)
    os.makedirs(out, exist_ok=True)
    GB.make_page(); port = GB.free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=GB.ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1); c = asyncio.run(run(port, n, out)); print(f'사진 {c}장 + 지게차 기준 → {out}')
    finally:
        srv.terminate()
        try: os.remove(os.path.join(GB.ROOT, GB.PAGE))
        except OSError: pass


if __name__ == '__main__':
    main()
