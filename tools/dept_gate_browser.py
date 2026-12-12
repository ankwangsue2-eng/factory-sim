#!/usr/bin/env python3
"""층 완료 검사(floor_gate.py)의 화면 부분 — 헤드리스 브라우저로 실제 화면을 재서 JSON으로 냄.
python3 tools/dept_gate_browser.py <층…>  (저장소 맨 위에서)
- 시험 페이지(.gate_test.html)를 잠깐 만들어 씀(three.js는 vendor 사본, 시험 환경에서 막힌 웹폰트 링크는 뺌) → 끝나면 지움.
- 재는 것: 콘솔 오류(알려진 무해한 것 제외), 공장 기본 화면 그리기·삼각형(?nodept와 같은지), 층을 골랐을 때 층 묶음 그리기·삼각형, 글씨 아틀라스 넘침, 벽 보기(4방위 앞쪽 낮춤·멀리·붙은 표지 수).
"""
import asyncio, json, os, re, socket, subprocess, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PAGE = '.gate_test.html'
# 무해하다고 정한 콘솔 메시지(실패로 안 셈): 헤드리스 GL 드라이버 알림, 시험 환경에서 막힌 jsdelivr 웹폰트
IGNORE = [r'GL Driver Message', r'GPU stall', r'pretendard', r'jsdelivr', r'ERR_TUNNEL_CONNECTION_FAILED', r'Failed to load resource']


def make_page():
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    for a in ["https://cdn.jsdelivr.net/npm/three@0.147.0/build/", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/",
              "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/", "https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/utils/"]:
        s = s.replace(a, "vendor/")
    s = re.sub(r'<link[^>]*pretendard[^>]*>', '', s)
    s = s.replace("$('load').remove();", "window.__R=R;window.__c=[cam,ctl];$('load').remove();", 1)
    open(os.path.join(ROOT, PAGE), 'w', encoding='utf-8').write(s)


def free_port():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p


CAM = "a=>{const [t,d,z]=a;const [cam,ctl]=__c;ctl.target.set(...t);const o=new cam.position.constructor(...d).setLength(83);cam.position.copy(ctl.target).add(o);cam.zoom=z;cam.updateProjectionMatrix();ctl.update()}"
INFO = "()=>[__R.info.render.calls,__R.info.render.triangles]"


async def run(port, floors):
    from playwright.async_api import async_playwright
    out = {'errors': [], 'home': {}, 'floors': {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        for q in ['', '&nodept']:
            pg = await b.new_page(viewport={'width': 420, 'height': 860})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append('C:' + m.text) if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{port}/{PAGE}?sharedurl=off{q}' + ('' if q else '&try=' + ','.join(floors))); await pg.wait_for_timeout(32000)  # try = 아직 READY 아닌 층도 실제로 열어 잼(안 하면 B3·B4가 안 열린 채 통과됐음, 2026-12-12)
            await pg.evaluate("()=>{try{__G.paused=true}catch(e){}}")
            smp = set()
            for i in range(12):
                await pg.wait_for_timeout(350); smp.add(tuple(await pg.evaluate(INFO)))
            out['home'][q or 'dept'] = sorted(smp)
            if not q:  # 같은 장면·같은 순간에 백화점(dept*) 물건 켬/끔 두 번 그려 비교 — 두 페이지(?nodept) 비교는 사람·차 수가 실제 시각·CPU 따라 달라 흔들림(2026-12-11 본계정)
                out['ab'] = await pg.evaluate("()=>{const S=SIM.scene,R=__R,cam=__c[0];const hid=[];S.traverse(o=>{if(/^dept/.test(o.name||'')&&o.visible)hid.push(o)});R.info.autoReset=true;R.render(S,cam);const a=[R.info.render.calls,R.info.render.triangles];hid.forEach(o=>o.visible=false);R.render(S,cam);const b=[R.info.render.calls,R.info.render.triangles];hid.forEach(o=>o.visible=true);return [a,b,hid.map(o=>o.name)]}")
            if not q:
                for n in floors:
                    k = await pg.evaluate(f"()=>DEPT.NAMES.indexOf('{n}')")
                    await pg.evaluate(CAM, [[300, 0, -15], [46, 50, 48], .7]); await pg.wait_for_timeout(1200)
                    await pg.evaluate(f"()=>{{FLOORVIEW.sel={k}}}"); await pg.wait_for_timeout(7000)
                    r = await pg.evaluate("()=>({cnt:DEPT.count(),atlas:(DEPT.stat.atlas||null),cur:DEPT.cur,debug:DEPT.debugLabels,stat:DEPT.stat[DEPT.cur]&&{ms:DEPT.stat[DEPT.cur].totalMs}})")
                    # 벽 보기(심즈식, FLOORVIEW.walls): 4방위로 돌려 앞쪽 묶음만 낮아지나 + 멀리 보기 전부 낮춤 + 붙은 표지 수(2026-12-11 본계정)
                    if await pg.evaluate("()=>!!DEPT.walls"):
                        y = await pg.evaluate("()=>DEPT_FLOORS[DEPT.cur].y"); fv = {'tag': await pg.evaluate("()=>DEPT.stat[DEPT.cur].fvTag||0"), 'lab': await pg.evaluate("()=>DEPT.stat.fvLabels||0"), 'dirs': {}}
                        for nm, d in (('남', [0, 50, 60]), ('동', [60, 50, 0]), ('북', [0, 50, -60]), ('서', [-60, 50, 0])):
                            await pg.evaluate(CAM, [[300, y, -15], d, 1.1]); await pg.wait_for_timeout(1500)
                            fv['dirs'][nm] = await pg.evaluate("()=>({front:DEPT.walls.front.slice(),cur:DEPT.walls.cur.slice(0,4).map(v=>+v.toFixed(2)),cnt:[__R.info.render.calls,__R.info.render.triangles]})")
                        await pg.evaluate(CAM, [[300, y, -15], [42, 50, 42], .45]); await pg.wait_for_timeout(1500)
                        fv['far'] = await pg.evaluate("()=>({isFar:DEPT.walls.isFar,max:Math.max(...DEPT.walls.cur)})")
                        r['fv'] = fv
                    out['floors'][n] = r
                    await pg.evaluate("()=>{FLOORVIEW.sel=null}"); await pg.wait_for_timeout(1500)
            out['errors'] += [e for e in errs if not any(re.search(x, e, re.I) for x in IGNORE)]
            await pg.close()
        await b.close()
    return out


def main():
    floors = sys.argv[1:]
    make_page(); port = free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1); print(json.dumps(asyncio.run(run(port, floors)), ensure_ascii=False))
    finally:
        srv.terminate()
        try: os.remove(os.path.join(ROOT, PAGE))
        except OSError: pass


if __name__ == '__main__':
    main()
