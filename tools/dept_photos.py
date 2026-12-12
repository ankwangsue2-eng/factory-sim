#!/usr/bin/env python3
"""물건별 가까이 사진 세트(광수 확인용·눈검사용) — python3 tools/dept_photos.py <층> [폴더]
폴더 기본 = $DEPT_PHOTOS(없으면 /home/claude/ws/dept_photos)/<층>/ — 저장소 밖. 파일 obj_<층>_<물건>.png.
물건 자리는 층을 만들 때 기록한 DEPT.nav[층].objs(종류마다 첫 번째)에서 읽음 → 새 물건을 만들면 mark()만 부르면 사진도 자동.
덤: 위에서_넓게, 지게차(공장 기준 그림, 같은 거리), 램프마다 위·비스듬·낮은각도(주차층, 층 자료 rampList에서).
"""
import asyncio, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import dept_gate_browser as GB

CAM = GB.CAM


async def run(port, n, out):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        br = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await br.new_page(viewport={'width': 420, 'height': 860})
        await pg.goto(f'http://127.0.0.1:{port}/{GB.PAGE}?sharedurl=off'); await pg.wait_for_timeout(30000)
        try:
            fk = await pg.evaluate("()=>{const p=SIM.fk2?null:null;return null}")
        except Exception: fk = None
        await pg.evaluate(CAM, [[300, 0, -15], [46, 50, 48], .7]); await pg.wait_for_timeout(1500)
        k = await pg.evaluate(f"()=>DEPT.NAMES.indexOf('{n}')")
        await pg.evaluate(f"()=>{{DEPT.READY.add('{n}');FLOORVIEW.sel={k}}}"); await pg.wait_for_timeout(7000)   # 아직 폰에 안 연 층도 사진(READY는 이 페이지에서만)
        y = await pg.evaluate("()=>DEPT_FLOORS[DEPT.cur].y")
        objs = await pg.evaluate(f"()=>DEPT.nav['{n}'].objs")
        big = {'물탱크', '발전기', '펌프', '줄조명', '덕트', '스프링클러', '연료탱크', '냉동기', '보일러', '경유탱크', '냉수펌프', '발렛맡기는줄'}
        L = [(kk, [v[0], y + v[1], v[2]], [v[3] * 40 + (v[4] * 12 or 12), 35, v[4] * 40 + (v[3] * -12 or 12)], 4.5 if kk in big else 7.5) for kk, v in objs.items()]
        # 낮게 봐야 보이는 물건(12/12 공용 물건 직원 B): 벽 거울은 앞에서 35°(맞은편 칸막이 2.1 m를 넘겨 거울 아래 끝까지 보이게), 램프 받침기둥은 층 안쪽에서 거의 수평(램프 판이 위를 가림)
        LOW = {'거울': (0, 28, 4, 7.5, 1), '램프받침기둥': (0, 18, 10, 6.0, -1)}   # (과녁 높이 더함(화면 끌기가 과녁 높이를 층 높이로 되돌려 지금은 안 먹음), 위 성분, 옆 성분, 줌, 앞 부호) — 앞 성분 40. 받침기둥은 바깥에서 거의 수평 + 단면 사진(CUT) — 램프 띠는 안쪽 벽·바깥 벽·위 판에 둘러싸여 어느 쪽에서도 가려서, 기둥 앞 1 m보다 가까운 것을 잘라 내고 찍음(눈검사 판정용)
        for i, (kk, t, d, z) in enumerate(L):
            if kk in LOW and kk in objs:
                v = objs[kk]; dy, up, sd, zz, fs = LOW[kk]
                L[i] = (kk, [t[0], t[1] + dy, t[2]], [fs * v[3] * 40 - v[4] * sd, up, fs * v[4] * 40 + v[3] * sd], zz)
                L.append((kk + '_가까이', [t[0], t[1] + dy, t[2]], [fs * v[3] * 40 + v[4] * sd, up + 4, fs * v[4] * 40 - v[3] * sd], zz * 1.8))
        only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None   # 셋째 인자 = 이 물건만(쉼표) — 램프·지게차 사진은 건너뜀
        if only:
            L = [q for q in L if q[0].split('_가까이')[0] in only]
        L.append(('위에서_넓게', [300, y, -15], [1, 80, 1], .8))
        if '화장실' in objs: L.append(('화장실_위에서', [objs['화장실'][0], y, objs['화장실'][2]], [1, 80, 1], 7.5))
        # 램프(1안): 이 층에 걸친 곧은 램프마다 위에서·비스듬(가운데, 판 높이 중간)
        rl = [] if only else await pg.evaluate(f"()=>((DEPT_FLOORS['{n}'].park||{{}}).rampList||[]).filter(r=>r.kind==='straight').map(r=>[r.id,r.way,r.start,r.end,r.lo,r.hi])")
        for rid, way, a, e, lo, hi in rl:
            mx, mz = (a[0] + e[0]) / 2, (a[1] + e[1]) / 2; ux, uz = e[0] - a[0], e[1] - a[1]; ln = (ux * ux + uz * uz) ** .5; ux, uz = ux / ln, uz / ln
            sg = await pg.evaluate("([n,x,z,nx,nz])=>{const N=DEPT.nav[n];const c=(px,pz)=>{const i=Math.floor((px-N.x0)/N.cs),j=Math.floor((pz-N.z0)/N.cs);return N.code[j*N.W+i]};let a=0,b=0;for(const d of [4,5,6,7]){if(c(x+nx*d,z+nz*d)===3)a++;if(c(x-nx*d,z-nz*d)===3)b++}return a>=b?1:-1}", [n, mx, mz, -uz, ux])
            nm = f"램프{rid}_{'내려감' if way == 'down' else '올라감'}{hi if way == 'down' else lo}→{lo if way == 'down' else hi}"
            L += [(nm + '_위에서', [mx, y + 1.5, mz], [1, 80, 1], 1.6), (nm + '_비스듬', [mx, y + 1.5, mz], [-uz * 40 + ux * 18, 32, ux * 40 + uz * 18], 2.4),
                  (nm + '_낮은각도', [mx, y + 1.5, mz], [sg * -uz * 40 + ux * 10, 8, sg * ux * 40 + uz * 10], 2.4)]   # 눈검사 10차: 경사가 보이게 옆에서 낮게(차로 쪽에서 — 기둥에 안 가림)
        # 나선 램프(광수 2026-12-11 둘레 나선): 이 층 높이 안에 보이는 부분 — 둥근 모서리 가운데 + 곧은 면 가운데, 위·비스듬·낮은각도
        import math
        sr = [] if only else await pg.evaluate(f"()=>((DEPT_FLOORS['{n}'].park||{{}}).rampList||[]).filter(r=>r.kind==='spiral').map(r=>[r.id,r.way,r.lo,r.hi,r.pts])")
        fh = await pg.evaluate("()=>DEPT_FLOORS[DEPT.cur].h")
        for rid, way, lo, hi, P in sr:
            vis = [i for i in range(1, len(P) - 1) if -4.0 <= P[i][2] - y <= fh - .6]
            if not vis: continue
            def turn(i):
                a, b, c = P[i - 1], P[i], P[i + 1]; h1 = math.atan2(b[1] - a[1], b[0] - a[0]); h2 = math.atan2(c[1] - b[1], c[0] - b[0]); return abs((h2 - h1 + math.pi) % (2 * math.pi) - math.pi)
            arc = [i for i in vis if turn(i) > .01]; st = [i for i in vis if turn(i) <= .01]
            picks = ([('모서리', arc[len(arc) // 2])] if arc else []) + ([('곧은면', st[len(st) // 2])] if st else [])
            base = f"램프{rid}_{'내려감' if way == 'down' else '올라감'}{hi if way == 'down' else lo}→{lo if way == 'down' else hi}"
            for tag, i in picks:
                a, b = P[max(0, i - 2)], P[min(len(P) - 1, i + 2)]; ux, uz = b[0] - a[0], b[1] - a[1]; ln = math.hypot(ux, uz) or 1; ux, uz = ux / ln, uz / ln
                c = [P[i][0], P[i][2] + .8, P[i][1]]; nm = f'{base}_{tag}'
                L += [(nm + '_위에서', c, [1, 80, 1], 1.6), (nm + '_비스듬', c, [-uz * 40 + ux * 18, 32, ux * 40 + uz * 18], 2.4), (nm + '_낮은각도', c, [-uz * 40 + ux * 10, 8, ux * 40 + uz * 10], 2.4)]
        # 카메라는 위에서 15.5°보다 낮게 못 내려감(index.html maxPolarAngle 1.3) — 받침기둥 위 성분 18 ≈ 24°(잘린 아래 판 너머로 받침이 보이게, 눈검사 B2 78)
        CUT = {'램프받침기둥': 1.5, '램프받침기둥_가까이': .6}   # 물건 가운데에서 카메라 쪽으로 이 거리(m)보다 가까운 것은 안 그림(단면 사진) — 이 물건 사진에서만. 과녁이 층 바닥 높이라 기둥 위쪽(머리)이 카메라 쪽으로 가까워짐 — 넓게 = 1.5 m(머리·띠·번호까지 안 잘림), 가까이 = 0.6 m(앞 판을 더 잘라 받침이 보임, 위쪽은 잘림)
        near0 = await pg.evaluate("()=>__c[0].near")
        for nm, t, d, z in L:
            cut = CUT.get(nm, CUT.get(nm.split('_가까이')[0]))
            await pg.evaluate("c=>{__c[0].near=c;__c[0].updateProjectionMatrix()}", 83 - cut if cut else near0)
            await pg.evaluate(CAM, [t, d, z]); await pg.wait_for_timeout(1800)
            await pg.screenshot(path=os.path.join(out, f'obj_{n}_{nm}.png'))
        await pg.evaluate("c=>{__c[0].near=c;__c[0].updateProjectionMatrix()}", near0)
        if only:
            await br.close(); return len(L)
        await pg.evaluate("()=>{FLOORVIEW.sel=null}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const b=document.querySelector('#cmp');b&&b.click()}"); await pg.wait_for_timeout(2000)
        f = await pg.evaluate("()=>{let p=null;SIM.scene.traverse(o=>{if(!p&&/fork|지게차/i.test(o.name||''))p=o.getWorldPosition(new o.position.constructor())});return p?[p.x,p.y,p.z]:[2,0,4]}")
        await pg.evaluate(CAM, [[f[0], 1, f[2]], [30, 35, 40], 4.5]); await pg.wait_for_timeout(2000)
        await pg.screenshot(path=os.path.join(out, '기준_지게차.png'))
        await br.close()   # 브라우저 이름 br — 아래 나선 램프 줄에서 a, b = … 가 덮어써 닫기가 깨졌음(B5 고침 12/11)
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
