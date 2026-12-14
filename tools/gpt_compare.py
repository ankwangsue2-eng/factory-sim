#!/usr/bin/env python3
"""ChatGPT 결과 공평 비교 매크로 — 우리 진짜 게임 vs ChatGPT 모형을 같은 자리·같은 각도·같은 화면 크기로 찍어 한 장씩 붙임.
(광수 12/14 11:08 "항상 품질이 일정하도록 매크로로 해" — 손으로 다른 도구·다른 각도로 찍어 불공평하게 비교했던 일 재발 방지)

쓰는 법(저장소 맨 위):
  python3 tools/gpt_compare.py lab/gpt/a7 B4 B3
결과: <폴더>/공평비교/<층>_<번호>_<자리>.jpg (왼쪽 = 우리 게임, 오른쪽 = ChatGPT) + 요약.md

규칙(바꾸지 말 것):
- 자리(pose)는 tools/gpt_compare_poses.json 한 곳에서만 — [x, y(층 바닥 기준), z, 방위각, 내려다보는 각, 화면 세로 m]. 층별로 다르면 그 층 키.
- 두 쪽 모두 같은 브라우저(헤드리스 크롬 swiftshader), 같은 화면 크기(VIEW), 같은 직교 카메라 식(방향·세로 m), 시계 멈춤.
- 화면 글자·단추는 빼고 3D 그림(canvas)만 찍음.
- 우리 게임은 index.html 그대로(시험 페이지 사본만, 코드 안 고침). ChatGPT 쪽은 그 폴더 index.html?debug&level=&pose= (ChatGPT가 만든 고정 자리 보기).
"""
import asyncio, json, os, sys, subprocess, time
sys.path.insert(0, os.path.dirname(__file__))
import dept_gate_browser as GB

ROOT = GB.ROOT
VIEW = (900, 600)
POSES = os.path.join(ROOT, 'tools', 'gpt_compare_poses.json')

SETCAM = """([p,fy])=>{const [cam,ctl]=__c;const [x,y,z,a,e,h]=p;
 window.__tyFix=fy+y;ctl.target.set(x,fy+y,z);
 const d=new cam.position.constructor(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).setLength(83);
 cam.position.copy(ctl.target).add(d);cam.zoom=(cam.top-cam.bottom)/h;cam.updateProjectionMatrix();ctl.update();return [cam.top-cam.bottom,cam.zoom]}"""


def poses_for(fl):
    P = json.load(open(POSES))
    return [(k, t, v.get(fl, v.get('*'))) for k, t, v in ((q['key'], q['title'], q['pose']) for q in P) if v.get(fl, v.get('*'))]


