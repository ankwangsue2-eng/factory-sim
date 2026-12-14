#!/usr/bin/env python3
"""AI 움직임 브라우저 확인 — python3 tools/dept_ai_shot.py [층=B5] [사진 폴더=/home/claude/ws/ai_shots]
헤드리스 브라우저(한 번에 1개)로 ① ?ai=1 켠 화면: 층 고르고 전실 가까이 사진 여러 장 + 엔진 상태 ② 끈 화면(기본): 움직임 메시가 하나도 없나 + 그리기 수.
둘 다 콘솔 오류(알려진 무해한 것 제외) 0이어야 통과. 시험 페이지는 dept_gate_browser.make_page()를 같이 씀.
"""
import asyncio, json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import dept_gate_browser as GB

N = sys.argv[1] if len(sys.argv) > 1 else 'B5'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/ws/ai_shots'


async def run(port):
    from playwright.async_api import async_playwright
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        for q in ['&ai=1', '']:
            pg = await b.new_page(viewport={'width': 420, 'height': 860})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append('C:' + m.text) if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{port}/{GB.PAGE}?sharedurl=off&try={N}{q}'); await pg.wait_for_timeout(32000)
            k = await pg.evaluate(f"()=>DEPT.NAMES.indexOf('{N}')")
            await pg.evaluate(GB.CAM, [[300, 0, -15], [46, 50, 48], .7]); await pg.wait_for_timeout(1200)
            await pg.evaluate(f"()=>{{FLOORVIEW.sel={k}}}"); await pg.wait_for_timeout(8000)
            r = {'on': await pg.evaluate("()=>!!(window.DEPT_AI&&DEPT_AI.on)"), 'cnt': await pg.evaluate("()=>DEPT.count()"),
                 'meshes': await pg.evaluate("()=>{const o=[];SIM.scene.traverse(m=>{if(/^ai_/.test(m.name||''))o.push(m.name)});return o}")}
            if q:
                y = await pg.evaluate("()=>DEPT_FLOORS[DEPT.cur].y")
                pairs = await pg.evaluate("()=>DEPT_AI.cur?DEPT_AI.cur.eng.S.pairs.map(p=>[p.id,p.p0,p.p1,p.inV]):[]")
                await pg.evaluate("()=>{try{SIM.setSpeed&&SIM.setSpeed(4)}catch(e){};try{SIM.G.speed=Math.max(SIM.G.speed||1,4)}catch(e){}}")
                os.makedirs(OUT, exist_ok=True); shots = []
                for pid, p0, p1, iv in pairs:
                    cx, cz = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
                    for j in range(3):
                        await pg.evaluate(GB.CAM, [[cx, y + 1, cz], [iv[1] * 30 + iv[0] * 18, 34, -iv[0] * 30 + iv[1] * 18], 6.5]); await pg.wait_for_timeout(5000)
                        f = os.path.join(OUT, f"ai_{N}_{pid.replace(',', '_')}_{j}.png"); await pg.screenshot(path=f); shots.append(f)
                    await pg.evaluate(GB.CAM, [[cx, y + 1, cz], [1, 80, 1], 4.5]); await pg.wait_for_timeout(3000)
                    f = os.path.join(OUT, f"ai_{N}_{pid.replace(',', '_')}_top.png"); await pg.screenshot(path=f); shots.append(f)
                r['info'] = await pg.evaluate("()=>DEPT_AI.cur?DEPT_AI.cur.eng.info():null")
                r['stat'] = await pg.evaluate("()=>DEPT_AI.cur?DEPT_AI.cur.eng.stat:null")
                r['t'] = await pg.evaluate("()=>DEPT_AI.cur?DEPT_AI.cur.eng.t:0")
                r['shots'] = shots
            r['errors'] = [e for e in errs if not any(re.search(x, e, re.I) for x in GB.IGNORE)]
            res['ai' if q else 'off'] = r
            await pg.close()
        await b.close()
    return res


def main():
    GB.make_page(); port = GB.free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=GB.ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1); r = asyncio.run(run(port)); print(json.dumps(r, ensure_ascii=False))
        ok = not r['ai']['errors'] and not r['off']['errors'] and not r['off']['meshes'] and r['ai']['on'] and not r['off']['on']
        print('통과' if ok else '실패'); sys.exit(0 if ok else 1)
    finally:
        srv.terminate()
        try: os.remove(os.path.join(GB.ROOT, GB.PAGE))
        except OSError: pass


if __name__ == '__main__':
    main()