async def shoot(port, folder, floors, out):
    from playwright.async_api import async_playwright
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,
                                     args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        # 1) 우리 게임
        pg = await br.new_page(viewport={'width': VIEW[0], 'height': VIEW[1]})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/{GB.PAGE}?sharedurl=off'); await pg.wait_for_timeout(30000)
        await pg.evaluate(GB.CAM, [[300, 0, -15], [46, 50, 48], .7]); await pg.wait_for_timeout(1500)   # 건물 가까이 먼저(멀면 FLOORVIEW.sel이 안 먹어 DEPT.cur 안 잡힘 — dept_photos.py와 같음, 인수인계_소장님계정_1214 1장)
        for fl in floors:
            k = await pg.evaluate(f"()=>DEPT.NAMES.indexOf('{fl}')")
            await pg.evaluate(f"()=>{{DEPT.READY.add('{fl}');FLOORVIEW.sel={k}}}")
            await pg.wait_for_function(f"()=>window.DEPT_FLOORS&&DEPT_FLOORS['{fl}']&&DEPT.cur==='{fl}'", timeout=120000); await pg.wait_for_timeout(6000)
            fy = await pg.evaluate(f"()=>DEPT_FLOORS['{fl}'].y")
            for i, (key, title, pose) in enumerate(poses_for(fl)):
                await pg.evaluate(SETCAM, [pose, fy]); await pg.wait_for_timeout(2500)
                f = os.path.join(out, f'_g_{fl}_{i}.png')
                await pg.locator('canvas').first.screenshot(path=f)
                res[(fl, i)] = [f, None, key, title]
            await pg.evaluate("()=>{FLOORVIEW.sel=null;window.__tyFix=null}"); await pg.wait_for_timeout(2000)
        await pg.close()
        # 2) ChatGPT 모형
        for fl in floors:
            for i, (key, title, pose) in enumerate(poses_for(fl)):
                pg = await br.new_page(viewport={'width': VIEW[0], 'height': VIEW[1]})
                pg.on('pageerror', lambda e: errs.append('gpt: ' + str(e)))
                url = f'http://127.0.0.1:{port}/{folder}/index.html?debug&level={fl}&pose=' + ','.join(str(v) for v in pose)
                await pg.goto(url)
                try:
                    await pg.wait_for_selector('body[data-ready="1"]', timeout=120000)
                except Exception:
                    errs.append(f'gpt {fl} {key}: 준비 안 됨 ' + str(await pg.evaluate("()=>document.body.dataset.error||''")))
                await pg.wait_for_timeout(1500)
                f = os.path.join(out, f'_m_{fl}_{i}.png')
                await pg.locator('canvas').first.screenshot(path=f)
                res[(fl, i)][1] = f
                await pg.close()
        await br.close()
    return res, errs


def paste(res, out):
    from PIL import Image, ImageDraw, ImageFont
    fnt = None
    for c in ['/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
              os.path.join(ROOT, 'lab/gpt/a7/B5/src/P.woff2')]:
        try: fnt = ImageFont.truetype(c, 26); break
        except Exception: pass
    fnt = fnt or ImageFont.load_default()
    made = []
    for (fl, i), (g, m, key, title) in sorted(res.items()):
        A = Image.open(g).convert('RGB').resize(VIEW); B = Image.open(m).convert('RGB').resize(VIEW) if m and os.path.exists(m) else Image.new('RGB', VIEW, 'gray')
        C = Image.new('RGB', (VIEW[0] * 2 + 30, VIEW[1] + 60), (244, 244, 239))
        d = ImageDraw.Draw(C)
        d.text((10, 14), f'{fl} {i + 1:02d} {title}   |   왼쪽 = 우리 게임', fill=(23, 63, 55), font=fnt)
        d.text((VIEW[0] + 40, 14), '오른쪽 = ChatGPT', fill=(23, 63, 55), font=fnt)
        C.paste(A, (10, 55)); C.paste(B, (VIEW[0] + 20, 55))
        f = os.path.join(out, f'{fl}_{i + 1:02d}_{key}.jpg'); C.save(f, quality=85); made.append(f)
        for x in (g, m):
            try: os.remove(x)
            except Exception: pass
    return made


def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    folder, floors = sys.argv[1].strip('/'), sys.argv[2:]
    out = os.path.join(ROOT, folder, '공평비교'); os.makedirs(out, exist_ok=True)
    GB.make_page(); port = GB.free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        res, errs = asyncio.run(shoot(port, folder, floors, out))
    finally:
        srv.terminate()
        try: os.remove(os.path.join(ROOT, GB.PAGE))
        except Exception: pass
    made = paste(res, out)
    with open(os.path.join(out, '요약.md'), 'w') as f:
        f.write(f'# 공평 비교 — {folder} ({", ".join(floors)})\n\n같은 브라우저·같은 화면 {VIEW[0]}×{VIEW[1]}·같은 카메라 식·자리 표 tools/gpt_compare_poses.json.\n\n')
        f.write('\n'.join(f'- {os.path.basename(m)}' for m in made) + '\n\n오류: ' + ('없음' if not errs else '; '.join(errs[:10])) + '\n')
    print('\n'.join(made)); print('오류:', errs[:10] or '없음')


if __name__ == '__main__':
    main()
